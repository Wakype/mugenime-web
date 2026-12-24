import { createLimiter, UpstreamBusyError, type Limiter } from "./limiter";

export class FetchError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = "FetchError";
  }
}

/** Hasil request. 404 ikut disimpan di cache supaya tidak diminta berulang. */
export type UpstreamResult = { found: true; json: unknown } | { found: false };

const REQUEST_TIMEOUT_MS = 12_000;
const WARNING_PATTERN =
  /peringatan|rate.?limit|too many request|terlalu banyak|banned|blokir|blocked/i;

const isBuild = process.env.NEXT_PHASE === "phase-production-build";

/** Mock lokal tidak punya batas, jadi test tidak perlu menunggu kuota. */
const isMock =
  process.env.UPSTREAM_IS_MOCK === "1" &&
  /^http:\/\/127\.0\.0\.1:/.test(process.env.NEXT_PUBLIC_API_BASE_URL ?? "");

function perMinuteFromEnv(): number {
  if (isMock) return 10_000;
  const value = Number(process.env.ANIME_API_MAX_PER_MINUTE);
  // Batas penyedia 30 per menit. Angka di atas 20 tidak pernah diterima.
  return Number.isInteger(value) && value > 0 ? Math.min(value, 20) : 10;
}

/** API anime dan kusonime berada di penyedia yang sama, jadi berbagi kuota. */
export const animeLimiter = createLimiter({
  name: "anime",
  maxPerMinute: perMinuteFromEnv(),
  maxConcurrent: 2,
  minSpacingMs: isMock ? 0 : 300,
  // Build boleh menunggu kuota. Pengunjung tidak.
  maxWaitMs: isBuild ? 120_000 : 8_000,
});

/** API komik milik sendiri: cukup dibatasi supaya tidak membanjir. */
export const komikLimiter = createLimiter({
  name: "komik",
  maxPerMinute: 120,
  maxConcurrent: 3,
  minSpacingMs: 50,
  maxWaitMs: 10_000,
});

function retryAfterMs(response: Response): number {
  const header = response.headers.get("retry-after");
  if (!header) return 0;
  const seconds = Number(header);
  if (Number.isFinite(seconds)) return Math.max(0, seconds * 1000);
  const date = Date.parse(header);
  return Number.isNaN(date) ? 0 : Math.max(0, date - Date.now());
}

function parseJson(body: string): unknown {
  try {
    return JSON.parse(body);
  } catch {
    return null;
  }
}

/** Pesan peringatan bisa datang dengan status 200, jadi isinya ikut dibaca. */
export function findWarning(json: unknown): string | null {
  if (typeof json !== "object" || json === null) return null;
  const { status, message, error, warning } = json as Record<string, unknown>;
  if (typeof warning === "string" && warning) return warning;
  for (const text of [message, error, status]) {
    if (typeof text === "string" && WARNING_PATTERN.test(text)) return text;
  }
  return null;
}

/**
 * Satu request ke upstream lewat pembatasnya. Tidak pernah mencoba ulang
 * sendiri: percobaan ulang justru yang paling cepat memicu peringatan.
 */
export async function requestUpstream(
  url: string,
  limiter: Limiter,
  headers: Record<string, string> = {},
): Promise<UpstreamResult> {
  return limiter.run(async () => {
    let response: Response;
    try {
      response = await fetch(url, {
        headers: { "User-Agent": "Mugenime/1.0", Accept: "application/json", ...headers },
        cache: "no-store",
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      });
    } catch (error) {
      limiter.report(false);
      throw error;
    }

    const body = await response.text().catch(() => "");
    const json = parseJson(body);
    const warning = findWarning(json) ?? (response.ok ? null : findWarning({ message: body.slice(0, 500) }));

    // 403 dari penyedia ini berarti diblokir, jadi diperlakukan seperti 429.
    if (response.status === 429 || response.status === 403 || warning) {
      limiter.penalize(
        `status ${response.status} dengan isi "${(warning ?? body).slice(0, 200)}"`,
        retryAfterMs(response),
      );
      throw new UpstreamBusyError("Upstream membatasi request", limiter.pausedForMs());
    }

    if (response.status === 404) {
      limiter.report(true);
      return { found: false };
    }
    if (!response.ok || json === null) {
      limiter.report(false);
      throw new FetchError(`API Error: ${response.status} ${response.statusText}`, response.status);
    }

    limiter.report(true);
    return { found: true, json };
  });
}
