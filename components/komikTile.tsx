import Link from "next/link";
import Poster from "@/components/poster";
import { Badge } from "@/components/ui/badge";
import type { KomikItem } from "@/lib/komikTypes";

/** Kartu komik ringkas untuk beranda dan pencarian. */
export default function KomikTile({ komik }: Readonly<{ komik: KomikItem }>) {
  const chapter = komik.chapters?.[0]?.chapterIndex;
  return (
    <Link href={`/komik/${komik.slug}`} prefetch={false} className="group block">
      <span className="relative block transition-transform duration-200 group-hover:-translate-y-1">
        <Poster src={komik.cover} />
        {komik.format ? (
          <Badge className="absolute top-2.5 left-2.5 capitalize">{komik.format}</Badge>
        ) : null}
      </span>
      <span className="font-heading group-hover:text-primary mt-2.5 line-clamp-2 leading-snug font-bold transition-colors">
        {komik.title}
      </span>
      {chapter ? (
        <span className="text-muted-foreground mt-0.5 block text-sm">Chapter {chapter}</span>
      ) : null}
    </Link>
  );
}
