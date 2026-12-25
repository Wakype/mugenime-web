"use client";

import { Bookmark, BookOpen, Star, X } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import { AnimeGridSkeleton } from "@/components/animeGrid";
import EmptyState from "@/components/emptyState";
import Poster from "@/components/poster";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useStoreReady } from "@/hooks/useStoreReady";
import { useStore, type BookmarkItem } from "@/lib/store";

const hrefOf = (item: BookmarkItem) => {
  if (item.category === "komik") return `/komik/${item.slug}`;
  return item.isBatch ? `/batch-anime/${item.slug}` : `/anime/${item.slug}`;
};

export default function BookmarkList() {
  const isReady = useStoreReady();
  const bookmarks = useStore((state) => state.bookmarks);
  if (!isReady) return <AnimeGridSkeleton />;

  const anime = bookmarks.filter((item) => item.category !== "komik");
  const komik = bookmarks.filter((item) => item.category === "komik");

  return (
    <Tabs defaultValue={!anime.length && komik.length ? "komik" : "anime"} className="gap-6">
      <TabsList aria-label="Jenis bookmark">
        <TabsTrigger value="anime">Anime ({anime.length})</TabsTrigger>
        <TabsTrigger value="komik">Komik ({komik.length})</TabsTrigger>
      </TabsList>
      <TabsContent value="anime">
        {anime.length ? (
          <Grid items={anime} />
        ) : (
          <EmptyState
            icon={Bookmark}
            title="Belum ada anime yang disimpan"
            description="Tekan Simpan di halaman anime, lalu judulnya muncul di sini."
          >
            <Button asChild>
              <Link href="/ongoing-anime" prefetch={false}>
                Cari anime ongoing
              </Link>
            </Button>
          </EmptyState>
        )}
      </TabsContent>
      <TabsContent value="komik">
        {komik.length ? (
          <Grid items={komik} />
        ) : (
          <EmptyState
            icon={BookOpen}
            title="Belum ada komik yang disimpan"
            description="Tekan Simpan di halaman komik, lalu judulnya muncul di sini."
          >
            <Button asChild>
              <Link href="/komik" prefetch={false}>
                Buka komik
              </Link>
            </Button>
          </EmptyState>
        )}
      </TabsContent>
    </Tabs>
  );
}

function Grid({ items }: Readonly<{ items: BookmarkItem[] }>) {
  const { addBookmark, removeBookmark } = useStore();
  const remove = (item: BookmarkItem) => {
    removeBookmark(item.slug);
    toast("Dihapus dari bookmark", {
      description: item.title,
      action: { label: "Urungkan", onClick: () => addBookmark(item) },
    });
  };

  return (
    <ul className="grid grid-cols-2 gap-x-3.5 gap-y-6 sm:grid-cols-4 sm:gap-x-4.5 lg:grid-cols-5 lg:gap-x-5.5 2xl:grid-cols-6 lg:gap-y-8">
      {items.map((item) => (
        <li key={item.slug} className="relative min-w-0">
          <Link href={hrefOf(item)} prefetch={false} className="group block">
            <span className="relative block">
              <Poster src={item.poster} />
              {item.rating && item.rating !== "N/A" && item.rating !== "?" && (
                <Badge variant="overlay" className="absolute bottom-2.5 left-2.5">
                  <Star className="fill-amber-400 text-amber-400" aria-hidden />
                  <span className="sr-only">Skor </span>
                  {item.rating}
                </Badge>
              )}
            </span>
            <span className="font-heading group-hover:text-primary mt-2.5 line-clamp-2 leading-snug font-bold transition-colors">
              {item.title}
            </span>
            <span className="text-muted-foreground mt-0.5 line-clamp-1 text-sm">
              {item.isBatch ? "Batch" : item.category === "komik" ? item.format || item.author : item.studios || item.type}
            </span>
          </Link>
          <button
            type="button"
            onClick={() => remove(item)}
            aria-label={`Hapus ${item.title} dari bookmark`}
            title="Hapus dari bookmark"
            className="hover:bg-destructive absolute top-1.5 right-1.5 grid size-11 place-items-center rounded-full bg-black/70 text-white transition-colors"
          >
            <X className="size-5" aria-hidden />
          </button>
        </li>
      ))}
    </ul>
  );
}
