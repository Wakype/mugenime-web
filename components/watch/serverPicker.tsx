"use client";

import { ExternalLink } from "lucide-react";
import { useState } from "react";
import type { Player } from "@/components/watch/usePlayer";
import type { ServerQuality } from "@/lib/types";

interface ServerPickerProps {
  qualities: ServerQuality[];
  player: Player;
}

const chip =
  "bg-background hover:bg-accent aria-pressed:bg-primary aria-pressed:text-primary-foreground min-h-12 rounded-xl px-4 text-[0.9375rem] font-semibold transition-colors";

export default function ServerPicker({ qualities, player }: Readonly<ServerPickerProps>) {
  // Buka di kualitas yang sedang diputar, atau yang pertama kali punya server.
  const initial =
    qualities.find((item) => item.serverList.some((server) => server.serverId === player.serverId)) ??
    qualities.find((item) => item.serverList.length > 0) ??
    qualities[0];
  const [quality, setQuality] = useState(initial?.title);
  const servers = qualities.find((item) => item.title === quality)?.serverList ?? [];

  return (
    <section className="bg-card rounded-3xl p-4 sm:p-5">
      <h2 className="heading text-xl">Video tidak jalan? Ganti server</h2>
      <div className="mt-3.5 flex flex-wrap gap-3">
        {qualities.length > 0 && (
          <div role="group" aria-label="Kualitas" className="bg-background flex rounded-2xl p-1 max-sm:w-full">
            {qualities.map((item) => (
              <button
                key={item.title}
                type="button"
                aria-pressed={item.title === quality}
                onClick={() => setQuality(item.title)}
                className="text-muted-foreground hover:text-foreground aria-pressed:bg-secondary aria-pressed:text-primary min-h-11 flex-1 rounded-xl px-4 text-[0.9375rem] font-semibold transition-colors"
              >
                {item.title.trim()}
              </button>
            ))}
          </div>
        )}
        <div role="group" aria-label="Server" className="flex flex-wrap gap-2">
          {player.hasDefault && (
            <button
              type="button"
              aria-pressed={player.serverId === null}
              onClick={() => player.select(null)}
              className={chip}
            >
              Server utama
            </button>
          )}
          {servers.map((server) => (
            <button
              key={server.serverId}
              type="button"
              aria-pressed={player.serverId === server.serverId}
              onClick={() => player.select(server.serverId)}
              className={`${chip} capitalize`}
            >
              {server.title.trim()}
            </button>
          ))}
        </div>
      </div>
      {quality && servers.length === 0 && (
        <p className="text-muted-foreground mt-3 text-[0.9375rem]">Belum ada server lain untuk {quality}.</p>
      )}
      {player.url && (
        <a
          href={player.url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-muted-foreground hover:text-primary mt-2 inline-flex min-h-11 items-center gap-2 text-[0.9375rem] font-semibold transition-colors"
        >
          <ExternalLink className="size-4.5" aria-hidden />
          Buka di tab baru
        </a>
      )}
    </section>
  );
}
