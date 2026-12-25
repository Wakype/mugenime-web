import { MetadataRoute } from "next";

/**
 * Perayap alat SEO, bukan mesin pencari. Mereka membuka ribuan halaman lama
 * yang belum tersimpan di cache, dan tiap halaman memakan kuota API anime.
 */
const SEO_CRAWLERS = [
  "AhrefsBot",
  "SemrushBot",
  "MJ12bot",
  "DotBot",
  "BLEXBot",
  "DataForSeoBot",
];

export default function robots(): MetadataRoute.Robots {
  const baseUrl = "https://www.mugenime.my.id";

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/search", "/api/", "/admin/"],
      },
      { userAgent: SEO_CRAWLERS, disallow: "/" },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
