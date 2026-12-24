"use client";

import { useEffect, useSyncExternalStore } from "react";
import { useStore } from "@/lib/store";

const subscribe = (notify: () => void) => useStore.persist.onFinishHydration(notify);
const isReady = () => useStore.persist.hasHydrated();

/**
 * Muat data tersimpan dari localStorage, dan beri tahu kapan boleh dibaca.
 * Sebelum itu store kosong, sama seperti di server.
 */
export function useStoreReady(): boolean {
  const ready = useSyncExternalStore(subscribe, isReady, () => false);
  useEffect(() => {
    if (!isReady()) void useStore.persist.rehydrate();
  }, []);
  return ready;
}
