import { Tags } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import AnimeGrid from "@/components/animeGrid";
import EmptyState from "@/components/emptyState";
import GenreChips from "@/components/genreChips";
import PageHeader from "@/components/pageHeader";
import Pagination from "@/components/pagination";
import { Button } from "@/components/ui/button";
import { getGenre, getGenres, optional, required } from "@/lib/catalogue";
import { pageMeta } from "@/lib/seo";
import { toPage } from "@/lib/slug";

interface Props {
  params: Promise<{ genre: string }>;
  searchParams: Promise<{ page?: string }>;
}

/** Slug API sudah berbentuk nama genre, misalnya "slice-of-life". */
const nameOf = (slug: string) =>
  slug
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");

export async function generateMetadata({ params }: Readonly<Pick<Props, "params">>): Promise<Metadata> {
  const { genre } = await params;
  const name = nameOf(genre);
  return pageMeta({
    image: `/og/genre/${genre}`,
    title: `Anime ${name} Sub Indo - Mugenime`,
    description: `Daftar anime genre ${name} subtitle Indonesia. Nonton dan download anime ${name} pilihanmu di Mugenime.`,
  });
}

export default async function GenreDetailPage({ params, searchParams }: Readonly<Props>) {
  const { genre } = await params;
  const page = toPage((await searchParams).page);
  const [result, genres] = await Promise.all([
    required(getGenre(genre, page), "Gagal memuat anime dari genre ini."),
    optional(getGenres()),
  ]);
  const name = genres?.genreList.find((item) => item.genreId === genre)?.title ?? nameOf(genre);
  const { animeList, pagination } = result;

  return (
    <div className="shell">
      <PageHeader title={`Anime ${name}`} />
      {genres && <GenreChips genres={genres.genreList} current={genre} />}
      {animeList?.length ? (
        <AnimeGrid list={animeList} priorityCount={5} />
      ) : (
        <EmptyState icon={Tags} title="Belum ada anime di sini" description="Coba genre lain, atau kembali ke halaman pertama.">
          <Button asChild variant="secondary">
            <Link href={`/genre-anime/${genre}`} prefetch={false}>
              Ke halaman pertama
            </Link>
          </Button>
        </EmptyState>
      )}
      <Pagination
        currentPage={page}
        totalPages={pagination?.totalPages}
        hasPrevPage={pagination?.hasPrevPage}
        hasNextPage={pagination?.hasNextPage}
        pageUrlTemplate={`/genre-anime/${genre}?page={page}`}
      />
    </div>
  );
}
