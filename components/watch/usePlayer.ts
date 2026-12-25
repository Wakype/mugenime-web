"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { ServerQuality } from "@/lib/types";
import { canEmbed, pickServer } from "@/lib/videoServer";

interface PlayerState {
  /** null berarti server bawaan. */
  serverId: string | null;
  url: string | null;
  status: "ready" | "loading" | "failed";
}

const isPlayable = (url: unknown): url is string => typeof url === "string" && url.startsWith("https://");

/**
 * Alamat video yang sedang diputar. Alamat server lain diambil saat dipilih,
 * kecuali server bawaannya tidak bisa tampil di sini: penggantinya langsung
 * diambil, satu kali saja supaya hemat kuota API.
 */
export function usePlayer(defaultUrl: string | null | undefined, qualities: ServerQuality[]) {
  const initial: PlayerState = { serverId: null, url: isPlayable(defaultUrl) ? defaultUrl : null, status: "ready" };
  const replacement = initial.url && canEmbed(initial.url) ? null : (pickServer(qualities)?.serverId ?? null);

  const [state, setState] = useState<PlayerState>(
    replacement ? { serverId: replacement, url: null, status: "loading" } : initial,
  );
  const latest = useRef<string | null>(replacement);

  const load = useCallback(async (serverId: string) => {
    let next: PlayerState = { serverId, url: null, status: "failed" };
    try {
      const response = await fetch(`/api/server?id=${encodeURIComponent(serverId)}`);
      const { url } = (await response.json()) as { url?: string };
      if (response.ok && isPlayable(url)) next = { serverId, url, status: "ready" };
    } catch (error) {
      console.error("Server video gagal dimuat:", error);
    }
    // Jawaban server yang sudah ditinggalkan diabaikan.
    if (latest.current === serverId) setState(next);
  }, []);

  useEffect(() => {
    if (replacement) void load(replacement);
  }, [replacement, load]);

  const select = (serverId: string | null) => {
    if (serverId === state.serverId && state.status !== "failed") return;
    latest.current = serverId;
    if (serverId === null) return setState(initial);
    setState({ serverId, url: null, status: "loading" });
    void load(serverId);
  };

  return { ...state, hasDefault: initial.url !== null, select };
}

export type Player = ReturnType<typeof usePlayer>;
