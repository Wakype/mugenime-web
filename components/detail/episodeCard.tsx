"use client";

import { ArrowUpDown } from "lucide-react";
import { useState } from "react";
import EpisodeGrid from "@/components/episodeGrid";
import { Button } from "@/components/ui/button";
import { useWatchProgress } from "@/components/watchProgress";
import type { Episode } from "@/lib/episodes";

export default function EpisodeCard({ episodes, animeSlug }: Readonly<{ episodes: Episode[]; animeSlug: string }>) {
  const { watched, last } = useWatchProgress();
  const [isNewestFirst, setIsNewestFirst] = useState(false);
  const watchedCount = episodes.filter((episode) => watched.has(episode.slug)).length;

  return (
    <section className="bg-card rounded-3xl p-4 sm:p-6">
      <div className="flex min-h-11 items-center justify-between gap-3">
        <h2 className="heading text-2xl">Daftar episode</h2>
        {episodes.length > 1 && (
          <Button
            variant="secondary"
            onClick={() => setIsNewestFirst((value) => !value)}
            aria-label={`Urutan: ${isNewestFirst ? "terbaru" : "terlama"} dulu. Balik urutan`}
          >
            <ArrowUpDown />
            {isNewestFirst ? "Terbaru" : "Terlama"}
          </Button>
        )}
      </div>
      {watchedCount > 0 && (
        <p className="text-muted-foreground mt-1.5 flex items-center gap-3.5 text-[0.9375rem]">
          {watchedCount} dari {episodes.length} ditonton
          <span className="bg-muted h-1.5 max-w-64 flex-1 overflow-hidden rounded-full" aria-hidden>
            <span
              className="bg-primary block h-full origin-left rounded-full"
              style={{ transform: `scaleX(${watchedCount / episodes.length})` }}
            />
          </span>
        </p>
      )}
      {episodes.length ? (
        <EpisodeGrid
          className="mt-3 max-h-120 sm:grid-cols-[repeat(auto-fill,minmax(4.75rem,1fr))]"
          episodes={episodes}
          animeSlug={animeSlug}
          current={last}
          watched={watched}
          isNewestFirst={isNewestFirst}
        />
      ) : (
        <p className="text-muted-foreground mt-2">Episodenya belum tersedia. Cek lagi setelah jadwal tayangnya.</p>
      )}
    </section>
  );
}
