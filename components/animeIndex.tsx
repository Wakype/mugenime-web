"use client";

import { Search, SearchX, X } from "lucide-react";
import Link from "next/link";
import { useDeferredValue, useMemo, useState } from "react";
import EmptyState from "@/components/emptyState";
import { Input } from "@/components/ui/input";
import type { AnimeListGroup } from "@/lib/types";

/** Semua judul menurut abjad, dengan saringan yang bekerja tanpa request baru. */
export default function AnimeIndex({ groups }: Readonly<{ groups: AnimeListGroup[] }>) {
  const [query, setQuery] = useState("");
  const keyword = useDeferredValue(query.trim().toLowerCase());
  const visible = useMemo(() => {
    if (!keyword) return groups;
    return groups
      .map((group) => ({
        ...group,
        animeList: group.animeList.filter((anime) => anime.title.toLowerCase().includes(keyword)),
      }))
      .filter((group) => group.animeList.length > 0);
  }, [groups, keyword]);

  return (
    <>
      <div className="bg-background/90 sticky top-(--header) z-20 -mx-4 space-y-2.5 px-4 py-3 backdrop-blur-lg sm:-mx-8 sm:px-8">
        <div className="relative max-w-md">
          <Search
            className="text-muted-foreground pointer-events-none absolute top-1/2 left-4 size-4.5 -translate-y-1/2"
            aria-hidden
          />
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Saring judul"
            aria-label="Saring judul"
            className="pr-11 pl-11"
          />
          {query && (
            <button
              type="button"
              aria-label="Hapus saringan"
              onClick={() => setQuery("")}
              className="text-muted-foreground hover:text-foreground absolute top-1/2 right-0 grid size-11 -translate-y-1/2 place-items-center"
            >
              <X className="size-4.5" aria-hidden />
            </button>
          )}
        </div>
        <nav aria-label="Loncat ke huruf" className="no-scrollbar -mx-4 flex overflow-x-auto px-3 sm:mx-0 sm:px-0 lg:flex-wrap">
          {visible.map((group) => (
            <a
              key={group.startWith}
              href={`#section-${group.startWith}`}
              className="text-muted-foreground hover:bg-accent hover:text-foreground grid size-11 shrink-0 place-items-center rounded-full font-semibold transition-colors"
            >
              {group.startWith}
            </a>
          ))}
        </nav>
      </div>

      {visible.length === 0 ? (
        <EmptyState
          className="mt-6"
          icon={SearchX}
          title="Tidak ada judul yang cocok"
          description="Coba kata yang lebih pendek, atau judul Jepangnya."
        />
      ) : (
        visible.map((group) => (
          <section
            key={group.startWith}
            id={`section-${group.startWith}`}
            className="scroll-mt-[calc(var(--header)+8rem)] border-b py-7 [contain-intrinsic-size:auto_24rem] [content-visibility:auto] last:border-0 lg:grid lg:grid-cols-[7rem_minmax(0,1fr)]"
          >
            <h2 className="heading text-primary mb-2 text-4xl font-black lg:text-6xl">{group.startWith}</h2>
            <ul className="grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
              {group.animeList.map((anime) => (
                <li key={anime.animeId} className="min-w-0">
                  <Link
                    href={`/anime/${anime.animeId}`}
                    prefetch={false}
                    className="hover:text-primary flex min-h-11 items-center py-1.5 leading-snug font-medium transition-colors"
                  >
                    {anime.title}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))
      )}
    </>
  );
}
