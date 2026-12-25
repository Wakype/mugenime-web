import { notFound, unstable_rethrow } from "next/navigation";
import { fetchKomik } from "@/lib/api";
import { getAnimeDetail, getBatchDetail, getGenres, getHome, optional } from "@/lib/catalogue";
import { batchTitle, cleanTitle, statusLabel } from "@/lib/format";
import type { KomikDetailResponse } from "@/lib/komikTypes";
import { facts } from "@/lib/seo";
import { shareImage } from "@/lib/shareImage";
import { isSharePage, sharePages } from "@/lib/sharePages";
import { toSegment } from "@/lib/slug";

/**
 * Gambar yang muncul saat tautan dibagikan ke Discord, WhatsApp, dan lainnya.
 * Teksnya selalu diambil dari katalog, tidak pernah dari alamatnya, supaya
 * tidak ada yang bisa membuat gambar palsu atas nama Mugenime.
 */
export async function GET(_: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const [kind, slug, episode] = (await params).path;
  if (!slug) notFound();
  try {
    switch (kind) {
      case "halaman":
        return await pageCard(slug);
      case "genre":
        return await genreCard(slug);
      case "anime":
        return await animeCard(slug, episode);
      case "batch":
        return await batchCard(slug);
      case "komik":
        return await komikCard(slug);
    }
  } catch (error) {
    unstable_rethrow(error);
    console.error("Kartu pratinjau gagal dibuat:", error);
    // Kartu umum lebih baik daripada tautan tanpa gambar, tapi jangan disimpan lama.
    const card = await shareImage({ title: sharePages.beranda.title, detail: sharePages.beranda.tagline });
    card.headers.set("Cache-Control", "public, max-age=300, s-maxage=300");
    return card;
  }
  notFound();
}

async function homePosters() {
  const home = await optional(getHome());
  return (home?.ongoing.animeList ?? []).slice(0, 2).map((anime) => anime.poster);
}

async function pageCard(key: string) {
  if (!isSharePage(key)) notFound();
  const { title, tagline, posters } = sharePages[key];
  return shareImage({ title, detail: tagline, posters: posters ? await homePosters() : [] });
}

async function genreCard(slug: string) {
  const genre = (await getGenres()).genreList.find((item) => item.genreId === slug);
  if (!genre) notFound();
  return shareImage({ title: `Anime ${genre.title}`, detail: `Kumpulan anime genre ${genre.title} subtitle Indonesia.`, posters: await homePosters() });
}

/** Skor punya tempat sendiri di kartu, jadi dipisahkan dari keterangan lain. */
const scoreOf = (score?: string) => (Number(score) > 0 ? score : undefined);

async function animeCard(slug: string, episode?: string) {
  if (episode !== undefined && !/^\d{1,4}(\.\d)?$/.test(episode)) notFound();
  const anime = await getAnimeDetail(slug);
  const about = facts({ status: statusLabel(anime.status), episodes: anime.episodes });
  return shareImage({
    title: cleanTitle(anime.title),
    score: scoreOf(anime.score),
    chips: episode ? [`Episode ${episode}`] : about,
    detail: anime.genreList?.map((genre) => genre.title).join(", "),
    posters: [anime.poster],
  });
}

async function batchCard(slug: string) {
  const { detail } = await getBatchDetail(slug);
  if (!detail?.title) notFound();
  const { title, isBluray } = batchTitle(detail.title);
  return shareImage({
    title,
    score: scoreOf(detail.info?.score),
    chips: [...(isBluray ? ["BD"] : []), "Batch", ...facts({ episodes: detail.info?.total_episode })],
    detail: detail.genres?.map((genre) => genre.name).join(", "),
    posters: [detail.poster],
    isWide: true,
  });
}

async function komikCard(slug: string) {
  const komik = (await fetchKomik<KomikDetailResponse>(`komik/${toSegment(slug) ?? notFound()}`))?.data;
  if (!komik || !("cover" in komik)) notFound();
  return shareImage({
    title: komik.title,
    score: scoreOf(komik.rating),
    chips: [komik.format, komik.status].filter(Boolean),
    detail: komik.genres?.map((genre) => genre.data?.name).filter(Boolean).join(", "),
    posters: [komik.cover],
  });
}
