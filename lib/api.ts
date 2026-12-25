import "server-only";
import { unstable_cache } from "next/cache";
import { notFound } from "next/navigation";
import {
  animeLimiter,
  komikLimiter,
  requestUpstream,
  type UpstreamResult,
} from "@/lib/upstream/client";
import type { Limiter } from "@/lib/upstream/limiter";

/**
 * Akses mentah ke ketiga upstream. Halaman anime memakai `lib/catalogue.ts`,
 * yang menyimpan alamat dan umur cache tiap jenis data di satu tempat.
 *
 * Urutannya: cache Next (dipakai bersama antar-instance di Vercel) → request
 * yang sedang berjalan → pembatas per menit → upstream. Hanya langkah terakhir
 * yang memakai kuota. Data yang sudah lewat umur tetap disajikan selagi
 * penyegaran berjalan, dan terus dipakai kalau penyegaran itu gagal.
 */

const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;
const KS_BASE_URL = process.env.NEXT_PUBLIC_KS_API_BASE_URL;
const MANGA_BASE_URL = process.env.NEXT_PUBLIC_MANGA_API;

export interface CachePolicy {
  /** Umur data dalam detik. */
  revalidate: number;
  /** Umur lebih panjang untuk data yang sudah tidak berubah, misalnya anime tamat. */
  settled?: { revalidate: number; when: (json: unknown) => boolean };
}

const DEFAULT_POLICY: CachePolicy = { revalidate: 1800 };

// ── Request yang sama tidak dikirim dua kali ────────────────────────────────

const MEMO_MS = 60_000;
const MEMO_MAX = 100;
const inFlight = new Map<string, Promise<UpstreamResult>>();
const memo = new Map<string, { at: number; result: UpstreamResult }>();

function requestOnce(
  url: string,
  limiter: Limiter,
  headers?: Record<string, string>,
): Promise<UpstreamResult> {
  const recent = memo.get(url);
  if (recent && Date.now() - recent.at < MEMO_MS) return Promise.resolve(recent.result);

  const running = inFlight.get(url);
  if (running) return running;

  const request = requestUpstream(url, limiter, headers)
    .then((result) => {
      memo.delete(url);
      memo.set(url, { at: Date.now(), result });
      if (memo.size > MEMO_MAX) memo.delete(memo.keys().next().value!);
      return result;
    })
    .finally(() => inFlight.delete(url));
  inFlight.set(url, request);
  return request;
}

// ── Cache ───────────────────────────────────────────────────────────────────

async function read(
  url: string,
  policy: CachePolicy,
  limiter: Limiter,
  headers?: Record<string, string>,
): Promise<unknown> {
  const cached = (revalidate: number) =>
    unstable_cache(
      () => requestOnce(url, limiter, headers),
      ["upstream", url, String(revalidate)],
      { revalidate },
    )();

  let result: UpstreamResult | null = null;
  if (policy.settled) {
    const settled = await cached(policy.settled.revalidate);
    if (settled.found && policy.settled.when(settled.json)) result = settled;
  }
  result ??= await cached(policy.revalidate);

  if (!result.found) notFound();
  return result.json;
}

const join = (base: string | undefined, endpoint: string) =>
  `${base}/${endpoint.replace(/^\//, "")}`;

// ── Fetcher ─────────────────────────────────────────────────────────────────

/** Mengembalikan isi `data`, dengan `pagination` digabungkan ke dalamnya. */
export async function fetchAnime<T>(endpoint: string, policy = DEFAULT_POLICY): Promise<T> {
  const json = (await read(join(BASE_URL, endpoint), policy, animeLimiter)) as {
    data?: unknown;
    pagination?: unknown;
  };

  const { data, pagination } = json;
  if (data && pagination && typeof data === "object" && !Array.isArray(data)) {
    return { ...data, pagination } as T;
  }
  return (data ?? json) as T;
}

/** Mengembalikan JSON apa adanya. */
export async function fetchKS<T>(endpoint: string, policy = DEFAULT_POLICY): Promise<T> {
  return (await read(join(KS_BASE_URL, endpoint), policy, animeLimiter)) as T;
}

/** Mengembalikan JSON apa adanya, jadi baca `response.data`. */
export async function fetchKomik<T>(endpoint: string, policy = DEFAULT_POLICY): Promise<T> {
  const secret = process.env.BYPASS_SECRET;
  return (await read(
    join(MANGA_BASE_URL, endpoint),
    policy,
    komikLimiter,
    secret ? { "X-API-Key": secret } : undefined,
  )) as T;
}
