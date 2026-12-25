import type { Metadata } from "next";
import { unstable_rethrow } from "next/navigation";
import WatchView from "@/components/watch/watchView";
import { WatchProgressProvider } from "@/components/watchProgress";
import { getAnimeDetail, getEpisode, optional, required } from "@/lib/catalogue";
import { toEpisodes } from "@/lib/episodes";
import { cleanTitle, episodeNumber, statusLabel, synopsisText } from "@/lib/format";
import { facts, pageMeta, shorten } from "@/lib/seo";

interface Props {
  params: Promise<{ slug: string; episodeSlug: string }>;
}

export async function generateMetadata({ params }: Readonly<Props>): Promise<Metadata> {
  const { slug, episodeSlug } = await params;
  try {
    // Halamannya meminta dua data yang sama, jadi ini tidak menambah panggilan API.
    const [{ title }, anime] = await Promise.all([getEpisode(episodeSlug), optional(getAnimeDetail(slug))]);
    const number = episodeNumber(title);
    const about = facts({ score: anime?.score, status: statusLabel(anime?.status) });
    const description = `Streaming ${title} subtitle Indonesia gratis.`;
    return pageMeta({
      title: `Nonton ${title} - Mugenime`,
      description,
      image: anime ? `/og/anime/${slug}${number ? `/${number}` : ""}` : "beranda",
      type: "video.episode",
      share: {
        title: anime && number ? `${cleanTitle(anime.title)} Episode ${number} Sub Indo` : cleanTitle(title),
        description: [about.join(" · "), shorten(synopsisText(anime?.synopsis).join(" ")) || description]
          .filter(Boolean)
          .join("\n\n"),
      },
    });
  } catch (error) {
    unstable_rethrow(error);
    return { title: "Episode Belum Bisa Dimuat - Mugenime" };
  }
}

export default async function WatchPage({ params }: Readonly<Props>) {
  const { slug, episodeSlug } = await params;
  const [episode, anime] = await Promise.all([
    required(getEpisode(episodeSlug), "Gagal memuat video episode."),
    optional(getAnimeDetail(slug)),
  ]);
  if (!episode?.title) throw new Error("Data episode kosong.");

  const episodes = toEpisodes(anime?.episodeList?.length ? anime.episodeList : episode.info?.episodeList);
  const current = episodes.find((item) => item.slug === episodeSlug) ?? {
    slug: episodeSlug,
    label: episodeNumber(episode.title) ?? "?",
  };

  return (
    <WatchProgressProvider animeSlug={slug}>
      <WatchView
        // Pindah episode memulai player dari awal.
        key={episodeSlug}
        episode={{
          title: episode.title,
          defaultStreamingUrl: episode.defaultStreamingUrl,
          server: episode.server,
          downloadUrl: episode.downloadUrl,
        }}
        anime={
          anime && {
            title: anime.title,
            poster: anime.poster,
            hasBatch: Boolean(anime.batch?.batchId),
          }
        }
        animeSlug={slug}
        episodes={episodes}
        current={current}
        prevSlug={(episode.hasPrevEpisode && episode.prevEpisode?.episodeId) || null}
        nextSlug={(episode.hasNextEpisode && episode.nextEpisode?.episodeId) || null}
      />
    </WatchProgressProvider>
  );
}
