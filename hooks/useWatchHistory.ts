"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useAuth } from "@/context/auth-context";
import { useStoreReady } from "@/hooks/useStoreReady";
import { useStore, type HistoryItem } from "@/lib/store";
import { createClient } from "@/utils/supabase/client";

const TABLE = "watch_history";

interface Remote {
  key: string;
  items: HistoryItem[];
  failed: boolean;
}

/**
 * Riwayat tontonan dari dua tempat: Supabase untuk yang sudah masuk, dan
 * localStorage untuk tamu. Komponen tidak perlu tahu yang mana.
 * Isi animeSlug untuk memuat riwayat satu anime saja.
 */
export function useWatchHistory(animeSlug?: string) {
  const { user, isAuthLoading } = useAuth();
  const userId = user?.id;
  const key = `${userId}/${animeSlug ?? ""}`;
  const storeReady = useStoreReady();
  const local = useStore((state) => state.watchHistory);
  const addLocal = useStore((state) => state.addToHistory);
  const removeLocal = useStore((state) => state.removeAnimeHistory);
  const clearLocal = useStore((state) => state.clearHistory);
  const cleanupLocal = useStore((state) => state.cleanupOldHistory);
  const [remote, setRemote] = useState<Remote | null>(null);

  useEffect(() => {
    if (!userId) return;
    let current = true;
    let query = createClient().from(TABLE).select("*").eq("user_id", userId);
    if (animeSlug) query = query.eq("anime_slug", animeSlug);
    query
      .order("updated_at", { ascending: false })
      .then(({ data, error }) => {
        if (!current) return;
        if (error) console.error("Riwayat gagal dimuat:", error);
        const items = (data ?? []).map((row) => ({
          ...row,
          updated_at: new Date(row.updated_at).getTime(),
        })) as HistoryItem[];
        setRemote({ key, items, failed: Boolean(error) });
      });
    return () => {
      current = false;
    };
  }, [userId, animeSlug, key]);

  useEffect(() => {
    if (storeReady) cleanupLocal();
  }, [storeReady, cleanupLocal]);

  const own = remote && remote.key === key ? remote : null;
  const items = useMemo(() => {
    if (userId) return own?.items ?? [];
    if (!storeReady) return [];
    return animeSlug ? local.filter((item) => item.anime_slug === animeSlug) : local;
  }, [userId, own, storeReady, local, animeSlug]);

  /** Catat satu episode. Kalau server gagal, disimpan di perangkat ini. */
  const record = useCallback(
    async (item: Omit<HistoryItem, "updated_at">) => {
      const now = Date.now();
      if (!userId) return addLocal({ ...item, updated_at: now });
      const { error } = await createClient()
        .from(TABLE)
        .upsert(
          { user_id: userId, ...item, updated_at: new Date(now).toISOString() },
          { onConflict: "user_id, anime_slug, episode_slug" },
        );
      if (error) {
        console.error("Riwayat gagal disimpan:", error);
        return addLocal({ ...item, updated_at: now });
      }
      setRemote((state) =>
        state && {
          ...state,
          items: [
            { ...item, updated_at: now },
            ...state.items.filter((old) => old.episode_slug !== item.episode_slug),
          ],
        },
      );
    },
    [userId, addLocal],
  );

  /** Hapus satu anime. Mengembalikan false kalau gagal. */
  const removeAnime = useCallback(
    async (animeSlug: string) => {
      if (!userId) {
        removeLocal(animeSlug);
        return true;
      }
      const { error } = await createClient()
        .from(TABLE)
        .delete()
        .eq("user_id", userId)
        .eq("anime_slug", animeSlug);
      if (error) return false;
      setRemote((state) =>
        state && { ...state, items: state.items.filter((item) => item.anime_slug !== animeSlug) },
      );
      return true;
    },
    [userId, removeLocal],
  );

  const clear = useCallback(async () => {
    if (!userId) {
      clearLocal();
      return true;
    }
    const { error } = await createClient().from(TABLE).delete().eq("user_id", userId);
    if (error) return false;
    setRemote((state) => state && { ...state, items: [] });
    return true;
  }, [userId, clearLocal]);

  return {
    items,
    isReady: userId ? Boolean(own) : !isAuthLoading && storeReady,
    hasFailed: own?.failed ?? false,
    isGuest: !userId,
    record,
    removeAnime,
    clear,
  };
}
