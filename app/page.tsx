import { BookOpen, Flame, Layers, Sparkles } from "lucide-react";
import AnimeGrid from "@/components/animeGrid";
import AnimeRow, { rowGrid } from "@/components/animeRow";
import Announcement from "@/components/announcement";
import BatchAnimeCard from "@/components/batchAnimeCard";
import CommentSection from "@/components/commentSection";
import ContinueWatching from "@/components/home/continueWatching";
import Hero from "@/components/home/hero";
import KomikTile from "@/components/komikTile";
import MobileWelcomeDialog from "@/components/mobileWelcomeDialog";
import Score from "@/components/score";
import SectionHeading from "@/components/sectionHeading";
import { fetchKomik } from "@/lib/api";
import { getBatchLatest, getHome, optional, required } from "@/lib/catalogue";
import type { KomikHomeResponse } from "@/lib/komikTypes";

export const revalidate = 1800;

const HERO_COUNT = 5;

export default async function HomePage() {
  const [home, batch, komik] = await Promise.all([
    required(getHome(), "Gagal memuat beranda anime."),
    optional(getBatchLatest(1)),
    optional(fetchKomik<KomikHomeResponse>("home")),
  ]);
  if (!home.ongoing?.animeList?.length) throw new Error("Gagal memuat beranda anime.");

  const ongoing = home.ongoing.animeList;
  const completed = home.completed?.animeList?.slice(0, 9) ?? [];
  const batches = batch?.anime_list?.slice(0, 6) ?? [];
  const comics = komik?.data?.newest?.slice(0, 5) ?? [];

  return (
    <div className="shell space-y-13 lg:space-y-18">
      <MobileWelcomeDialog />
      <div>
        <h1 className="sr-only">Nonton anime subtitle Indonesia di Mugenime</h1>
        <Hero list={ongoing.slice(0, HERO_COUNT)} />
        <div className="mt-8 lg:mt-6">
          <Announcement />
        </div>
      </div>

      <ContinueWatching />

      <section>
        <SectionHeading icon={Flame} title="Anime ongoing" href="/ongoing-anime" />
        <AnimeGrid
          list={ongoing.slice(0, 12)}
          // Dua baris penuh: 10 poster, atau 12 di layar lebar.
          className="[&>li:nth-child(n+11)]:hidden 2xl:[&>li:nth-child(n+11)]:block"
        />
      </section>

      <section>
        <SectionHeading icon={BookOpen} title="Komik terbaru" href={comics.length ? "/update-komik" : undefined} />
        {comics.length ? (
          <ul className="no-scrollbar -mx-4 grid snap-x auto-cols-[40%] grid-flow-col gap-3.5 overflow-x-auto scroll-px-4 px-4 pt-1 sm:mx-0 sm:auto-cols-auto sm:grid-flow-row sm:grid-cols-5 sm:gap-x-5 sm:overflow-visible sm:px-0">
            {comics.map((item) => (
              <li key={item.slug} className="min-w-0 snap-start">
                <KomikTile komik={item} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="bg-card text-muted-foreground rounded-2xl p-4">
            Komik sedang dalam perbaikan. Bagian ini terisi lagi begitu servernya kembali.
          </p>
        )}
      </section>

      {completed.length > 0 && (
        <section>
          <SectionHeading icon={Sparkles} title="Anime tamat" href="/completed-anime" />
          <ul className={rowGrid}>
            {completed.map((anime) => (
              <li key={anime.animeId} className="min-w-0">
                <AnimeRow
                  href={`/anime/${anime.animeId}`}
                  title={anime.title}
                  poster={anime.poster}
                  detail={anime.episodes ? `${anime.episodes} episode` : undefined}
                  aside={<Score value={anime.score} />}
                />
              </li>
            ))}
          </ul>
        </section>
      )}

      {batches.length > 0 && (
        <section>
          <SectionHeading icon={Layers} title="Batch dan movie" href="/batch-anime" />
          <ul className="no-scrollbar -mx-4 grid snap-x auto-cols-[82%] grid-flow-col gap-3.5 overflow-x-auto scroll-px-4 px-4 pt-1 sm:mx-0 sm:auto-cols-auto sm:grid-flow-row sm:grid-cols-2 sm:gap-x-5 sm:gap-y-7 sm:overflow-visible sm:px-0 lg:grid-cols-3">
            {batches.map((anime) => (
              <li key={anime.slug} className="min-w-0 snap-start">
                <BatchAnimeCard anime={anime} />
              </li>
            ))}
          </ul>
        </section>
      )}

      <CommentSection
        identifier="general"
        page_url="/"
        title="Obrolan umum"
        prompt="Suasana hatimu hari ini?"
      />
    </div>
  );
}
