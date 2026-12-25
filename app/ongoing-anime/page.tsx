import { CalendarDays, Tv } from "lucide-react";
import Link from "next/link";
import AnimeGrid from "@/components/animeGrid";
import EmptyState from "@/components/emptyState";
import PageHeader from "@/components/pageHeader";
import Pagination from "@/components/pagination";
import { Button } from "@/components/ui/button";
import { getOngoing, required } from "@/lib/catalogue";
import { toPage } from "@/lib/slug";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  image: "ongoing-anime",
  title: "Anime Ongoing Sub Indo Terbaru - Mugenime",
  description:
    "Daftar anime ongoing subtitle Indonesia yang sedang tayang musim ini. Pantau dan tonton episode terbarunya di Mugenime.",
});

interface Props {
  searchParams: Promise<{ page?: string }>;
}

export default async function OngoingPage({ searchParams }: Readonly<Props>) {
  const page = toPage((await searchParams).page);
  const { animeList, pagination } = await required(getOngoing(page), "Gagal memuat daftar anime ongoing.");

  return (
    <div className="shell">
      <PageHeader title="Anime ongoing" description="Yang sedang tayang musim ini, diurutkan dari rilis terbaru.">
        <Button asChild variant="secondary">
          <Link href="/jadwal-anime" prefetch={false}>
            <CalendarDays />
            Lihat jadwal rilis
          </Link>
        </Button>
      </PageHeader>
      {animeList?.length ? (
        <AnimeGrid list={animeList} priorityCount={5} />
      ) : (
        <EmptyState icon={Tv} title="Halaman ini kosong" description="Mungkin nomor halamannya terlalu besar.">
          <Button asChild variant="secondary">
            <Link href="/ongoing-anime" prefetch={false}>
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
        pageUrlTemplate="/ongoing-anime?page={page}"
      />
    </div>
  );
}
