import { ArrowDown, SearchX, Timer } from "lucide-react";
import type { Metadata } from "next";
import AnimeRow, { rowGrid } from "@/components/animeRow";
import BatchAnimeCard from "@/components/batchAnimeCard";
import EmptyState from "@/components/emptyState";
import KomikTile from "@/components/komikTile";
import PageHeader from "@/components/pageHeader";
import Score from "@/components/score";
import SearchInput from "@/components/searchInput";
import SectionHeading from "@/components/sectionHeading";
import { Button } from "@/components/ui/button";
import { fetchKomik } from "@/lib/api";
import { optional, searchAnime, searchBatch } from "@/lib/catalogue";
import { cleanTitle, statusLabel } from "@/lib/format";
import type { AdvanceSearchKomikResponse } from "@/lib/komikTypes";
import { normalizeKeyword } from "@/lib/search";
import { pageMeta } from "@/lib/seo";
import { allowVisitor, SEARCHES_PER_MINUTE } from "@/lib/visitorLimit";

interface Props {
  searchParams: Promise<{ q?: string | string[] }>;
}

const readQuery = async (searchParams: Props["searchParams"]) => {
  const { q } = await searchParams;
  return ((Array.isArray(q) ? q[0] : q) ?? "").trim().slice(0, 80);
};

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const query = await readQuery(searchParams);
  return pageMeta({
    image: "search",
    title: query ? `Hasil pencarian "${query}" - Mugenime` : "Cari Anime dan Komik - Mugenime",
    description: "Cari anime, batch, movie, dan komik di Mugenime.",
    robots: { index: false },
  });
}

export default async function SearchPage({ searchParams }: Readonly<Props>) {
  const query = await readQuery(searchParams);
  const keyword = normalizeKeyword(query);

  return (
    <div className="shell">
      <PageHeader title={query ? <>Hasil untuk “{query}”</> : "Cari anime dan komik"} />
      <SearchInput key={query} variant="page" defaultValue={query} className="mb-10 max-w-2xl" collapsed />
      {keyword.length < 3 ? (
        <EmptyState
          icon={SearchX}
          title="Ketik minimal 3 huruf"
          description="Kata kunci yang lebih panjang memberi hasil yang lebih tepat."
        />
      ) : (
        <Results keyword={keyword} />
      )}
    </div>
  );
}

async function Results({ keyword }: Readonly<{ keyword: string }>) {
  if (!(await allowVisitor("search", SEARCHES_PER_MINUTE))) {
    return (
      <EmptyState
        icon={Timer}
        title="Pencarianmu terlalu cepat"
        description="Tunggu sekitar satu menit, lalu muat ulang halaman ini."
      />
    );
  }

  const [animeResponse, batchResponse, komikResponse] = await Promise.all([
    optional(searchAnime(keyword)),
    optional(searchBatch(keyword)),
    optional(
      fetchKomik<AdvanceSearchKomikResponse>(
        `advanceSearch?page=1&take=10&sort=latest&sortOrder=desc&search=${encodeURIComponent(keyword)}`,
      ),
    ),
  ]);
  if (!animeResponse && !batchResponse && !komikResponse) throw new Error("Pencarian gagal dimuat.");

  const anime = animeResponse?.animeList ?? [];
  const batches = batchResponse?.anime_list ?? [];
  const comics = komikResponse?.data?.data ?? [];
  const failed = [
    !animeResponse && "anime",
    !batchResponse && "batch",
    !komikResponse && "komik",
  ].filter(Boolean);

  const notice = failed.length > 0 && (
    <p role="status" className="bg-card text-muted-foreground rounded-2xl p-4">
      Hasil {failed.join(" dan ")} belum bisa dimuat. Coba lagi beberapa menit lagi.
    </p>
  );

  if (!anime.length && !batches.length && !comics.length) {
    return (
      <div className="space-y-4">
        {notice}
        <EmptyState
          icon={SearchX}
          title="Judul itu belum ketemu"
          description="Periksa ejaannya, atau coba judul Jepangnya. Judul pendek biasanya memberi hasil lebih banyak."
        >
          <Button asChild variant="secondary">
            <a href="/list-anime">Lihat semua judul A–Z</a>
          </Button>
        </EmptyState>
      </div>
    );
  }

  return (
    <div className="space-y-13">
      {notice}
      {anime.length > 0 && (
        <section>
          <SectionHeading title={`Anime (${anime.length})`} />
          <ul className={rowGrid}>
            {anime.map((item) => (
              <li key={item.animeId} className="min-w-0">
                <AnimeRow
                  href={`/anime/${item.animeId}`}
                  title={cleanTitle(item.title)}
                  poster={item.poster}
                  detail={statusLabel(item.status)}
                  aside={<Score value={item.score} />}
                />
              </li>
            ))}
          </ul>
          {batches.length > 0 && (
            <Button asChild variant="link" className="mt-3 px-0">
              <a href="#batch">
                Lihat juga batch dan movie
                <ArrowDown />
              </a>
            </Button>
          )}
        </section>
      )}
      {batches.length > 0 && (
        <section id="batch">
          <SectionHeading title={`Batch dan movie (${batches.length})`} />
          <ul className="grid gap-x-5 gap-y-7 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
            {batches.map((item) => (
              <li key={item.slug} className="min-w-0">
                <BatchAnimeCard anime={item} />
              </li>
            ))}
          </ul>
        </section>
      )}
      {comics.length > 0 && (
        <section>
          <SectionHeading title={`Komik (${comics.length})`} />
          <ul className="grid grid-cols-2 gap-x-3.5 gap-y-6 sm:grid-cols-4 lg:grid-cols-5 2xl:grid-cols-6">
            {comics.map((item) => (
              <li key={item.slug} className="min-w-0">
                <KomikTile komik={item} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
