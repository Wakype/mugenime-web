import type { Metadata } from "next";
import type { SharePage } from "@/lib/sharePages";

/** Ukuran yang dipakai Discord, WhatsApp, Facebook, dan X untuk gambar besar. */
export const SHARE_SIZE = { width: 1200, height: 630 };

type PosterUrl = `https://${string}`;

interface PageMeta {
  /** Judul untuk tab dan Google, berakhiran "- Mugenime". */
  title: string;
  description: string;
  /** Kunci halaman tetap di `lib/sharePages.ts`, alamat kartu `/og/...`, atau poster dari `posterImage`. */
  image: SharePage | `/og/${string}` | PosterUrl;
  /** Teks di kartu Discord dan sejenisnya, kalau berbeda dari yang di atas. */
  share?: { title?: string; description?: string };
  canonical?: string;
  type?: "website" | "video.tv_show" | "video.episode" | "book";
  robots?: Metadata["robots"];
}

/** Metadata lengkap satu halaman, termasuk kartu yang muncul saat tautannya dibagikan. */
export function pageMeta({ title, description, image, share, canonical, type = "website", robots }: PageMeta): Metadata {
  // Nama situs sudah tampil sendiri di kartunya.
  const cardTitle = share?.title ?? title.replace(/\s+- Mugenime$/, "");
  const cardText = share?.description ?? description;
  const isPoster = image.startsWith("https://");
  const url = isPoster || image.startsWith("/og/") ? image : `/og/halaman/${image}`;
  return {
    title,
    description,
    ...(canonical && { alternates: { canonical } }),
    ...(robots && { robots }),
    openGraph: {
      title: cardTitle,
      description: cardText,
      siteName: "Mugenime",
      locale: "id_ID",
      type,
      ...(canonical && { url: canonical }),
      // Ukuran poster berbeda-beda, jadi biarkan Discord membacanya sendiri.
      images: [{ url, ...(!isPoster && SHARE_SIZE), alt: cardTitle }],
    },
    twitter: { card: "summary_large_image", title: cardTitle, description: cardText, images: [url] },
  };
}

/**
 * Poster anime dipakai apa adanya, bukan digambar jadi kartu: situs asalnya
 * tidak memberikannya ke server kita, tapi Discord dan lainnya mengambil sendiri.
 */
export const posterImage = (poster: string | null | undefined): PosterUrl | "beranda" =>
  poster?.startsWith("https://") ? (poster as PosterUrl) : "beranda";

/** Potong di batas kata, supaya sinopsis tidak putus di tengah. */
export function shorten(text: string, max = 220): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max);
  return `${cut.slice(0, cut.lastIndexOf(" ")).replace(/[.,;:\s]+$/, "")}…`;
}

const isKnown = (value: unknown): value is string | number =>
  (typeof value === "string" || typeof value === "number") && !/^(\?|-|n\/?a|unknown|null)?$/i.test(String(value).trim());

/** "Skor 8.18 · Tamat · 11 episode". Keterangan yang kosong dilewati. */
export function facts({ score, status, episodes }: { score?: string; status?: string; episodes?: string | number }): string[] {
  return [
    isKnown(score) && Number(score) > 0 ? `Skor ${score}` : "",
    isKnown(status) ? status : "",
    isKnown(episodes) ? `${episodes} episode` : "",
  ].filter(Boolean);
}
