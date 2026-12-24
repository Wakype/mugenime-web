"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import type { Genre } from "@/lib/types";

/** Pilihan genre. Di mobile satu baris yang bisa digeser, di desktop semuanya terlihat. */
export default function GenreChips({ genres, current }: Readonly<{ genres: Genre[]; current: string }>) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const row = ref.current;
    const active = row?.querySelector<HTMLElement>("[aria-current]");
    if (row && active) row.scrollLeft = active.offsetLeft - (row.clientWidth - active.offsetWidth) / 2;
  }, [current]);

  return (
    <nav
      ref={ref}
      aria-label="Pilih genre"
      className="no-scrollbar relative -mx-4 mb-7 flex gap-2 overflow-x-auto px-4 py-1 sm:-mx-8 sm:px-8 lg:mx-0 lg:flex-wrap lg:overflow-visible lg:px-0"
    >
      {genres.map((genre) => (
        <Link
          key={genre.genreId}
          href={`/genre-anime/${genre.genreId}`}
          prefetch={false}
          aria-current={genre.genreId === current ? "page" : undefined}
          className="bg-card hover:bg-accent aria-[current=page]:bg-primary aria-[current=page]:text-primary-foreground inline-flex min-h-11 shrink-0 items-center rounded-full px-4 text-[0.9375rem] font-semibold transition-colors"
        >
          {genre.title}
        </Link>
      ))}
    </nav>
  );
}
