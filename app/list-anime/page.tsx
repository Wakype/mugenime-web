import AnimeIndex from "@/components/animeIndex";
import PageHeader from "@/components/pageHeader";
import { getAnimeIndex, required } from "@/lib/catalogue";
import { groupIndex } from "@/lib/search";
import { pageMeta } from "@/lib/seo";

export const revalidate = 86400;

export const metadata = pageMeta({
  image: "list-anime",
  title: "Daftar Anime A-Z Sub Indo - Mugenime",
  description:
    "Indeks lengkap seluruh anime subtitle Indonesia di Mugenime, tersusun dari A sampai Z agar judul favoritmu mudah ditemukan.",
});

export default async function ListAnimePage() {
  const { list } = await required(getAnimeIndex(), "Gagal memuat daftar anime A–Z.");
  if (!list?.length) throw new Error("Daftar anime A–Z kosong.");
  const groups = groupIndex(list);
  const total = groups.reduce((sum, group) => sum + group.animeList.length, 0);

  return (
    <div className="shell">
      <PageHeader title="Anime A–Z" description={`${total.toLocaleString("id-ID")} judul, urut abjad.`} />
      <AnimeIndex groups={groups} />
    </div>
  );
}
