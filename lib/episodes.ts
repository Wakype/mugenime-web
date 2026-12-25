import { episodeNumber } from "@/lib/format";
import type { EpisodeList } from "@/lib/types";

export interface Episode {
  slug: string;
  /** Nomor episode, atau teks lain kalau upstream tidak memberi nomor. */
  label: string;
}

/** Urutkan episode dari yang pertama. Upstream mengirimnya dari yang terbaru. */
export function toEpisodes(list: EpisodeList[] | undefined): Episode[] {
  return [...(list ?? [])].reverse().map((item, index) => ({
    slug: item.episodeId,
    label: item.eps ? String(item.eps) : (episodeNumber(item.title) ?? String(index + 1)),
  }));
}
