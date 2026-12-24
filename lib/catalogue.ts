import "server-only";
import { notFound, unstable_rethrow } from "next/navigation";
import { fetchAnime, fetchKS, type CachePolicy } from "@/lib/api";
import type {
  AnimeDetail,
  AnimeListResponse,
  BatchResponse,
  CompleteAnimeResponse,
  EpisodeDetail,
  GenreDetailResponse,
  GenreListResponse,
  HomeData,
  OngoingResponse,
  ScheduleDay,
  SearchAnimeResponse,
} from "@/lib/types";
import type {
  KS_DetailResponse,
  KS_LatestResponse,
  KS_SearchResponse,
} from "@/lib/batchAnimeTypes";
import { toSegment } from "@/lib/slug";

/** Semua data anime dan batch: alamat endpoint dan umur cache-nya. */

const MINUTE = 60;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

const dataOf = (json: unknown) =>
  ((json as { data?: Record<string, unknown> } | null)?.data ?? {}) as Record<string, unknown>;

const DETAIL: CachePolicy = {
  revalidate: HOUR,
  settled: { revalidate: 7 * DAY, when: (json) => dataOf(json).status === "Completed" },
};
// Episode terakhir berubah begitu episode berikutnya rilis.
const EPISODE: CachePolicy = {
  revalidate: HOUR,
  settled: { revalidate: DAY, when: (json) => dataOf(json).hasNextEpisode === true },
};

/** Segmen alamat yang tidak wajar tidak perlu sampai ke upstream. */
function segment(value: string): string {
  return toSegment(value) ?? notFound();
}

export const getHome = () => fetchAnime<HomeData>("anime/home", { revalidate: 30 * MINUTE });

export const getOngoing = (page: number) =>
  fetchAnime<OngoingResponse>(`anime/ongoing-anime?page=${page}`, { revalidate: HOUR });

export const getCompleted = (page: number) =>
  fetchAnime<CompleteAnimeResponse>(`anime/complete-anime?page=${page}`, {
    revalidate: 6 * HOUR,
  });

export const getSchedule = () =>
  fetchAnime<ScheduleDay[]>("anime/schedule", { revalidate: 6 * HOUR });

export const getGenres = () =>
  fetchAnime<GenreListResponse>("anime/genre", { revalidate: 7 * DAY });

export const getGenre = (genre: string, page: number) =>
  fetchAnime<GenreDetailResponse>(`anime/genre/${segment(genre)}?page=${page}`, {
    revalidate: 6 * HOUR,
  });

export const getAnimeIndex = () =>
  fetchAnime<AnimeListResponse>("anime/unlimited", { revalidate: DAY });

export const getAnimeDetail = (slug: string) =>
  fetchAnime<AnimeDetail>(`anime/anime/${segment(slug)}`, DETAIL);

export const getEpisode = (slug: string) =>
  fetchAnime<EpisodeDetail>(`anime/episode/${segment(slug)}`, EPISODE);

export const getBatch = (slug: string) =>
  fetchAnime<BatchResponse>(`anime/batch/${segment(slug)}`, { revalidate: 7 * DAY });

export const getServerUrl = (id: string) =>
  fetchAnime<{ url: string }>(`anime/server/${segment(id)}`, { revalidate: 30 * MINUTE });

export const searchAnime = (keyword: string) =>
  fetchAnime<SearchAnimeResponse>(`anime/search/${encodeURIComponent(keyword)}`, {
    revalidate: DAY,
  });

export const getBatchLatest = (page: number) =>
  fetchKS<KS_LatestResponse>(`latest?page=${page}`, { revalidate: HOUR });

export const getBatchDetail = (slug: string) =>
  fetchKS<KS_DetailResponse>(`detail/${segment(slug)}`, { revalidate: 7 * DAY });

export const searchBatch = (keyword: string) =>
  fetchKS<KS_SearchResponse>(`search/${encodeURIComponent(keyword)}`, { revalidate: DAY });

// ── Penanganan gagal ────────────────────────────────────────────────────────

/** Data wajib: 404 tetap menjadi halaman 404, gangguan lain menjadi halaman error. */
export async function required<T>(request: Promise<T>, message: string): Promise<T> {
  try {
    return await request;
  } catch (error) {
    unstable_rethrow(error);
    console.error(message, error);
    throw new Error(message);
  }
}

/** Data pelengkap: halaman tetap tampil tanpanya. */
export async function optional<T>(request: Promise<T>): Promise<T | null> {
  try {
    return await request;
  } catch (error) {
    console.error("Data pelengkap gagal dimuat:", error);
    return null;
  }
}
