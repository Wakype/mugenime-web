"use client";

import { ChevronLeft, ChevronRight, ChevronUp } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import EpisodeGrid from "@/components/episodeGrid";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { useWatchProgress } from "@/components/watchProgress";
import type { Episode } from "@/lib/episodes";

interface EpisodeBarProps {
  episodes: Episode[];
  animeSlug: string;
  current: Episode;
  prevHref: string | null;
  nextHref: string | null;
}

/** Pindah episode dengan satu jempol di mobile. */
export default function EpisodeBar({ episodes, animeSlug, current, prevHref, nextHref }: Readonly<EpisodeBarProps>) {
  const { watched } = useWatchProgress();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <nav
      data-bottom-bar
      aria-label="Pindah episode"
      className="bg-background/95 fixed inset-x-0 bottom-0 z-40 flex items-center gap-2 border-t px-3 pt-2.5 pb-[calc(0.625rem+env(safe-area-inset-bottom))] backdrop-blur-lg lg:hidden"
    >
      <Step href={prevHref} label="Episode sebelumnya">
        <ChevronLeft />
      </Step>
      <Button
        variant="secondary"
        size="lg"
        aria-haspopup="dialog"
        onClick={() => setIsOpen(true)}
        className="min-w-0 flex-1"
      >
        <span className="truncate">
          Episode {current.label}
          {episodes.length > 1 && ` dari ${episodes.length}`}
        </span>
        <ChevronUp />
      </Button>
      <Step href={nextHref} label="Episode berikutnya">
        <ChevronRight />
      </Step>
      <Sheet open={isOpen} onOpenChange={setIsOpen}>
        <SheetContent side="bottom" aria-describedby={undefined} className="bg-card">
          <SheetTitle className="px-4 pt-5">Daftar episode</SheetTitle>
          <div className="flex min-h-0 flex-col px-3 pb-4">
            <EpisodeGrid
              episodes={episodes}
              animeSlug={animeSlug}
              current={current.slug}
              watched={watched}
              onNavigate={() => setIsOpen(false)}
            />
          </div>
        </SheetContent>
      </Sheet>
    </nav>
  );
}

function Step({ href, label, children }: Readonly<{ href: string | null; label: string; children: React.ReactNode }>) {
  if (!href) {
    return (
      <Button variant="ghost" size="icon-lg" disabled aria-label={label}>
        {children}
      </Button>
    );
  }
  return (
    <Button asChild variant="ghost" size="icon-lg" className="text-foreground">
      <Link href={href} prefetch={false} aria-label={label}>
        {children}
      </Link>
    </Button>
  );
}
