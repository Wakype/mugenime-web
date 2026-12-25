import type { HistoryItem } from "@/lib/store";

export interface HistoryGroup {
  slug: string;
  title: string;
  poster: string;
  updatedAt: number;
  /** Episode yang pernah ditonton, terbaru lebih dulu. */
  episodes: HistoryItem[];
}

/** Kelompokkan riwayat per anime, yang terakhir ditonton lebih dulu. */
export function groupHistory(items: HistoryItem[]): HistoryGroup[] {
  const groups = new Map<string, HistoryGroup>();
  for (const item of [...items].sort((a, b) => b.updated_at - a.updated_at)) {
    const group = groups.get(item.anime_slug);
    if (group) {
      group.episodes.push(item);
    } else {
      groups.set(item.anime_slug, {
        slug: item.anime_slug,
        title: item.anime_title,
        poster: item.poster,
        updatedAt: item.updated_at,
        episodes: [item],
      });
    }
  }
  return [...groups.values()];
}
