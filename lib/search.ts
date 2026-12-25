import type { AnimeListGroup } from "@/lib/types";

/** Kata kunci yang lebih pendek dari ini tidak dicari. */
export const MIN_KEYWORD = 3;

/** Bentuk baku kata kunci, supaya "Naruto " dan "naruto" berbagi cache. */
export function normalizeKeyword(input: string): string {
  return input.normalize("NFKC").toLowerCase().replace(/\s+/g, " ").trim().slice(0, 80);
}

const simplify = (text: string) =>
  text
    .normalize("NFKD")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();

/** Cari judul yang memuat semua kata. Yang diawali kata kunci tampil lebih dulu. */
export function matchTitles(
  list: { title: string; animeId: string }[],
  keyword: string,
  limit: number,
): { title: string; slug: string }[] {
  const phrase = simplify(keyword);
  if (!phrase) return [];
  const words = phrase.split(" ");

  const ranked: { title: string; slug: string; rank: number }[] = [];
  for (const { title, animeId } of list) {
    const text = simplify(title);
    if (!words.every((word) => text.includes(word))) continue;
    const rank = text.startsWith(phrase) ? 0 : text.includes(phrase) ? 1 : 2;
    ranked.push({ title, slug: animeId, rank });
  }
  return ranked
    .sort((a, b) => a.rank - b.rank || a.title.length - b.title.length)
    .slice(0, limit)
    .map(({ title, slug }) => ({ title, slug }));
}

const LETTERS = /^[A-Z]$/;

/** Angka, simbol, dan huruf non-Latin digabung menjadi satu kelompok "#" di depan. */
export function groupIndex(groups: AnimeListGroup[]): AnimeListGroup[] {
  const other = groups.filter((group) => !LETTERS.test(group.startWith)).flatMap((group) => group.animeList);
  const letters = groups.filter((group) => LETTERS.test(group.startWith) && group.animeList.length > 0);
  return other.length ? [{ startWith: "#", animeList: other }, ...letters] : letters;
}
