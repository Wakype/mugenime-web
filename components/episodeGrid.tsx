"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Episode } from "@/lib/episodes";
import { cn } from "@/lib/utils";

/** Anime panjang dibagi per 100 episode supaya tidak merender ribuan tautan. */
const CHUNK = 100;

interface EpisodeGridProps {
  episodes: Episode[];
  animeSlug: string;
  /** Episode yang sedang dibuka, atau yang terakhir ditonton. */
  current?: string;
  watched: ReadonlySet<string>;
  isNewestFirst?: boolean;
  onNavigate?: () => void;
  className?: string;
}

export default function EpisodeGrid({
  episodes,
  animeSlug,
  current,
  watched,
  isNewestFirst,
  onNavigate,
  className,
}: Readonly<EpisodeGridProps>) {
  const listRef = useRef<HTMLUListElement>(null);
  const currentIndex = Math.max(0, episodes.findIndex((episode) => episode.slug === current));
  const [picked, setPicked] = useState<number | null>(null);
  const chunkCount = Math.ceil(episodes.length / CHUNK);
  const chunk = picked ?? Math.floor(currentIndex / CHUNK);
  const visible = episodes.slice(chunk * CHUNK, (chunk + 1) * CHUNK);
  if (isNewestFirst) visible.reverse();

  useEffect(() => {
    // Gulir di dalam daftar saja, tanpa menggeser halaman.
    const list = listRef.current;
    const active = list?.querySelector<HTMLElement>("[aria-current]");
    if (list && active) list.scrollTop = active.offsetTop - list.clientHeight / 2;
  }, [current, chunk]);

  return (
    <>
      {chunkCount > 1 && (
        <div role="group" aria-label="Rentang episode" className="no-scrollbar mb-3 flex gap-1.5 overflow-x-auto p-0.5">
          {Array.from({ length: chunkCount }, (_, index) => (
            <button
              key={index}
              type="button"
              aria-pressed={index === chunk}
              onClick={() => setPicked(index)}
              className="text-muted-foreground hover:text-foreground aria-pressed:bg-tint aria-pressed:text-primary min-h-11 shrink-0 rounded-xl px-3.5 text-[0.9375rem] font-semibold tabular-nums transition-colors"
            >
              {episodes[index * CHUNK].label}–{episodes[Math.min((index + 1) * CHUNK, episodes.length) - 1].label}
            </button>
          ))}
        </div>
      )}
      <ul
        ref={listRef}
        className={cn(
          "custom-scrollbar relative grid grid-cols-[repeat(auto-fill,minmax(3.4rem,1fr))] gap-2 overflow-y-auto p-1",
          className,
        )}
      >
        {visible.map((episode) => {
          const isWatched = watched.has(episode.slug);
          return (
            <li key={episode.slug}>
              <Link
                href={`/watch/${animeSlug}/${episode.slug}`}
                prefetch={false}
                onClick={onNavigate}
                aria-label={`Episode ${episode.label}${isWatched ? ", sudah ditonton" : ""}`}
                aria-current={episode.slug === current ? "true" : undefined}
                className={cn(
                  "font-heading hover:bg-accent aria-[current=true]:bg-primary aria-[current=true]:text-primary-foreground relative grid h-13 place-items-center rounded-xl px-1 text-lg font-bold transition-colors",
                  isWatched ? "bg-tint text-primary" : "bg-background",
                )}
              >
                {episode.label}
                {isWatched && (
                  <span className="absolute bottom-1.5 left-1/2 h-0.75 w-5 -translate-x-1/2 rounded-full bg-current" aria-hidden />
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </>
  );
}
