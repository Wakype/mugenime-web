/**
 * Perayap alat SEO, bukan mesin pencari. Mereka membuka ribuan halaman lama
 * yang belum tersimpan di cache, dan tiap halaman memakan kuota API anime.
 *
 * Dipakai robots.txt dan `proxy.ts`: aturan robots baru dibaca ulang setelah
 * beberapa jam, jadi permintaannya juga langsung ditolak.
 */
export const SEO_CRAWLERS = [
  "AhrefsBot",
  "SemrushBot",
  "MJ12bot",
  "DotBot",
  "BLEXBot",
  "DataForSeoBot",
];

const PATTERN = new RegExp(`\\b(${SEO_CRAWLERS.join("|")})\\b`, "i");
export const isSeoCrawler = (userAgent: string | null) => PATTERN.test(userAgent ?? "");
