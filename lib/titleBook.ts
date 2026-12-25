import "server-only";
import type { KS_AnimeItem } from "@/lib/batchAnimeTypes";
import type { Genre } from "@/lib/types";

/**
 * Poster, skor, dan genre dari data yang sudah pernah lewat di server ini.
 * Saran pencarian membacanya dari sini, jadi hasil yang lengkap tidak menambah
 * satu pun panggilan ke API. Isinya boleh kosong: judulnya tetap tampil.
 */

export interface SearchHit {
  slug: string;
  title: string;
  poster?: string;
  score?: string;
  /** Status, format, atau penanda pendek lain. */
  label?: string;
  isBluray?: boolean;
  /** Jumlah episode atau chapter terakhir. */
  extra?: string;
  genres?: string;
}

interface AnimeLike {
  animeId: string;
  title: string;
  poster?: string;
  score?: string;
  status?: string;
  episodes?: number | string | null;
  genreList?: Genre[];
}

const MAX_TITLES = 4_000;
// Tiap halaman punya bundel sendiri, jadi catatannya dititipkan di globalThis.
const shared = globalThis as typeof globalThis & {
  mugenimeTitles?: { anime: Map<string, SearchHit>; batch: Map<string, SearchHit> };
};
const book = (shared.mugenimeTitles ??= { anime: new Map(), batch: new Map() });

function remember(map: Map<string, SearchHit>, hit: SearchHit) {
  // Daftar yang datanya lebih sedikit tidak menghapus keterangan yang sudah ada.
  const known = Object.fromEntries(Object.entries(hit).filter(([, value]) => value));
  const merged = { ...map.get(hit.slug), ...known } as SearchHit;
  map.delete(hit.slug);
  map.set(hit.slug, merged);
  if (map.size > MAX_TITLES) map.delete(map.keys().next().value!);
}

export const toAnimeHit = (anime: AnimeLike): SearchHit => ({
  slug: anime.animeId,
  title: anime.title,
  poster: anime.poster,
  score: anime.score,
  label: anime.status,
  extra: /^\d+$/.test(String(anime.episodes)) ? `${anime.episodes} episode` : undefined,
  genres: anime.genreList?.map((genre) => genre.title).join(", "),
});

export const toBatchHit = (batch: KS_AnimeItem): SearchHit => ({
  slug: batch.slug,
  title: batch.title,
  poster: batch.poster,
  genres: batch.genres?.map((genre) => genre.name).join(", "),
});

export function rememberAnime(list: AnimeLike[] | undefined) {
  for (const anime of list ?? []) if (anime.animeId) remember(book.anime, toAnimeHit(anime));
}
export function rememberBatch(list: KS_AnimeItem[] | undefined) {
  for (const batch of list ?? []) if (batch.slug) remember(book.batch, toBatchHit(batch));
}

export const recallAnime = (slug: string) => book.anime.get(slug);
export const knownAnime = () => [...book.anime.values()];
export const knownBatches = () => [...book.batch.values()];
