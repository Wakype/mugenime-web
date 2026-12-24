import Link from "next/link";
import Poster from "@/components/poster";
import { Badge } from "@/components/ui/badge";
import type { KS_AnimeItem } from "@/lib/batchAnimeTypes";
import { batchTitle } from "@/lib/format";

/** Kartu batch. Gambarnya mendatar, berbeda dari poster anime. */
export default function BatchAnimeCard({ anime }: Readonly<{ anime: KS_AnimeItem }>) {
  const { title, isBluray } = batchTitle(anime.title);
  return (
    <Link href={`/batch-anime/${anime.slug}`} prefetch={false} className="group block">
      <span className="relative block transition-transform duration-200 group-hover:-translate-y-1">
        <Poster src={anime.poster} className="aspect-video" />
        {isBluray ? <Badge className="absolute top-2.5 left-2.5">BD</Badge> : null}
      </span>
      <span className="font-heading group-hover:text-primary mt-2.5 line-clamp-2 text-[1.0625rem] leading-snug font-bold transition-colors">
        {title}
      </span>
      {anime.genres?.length ? (
        <span className="text-muted-foreground mt-0.5 line-clamp-1 text-sm">
          {anime.genres.map((genre) => genre.name).join(", ")}
        </span>
      ) : null}
    </Link>
  );
}
