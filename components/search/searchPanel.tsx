"use client";

import { ArrowRight, BookOpen, ImageDown, Layers, Loader2, Play, SearchX, Tv, type LucideIcon } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import type { Suggestions } from "@/app/actions";
import Poster from "@/components/poster";
import Score from "@/components/score";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { FullResults } from "@/lib/fullSearch";
import type { SearchHit } from "@/lib/titleBook";
import { cn } from "@/lib/utils";

/** Hasil lengkap: belum diminta, sedang diminta, gagal, atau isinya. */
export type FullSearch = "idle" | "loading" | "failed" | FullResults;

interface SearchPanelProps {
  id: string;
  query: string;
  suggestions: Suggestions | null;
  fullSearch: FullSearch;
  onSearchAll: () => void;
  onNavigate: () => void;
  /** "bar" melayang di bawah navbar, "page" menyatu dengan halaman atau dialog. */
  variant: "bar" | "page";
}

export default function SearchPanel({
  id,
  query,
  suggestions,
  fullSearch,
  onSearchAll,
  onNavigate,
  variant,
}: Readonly<SearchPanelProps>) {
  const full = typeof fullSearch === "object" ? fullSearch : null;
  // Pencarian API kadang melewatkan judul yang ada di daftar A–Z, jadi yang kosong tidak menimpa saran.
  const anime = full?.anime.length ? full.anime : (suggestions?.anime ?? []);
  const batch = full?.batch ?? suggestions?.batch ?? [];
  const komik = suggestions?.komik ?? [];
  const isKomikDown = suggestions !== null && suggestions.komik === null;
  const total = anime.length + batch.length + komik.length;
  const isBar = variant === "bar";
  const isWaiting = fullSearch === "loading";

  const rows = (hits: SearchHit[], base: string, icon: LucideIcon, isWide = false) =>
    hits.map((hit) => (
      <HitRow
        key={hit.slug}
        hit={hit}
        href={`${base}/${hit.slug}`}
        query={query}
        icon={icon}
        isWide={isWide}
        isWaiting={isWaiting}
        onClick={onNavigate}
      />
    ));

  return (
    <div
      id={id}
      className={cn(
        "flex flex-col",
        isBar
          ? "bg-popover shadow-float animate-in fade-in slide-in-from-top-2 absolute top-full right-(--gutter) mt-1 max-h-[min(46rem,calc(100dvh-var(--header)-1.5rem))] w-[min(66rem,calc(100%-2*var(--gutter)))] overflow-hidden rounded-3xl border duration-200"
          : "mt-3 min-h-0 flex-1",
      )}
    >
      <div className={cn("flex shrink-0 flex-wrap items-center justify-between gap-x-4 gap-y-2", isBar ? "border-b px-5 py-3" : "px-1 pb-3")}>
        <p role="status" className="flex min-w-0 items-center gap-2.5">
          <span className="min-w-0 truncate">
            <span className="text-muted-foreground">Hasil untuk</span> <b className="font-semibold">“{query}”</b>
          </span>
          {suggestions ? (
            <Badge variant="soft" className="rounded-full px-2.5 tabular-nums">
              {total} judul
            </Badge>
          ) : (
            <Loader2 className="text-primary size-5 shrink-0 animate-spin" aria-label="Mencari" />
          )}
        </p>
        {suggestions && !full && (
          <Button
            type="button"
            variant="soft"
            data-suggestion
            onClick={onSearchAll}
            disabled={isWaiting}
            className="max-sm:w-full"
          >
            {isWaiting ? <Loader2 className="animate-spin" /> : <ImageDown />}
            {isWaiting ? "Memuat poster…" : "Muat poster dan batch"}
          </Button>
        )}
      </div>
      {fullSearch === "failed" && (
        <p role="alert" className={cn("bg-muted shrink-0 text-[0.9375rem]", isBar ? "px-5 py-2.5" : "mb-3 rounded-2xl p-3.5")}>
          Server datanya sedang sibuk, jadi poster belum bisa dimuat. Coba lagi beberapa menit lagi.
        </p>
      )}

      <div
        className={cn(
          "min-h-0 flex-1",
          isBar
            ? cn("grid divide-x", isKomikDown ? "grid-cols-2" : "grid-cols-3")
            : "custom-scrollbar space-y-6 overflow-y-auto overscroll-contain",
        )}
      >
        <Column icon={Tv} title="Anime" count={anime.length} isLoading={!suggestions} isBar={isBar}>
          {anime.length ? rows(anime, "/anime", Tv) : <Empty>Tidak ada anime yang cocok.</Empty>}
        </Column>
        <Column icon={Layers} title="Batch dan movie" count={batch.length} isLoading={!suggestions || (isWaiting && !batch.length)} isBar={isBar}>
          {batch.length ? (
            rows(batch, "/batch-anime", Layers, true)
          ) : (
            <Empty>{full ? "Tidak ada batch yang cocok." : "Tekan “Muat poster dan batch” untuk mencari di sini."}</Empty>
          )}
        </Column>
        {!isKomikDown && (
          <Column icon={BookOpen} title="Komik" count={komik.length} isLoading={!suggestions} isBar={isBar}>
            {komik.length ? rows(komik, "/komik", BookOpen) : <Empty>Tidak ada komik yang cocok.</Empty>}
          </Column>
        )}
      </div>

      <div className={cn("flex shrink-0 items-center gap-4", isBar ? "border-t pr-2.5 pl-5" : "mt-3 flex-col gap-2")}>
        {isKomikDown && (
          <p className="text-muted-foreground flex items-center gap-2 text-[0.9375rem]">
            <BookOpen className="size-4.5 shrink-0" aria-hidden />
            Komik sedang dalam perbaikan.
          </p>
        )}
        <Link
          href={`/search?q=${encodeURIComponent(query)}`}
          prefetch={false}
          data-suggestion
          onClick={onNavigate}
          className={cn(
            "text-primary group flex min-h-13 min-w-0 items-center justify-center gap-2 px-3 font-semibold",
            isBar ? "ml-auto" : "bg-tint w-full rounded-2xl",
          )}
        >
          <span className="min-w-0 truncate">Lihat hasil lengkap untuk “{query}”</span>
          <ArrowRight className="size-4.5 shrink-0 transition-transform group-hover:translate-x-1" aria-hidden />
        </Link>
      </div>
    </div>
  );
}

function Column({
  icon: Icon,
  title,
  count,
  isLoading,
  isBar,
  children,
}: Readonly<{
  icon: LucideIcon;
  title: string;
  count: number;
  isLoading: boolean;
  isBar: boolean;
  children: ReactNode;
}>) {
  return (
    <section aria-label={title} className={cn("min-w-0", isBar && "flex min-h-0 flex-col")}>
      <h3 className={cn("flex shrink-0 items-center gap-2 text-base font-bold", isBar ? "px-5 pt-4 pb-1.5" : "px-1 pb-1")}>
        <Icon className="text-primary size-4.5" aria-hidden />
        <span className="flex-1">{title}</span>
        {!isLoading && <span className="text-muted-foreground font-sans text-sm font-semibold tabular-nums">{count}</span>}
      </h3>
      <div className={cn(isBar && "custom-scrollbar min-h-0 flex-1 overflow-y-auto overscroll-contain px-2.5 pb-2.5")}>
        {isLoading ? <LoadingRows /> : children}
      </div>
    </section>
  );
}

const Empty = ({ children }: Readonly<{ children: ReactNode }>) => (
  <div className="text-muted-foreground flex items-center gap-3.5 p-2.5 text-[0.9375rem]">
    <span className="bg-muted grid size-12 shrink-0 place-items-center rounded-xl">
      <SearchX className="size-5.5" aria-hidden />
    </span>
    <p>{children}</p>
  </div>
);

const LoadingRows = () => (
  <div aria-hidden className="animate-pulse">
    {[0, 1, 2, 3].map((row) => (
      <div key={row} className="flex items-center gap-4 p-2.5">
        <span className="bg-muted h-21 w-15 shrink-0 rounded-xl" />
        <span className="flex-1 space-y-2.5">
          <span className="bg-muted block h-4 w-4/5 rounded" />
          <span className="bg-muted block h-3.5 w-2/5 rounded" />
          <span className="bg-muted block h-3.5 w-3/5 rounded" />
        </span>
      </div>
    ))}
  </div>
);

interface HitRowProps {
  hit: SearchHit;
  href: string;
  query: string;
  icon: LucideIcon;
  isWide: boolean;
  /** Posternya sedang diambil. */
  isWaiting: boolean;
  onClick: () => void;
}

function HitRow({ hit, href, query, icon: Icon, isWide, isWaiting, onClick }: Readonly<HitRowProps>) {
  const frame = isWide ? "aspect-video w-26" : "w-15";
  return (
    <Link
      href={href}
      prefetch={false}
      data-suggestion
      onClick={onClick}
      className={cn(
        "group hover:bg-accent focus-visible:bg-accent flex gap-4 rounded-2xl p-2.5 transition-colors",
        hit.genres || hit.score ? "items-start" : "items-center",
      )}
    >
      <span className="relative shrink-0">
        {hit.poster ? (
          <Poster src={hit.poster} className={frame} />
        ) : (
          <span
            className={cn(
              "bg-tint text-primary grid place-items-center rounded-xl",
              frame,
              !isWide && "aspect-[225/318]",
              isWaiting && "animate-pulse",
            )}
          >
            <Icon className="size-6" aria-hidden />
          </span>
        )}
        <span
          aria-hidden
          className="bg-primary text-primary-foreground absolute right-1 bottom-1 grid size-6 scale-75 place-items-center rounded-full opacity-0 transition group-hover:scale-100 group-hover:opacity-100 group-focus-visible:scale-100 group-focus-visible:opacity-100"
        >
          <Play className="size-3 fill-current" />
        </span>
      </span>
      <span className="min-w-0 flex-1 space-y-1.5">
        <span className="line-clamp-2 leading-snug font-semibold">
          <Highlight text={hit.title} query={query} />
        </span>
        {(hit.score || hit.label || hit.extra) && (
          <span className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
            <Score value={hit.score} />
            {hit.isBluray && <Badge>BD</Badge>}
            {hit.label && (
              <Badge variant="soft" className="capitalize">
                {hit.label}
              </Badge>
            )}
            {hit.extra && <span className="font-medium">{hit.extra}</span>}
          </span>
        )}
        {hit.genres && <span className="text-muted-foreground line-clamp-2 text-sm leading-snug">{hit.genres}</span>}
      </span>
    </Link>
  );
}

/** Tandai bagian judul yang sama dengan kata kunci. */
function Highlight({ text, query }: Readonly<{ text: string; query: string }>) {
  const start = text.toLowerCase().indexOf(query.toLowerCase());
  if (start < 0) return text;
  const end = start + query.length;
  return (
    <>
      {text.slice(0, start)}
      <mark className="text-primary bg-transparent">{text.slice(start, end)}</mark>
      {text.slice(end)}
    </>
  );
}
