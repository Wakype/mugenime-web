import "server-only";
import { headers } from "next/headers";

/**
 * Batas panggilan per pengunjung untuk endpoint yang bisa dipanggil siapa saja.
 * Hitungannya per instance: cukup untuk menahan satu pengunjung atau bot, dan
 * pembatas upstream tetap menjadi pagar terakhir.
 */

const WINDOW_MS = 60_000;
const MAX_KEYS = 5_000;
/** Pencarian memakai kuota API anime, jadi semua jalannya berbagi batas ini. */
export const SEARCHES_PER_MINUTE = 12;
const hits = new Map<string, { count: number; resetAt: number }>();

export function countHit(key: string, limit: number, now = Date.now()): boolean {
  const entry = hits.get(key);
  if (!entry || entry.resetAt <= now) {
    if (hits.size >= MAX_KEYS) {
      for (const [other, { resetAt }] of hits) if (resetAt <= now) hits.delete(other);
      if (hits.size >= MAX_KEYS) hits.clear();
    }
    hits.set(key, { count: 1, resetAt: now + WINDOW_MS });
    return true;
  }
  entry.count++;
  return entry.count <= limit;
}

export async function allowVisitor(scope: string, perMinute: number): Promise<boolean> {
  const list = await headers();
  // Di Vercel, x-real-ip diisi platform dan tidak bisa dipalsukan pengunjung.
  const ip =
    list.get("x-real-ip") ?? list.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
  return countHit(`${scope}:${ip}`, perMinute);
}
