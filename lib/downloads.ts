import type { KS_AnimeDetail, KS_DownloadLink } from "@/lib/batchAnimeTypes";
import type { BatchFormat, DownloadData } from "@/lib/types";

export interface DownloadGroup {
  label: string;
  size?: string;
  links: { name: string; url: string }[];
}

export interface DownloadSection {
  title: string;
  groups: DownloadGroup[];
}

const isWebUrl = (url: unknown): url is string => typeof url === "string" && /^https?:\/\//i.test(url);

/** "Mp4_360p" dan "MKV 720p" menjadi "MP4 360p" dan "MKV 720p". */
const tidyLabel = (title: string) =>
  title.replace(/_/g, " ").replace(/\b(mp4|mkv)\b/gi, (format) => format.toUpperCase()).trim();

const toGroups = (qualities: BatchFormat["qualities"]): DownloadGroup[] =>
  qualities
    .map(({ title, size, urls }) => ({
      label: tidyLabel(title),
      size,
      links: urls.filter((link) => isWebUrl(link.url)).map((link) => ({ name: link.title, url: link.url })),
    }))
    .filter((group) => group.links.length > 0);

/** Unduhan satu episode atau satu batch dari API anime. */
export const animeDownloads = (data: DownloadData | null | undefined): DownloadGroup[] =>
  toGroups(data?.formats?.flatMap((format) => format.qualities) ?? data?.qualities ?? []);

const RESOLUTION = /(360p|480p|720p|1080p|1440p|01-12|13-24|01-08|09-16)/;
const SUBTITLE = /(fontsubs|subtitle|subs)/;
const TIERS = ["360p", "480p", "720p", "1080p"];

/**
 * Halaman batch mengirim semua tautan dalam satu deret tanpa resolusi. Resolusi
 * dibaca dari alamatnya. Kalau tidak ada, host yang berulang dianggap sebagai
 * tanda naik ke resolusi berikutnya, jadi hasilnya perkiraan.
 */
export function batchDownloads(sections: KS_AnimeDetail["download_links"] | undefined): DownloadSection[] {
  return (sections ?? [])
    .map((section) => ({ title: section.resolution, groups: groupByResolution(section.links) }))
    .filter((section) => section.groups.length > 0);
}

function groupByResolution(rawLinks: KS_DownloadLink[]): DownloadGroup[] {
  const links = rawLinks.filter((link) => isWebUrl(link.url));
  if (links.length === 1) {
    return [{ label: "Semua resolusi", links: [{ name: links[0].host, url: links[0].url }] }];
  }

  const groups: DownloadGroup[] = [];
  const seenHosts = new Set<string>();
  let tier = 0;
  for (const link of links) {
    const url = link.url.toLowerCase();
    const host = link.host.toLowerCase().trim();
    let label = RESOLUTION.exec(url)?.[1];
    if (!label && SUBTITLE.test(url)) label = "Subtitle";
    if (!label) {
      if (seenHosts.has(host)) {
        tier = Math.min(tier + 1, TIERS.length - 1);
        seenHosts.clear();
      }
      seenHosts.add(host);
      label = TIERS[tier];
    }
    const item = { name: link.host, url: link.url };
    const last = groups.at(-1);
    if (last?.label === label) last.links.push(item);
    else groups.push({ label, links: [item] });
  }
  return groups;
}
