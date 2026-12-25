import { Layers } from "lucide-react";
import Link from "next/link";
import BatchAnimeCard from "@/components/batchAnimeCard";
import EmptyState from "@/components/emptyState";
import PageHeader from "@/components/pageHeader";
import Pagination from "@/components/pagination";
import { Button } from "@/components/ui/button";
import { getBatchLatest, required } from "@/lib/catalogue";
import { toPage } from "@/lib/slug";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  image: "batch-anime",
  title: "Download Anime Batch Sub Indo - Mugenime",
  description:
    "Download anime batch subtitle Indonesia beresolusi tinggi. Seluruh episode tersedia dalam satu paket praktis.",
});

interface Props {
  searchParams: Promise<{ page?: string }>;
}

export default async function BatchAnimePage({ searchParams }: Readonly<Props>) {
  const page = toPage((await searchParams).page);
  const response = await required(getBatchLatest(page), "Gagal memuat daftar batch.");
  const list = response.anime_list ?? [];

  return (
    <div className="shell">
      <PageHeader title="Batch dan movie" description="Satu musim penuh atau satu movie, diunduh sekaligus." />
      {list.length ? (
        <ul className="grid gap-x-5 gap-y-7 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
          {list.map((anime) => (
            <li key={anime.slug} className="min-w-0">
              <BatchAnimeCard anime={anime} />
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState icon={Layers} title="Sudah sampai akhir" description="Tidak ada batch lagi setelah halaman ini.">
          <Button asChild variant="secondary">
            <Link href="/batch-anime" prefetch={false}>
              Ke halaman pertama
            </Link>
          </Button>
        </EmptyState>
      )}
      <Pagination
        currentPage={page}
        hasPrevPage={page > 1}
        hasNextPage={list.length > 0}
        pageUrlTemplate="/batch-anime?page={page}"
      />
    </div>
  );
}
