"use server";

import { fetchKomik } from "@/lib/api";
import { getAnimeIndex, getHome, getSchedule, optional } from "@/lib/catalogue";
import { showAnime, showBatch } from "@/lib/fullSearch";
import type { AdvanceSearchKomikResponse } from "@/lib/komikTypes";
import { matchTitles, MIN_KEYWORD, normalizeKeyword } from "@/lib/search";
import { knownAnime, knownBatches, recallAnime, type SearchHit } from "@/lib/titleBook";
import { allowVisitor } from "@/lib/visitorLimit";

export interface Suggestions {
  anime: SearchHit[];
  batch: SearchHit[];
  /** null kalau server komik tidak menjawab. */
  komik: SearchHit[] | null;
}

const EMPTY: Suggestions = { anime: [], batch: [], komik: [] };

const readKeyword = (input: unknown) => {
  const keyword = typeof input === "string" ? normalizeKeyword(input) : "";
  return keyword.length < MIN_KEYWORD ? null : keyword;
};

const WARM_FOR_MS = 30 * 60_000;
let warmUntil = 0;
/**
 * Server yang baru menyala belum punya catatan poster. Data beranda dan jadwal
 * sudah tersimpan untuk halamannya sendiri, jadi dibaca dari sana.
 */
async function warmTitleBook() {
  if (Date.now() < warmUntil) return;
  warmUntil = Date.now() + WARM_FOR_MS;
  await Promise.all([optional(getHome()), optional(getSchedule())]);
}

/**
 * Saran selama pengunjung mengetik. Judul anime dan batch dicocokkan dengan
 * data yang sudah ada di server, jadi mengetik tidak memakai kuota API anime.
 */
export async function suggestAction(input: string): Promise<Suggestions> {
  const keyword = readKeyword(input);
  if (!keyword || !(await allowVisitor("suggest", 40))) return EMPTY;

  const [index, komik] = await Promise.all([
    optional(getAnimeIndex()),
    optional(
      fetchKomik<AdvanceSearchKomikResponse>(
        `advanceSearch?page=1&take=6&sort=latest&sortOrder=desc&search=${encodeURIComponent(keyword)}`,
      ),
    ),
    warmTitleBook(),
  ]);
  const titles = new Map(knownAnime().map((hit) => [hit.slug, { animeId: hit.slug, title: hit.title }]));
  for (const group of index?.list ?? []) for (const anime of group.animeList) titles.set(anime.animeId, anime);
  const batches = new Map(knownBatches().map((hit) => [hit.slug, hit]));

  return {
    anime: matchTitles([...titles.values()], keyword, 8).map(({ title, slug }) =>
      showAnime({ ...recallAnime(slug), slug, title }),
    ),
    batch: matchTitles(
      [...batches.values()].map(({ title, slug }) => ({ title, animeId: slug })),
      keyword,
      8,
    ).map(({ slug }) => showBatch(batches.get(slug)!)),
    komik:
      komik?.data?.data?.slice(0, 6).map((item) => ({
        slug: item.slug,
        title: item.title,
        poster: item.cover,
        score: item.rating,
        label: item.format,
        extra: item.chapters?.[0] ? `Chapter ${item.chapters[0].chapterIndex}` : undefined,
        genres: item.genres
          ?.map((genre) => genre.data?.name)
          .filter(Boolean)
          .join(", "),
      })) ?? null,
  };
}
