"use client";

import { CalendarDays, Pause, Play, Zap } from "lucide-react";
import Link from "next/link";
import type { RefObject } from "react";
import Ambient from "@/components/ambient";
import Poster from "@/components/poster";
import { Button } from "@/components/ui/button";
import { useSlideshow } from "@/hooks/useSlideshow";
import type { Anime } from "@/lib/types";
import { cn } from "@/lib/utils";

const INTERVAL_MS = 6_000;
/** Semua slide bertumpuk di sel grid yang sama, jadi tingginya tidak melompat. */
const layer = "col-start-1 row-start-1 transition-[opacity,visibility] duration-700 ease-in-out";
const shown = (isActive: boolean) => (isActive ? "visible opacity-100" : "invisible opacity-0");

/** Rilis terbaru, berganti sendiri dengan efek pudar. */
export default function Hero({ list }: Readonly<{ list: Anime[] }>) {
  const { index, select, next, canPlay, isPaused, isRunning, togglePause, bind } = useSlideshow(list.length);
  if (list.length === 0) return null;
  const { ref, ...handlers } = bind;

  return (
    <>
      {list.map((anime, position) => (
        <div key={anime.animeId} className={cn("absolute inset-x-0 top-0 -z-10", layer, shown(position === index))}>
          <Ambient src={anime.poster} />
        </div>
      ))}
      <section
        ref={ref as RefObject<HTMLElement>}
        {...handlers}
        aria-label="Rilis terbaru"
        aria-roledescription="carousel"
        className="grid justify-items-center gap-5.5 pt-5 pb-2 text-center lg:min-h-140 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center lg:justify-items-start lg:gap-x-16 lg:gap-y-0 lg:py-12 lg:pr-8 lg:text-left 2xl:min-h-160"
      >
        <div className="grid w-49 lg:order-2 lg:w-62 xl:w-75 2xl:w-88">
          {list.map((anime, position) => (
            <Link
              key={anime.animeId}
              href={`/anime/${anime.animeId}`}
              prefetch={false}
              // Judul di sebelahnya sudah menuju halaman yang sama.
              tabIndex={-1}
              aria-hidden
              className={cn(layer, shown(position === index))}
            >
              <Poster
                src={anime.poster}
                priority={position === 0}
                className="shadow-poster rotate-3 rounded-2xl transition-transform duration-300 hover:rotate-0"
              />
            </Link>
          ))}
        </div>

        <div className="w-full min-w-0 lg:order-1">
          <div className="grid lg:items-end">
            {list.map((anime, position) => {
              const isActive = position === index;
              return (
                <div
                  key={anime.animeId}
                  role="group"
                  aria-roledescription="slide"
                  aria-label={`${position + 1} dari ${list.length}`}
                  inert={!isActive}
                  className={cn(layer, shown(isActive))}
                >
                  <h2 className="heading mx-auto line-clamp-3 max-w-[18ch] text-3xl font-black sm:text-[2.6rem] lg:mx-0 lg:max-w-[20ch] lg:pb-1 lg:text-[clamp(2.75rem,4.2vw,4.25rem)]">
                    {anime.title}
                  </h2>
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
                </div>
              );
            })}
          </div>

          <div className="mt-5 flex flex-wrap justify-center gap-2.5 lg:mt-7 lg:justify-start">
            <Button asChild size="lg">
              <Link href={`/anime/${list[index].animeId}`} prefetch={false}>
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
            <div className="mt-6 flex items-center justify-center gap-2.5 lg:mt-9 lg:justify-start">
              <div role="group" aria-label="Pilih rilis" className="flex gap-2 sm:gap-2.5">
                {list.map((item, position) => {
                  const isActive = position === index;
                  return (
                    <button
                      key={item.animeId}
                      type="button"
                      aria-pressed={isActive}
                      aria-label={item.title}
                      onClick={() => select(position)}
                      className="group w-12 sm:w-13.5 lg:w-15.5"
                    >
                      <Poster
                        src={item.poster}
                        className={cn(
                          "rounded-lg transition-opacity duration-300",
                          isActive ? "opacity-100" : "opacity-50 group-hover:opacity-100",
                        )}
                      />
                      <span className="bg-veil-strong mt-2 block h-1 overflow-hidden rounded-full" aria-hidden>
                        {isActive && (
                          <span
                            key={index}
                            onAnimationEnd={next}
                            className={cn("bg-link block h-full origin-left rounded-full", canPlay && "animate-slide-progress")}
                            style={{ animationDuration: `${INTERVAL_MS}ms`, animationPlayState: isRunning ? "running" : "paused" }}
                          />
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>
              {canPlay && (
                <Button
                  variant="secondary"
                  size="icon"
                  aria-label={isPaused ? "Putar slide otomatis" : "Jeda slide otomatis"}
                  onClick={togglePause}
                >
                  {isPaused ? <Play className="fill-current" /> : <Pause className="fill-current" />}
                </Button>
              )}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
