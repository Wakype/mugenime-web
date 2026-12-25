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
  /peringatan|rate.?limit|too many request|terlalu banyak|\bban(ned)?\b|blokir|blocked|mencurigakan/i;
const BAN_PATTERN = /\bban\b.*?(\d+)\s*(menit|jam|hari)/i;
const UNIT_MS: Record<string, number> = { menit: 60_000, jam: 60 * 60_000, hari: 24 * 60 * 60_000 };
/** Jam penyedia dan jam kita bisa berbeda sedikit, jadi ditunggu lebih lama. */
const BAN_MARGIN_MS = 5 * 60_000;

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

// Tiap halaman punya bundel sendiri. Lewat globalThis, semuanya memakai satu hitungan.
const shared = globalThis as typeof globalThis & {
  mugenimeLimiters?: { anime?: Limiter; komik?: Limiter };
};
const limiters = (shared.mugenimeLimiters ??= {});

/** API anime dan kusonime berada di penyedia yang sama, jadi berbagi kuota. */
export const animeLimiter = (limiters.anime ??= createLimiter({
  name: "anime",
  maxPerMinute: perMinuteFromEnv(),
  maxConcurrent: 2,
  minSpacingMs: isMock ? 0 : 300,
  // Build boleh menunggu kuota. Pengunjung tidak.
  maxWaitMs: isBuild ? 120_000 : 8_000,
}));

/** API komik milik sendiri: cukup dibatasi supaya tidak membanjir. */
export const komikLimiter = (limiters.komik ??= createLimiter({
  name: "komik",
  maxPerMinute: 120,
  maxConcurrent: 3,
  minSpacingMs: 50,
  maxWaitMs: 10_000,
}));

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
  const { status, message, error, warning, warn } = json as Record<string, unknown>;
  for (const text of [warn, warning]) if (typeof text === "string" && text) return text;
  for (const text of [message, error, status]) {
    if (typeof text === "string" && WARNING_PATTERN.test(text)) return text;
  }
  return null;
}

/** Penanda dari penyedia yang membedakan blokir, tantangan bot, dan kuota habis. */
const LOGGED_HEADERS = ["retry-after", "server", "cf-mitigated", "cf-ray"];

/**
 * Satu baris per request yang benar-benar terkirim, untuk dicari di log Vercel
 * dengan kata kunci "[api]". Header permintaan tidak ditulis karena berisi kunci.
 */
function logRequest(url: string, startedAt: number, response: Response | null, problem?: string) {
  const parts = [
    `[api] ${problem ? "GAGAL" : "OK"} ${response?.status ?? "tanpa jawaban"}`,
    `${Date.now() - startedAt}ms`,
    // Tetap ditulis walau tidak sah: itu tanda variabel alamat API belum diisi.
    url.replace(/^https?:\/\//, ""),
  ];
  if (!problem) return console.log(parts.join(" | "));

  for (const name of LOGGED_HEADERS) {
    const value = response?.headers.get(name);
    if (value) parts.push(`${name}: ${value}`);
  }
  if (process.env.VERCEL_REGION) parts.push(`region: ${process.env.VERCEL_REGION}`);
  parts.push(problem.replace(/\s+/g, " ").slice(0, 300));
  console.error(parts.join(" | "));
}

/** Judul yang tidak ada dijawab status 500, dan 404-nya hanya tertulis di isinya. */
const isMissing = (json: unknown) => (json as { statusCode?: unknown } | null)?.statusCode === 404;

/** "IP mu akan di Ban Selama 30 Menit". Meminta lagi sebelum selesai bisa dihitung pelanggaran baru. */
export function banMs(warning: string | null): number {
  const [, amount, unit] = BAN_PATTERN.exec(warning ?? "") ?? [];
  return amount ? Number(amount) * UNIT_MS[unit.toLowerCase()] + BAN_MARGIN_MS : 0;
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
    const startedAt = Date.now();
    let response: Response;
    try {
      response = await fetch(url, {
        headers: { "User-Agent": "Mugenime/1.0", Accept: "application/json", ...headers },
        cache: "no-store",
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      });
    } catch (error) {
      const { name, message, cause } = error as Error & { cause?: { code?: string } };
      logRequest(url, startedAt, null, [name, message, cause?.code].filter(Boolean).join(" "));
      limiter.report(false);
      throw error;
    }

    const body = await response.text().catch(() => "");
    const json = parseJson(body);
    const warning = findWarning(json) ?? (response.ok ? null : findWarning({ message: body.slice(0, 500) }));

    // 403 dari penyedia ini berarti diblokir, jadi diperlakukan seperti 429.
    if (response.status === 429 || response.status === 403 || warning) {
      logRequest(url, startedAt, response, `dibatasi atau diblokir: ${warning ?? body}`);
      limiter.penalize(
        `status ${response.status} dengan isi "${(warning ?? body).slice(0, 200)}"`,
        Math.max(retryAfterMs(response), banMs(warning)),
      );
      throw new UpstreamBusyError("Upstream membatasi request", limiter.pausedForMs());
    }

    if (response.status === 404 || isMissing(json)) {
      logRequest(url, startedAt, response);
      limiter.report(true);
      return { found: false };
    }
    if (!response.ok || json === null) {
      logRequest(url, startedAt, response, json === null ? `bukan JSON: ${body || "kosong"}` : body);
      limiter.report(false);
      throw new FetchError(`API Error: ${response.status} ${response.statusText}`, response.status);
    }

    logRequest(url, startedAt, response);
    limiter.report(true);
    return { found: true, json };
  });
}
