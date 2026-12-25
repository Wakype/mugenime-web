"use client";

import { useRef, useState } from "react";

interface PlayerState {
  /** null berarti server bawaan. */
  serverId: string | null;
  url: string | null;
  status: "ready" | "loading" | "failed";
}

const isPlayable = (url: unknown): url is string => typeof url === "string" && url.startsWith("https://");

/** Alamat video yang sedang diputar. Alamat server lain diambil saat dipilih. */
export function usePlayer(defaultUrl: string | null | undefined) {
  const initial: PlayerState = { serverId: null, url: isPlayable(defaultUrl) ? defaultUrl : null, status: "ready" };
  const [state, setState] = useState(initial);
  const latest = useRef<string | null>(null);

  const select = async (serverId: string | null) => {
    if (serverId === state.serverId && state.status !== "failed") return;
    latest.current = serverId;
    if (serverId === null) return setState(initial);

    setState({ serverId, url: null, status: "loading" });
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
  };

  return { ...state, hasDefault: initial.url !== null, select };
}

export type Player = ReturnType<typeof usePlayer>;
