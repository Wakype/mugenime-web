import Link from "next/link";
import { Star } from "lucide-react";
import Poster from "@/components/poster";
import { Badge } from "@/components/ui/badge";
import type { Anime } from "@/lib/types";

interface AnimeCardProps {
  anime: Anime;
  priority?: boolean;
}

/** Kartu poster untuk semua daftar anime: ongoing, tamat, genre, dan jadwal. */
export default function AnimeCard({ anime, priority }: Readonly<AnimeCardProps>) {
  const { title, episodes, score, releaseDay, season } = anime;
  const ongoing = Boolean(releaseDay);
  const left = releaseDay || season;
  const right = anime.latestReleaseDate || anime.lastReleaseDate;
  const genres = anime.genreList ?? anime.genres;

  return (
    <Link href={`/anime/${anime.animeId}`} prefetch={false} className="group block">
      <span className="relative block overflow-hidden rounded-xl transition-transform duration-200 group-hover:-translate-y-1">
        <Poster src={anime.poster} priority={priority} />
        {episodes ? (
          <Badge className="absolute top-2.5 left-2.5">
            {ongoing ? `Episode ${episodes}` : `${episodes} episode`}
          </Badge>
        ) : null}
        {score ? (
          <Badge variant="overlay" className="absolute top-2.5 right-2.5">
            <Star className="fill-amber-400 text-amber-400" aria-hidden />
            <span className="sr-only">Skor </span>
            {score}
          </Badge>
        ) : null}
        {left || right ? (
          <span className="absolute inset-x-0 bottom-0 flex justify-between gap-2 bg-linear-to-t from-black/90 to-transparent px-3 pt-12 pb-2.5 text-[0.8125rem] font-semibold text-white">
            <span className="truncate">{left}</span>
            <span className="shrink-0">{right}</span>
          </span>
        ) : null}
      </span>
      <span className="font-heading group-hover:text-primary mt-2.5 line-clamp-2 text-base leading-snug font-bold transition-colors lg:text-[1.0625rem]">
        {title}
      </span>
      {genres?.length ? (
        <span className="text-muted-foreground mt-0.5 line-clamp-1 text-sm">
          {genres.map((genre) => genre.title).join(", ")}
        </span>
      ) : null}
    </Link>
  );
}
