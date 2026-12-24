"use client";

import { History, Play } from "lucide-react";
import AnimeRow, { rowGrid } from "@/components/animeRow";
import SectionHeading from "@/components/sectionHeading";
import { useWatchHistory } from "@/hooks/useWatchHistory";
import { episodeNumber, relativeTime } from "@/lib/format";
import { groupHistory } from "@/lib/watchHistory";

/** Tiga anime terakhir yang ditonton. Tidak tampil kalau belum ada riwayat. */
export default function ContinueWatching() {
  const { items } = useWatchHistory();
  const recent = groupHistory(items).slice(0, 3);
  if (!recent.length) return null;

  return (
    <section>
      <SectionHeading icon={History} title="Lanjut nonton" href="/history" />
      <ul className={rowGrid}>
        {recent.map((group) => {
          const [last] = group.episodes;
          const episode = episodeNumber(last.episode_title);
          return (
            <li key={group.slug} className="min-w-0">
              <AnimeRow
                href={`/watch/${group.slug}/${last.episode_slug}`}
                title={group.title}
                poster={group.poster}
                detail={`${episode ? `Episode ${episode}, ` : ""}${relativeTime(group.updatedAt).toLowerCase()}`}
                aside={<Play className="text-primary size-5" aria-hidden />}
              />
            </li>
          );
        })}
      </ul>
    </section>
  );
}
