"use client";

import { ArrowRight, BookOpen, Loader2, Search, Tv, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { suggestAction, type Suggestions } from "@/app/actions";
import Poster from "@/components/poster";
import { normalizeKeyword } from "@/lib/search";
import { cn } from "@/lib/utils";

const MIN_LENGTH = 3;
const TYPING_PAUSE_MS = 350;
/** Saran yang sudah pernah diminta tidak diminta lagi selama halaman terbuka. */
const cache = new Map<string, Suggestions>();

interface SearchInputProps {
  /** "bar" menampilkan saran melayang, "page" menampilkannya di bawah kolom. */
  variant?: "bar" | "page";
  autoFocus?: boolean;
  defaultValue?: string;
  /** Sembunyikan petunjuk awal, untuk halaman yang sudah menampilkan hasil. */
  collapsed?: boolean;
  onNavigate?: () => void;
  className?: string;
}

export default function SearchInput({
  variant = "bar",
  autoFocus,
  defaultValue = "",
  collapsed,
  onNavigate,
  className,
}: Readonly<SearchInputProps>) {
  const router = useRouter();
  const listId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState(defaultValue);
  const [isOpen, setIsOpen] = useState(false);
  const [result, setResult] = useState<{ keyword: string; data: Suggestions } | null>(null);

  const keyword = normalizeKeyword(query);
  const canSearch = keyword.length >= MIN_LENGTH;
  const suggestions = cache.get(keyword) ?? (result?.keyword === keyword ? result.data : null);
  const isLoading = canSearch && isOpen && !suggestions;

  useEffect(() => {
    if (!isOpen || keyword.length < MIN_LENGTH || cache.has(keyword)) return;
    let current = true;
    const timer = setTimeout(async () => {
      const data = await suggestAction(keyword).catch(() => ({ anime: [], komik: [] }));
      if (data.anime.length || data.komik.length) cache.set(keyword, data);
      if (current) setResult({ keyword, data });
    }, TYPING_PAUSE_MS);
    return () => {
      current = false;
      clearTimeout(timer);
    };
  }, [keyword, isOpen]);

  useEffect(() => {
    if (!isOpen || variant === "page") return;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setIsOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [isOpen, variant]);

  const leave = () => {
    setIsOpen(false);
    onNavigate?.();
  };
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!canSearch) return;
    leave();
    inputRef.current?.blur();
    router.push(`/search?q=${encodeURIComponent(query.trim())}`);
  };

  /** Panah atas dan bawah berpindah antar-saran, Escape menutup. */
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === "Escape" && variant === "bar" && isOpen) {
      event.stopPropagation();
      setIsOpen(false);
      return inputRef.current?.focus();
    }
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    const links = [...(rootRef.current?.querySelectorAll<HTMLElement>("[data-suggestion]") ?? [])];
    if (!links.length) return;
    event.preventDefault();
    const index = links.indexOf(document.activeElement as HTMLElement);
    const next = index + (event.key === "ArrowDown" ? 1 : -1);
    if (next < 0) inputRef.current?.focus();
    else links[Math.min(next, links.length - 1)].focus();
  };

  const showPanel = canSearch && isOpen && !(collapsed && keyword === normalizeKeyword(defaultValue));

  return (
    <div ref={rootRef} onKeyDown={onKeyDown} className={cn("relative", variant === "page" && "flex flex-col", className)}>
      <form onSubmit={submit} role="search" className="relative shrink-0">
        <Search
          className="text-muted-foreground pointer-events-none absolute top-1/2 left-4 size-4.5 -translate-y-1/2"
          aria-hidden
        />
        <input
          ref={inputRef}
          type="search"
          enterKeyHint="search"
          autoComplete="off"
          autoFocus={autoFocus}
          value={query}
          placeholder="Cari anime atau komik"
          aria-label="Cari anime atau komik"
          aria-controls={showPanel ? listId : undefined}
          onChange={(event) => {
            setQuery(event.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          className={cn(
            "placeholder:text-muted-foreground w-full pr-11 pl-11 text-base [&::-webkit-search-cancel-button]:hidden",
            variant === "bar" ? "bg-veil h-11 rounded-full" : "bg-card h-13 rounded-2xl",
          )}
        />
        {query && (
          <button
            type="button"
            aria-label="Hapus pencarian"
            onClick={() => {
              setQuery("");
              inputRef.current?.focus();
            }}
            className="text-muted-foreground hover:text-foreground absolute top-1/2 right-0 grid size-11 -translate-y-1/2 place-items-center rounded-full"
          >
            <X className="size-4.5" aria-hidden />
          </button>
        )}
      </form>

      {variant === "page" && !collapsed && !canSearch && (
        <p className="text-muted-foreground mt-4 px-1">Ketik minimal {MIN_LENGTH} huruf untuk melihat saran.</p>
      )}

      {showPanel && (
        <div
          id={listId}
          className={cn(
            variant === "bar"
              ? "bg-popover shadow-float absolute top-full right-0 mt-2.5 w-104 overflow-hidden rounded-3xl border"
              : "mt-3 flex min-h-0 flex-1 flex-col",
          )}
        >
          <div
            className={cn(
              "custom-scrollbar overflow-y-auto overscroll-contain",
              variant === "bar" ? "max-h-[min(32rem,70vh)] p-2" : "min-h-0 flex-1",
            )}
          >
            {isLoading ? (
              <p className="text-muted-foreground flex items-center gap-2.5 p-3" role="status">
                <Loader2 className="size-4.5 animate-spin" aria-hidden />
                Mencari judul…
              </p>
            ) : (
              <SuggestionList suggestions={suggestions} onNavigate={leave} />
            )}
          </div>
          <Link
            href={`/search?q=${encodeURIComponent(query.trim())}`}
            prefetch={false}
            data-suggestion
            onClick={leave}
            className={cn(
              "text-primary flex min-h-13 shrink-0 items-center gap-2 px-5 font-semibold",
              variant === "bar" ? "hover:bg-accent border-t" : "bg-tint mt-3 rounded-2xl",
            )}
          >
            <span className="min-w-0 flex-1 truncate">Cari “{query.trim()}” di semua koleksi</span>
            <ArrowRight className="size-4.5 shrink-0" aria-hidden />
          </Link>
        </div>
      )}
    </div>
  );
}

function SuggestionList({
  suggestions,
  onNavigate,
}: Readonly<{ suggestions: Suggestions | null; onNavigate: () => void }>) {
  if (!suggestions?.anime.length && !suggestions?.komik.length) {
    return (
      <p className="text-muted-foreground p-3" role="status">
        Belum ada judul yang cocok. Coba kata kunci lain, atau cari di semua koleksi.
      </p>
    );
  }

  const row = "hover:bg-accent focus-visible:bg-accent flex min-h-12 items-center gap-3 rounded-xl px-3 py-1.5 font-medium";
  return (
    <>
      {suggestions.anime.length > 0 && (
        <section>
          <h3 className="text-muted-foreground px-3 pt-2 pb-1 font-sans text-sm font-semibold">Anime</h3>
          {suggestions.anime.map((anime) => (
            <Link
              key={anime.slug}
              href={`/anime/${anime.slug}`}
              prefetch={false}
              data-suggestion
              onClick={onNavigate}
              className={row}
            >
              <Tv className="text-muted-foreground size-4.5 shrink-0" aria-hidden />
              <span className="line-clamp-2">{anime.title}</span>
            </Link>
          ))}
        </section>
      )}
      {suggestions.komik.length > 0 && (
        <section>
          <h3 className="text-muted-foreground px-3 pt-3 pb-1 font-sans text-sm font-semibold">Komik</h3>
          {suggestions.komik.map((komik) => (
            <Link
              key={komik.slug}
              href={`/komik/${komik.slug}`}
              prefetch={false}
              data-suggestion
              onClick={onNavigate}
              className={row}
            >
              {komik.cover ? (
                <Poster src={komik.cover} className="w-9 rounded-md" />
              ) : (
                <BookOpen className="text-muted-foreground size-4.5 shrink-0" aria-hidden />
              )}
              <span className="line-clamp-2">{komik.title}</span>
            </Link>
          ))}
        </section>
      )}
    </>
  );
}
