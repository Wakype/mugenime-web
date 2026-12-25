import type { ServerItem, ServerQuality } from "@/lib/types";

/** Host ini hanya mau tampil di dalam situsnya sendiri, jadi iframe-nya kosong. */
const BLOCKS_EMBED = /(^|\.)desustream\.[a-z]+$/;
/** Nama server Otakudesu yang videonya ada di host di atas. */
const BLOCKS_EMBED_NAME = /desu|^ota|^od/i;
/** Cukup tajam untuk HP dan masih ringan. */
const PREFERRED_QUALITY = "480p";
const PREFERRED_SERVER = /vidhide/i;

export function canEmbed(url: string): boolean {
  return URL.canParse(url) && !BLOCKS_EMBED.test(new URL(url).hostname);
}

/** Server yang bisa langsung diputar, untuk menggantikan server utama yang tidak bisa. */
export function pickServer(qualities: ServerQuality[]): ServerItem | null {
  const ordered = [...qualities].sort(
    (a, b) => Number(b.title.trim() === PREFERRED_QUALITY) - Number(a.title.trim() === PREFERRED_QUALITY),
  );
  const servers = ordered
    .flatMap((quality) => quality.serverList)
    .filter((server) => !BLOCKS_EMBED_NAME.test(server.title.trim()));
  return servers.find((server) => PREFERRED_SERVER.test(server.title)) ?? servers[0] ?? null;
}
