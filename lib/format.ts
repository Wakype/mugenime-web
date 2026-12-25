import { formatDistanceToNowStrict } from "date-fns";
import { id } from "date-fns/locale";

/** Poster dari upstream kadang kosong, "null", atau alamat relatif. */
export const isValidPoster = (src: unknown): src is string =>
  typeof src === "string" && /^https?:\/\//.test(src);

/** "3 jam lalu", atau "Baru saja" untuk yang kurang dari satu menit. */
export function relativeTime(date: string | number | Date): string {
  const value = new Date(date);
  if (Number.isNaN(value.getTime())) return "";
  if (Date.now() - value.getTime() < 60_000) return "Baru saja";
  return `${formatDistanceToNowStrict(value, { locale: id })} lalu`;
}

const LEADING_NAME = /\s*(subtitle indonesia|sub indo)\s*$/i;
/** Buang akhiran "Subtitle Indonesia" yang berulang di setiap judul. */
export const cleanTitle = (title: string) => title.replace(LEADING_NAME, "").trim();

const ONGOING_MARK = /\s*\bon-?going\s*$/i;
/** Daftar A–Z menempelkan "On-Going" di belakang judul anime yang masih tayang. */
export const splitIndexTitle = (title: string) => ({
  title: cleanTitle(title.replace(ONGOING_MARK, "")),
  isOngoing: ONGOING_MARK.test(title),
});

/** Nomor episode dari judul, misalnya "… Episode 12 Subtitle Indonesia". */
export function episodeNumber(title: string): string | null {
  return /episode\s+(\d+(?:\.\d+)?)/i.exec(title)?.[1] ?? null;
}

const STATUS: Record<string, string> = {
  completed: "Tamat",
  ongoing: "Tayang",
  drop: "Dihentikan",
};
export const statusLabel = (status?: string | null) =>
  status ? (STATUS[status.toLowerCase()] ?? status) : "";

/** "23 Menit" dan "23 min. per ep." menjadi "23 mnt". */
export const shortDuration = (duration?: string | null) =>
  duration
    ?.replace(/menit/i, "mnt")
    .replace(/min\.?( per ep\.?)?/i, "mnt")
    .replace(/hr\.?/i, "jam")
    .trim() ?? "";

/** Judul batch tanpa akhiran yang sama di setiap kartu. */
export function batchTitle(title: string): { title: string; isBluray: boolean } {
  return {
    title: cleanTitle(title).replace(/\s*\bbatch\b\s*$/i, "").replace(/\s*\(?\bBD\b\)?\s*$/i, "").trim(),
    isBluray: /\bbd\b/i.test(title),
  };
}

/** Nama hari ini menurut WIB, karena server berjalan di zona waktu lain. */
export const todayInJakarta = () =>
  new Intl.DateTimeFormat("id-ID", { weekday: "long", timeZone: "Asia/Jakarta" }).format(new Date());

/** Sinopsis datang sebagai satu teks atau daftar paragraf, tergantung animenya. */
export const synopsisText = (synopsis: string | { paragraphs?: string[] } | null | undefined): string[] =>
  (typeof synopsis === "string" ? synopsis.split("\n") : (synopsis?.paragraphs ?? []))
    .map((text) => text.trim())
    .filter(Boolean);
