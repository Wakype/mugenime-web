"use client";

import { ArrowRight, Search, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { suggestAction, type Suggestions } from "@/app/actions";
import SearchPanel, { type FullSearch } from "@/components/search/searchPanel";
import type { FullResults } from "@/lib/fullSearch";
import { MIN_KEYWORD, normalizeKeyword } from "@/lib/search";
import { cn } from "@/lib/utils";

const TYPING_PAUSE_MS = 350;
/** Dihitung sejak sarannya tampil, jadi sekitar satu detik setelah berhenti mengetik. */
const POSTER_PAUSE_MS = 650;
const NOTHING: Suggestions = { anime: [], batch: [], komik: null };
/** Yang sudah pernah diminta tidak diminta lagi selama halaman terbuka. */
const suggestionCache = new Map<string, Suggestions>();
const fullCache = new Map<string, FullResults>();
/** Poster dimuat sendiri sekali saja per kata kunci. Kalau gagal, tombolnya masih ada. */
const autoLoaded = new Set<string>();

async function fetchFull(keyword: string, isAutomatic: boolean): Promise<FullResults | null> {
  const query = new URLSearchParams({ q: keyword, ...(isAutomatic && { auto: "1" }) });
  try {
    const response = await fetch(`/api/search?${query}`);
    return response.ok ? await response.json() : null;
  } catch {
    return null;
  }
}

interface SearchInputProps {
  /** "bar" menampilkan hasil melayang di bawah navbar, "page" di bawah kolomnya. */
  variant?: "bar" | "page";
  autoFocus?: boolean;
  defaultValue?: string;
  /** Jangan tampilkan panel sebelum kata kuncinya berubah, untuk halaman hasil. */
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
  const panelId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState(defaultValue);
  const [isOpen, setIsOpen] = useState(false);
  const [result, setResult] = useState<{ keyword: string; data: Suggestions } | null>(null);
  const [full, setFull] = useState<{ keyword: string; state: FullSearch } | null>(null);

  const isBar = variant === "bar";
  const keyword = normalizeKeyword(query);
  const canSearch = keyword.length >= MIN_KEYWORD;
  const suggestions = suggestionCache.get(keyword) ?? (result?.keyword === keyword ? result.data : null);
  const fullSearch = fullCache.get(keyword) ?? (full?.keyword === keyword ? full.state : "idle");

  useEffect(() => {
    if (!isOpen || keyword.length < MIN_KEYWORD || suggestionCache.has(keyword)) return;
    let current = true;
    const timer = setTimeout(async () => {
      const data = await suggestAction(keyword).catch(() => NOTHING);
      if (data.anime.length || data.komik?.length) suggestionCache.set(keyword, data);
      if (current) setResult({ keyword, data });
    }, TYPING_PAUSE_MS);
    return () => {
      current = false;
      clearTimeout(timer);
    };
  }, [keyword, isOpen]);

  const showPanel = canSearch && isOpen && !(collapsed && keyword === normalizeKeyword(defaultValue));
  // Kata yang tidak cocok dengan judul mana pun biasanya salah ketik, jadi tidak memakai kuota.
  const willLoadPosters =
    showPanel &&
    fullSearch === "idle" &&
    !autoLoaded.has(keyword) &&
    Boolean(suggestions?.anime.length || suggestions?.batch.length);

  const loadFull = async (word: string, isAutomatic: boolean) => {
    setFull({ keyword: word, state: "loading" });
    const data = await fetchFull(word, isAutomatic);
    if (data) fullCache.set(word, data);
    // Yang gagal tanpa diminta cukup mengembalikan tombolnya, tanpa pesan error.
    const state = data ?? (isAutomatic ? "idle" : "failed");
    // Jawaban yang terlambat tidak menimpa kata kunci yang sudah berganti.
    setFull((current) => (current?.keyword === word ? { keyword: word, state } : current));
  };

  useEffect(() => {
    if (!willLoadPosters) return;
    const timer = setTimeout(() => {
      autoLoaded.add(keyword);
      void loadFull(keyword, true);
    }, POSTER_PAUSE_MS);
    return () => clearTimeout(timer);
  }, [willLoadPosters, keyword]);

  useEffect(() => {
    if (!isBar) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setIsOpen(false);
    };
    // "/" langsung membuka pencarian, seperti di banyak situs lain.
    const onShortcut = (event: globalThis.KeyboardEvent) => {
      if (event.key !== "/" || event.ctrlKey || event.metaKey || event.altKey) return;
      if ((event.target as HTMLElement).closest("input, textarea, select, [contenteditable=true], [role=dialog]")) return;
      if (!inputRef.current?.offsetParent) return;
      event.preventDefault();
      inputRef.current.focus();
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onShortcut);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onShortcut);
    };
  }, [isBar]);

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

  /** Panah atas dan bawah berpindah antar-hasil, Escape menutup. */
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === "Escape" && isBar && isOpen) {
      event.stopPropagation();
      setIsOpen(false);
      return inputRef.current?.focus();
    }
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    const items = [...(rootRef.current?.querySelectorAll<HTMLElement>("[data-suggestion]") ?? [])];
    if (!items.length) return;
    event.preventDefault();
    const index = items.indexOf(document.activeElement as HTMLElement);
    const next = index + (event.key === "ArrowDown" ? 1 : -1);
    if (next < 0) inputRef.current?.focus();
    else items[Math.min(next, items.length - 1)].focus();
  };

  return (
    // Panel "bar" menempel ke navbar, jadi pembungkus ini sengaja tidak relative.
    <div ref={rootRef} onKeyDown={onKeyDown} className={cn(!isBar && "flex flex-col", className)}>
      <form onSubmit={submit} role="search" className="relative shrink-0">
        <Search
          className={cn(
            "pointer-events-none absolute top-1/2 left-4 size-4.5 -translate-y-1/2",
            isOpen && canSearch ? "text-primary" : "text-muted-foreground",
          )}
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
          aria-controls={showPanel ? panelId : undefined}
          onChange={(event) => {
            setQuery(event.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          className={cn(
            "placeholder:text-muted-foreground peer w-full pl-11 text-base transition-colors [&::-webkit-search-cancel-button]:hidden",
            query ? "pr-24" : "pr-11",
            isBar ? "bg-veil focus:bg-background h-12 rounded-full" : "bg-card h-13 rounded-2xl",
          )}
        />
        {query ? (
          <span className="absolute inset-y-0 right-0.5 flex items-center">
            <button
              type="button"
              aria-label="Hapus pencarian"
              onClick={() => {
                setQuery("");
                inputRef.current?.focus();
              }}
              className="text-muted-foreground hover:text-foreground grid size-11 place-items-center rounded-full"
            >
              <X className="size-4.5" aria-hidden />
            </button>
            <button
              type="submit"
              aria-label="Cari"
              disabled={!canSearch}
              className={cn(
                "bg-primary text-primary-foreground hover:bg-primary/88 grid size-11 place-items-center transition-colors disabled:opacity-40",
                isBar ? "rounded-full" : "rounded-xl",
              )}
            >
              <ArrowRight className="size-5" aria-hidden />
            </button>
          </span>
        ) : isBar ? (
          <kbd
            aria-hidden
            className="text-muted-foreground bg-veil pointer-events-none absolute top-1/2 right-3 grid size-6 -translate-y-1/2 place-items-center rounded-md font-sans text-sm font-semibold peer-focus:hidden"
          >
            /
          </kbd>
        ) : null}
      </form>

      {!isBar && !collapsed && !canSearch && (
        <p className="text-muted-foreground mt-4 px-1">Ketik minimal {MIN_KEYWORD} huruf untuk melihat hasil.</p>
      )}

      {showPanel && (
        <SearchPanel
          id={panelId}
          query={query.trim()}
          suggestions={suggestions}
          fullSearch={willLoadPosters ? "loading" : fullSearch}
          onSearchAll={() => void loadFull(keyword, false)}
          onNavigate={leave}
          variant={variant}
        />
      )}
    </div>
  );
}
