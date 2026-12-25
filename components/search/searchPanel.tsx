"use client";

import { ArrowRight, BookOpen, Layers, Loader2, Search, Star, Tv, type LucideIcon } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import type { FullResults, Suggestions } from "@/app/actions";
import Poster from "@/components/poster";
import { Button } from "@/components/ui/button";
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
  const total = anime.length + batch.length + (suggestions?.komik?.length ?? 0);
  const isBar = variant === "bar";
  const rows = (hits: SearchHit[], base: string, isWide = false) =>
    hits.map((hit) => <HitRow key={hit.slug} hit={hit} href={`${base}/${hit.slug}`} isWide={isWide} onClick={onNavigate} />);

  return (
    <div
      id={id}
      className={cn(
        "flex flex-col",
        isBar
          ? "bg-popover shadow-float animate-in fade-in slide-in-from-top-2 absolute top-full right-(--gutter) mt-1 max-h-[min(42rem,calc(100dvh-var(--header)-1.5rem))] w-[min(62rem,calc(100%-2*var(--gutter)))] overflow-hidden rounded-3xl border duration-200"
          : "mt-3 min-h-0 flex-1",
      )}
    >
      <p role="status" className={cn("flex items-center justify-between gap-4", isBar ? "border-b px-5 py-3.5" : "px-1 pb-2")}>
        <span className="min-w-0 truncate">
          <span className="text-muted-foreground">Hasil untuk</span> <b className="font-semibold">“{query}”</b>
        </span>
        {suggestions ? (
          <span className="bg-tint text-primary shrink-0 rounded-full px-3 py-0.5 text-sm font-semibold tabular-nums">
            {total} judul
          </span>
        ) : (
          <Loader2 className="text-primary size-5 shrink-0 animate-spin" aria-label="Mencari" />
        )}
      </p>

      <div
        className={cn(
          "min-h-0 flex-1",
          isBar ? "grid grid-cols-3 divide-x" : "custom-scrollbar space-y-5 overflow-y-auto overscroll-contain",
        )}
      >
        <Column icon={Tv} title="Anime" count={anime.length} isLoading={!suggestions} isBar={isBar}>
          {anime.length ? rows(anime, "/anime") : <Note>Tidak ada judul yang cocok.</Note>}
        </Column>

        <Column icon={Layers} title="Batch dan movie" count={batch.length} isLoading={!suggestions} isBar={isBar}>
          {rows(batch, "/batch-anime", true)}
          {full ? (
            batch.length === 0 && <Note>Tidak ada batch yang cocok.</Note>
          ) : (
            <div className="p-2.5">
              {fullSearch === "failed" && (
                <p className="text-muted-foreground mb-2.5 text-[0.9375rem]">Pencarian belum berhasil. Coba lagi sebentar lagi.</p>
              )}
              <Button
                type="button"
                variant="soft"
                data-suggestion
                onClick={onSearchAll}
                disabled={fullSearch === "loading"}
                className="w-full"
              >
                {fullSearch === "loading" ? <Loader2 className="animate-spin" /> : <Search />}
                Cari di semua batch
              </Button>
            </div>
          )}
        </Column>

        <Column icon={BookOpen} title="Komik" count={suggestions?.komik?.length} isLoading={!suggestions} isBar={isBar}>
          {suggestions?.komik?.length ? (
            rows(suggestions.komik, "/komik")
          ) : (
            <Note>
              {suggestions && !suggestions.komik ? "Komik sedang dalam perbaikan." : "Tidak ada komik yang cocok."}
            </Note>
          )}
        </Column>
      </div>

      <Link
        href={`/search?q=${encodeURIComponent(query)}`}
        prefetch={false}
        data-suggestion
        onClick={onNavigate}
        className={cn(
          "text-primary group flex min-h-13 shrink-0 items-center justify-center gap-2 px-5 font-semibold transition-colors",
          isBar ? "hover:bg-accent border-t" : "bg-tint mt-3 rounded-2xl",
        )}
      >
        <span className="min-w-0 truncate">Lihat hasil lengkap untuk “{query}”</span>
        <ArrowRight className="size-4.5 shrink-0 transition-transform group-hover:translate-x-1" aria-hidden />
      </Link>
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
  count?: number;
  isLoading: boolean;
  isBar: boolean;
  children: ReactNode;
}>) {
  return (
    <section aria-label={title} className={cn("min-w-0", isBar && "flex min-h-0 flex-col")}>
      <h3 className={cn("flex shrink-0 items-center gap-2 text-base font-bold", isBar ? "px-5 pt-4 pb-1.5" : "px-1 pb-1")}>
        <Icon className="text-primary size-4.5" aria-hidden />
        <span className="flex-1">{title}</span>
        {count ? <span className="text-muted-foreground font-sans text-sm font-semibold tabular-nums">{count}</span> : null}
      </h3>
      <div className={cn(isBar && "custom-scrollbar min-h-0 flex-1 overflow-y-auto overscroll-contain px-2.5 pb-2.5")}>
        {isLoading ? <LoadingRows /> : children}
      </div>
    </section>
  );
}

const Note = ({ children }: Readonly<{ children: ReactNode }>) => (
  <p className="text-muted-foreground px-2.5 py-3 text-[0.9375rem]">{children}</p>
);

const LoadingRows = () => (
  <div aria-hidden className="animate-pulse">
    {[0, 1, 2, 3].map((row) => (
      <div key={row} className="flex items-center gap-3.5 p-2.5">
        <span className="bg-muted h-17 w-12 shrink-0 rounded-lg" />
        <span className="flex-1 space-y-2">
          <span className="bg-muted block h-4 w-4/5 rounded" />
          <span className="bg-muted block h-3.5 w-2/5 rounded" />
        </span>
      </div>
    ))}
  </div>
);

function HitRow({
  hit,
  href,
  isWide,
  onClick,
}: Readonly<{ hit: SearchHit; href: string; isWide: boolean; onClick: () => void }>) {
  const frame = isWide ? "aspect-video w-19 rounded-lg" : "w-12 rounded-lg";
  return (
    <Link
      href={href}
      prefetch={false}
      data-suggestion
      onClick={onClick}
      className="group hover:bg-accent focus-visible:bg-accent flex items-center gap-3.5 rounded-2xl p-2.5 transition-colors"
    >
      {hit.poster ? (
        <Poster src={hit.poster} className={cn("shrink-0", frame)} />
      ) : (
        <span
          aria-hidden
          className={cn(
            "bg-tint text-primary font-heading grid shrink-0 place-items-center text-xl font-extrabold",
            frame,
            !isWide && "aspect-[225/318]",
          )}
        >
          {[...hit.title][0]}
        </span>
      )}
      <span className="min-w-0 flex-1">
        <span className="group-hover:text-primary line-clamp-2 leading-snug font-semibold transition-colors">{hit.title}</span>
        {(hit.score || hit.label) && (
          <span className="mt-1 flex flex-wrap items-center gap-x-2.5 text-sm font-semibold">
            {hit.score && (
              <span className="inline-flex items-center gap-1">
                <Star className="text-star size-3.5 fill-current" aria-hidden />
                <span className="sr-only">Skor </span>
                {hit.score}
              </span>
            )}
            {hit.label && <span className="text-primary capitalize">{hit.label}</span>}
          </span>
        )}
        {hit.detail && <span className="text-muted-foreground mt-0.5 line-clamp-1 text-sm">{hit.detail}</span>}
      </span>
    </Link>
  );
}
