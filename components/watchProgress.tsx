"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import { useWatchHistory } from "@/hooks/useWatchHistory";

type History = ReturnType<typeof useWatchHistory>;

interface Progress {
  watched: ReadonlySet<string>;
  /** Episode yang terakhir ditonton. */
  last?: string;
  record: History["record"];
}

const ProgressContext = createContext<Progress | null>(null);

/** Riwayat satu anime untuk semua komponen di halaman, dengan satu kali muat. */
export function WatchProgressProvider({ animeSlug, children }: Readonly<{ animeSlug: string; children: ReactNode }>) {
  const { items, record } = useWatchHistory(animeSlug);
  const value = useMemo<Progress>(() => {
    const latest = [...items].sort((a, b) => b.updated_at - a.updated_at)[0];
    return { watched: new Set(items.map((item) => item.episode_slug)), last: latest?.episode_slug, record };
  }, [items, record]);
  return <ProgressContext value={value}>{children}</ProgressContext>;
}

export function useWatchProgress(): Progress {
  const progress = useContext(ProgressContext);
  if (!progress) throw new Error("useWatchProgress harus dipakai di dalam WatchProgressProvider");
  return progress;
}
