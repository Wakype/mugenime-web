import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import PageHeader from "@/components/pageHeader";
import { getGenres, required } from "@/lib/catalogue";
import { toPage, toSegment } from "@/lib/slug";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  image: "genre-anime",
  title: "Daftar Genre Anime Sub Indo - Mugenime",
  description:
    "Jelajahi anime subtitle Indonesia berdasarkan genre, mulai dari action, romance, dan comedy hingga fantasy.",
});

interface Props {
  searchParams: Promise<{ genre?: string; page?: string }>;
}

export default async function GenrePage({ searchParams }: Readonly<Props>) {
  const { genre, page } = await searchParams;
  // Bentuk alamat lama: /genre-anime?genre=action&page=2
  const slug = typeof genre === "string" ? toSegment(genre) : null;
  if (slug) redirect(`/genre-anime/${slug}${toPage(page) > 1 ? `?page=${toPage(page)}` : ""}`);

  const { genreList } = await required(getGenres(), "Gagal memuat daftar genre.");
  const genres = [...genreList].sort((a, b) => a.title.localeCompare(b.title));

  return (
    <div className="shell">
      <PageHeader title="Genre anime" description="Mau nonton yang seperti apa hari ini?" />
      <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4 lg:gap-3 2xl:grid-cols-5">
        {genres.map((item) => (
          <li key={item.genreId}>
            <Link
              href={`/genre-anime/${item.genreId}`}
              prefetch={false}
              className="group bg-card hover:bg-tint hover:text-primary font-heading flex min-h-14 items-center justify-between gap-2 rounded-2xl px-4 text-[1.0625rem] font-bold transition-colors lg:min-h-16 lg:px-5"
            >
              {item.title}
              <ChevronRight
                className="text-muted-foreground group-hover:text-primary size-4.5 shrink-0 transition-transform group-hover:translate-x-0.5"
                aria-hidden
              />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
