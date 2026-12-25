"use client";

import { Play } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useWatchProgress } from "@/components/watchProgress";
import type { Episode } from "@/lib/episodes";

/** Lanjut dari episode terakhir, atau mulai dari yang pertama. */
export default function PlayButton({ episodes, animeSlug }: Readonly<{ episodes: Episode[]; animeSlug: string }>) {
  const { last } = useWatchProgress();
  const resume = episodes.find((episode) => episode.slug === last);
  const target = resume ?? episodes[0];

  if (!target) {
    return (
      <Button size="xl" disabled className="w-full sm:w-auto">
        Belum ada episode
      </Button>
    );
  }
  return (
    <Button asChild size="xl" className="w-full sm:w-auto">
      <Link href={`/watch/${animeSlug}/${target.slug}`} prefetch={false}>
        <Play className="fill-current" />
        {resume ? "Lanjut" : "Mulai"} episode {target.label}
      </Link>
    </Button>
  );
}
