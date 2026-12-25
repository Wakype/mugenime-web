import { CalendarDays, Clapperboard, Download, Info, PackageOpen, Star } from "lucide-react";
import type { Metadata } from "next";
import { unstable_rethrow } from "next/navigation";
import Ambient from "@/components/ambient";
import BookmarkButton from "@/components/bookmarkButton";
import Breadcrumbs from "@/components/breadcrumbs";
import CommentSection from "@/components/commentSection";
import Facts from "@/components/detail/facts";
import InfoCard from "@/components/detail/infoCard";
import Synopsis from "@/components/detail/synopsis";
import DownloadLinks from "@/components/downloadLinks";
import EmptyState from "@/components/emptyState";
import Poster from "@/components/poster";
import ShareButton from "@/components/shareButton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { KS_DetailResponse } from "@/lib/batchAnimeTypes";
import { getBatchDetail, required } from "@/lib/catalogue";
import { batchDownloads } from "@/lib/downloads";
import { batchTitle, shortDuration, statusLabel, synopsisText } from "@/lib/format";
import { facts, pageMeta, shorten } from "@/lib/seo";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Readonly<Props>): Promise<Metadata> {
  const { slug } = await params;
  let response: KS_DetailResponse;
  try {
    response = await getBatchDetail(slug);
  } catch (error) {
    unstable_rethrow(error);
    return { title: "Batch Belum Bisa Dimuat - Mugenime" };
  }
  const anime = response.detail;
  if (!anime) return { title: "Batch Tidak Ditemukan - Mugenime" };

  const { title: name, isBluray } = batchTitle(anime.title);
  const fullName = `${name} ${isBluray ? "BD " : ""}Batch`;
  const title = `Download ${fullName} Sub Indo - Mugenime`;
  const description = `Download anime ${fullName} Subtitle Indonesia resolusi 1080p, 720p, 480p, 360p lengkap dengan link Google Drive, Pixeldrain, dll.`;
  const about = facts({ score: anime.info?.score, episodes: anime.info?.total_episode });
  return pageMeta({
    title,
    description,
    image: `/og/batch/${slug}`,
    canonical: `/batch-anime/${slug}`,
    type: "video.tv_show",
    share: {
      title: `${fullName} Sub Indo`,
      description: [about.join(" · "), shorten(synopsisText(anime.synopsis).join(" ")) || description]
        .filter(Boolean)
        .join("\n\n"),
    },
  });
}

export default async function BatchDetailPage({ params }: Readonly<Props>) {
  const { slug } = await params;
  const { detail: anime } = await required(getBatchDetail(slug), "Gagal memuat detail batch.");
  if (!anime?.title) throw new Error("Detail batch kosong.");

  const { title, isBluray } = batchTitle(anime.title);
  const { info } = anime;
  const sections = batchDownloads(anime.download_links);
  const synopsis = (anime.synopsis ?? "").split("\n").map((text) => text.trim()).filter(Boolean);

  return (
    <>
      <div className="absolute inset-x-0 top-0 -z-10">
        <Ambient src={anime.poster} />
      </div>
      <div className="shell space-y-13 lg:space-y-18">
        <div>
          <header className="grid gap-5 pt-4 text-center lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:items-center lg:gap-13 lg:pt-10 lg:text-left">
            <div className="relative">
              <Poster
                src={anime.poster}
                alt={`Gambar ${title}`}
                priority
                className="shadow-poster aspect-video rounded-2xl"
              />
              {isBluray && <Badge className="absolute top-2.5 left-2.5">BD</Badge>}
              {info?.score && info.score !== "?" && (
                <Badge variant="overlay" className="absolute top-2.5 right-2.5">
                  <Star className="fill-amber-400 text-amber-400" aria-hidden />
                  <span className="sr-only">Skor </span>
                  {info.score}
                </Badge>
              )}
            </div>
            <div className="min-w-0">
              <Breadcrumbs
                items={[
                  { name: "Beranda", href: "/" },
                  { name: "Batch dan movie", href: "/batch-anime" },
                ]}
              />
              <h1 className="heading text-3xl font-black sm:text-4xl lg:text-[clamp(2.25rem,3.6vw,3.25rem)]">{title}</h1>
              {info?.japanese && (
                <p lang="ja" className="text-muted-foreground mt-2">
                  {info.japanese}
                </p>
              )}
              <div className="mt-5">
                <Facts
                  items={[
                    { label: "Tipe", value: info?.type?.replace(/\s*series$/i, "") },
                    { label: "Episode", value: info?.total_episode },
                    { label: "Status", value: statusLabel(info?.status) },
                    { label: "Durasi", value: shortDuration(info?.duration) },
                  ]}
                />
              </div>
              <div className="mt-5.5 flex flex-wrap justify-center gap-2.5 lg:justify-start">
                <Button asChild size="xl" className="w-full sm:w-auto">
                  <a href="#unduh">
                    <Download />
                    Pilih unduhan
                  </a>
                </Button>
                <BookmarkButton
                  className="max-sm:flex-1"
                  data={{
                    title: anime.title,
                    slug,
                    poster: anime.poster,
                    type: info?.type,
                    rating: info?.score,
                    studios: info?.producers,
                    isBatch: true,
                  }}
                />
                <ShareButton title={title} className="max-sm:flex-1" />
              </div>
              {anime.genres?.length > 0 && (
                <p className="text-muted-foreground mt-5">{anime.genres.map((genre) => genre.name).join(", ")}</p>
              )}
            </div>
          </header>

          <div className="mt-8 grid items-start gap-4 lg:mt-14 lg:grid-cols-[minmax(0,1fr)_21rem] lg:gap-5.5">
            <div className="grid min-w-0 gap-4">
              <section id="unduh" className="bg-card rounded-3xl p-4 sm:p-6">
                <h2 className="heading text-2xl">Unduh</h2>
                {sections.length ? (
                  <>
                    <p className="text-muted-foreground mt-2 flex gap-2.5 text-[0.9375rem]">
                      <Info className="text-primary mt-0.5 size-4.5 shrink-0" aria-hidden />
                      Pembagian resolusi di sini perkiraan. Cek lagi nama berkasnya sebelum mengunduh.
                    </p>
                    <div className="mt-5 space-y-8">
                      {sections.map((section, index) => (
                        <div key={index}>
                          <h3 className="mb-3 font-bold">{section.title}</h3>
                          <DownloadLinks groups={section.groups} />
                        </div>
                      ))}
                    </div>
                  </>
                ) : (
                  <EmptyState
                    icon={PackageOpen}
                    title="Tautan unduhan belum tersedia"
                    description="Cek lagi beberapa hari ke depan."
                    className="py-8 lg:py-8"
                  />
                )}
              </section>
              <section className="bg-card rounded-3xl p-4 max-lg:order-first sm:p-6">
                <h2 className="heading mb-2.5 text-2xl">Sinopsis</h2>
                <Synopsis paragraphs={synopsis} />
              </section>
            </div>
            <InfoCard
              items={[
                { icon: CalendarDays, label: "Tayang sejak", value: info?.released },
                { icon: Clapperboard, label: "Produser", value: info?.producers },
              ]}
            />
          </div>
        </div>

        <CommentSection identifier={slug} page_url={`/batch-anime/${slug}`} />

        <section className="text-muted-foreground max-w-[75ch] text-[0.9375rem]">
          <h2 className="text-foreground mb-1.5 text-lg font-bold">Download {title} batch sub Indo</h2>
          <p>
            Unduh semua episode {title} subtitle Indonesia dalam satu paket di Mugenime, dari versi hemat 360p sampai
            1080p, dengan format MP4 dan MKV.
          </p>
        </section>
      </div>
    </>
  );
}
