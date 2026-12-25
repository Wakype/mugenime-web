import "server-only";
import { optional, searchAnime, searchBatch } from "@/lib/catalogue";
import { batchTitle, splitIndexTitle, statusLabel } from "@/lib/format";
import { toAnimeHit, toBatchHit, type SearchHit } from "@/lib/titleBook";
import { animeLimiter } from "@/lib/upstream/client";

export interface FullResults {
  anime: SearchHit[];
  batch: SearchHit[];
}

export const showAnime = (hit: SearchHit): SearchHit => {
  const { title, isOngoing } = splitIndexTitle(hit.title);
  return { ...hit, title, label: statusLabel(hit.label || (isOngoing ? "Ongoing" : "")) };
};
export const showBatch = (hit: SearchHit): SearchHit => {
  const { title, isBluray } = batchTitle(hit.title);
  return { ...hit, title, isBluray, label: "Batch" };
};

/** Dua untuk pencarian ini, empat disisakan untuk halaman yang sedang dibuka orang lain. */
const SLOTS_NEEDED = 2 + 4;

/** Poster yang dimuat tanpa diminta tidak boleh menghabiskan kuota halaman lain. */
export const hasRoomForPosters = () => animeLimiter.freeSlots() >= SLOTS_NEEDED;

/** Hasil lengkap dengan poster dan skor. Memakai dua kuota API per kata kunci baru. */
export async function fullSearch(keyword: string): Promise<FullResults | null> {
  const [anime, batch] = await Promise.all([optional(searchAnime(keyword)), optional(searchBatch(keyword))]);
  if (!anime || !batch) return null;
  return {
    anime: (anime.animeList ?? []).map((item) => showAnime(toAnimeHit(item))),
    batch: (batch.anime_list ?? []).map((item) => showBatch(toBatchHit(item))),
  };
}
