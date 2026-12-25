"use client";

import { History, LogIn, Play, RotateCw, Trash2, WifiOff } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import ConfirmDialog from "@/components/confirmDialog";
import EmptyState from "@/components/emptyState";
import Poster from "@/components/poster";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/context/auth-context";
import { useWatchHistory } from "@/hooks/useWatchHistory";
import { episodeNumber, relativeTime } from "@/lib/format";
import { groupHistory, type HistoryGroup } from "@/lib/watchHistory";

const episodeLabel = (title: string) => {
  const number = episodeNumber(title);
  return number ? `Episode ${number}` : title;
};

export default function HistoryList() {
  const { loginWithGoogle } = useAuth();
  const { items, isReady, hasFailed, isGuest, removeAnime, clear } = useWatchHistory();

  if (!isReady) {
    return (
      <div className="grid gap-3 lg:grid-cols-2" role="status" aria-label="Memuat riwayat">
        {[0, 1, 2, 3].map((item) => (
          <Skeleton key={item} className="h-44 rounded-3xl" />
        ))}
      </div>
    );
  }
  if (hasFailed) {
    return (
      <EmptyState icon={WifiOff} title="Riwayat belum bisa dimuat" description="Periksa koneksimu, lalu muat ulang halaman ini.">
        <Button variant="secondary" onClick={() => location.reload()}>
          <RotateCw />
          Muat ulang
        </Button>
      </EmptyState>
    );
  }

  const groups = groupHistory(items);
  const remove = async (group: HistoryGroup) => {
    if (await removeAnime(group.slug)) toast("Dihapus dari riwayat", { description: group.title });
    else toast.error("Riwayat gagal dihapus. Coba lagi.");
  };

  return (
    <div className="space-y-6">
      {isGuest && (
        <div className="bg-card flex flex-wrap items-center justify-between gap-x-6 gap-y-3.5 rounded-3xl p-4 sm:px-5">
          <div>
            <p className="heading text-lg">Simpan riwayat di akunmu</p>
            <p className="text-muted-foreground text-[0.9375rem]">
              Tanpa akun, riwayat hanya ada di perangkat ini dan terhapus setelah 30 hari.
            </p>
          </div>
          <Button onClick={() => loginWithGoogle()} className="max-sm:w-full">
            <LogIn />
            Masuk dengan Google
          </Button>
        </div>
      )}

      {groups.length === 0 ? (
        <EmptyState
          icon={History}
          title="Belum ada riwayat"
          description="Episode yang kamu tonton lebih dari 10 detik muncul di sini."
        >
          <Button asChild>
            <Link href="/ongoing-anime" prefetch={false}>
              Mulai nonton
            </Link>
          </Button>
        </EmptyState>
      ) : (
        <>
          <div className="flex items-center justify-between gap-3">
            <p className="text-muted-foreground font-medium">
              {groups.length} anime, {items.length} episode
            </p>
            <ConfirmDialog
              trigger={
                <Button variant="ghost">
                  <Trash2 />
                  Hapus semua
                </Button>
              }
              title="Hapus semua riwayat?"
              description={`Riwayat ${groups.length} anime dihapus dan tidak bisa dikembalikan.`}
              confirmLabel="Hapus semua"
              onConfirm={async () => {
                if (await clear()) toast("Riwayat dikosongkan");
                else toast.error("Riwayat gagal dihapus. Coba lagi.");
              }}
            />
          </div>
          <ul className="grid gap-3 lg:grid-cols-2 lg:gap-4">
            {groups.map((group) => (
              <HistoryCard key={group.slug} group={group} onRemove={() => void remove(group)} />
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

function HistoryCard({ group, onRemove }: Readonly<{ group: HistoryGroup; onRemove: () => void }>) {
  const [last, ...older] = group.episodes;
  return (
    <li className="bg-card grid grid-cols-[5.5rem_minmax(0,1fr)] gap-x-4 rounded-3xl p-3 sm:grid-cols-[7rem_minmax(0,1fr)]">
      <Link href={`/anime/${group.slug}`} prefetch={false} aria-label={`Info ${group.title}`} className="self-start rounded-xl">
        <Poster src={group.poster} />
      </Link>
      <div className="flex min-w-0 flex-col">
        <div className="flex items-start gap-1">
          <div className="min-w-0 flex-1 pt-1.5">
            <h2 className="heading line-clamp-2 text-lg leading-snug">{group.title}</h2>
            <p className="text-muted-foreground mt-0.5 text-sm">{relativeTime(group.updatedAt)}</p>
          </div>
          <Button variant="ghost" size="icon" onClick={onRemove} aria-label={`Hapus ${group.title} dari riwayat`}>
            <Trash2 />
          </Button>
        </div>
        <Button asChild variant="soft" className="mt-2.5 self-start">
          <Link href={`/watch/${group.slug}/${last.episode_slug}`} prefetch={false}>
            <Play className="fill-current" />
            {episodeLabel(last.episode_title)}
          </Link>
        </Button>
        {older.length > 0 && (
          <ul className="no-scrollbar mt-2 flex gap-1.5 overflow-x-auto" aria-label="Episode sebelumnya yang ditonton">
            {older.slice(0, 12).map((item) => (
              <li key={item.episode_slug}>
                <Link
                  href={`/watch/${group.slug}/${item.episode_slug}`}
                  prefetch={false}
                  aria-label={episodeLabel(item.episode_title)}
                  className="bg-background hover:bg-accent grid h-11 min-w-11 place-items-center rounded-xl px-2.5 text-sm font-semibold tabular-nums transition-colors"
                >
                  {episodeNumber(item.episode_title) ?? "Lihat"}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </li>
  );
}
