import { CircleCheckBig } from "lucide-react";
import Link from "next/link";
import AnimeGrid from "@/components/animeGrid";
import EmptyState from "@/components/emptyState";
import PageHeader from "@/components/pageHeader";
import Pagination from "@/components/pagination";
import { Button } from "@/components/ui/button";
import { getCompleted, required } from "@/lib/catalogue";
import { toPage } from "@/lib/slug";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  image: "completed-anime",
  title: "Anime Tamat Sub Indo Lengkap - Mugenime",
  description:
    "Koleksi anime tamat subtitle Indonesia dengan episode lengkap. Maraton nonton tanpa menunggu episode baru setiap minggu.",
});

interface Props {
  searchParams: Promise<{ page?: string }>;
}

export default async function CompletedPage({ searchParams }: Readonly<Props>) {
  const page = toPage((await searchParams).page);
  const { animeList, pagination } = await required(getCompleted(page), "Gagal memuat daftar anime tamat.");

  return (
    <div className="shell">
      <PageHeader title="Anime tamat" description="Episodenya sudah lengkap, jadi bisa langsung dimaraton." />
      {animeList?.length ? (
        <AnimeGrid list={animeList} priorityCount={5} />
      ) : (
        <EmptyState
          icon={CircleCheckBig}
          title="Halaman ini kosong"
          description="Mungkin nomor halamannya terlalu besar."
        >
          <Button asChild variant="secondary">
            <Link href="/completed-anime" prefetch={false}>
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
        pageUrlTemplate="/completed-anime?page={page}"
      />
    </div>
  );
}
