import { Building2, CalendarDays, Clapperboard, Sparkles, Star } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { unstable_rethrow } from "next/navigation";
import Ambient from "@/components/ambient";
import AnimeRow, { rowGrid } from "@/components/animeRow";
import BookmarkButton from "@/components/bookmarkButton";
import Breadcrumbs from "@/components/breadcrumbs";
import CommentSection from "@/components/commentSection";
import EpisodeCard from "@/components/detail/episodeCard";
import Facts from "@/components/detail/facts";
import InfoCard from "@/components/detail/infoCard";
import PlayButton from "@/components/detail/playButton";
import Synopsis from "@/components/detail/synopsis";
import DownloadPanel from "@/components/downloadPanel";
import Poster from "@/components/poster";
import SectionHeading from "@/components/sectionHeading";
import ShareButton from "@/components/shareButton";
import { Badge } from "@/components/ui/badge";
import { WatchProgressProvider } from "@/components/watchProgress";
import { getAnimeDetail, getBatch, optional, required } from "@/lib/catalogue";
import { animeDownloads } from "@/lib/downloads";
import { toEpisodes } from "@/lib/episodes";
import { cleanTitle, shortDuration, statusLabel, synopsisText } from "@/lib/format";
import { facts, pageMeta, posterImage, shorten } from "@/lib/seo";
import type { AnimeDetail } from "@/lib/types";
import { toJsonLd } from "@/lib/validation";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Readonly<Props>): Promise<Metadata> {
  const { slug } = await params;
  let anime: AnimeDetail;
  try {
    anime = await getAnimeDetail(slug);
  } catch (error) {
    unstable_rethrow(error);
    return { title: "Anime Belum Bisa Dimuat - Mugenime" };
  }

  const title = `Nonton ${anime.title} Sub Indo Gratis - Mugenime`;
  const description = `Streaming anime ${anime.title} Subtitle Indonesia gratis resolusi 1080p, 720p, 480p. Download ${anime.title} sub indo lengkap di Mugenime.`;
  const about = facts({ score: anime.score, status: statusLabel(anime.status), episodes: anime.episodes });
  const synopsis = shorten(synopsisText(anime.synopsis).join(" "));
  return pageMeta({
    title,
    description,
    image: posterImage(anime.poster),
    canonical: `/anime/${slug}`,
    type: "video.tv_show",
    share: {
      title: `${cleanTitle(anime.title)} Sub Indo`,
      description: [about.join(" · "), synopsis || description].filter(Boolean).join("\n\n"),
    },
  });
}

export default async function AnimeDetailPage({ params }: Readonly<Props>) {
  const { slug } = await params;
  const anime = await required(getAnimeDetail(slug), "Gagal memuat detail anime.");
  if (!anime?.title) throw new Error("Detail anime kosong.");
  const batch = anime.batch?.batchId ? await optional(getBatch(anime.batch.batchId)) : null;

  const episodes = toEpisodes(anime.episodeList);
  const synopsis = synopsisText(anime.synopsis);
  const genres = anime.genreList ?? [];
  const batchGroups = animeDownloads(batch?.downloadUrl);
  const others = (anime.recommendedAnimeList ?? []).filter((item) => item.animeId !== slug).slice(0, 6);
  const studios = anime.studios || anime.studio;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "TVSeries",
    name: anime.title,
    image: anime.poster,
    description: synopsis.join(" "),
    numberOfEpisodes: String(anime.episodes || episodes.length),
    genre: genres.map((genre) => genre.title).join(", "),
    potentialAction: { "@type": "WatchAction", target: `https://www.mugenime.my.id/anime/${slug}` },
  };

  return (
    <WatchProgressProvider animeSlug={slug}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: toJsonLd(jsonLd) }} />
      <div className="absolute inset-x-0 top-0 -z-10">
        <Ambient src={anime.poster} />
      </div>

      <div className="shell space-y-13 lg:space-y-18">
        <div>
          <header className="grid justify-items-center gap-5 pt-4 text-center lg:grid-cols-[18.75rem_minmax(0,1fr)] lg:items-center lg:justify-items-start lg:gap-13 lg:pt-10 lg:text-left">
            <div className="relative w-46 lg:w-full">
              <Poster src={anime.poster} alt={`Poster ${anime.title}`} priority className="shadow-poster rounded-2xl" />
              {anime.score && (
                <Badge variant="overlay" className="absolute top-2.5 right-2.5">
                  <Star className="fill-amber-400 text-amber-400" aria-hidden />
                  <span className="sr-only">Skor </span>
                  {anime.score}
                </Badge>
              )}
            </div>
            <div className="w-full min-w-0">
              <Breadcrumbs
                items={[
                  { name: "Beranda", href: "/" },
                  { name: "Anime", href: "/list-anime" },
                ]}
              />
              <h1 className="heading text-3xl font-black sm:text-4xl lg:text-[clamp(2.5rem,4.4vw,3.75rem)]">
                {anime.title}
              </h1>
              {anime.japanese && (
                <p lang="ja" className="text-muted-foreground mt-2">
                  {anime.japanese}
                </p>
              )}
              <div className="mt-5">
                <Facts
                  items={[
                    { label: "Tipe", value: anime.type },
                    { label: "Episode", value: anime.episodes || episodes.length },
                    { label: "Status", value: statusLabel(anime.status) },
                    { label: "Durasi", value: shortDuration(anime.duration) },
                  ]}
                />
              </div>
              <div className="mt-5.5 flex flex-wrap justify-center gap-2.5 lg:justify-start">
                <PlayButton episodes={episodes} animeSlug={slug} />
                <BookmarkButton
                  className="max-sm:flex-1"
                  data={{
                    title: anime.title,
                    slug,
                    poster: anime.poster,
                    type: anime.type,
                    rating: anime.score,
                    studios: anime.studios,
                    isBatch: false,
                  }}
                />
                <ShareButton title={anime.title} className="max-sm:flex-1" />
              </div>
              <div className="mt-6">
                <Synopsis paragraphs={synopsis} />
              </div>
              {genres.length > 0 && (
                <ul className="no-scrollbar mt-3 -mx-4 flex gap-2 overflow-x-auto px-4 lg:mx-0 lg:mt-5 lg:flex-wrap lg:px-0">
                  {genres.map((genre) => (
                    <li key={genre.genreId}>
                      <Link
                        href={`/genre-anime/${genre.genreId}`}
                        prefetch={false}
                        className="bg-veil hover:bg-veil-strong inline-flex min-h-11 items-center rounded-full px-4 text-[0.9375rem] font-semibold transition-colors"
                      >
                        {genre.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </header>

          <div className="mt-8 grid items-start gap-4 lg:mt-14 lg:grid-cols-[minmax(0,1fr)_21rem] lg:gap-5.5">
            <EpisodeCard episodes={episodes} animeSlug={slug} />
            <div className="grid gap-4">
              <InfoCard
                items={[
                  { icon: Building2, label: "Studio", value: studios },
                  { icon: CalendarDays, label: "Tayang sejak", value: anime.aired },
                  { icon: Clapperboard, label: "Produser", value: anime.producers },
                ]}
              />
              {batchGroups.length > 0 && (
                <DownloadPanel id="unduh-batch" title="Unduh batch" groups={batchGroups} />
              )}
            </div>
          </div>
        </div>

        {others.length > 0 && (
          <section>
            <SectionHeading icon={Sparkles} title="Anime lainnya" />
            <ul className={rowGrid}>
              {others.map((item) => (
                <li key={item.animeId} className="min-w-0">
                  <AnimeRow href={`/anime/${item.animeId}`} title={item.title} poster={item.poster} />
                </li>
              ))}
            </ul>
          </section>
        )}

        <CommentSection identifier={slug} page_url={`/anime/${slug}`} />

        <section className="text-muted-foreground max-w-[75ch] text-[0.9375rem]">
          <h2 className="text-foreground mb-1.5 text-lg font-bold">Nonton {anime.title} sub Indo</h2>
          <p>
            Streaming {anime.title} subtitle Indonesia gratis di Mugenime, atau unduh dalam kualitas 360p, 480p, 720p,
            dan 1080p dengan format MP4 dan MKV.
          </p>
        </section>
      </div>
    </WatchProgressProvider>
  );
}
