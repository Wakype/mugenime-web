import type { MetadataRoute } from "next";
import { getCompleted, getOngoing, optional } from "@/lib/catalogue";
import type { Anime } from "@/lib/types";

export const revalidate = 21600;

const PAGES = [1, 2, 3];

/** Halaman yang gagal dimuat dilewati, jadi sitemap selalu berisi. */
async function collect(getPage: typeof getOngoing | typeof getCompleted): Promise<Anime[]> {
  const pages = await Promise.all(PAGES.map((page) => optional(getPage(page))));
  return pages.flatMap((page) => page?.animeList ?? []);
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl =
    process.env.NEXT_PUBLIC_BASE_URL || "https://www.mugenime.my.id";

  const staticRoutes = [
    "",
    "/jadwal-anime",
    "/ongoing-anime",
    "/completed-anime",
    "/list-anime",
    "/genre-anime",
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: "daily" as const,
    priority: route === "" ? 1 : 0.8,
  }));

  const [ongoingList, completedList] = await Promise.all([
    collect(getOngoing),
    collect(getCompleted),
  ]);

  const ongoingRoutes = ongoingList.map((anime) => ({
    url: `${baseUrl}/anime/${anime.animeId}`,
    lastModified: new Date(),
    changeFrequency: "daily" as const,
    priority: 0.9,
  }));

  const completedRoutes = completedList.map((anime) => ({
    url: `${baseUrl}/anime/${anime.animeId}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: 0.7,
  }));

  return [...staticRoutes, ...ongoingRoutes, ...completedRoutes];
}
