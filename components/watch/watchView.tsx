"use client";

import { ChevronLeft, ChevronRight, RectangleHorizontal } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import CommentSection from "@/components/commentSection";
import DownloadPanel from "@/components/downloadPanel";
import EpisodeGrid from "@/components/episodeGrid";
import { Button } from "@/components/ui/button";
import EpisodeBar from "@/components/watch/episodeBar";
import ServerPicker from "@/components/watch/serverPicker";
import { usePlayer } from "@/components/watch/usePlayer";
import VideoPlayer from "@/components/watch/videoPlayer";
import { useWatchProgress } from "@/components/watchProgress";
import { animeDownloads } from "@/lib/downloads";
import type { Episode } from "@/lib/episodes";
import type { EpisodeDetail } from "@/lib/types";
import { cn } from "@/lib/utils";

/** Baru dianggap menonton setelah halaman terbuka selama ini. */
const RECORD_AFTER_MS = 10_000;

interface WatchViewProps {
  episode: Pick<EpisodeDetail, "title" | "defaultStreamingUrl" | "server" | "downloadUrl">;
  anime: { title: string; poster: string; hasBatch: boolean } | null;
  animeSlug: string;
  episodes: Episode[];
  current: Episode;
  prevSlug: string | null;
  nextSlug: string | null;
}

export default function WatchView({
  episode,
  anime,
  animeSlug,
  episodes,
  current,
  prevSlug,
  nextSlug,
}: Readonly<WatchViewProps>) {
  const { watched, record } = useWatchProgress();
  const player = usePlayer(episode.defaultStreamingUrl, episode.server?.qualities ?? []);
  const [isTheater, setIsTheater] = useState(false);
  const watchedCount = episodes.filter((item) => watched.has(item.slug)).length;
  const prevHref = prevSlug && `/watch/${animeSlug}/${prevSlug}`;
  const nextHref = nextSlug && `/watch/${animeSlug}/${nextSlug}`;

  const animeTitle = anime?.title;
  const poster = anime?.poster ?? "";
  const save = useCallback(() => {
    if (!animeTitle) return;
    void record({
      anime_slug: animeSlug,
      anime_title: animeTitle,
      episode_slug: current.slug,
      episode_title: episode.title,
      poster,
    });
  }, [record, animeSlug, animeTitle, poster, current.slug, episode.title]);

  useEffect(() => {
    const timer = setTimeout(save, RECORD_AFTER_MS);
    return () => clearTimeout(timer);
  }, [save]);

  const toggleTheater = useCallback(() => {
    setIsTheater((value) => !value);
    window.scrollTo({ top: 0 });
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() !== "t" || event.ctrlKey || event.metaKey || event.altKey) return;
      if ((event.target as HTMLElement).closest("input, textarea, select, [contenteditable=true], [role=dialog]")) return;
      if (!window.matchMedia("(min-width: 64rem)").matches) return;
      toggleTheater();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [toggleTheater]);

  return (
    <>
      {/* Kolom luar mengikuti lebar .shell, sedangkan player boleh memenuhi layar di mode teater. */}
      <div className="grid grid-cols-1 gap-y-5 lg:grid-cols-[minmax(1rem,1fr)_minmax(0,calc(var(--shell)-24.5rem))_22.5rem_minmax(1rem,1fr)]">
        <VideoPlayer player={player} title={episode.title} isTheater={isTheater} />

        <div className="min-w-0 space-y-5 px-(--gutter) lg:col-start-2 lg:row-start-2 lg:px-0">
          <div className="flex flex-col justify-between gap-x-6 gap-y-3 xl:flex-row xl:items-start">
            <div className="min-w-0">
              <h1 className="heading text-2xl lg:text-3xl">
                {animeTitle ?? episode.title}
                {animeTitle && <span className="text-muted-foreground"> episode {current.label}</span>}
              </h1>
              <Link
                href={`/anime/${animeSlug}`}
                prefetch={false}
                className="text-primary inline-flex min-h-11 items-center gap-1 font-semibold"
              >
                Lihat info anime
                <ChevronRight className="size-4.5" aria-hidden />
              </Link>
            </div>
            <div className="hidden shrink-0 gap-2 lg:flex">
              <Button
                variant={isTheater ? "soft" : "secondary"}
                size="icon-lg"
                aria-pressed={isTheater}
                aria-label="Mode teater"
                title="Mode teater (T)"
                onClick={toggleTheater}
              >
                <RectangleHorizontal />
              </Button>
              <StepButton href={prevHref} variant="secondary">
                <ChevronLeft />
                Sebelumnya
              </StepButton>
              <StepButton href={nextHref} variant="default">
                Berikutnya
                <ChevronRight />
              </StepButton>
            </div>
          </div>
          <ServerPicker qualities={episode.server?.qualities ?? []} player={player} />
        </div>

        <div
          className={cn(
            "grid content-start gap-4 px-(--gutter) lg:col-start-3 lg:pr-0 lg:pl-6",
            isTheater ? "lg:row-start-2" : "lg:row-span-2 lg:row-start-1 lg:mt-5",
          )}
        >
          <section className="bg-card hidden rounded-3xl p-4 lg:block">
            <h2 className="heading px-1 text-xl">Daftar episode</h2>
            {watchedCount > 0 && (
              <p className="text-muted-foreground px-1 text-[0.9375rem]">
                {watchedCount} dari {episodes.length} sudah ditonton
              </p>
            )}
            <EpisodeGrid
              className="mt-3 max-h-100"
              episodes={episodes}
              animeSlug={animeSlug}
              current={current.slug}
              watched={watched}
            />
          </section>
          <DownloadPanel title="Unduh episode ini" groups={animeDownloads(episode.downloadUrl)} onDownload={save}>
            {anime?.hasBatch && (
              <Button asChild variant="link" className="mt-3 px-0">
                <Link href={`/anime/${animeSlug}#unduh-batch`} prefetch={false}>
                  Unduh semua episode sekaligus
                  <ChevronRight />
                </Link>
              </Button>
            )}
          </DownloadPanel>
        </div>
      </div>

      <div className="shell mt-13 lg:mt-18">
        <CommentSection
          identifier={current.slug}
          page_url={`/watch/${animeSlug}/${current.slug}`}
          prompt={`Gimana episode ${current.label}?`}
        />
      </div>
      <EpisodeBar episodes={episodes} animeSlug={animeSlug} current={current} prevHref={prevHref} nextHref={nextHref} />
    </>
  );
}

function StepButton({
  href,
  variant,
  children,
}: Readonly<{ href: string | null; variant: "default" | "secondary"; children: React.ReactNode }>) {
  if (!href) {
    return (
      <Button variant={variant} size="lg" disabled>
        {children}
      </Button>
    );
  }
  return (
    <Button asChild variant={variant} size="lg">
      <Link href={href} prefetch={false}>
        {children}
      </Link>
    </Button>
  );
}
