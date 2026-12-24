import Link from "next/link";
import type { ReactNode } from "react";
import Poster from "@/components/poster";

interface AnimeRowProps {
  href: string;
  title: string;
  poster?: string | null;
  /** Baris kecil di bawah judul. */
  detail?: ReactNode;
  /** Skor atau ikon di ujung kanan. */
  aside?: ReactNode;
}

/** Kartu mendatar: poster kecil, judul, dan satu keterangan. */
export default function AnimeRow({ href, title, poster, detail, aside }: Readonly<AnimeRowProps>) {
  return (
    <Link
      href={href}
      prefetch={false}
      className="group bg-card hover:bg-accent grid h-full grid-cols-[4rem_minmax(0,1fr)_auto] items-center gap-3.5 rounded-2xl p-2.5 pr-4 transition-colors"
    >
      <Poster src={poster} className="rounded-lg" />
      <span className="min-w-0">
        <span className="font-heading line-clamp-2 leading-snug font-bold">{title}</span>
        {detail ? <span className="text-muted-foreground mt-0.5 block text-sm">{detail}</span> : null}
      </span>
      {aside}
    </Link>
  );
}

export const rowGrid = "grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-3.5";
