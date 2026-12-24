"use client";

import { CalendarDays, Play, Zap } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import Ambient from "@/components/ambient";
import Poster from "@/components/poster";
import { Button } from "@/components/ui/button";
import type { Anime } from "@/lib/types";
import { cn } from "@/lib/utils";

/** Rilis terbaru. Memilih poster kecil mengganti isi dan warna halaman. */
export default function Hero({ list }: Readonly<{ list: Anime[] }>) {
  const [selected, setSelected] = useState(0);
  const anime = list[selected] ?? list[0];
  if (!anime) return null;

  return (
    <>
      <div key={anime.animeId} className="animate-in fade-in absolute inset-x-0 top-0 -z-10 duration-500">
        <Ambient src={anime.poster} />
      </div>
      <section
        aria-label="Rilis terbaru"
        className="grid justify-items-center gap-5.5 pt-5 pb-2 text-center lg:min-h-140 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center lg:justify-items-start lg:gap-16 lg:py-12 lg:pr-8 lg:text-left"
      >
        <div
          key={`poster-${anime.animeId}`}
          className="animate-in fade-in w-49 duration-300 lg:order-2 lg:w-62 xl:w-75"
        >
          <Poster
            src={anime.poster}
            priority
            className="shadow-poster rotate-3 rounded-2xl transition-transform duration-300 hover:rotate-0"
          />
        </div>
        <div className="min-w-0 lg:order-1">
          <h1 className="heading mx-auto line-clamp-3 max-w-[18ch] text-3xl font-black sm:text-[2.6rem] lg:mx-0 lg:text-[clamp(2.75rem,4.6vw,4rem)]">
            {anime.title}
          </h1>
          <p className="mt-3 flex flex-wrap justify-center gap-x-4.5 gap-y-1 font-medium lg:mt-5 lg:justify-start lg:text-lg">
            {anime.episodes ? (
              <span className="inline-flex items-center gap-2">
                <Zap className="text-primary size-4.5" aria-hidden />
                Episode {anime.episodes}
              </span>
            ) : null}
            <span className="inline-flex items-center gap-2">
              <CalendarDays className="text-primary size-4.5" aria-hidden />
              {[anime.releaseDay, anime.latestReleaseDate].filter(Boolean).join(", ")}
            </span>
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2.5 lg:mt-7 lg:justify-start">
            <Button asChild size="lg">
              <Link href={`/anime/${anime.animeId}`} prefetch={false}>
                <Play className="fill-current" />
                Pilih episode
              </Link>
            </Button>
            <Button asChild size="lg" variant="secondary">
              <Link href="/jadwal-anime" prefetch={false}>
                Jadwal rilis
              </Link>
            </Button>
          </div>
          {list.length > 1 && (
            <div role="group" aria-label="Pilih rilis" className="mt-6 flex justify-center gap-2.5 lg:mt-9 lg:justify-start">
              {list.map((item, index) => (
                <button
                  key={item.animeId}
                  type="button"
                  aria-pressed={index === selected}
                  aria-label={item.title}
                  onClick={() => setSelected(index)}
                  className={cn(
                    "w-13.5 rounded-lg transition-[opacity,transform] lg:w-15.5",
                    index === selected
                      ? "ring-link ring-offset-background -translate-y-0.75 ring-2 ring-offset-2"
                      : "opacity-60 hover:opacity-100",
                  )}
                >
                  <Poster src={item.poster} className="rounded-lg" />
                </button>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
