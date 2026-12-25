import { MetadataRoute } from "next";
import { SEO_CRAWLERS } from "@/lib/seoCrawlers";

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
