"use client";

import { MessageCircle, RotateCw, WifiOff } from "lucide-react";
import { useMemo, useState } from "react";
import CommentThread from "@/components/comments/commentThread";
import Composer from "@/components/comments/composer";
import Reactions from "@/components/comments/reactions";
import Rules from "@/components/comments/rules";
import EmptyState from "@/components/emptyState";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useComments } from "@/hooks/useComments";
import { buildThreads, isDeleted, type CommentSort } from "@/lib/comments";
import type { CommentData } from "@/services/comment-service";

interface CommentPanelProps {
  identifier: string;
  pageUrl: string;
  title: string;
  prompt: string;
}

export default function CommentPanel({ identifier, pageUrl, title, prompt }: Readonly<CommentPanelProps>) {
  const { status, comments, reactions, load, post, edit, vote, react, remove } = useComments(identifier, pageUrl);
  const [sort, setSort] = useState<CommentSort>("newest");
  const [toDelete, setToDelete] = useState<CommentData | null>(null);
  const threads = useMemo(() => buildThreads(comments, sort), [comments, sort]);
  const count = comments.filter((comment) => !isDeleted(comment)).length;

  return (
    <>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h2 className="heading flex items-center gap-2.5 text-2xl lg:text-3xl">
          <MessageCircle className="text-primary size-6 shrink-0" aria-hidden />
          {title}
          {count > 0 && <span className="text-muted-foreground font-bold tabular-nums">{count}</span>}
        </h2>
        {threads.length > 1 && (
          <Select value={sort} onValueChange={(value) => setSort(value as CommentSort)}>
            <SelectTrigger aria-label="Urutkan komentar">
              <SelectValue />
            </SelectTrigger>
            <SelectContent align="end">
              <SelectItem value="newest">Terbaru</SelectItem>
              <SelectItem value="oldest">Terlama</SelectItem>
              <SelectItem value="popular">Populer</SelectItem>
            </SelectContent>
          </Select>
        )}
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_21rem] lg:gap-10">
        <aside className="grid gap-3 lg:sticky lg:top-[calc(var(--header)+1rem)] lg:order-2">
          <Reactions prompt={prompt} reactions={reactions} onReact={(type) => void react(type)} />
          <Rules />
        </aside>

        <div className="min-w-0 space-y-7">
          <Composer onSubmit={(html) => post(html)} />
          {status === "loading" && <CommentSkeleton />}
          {status === "error" && (
            <EmptyState icon={WifiOff} title="Komentar belum bisa dimuat" description="Periksa koneksimu, lalu coba lagi.">
              <Button variant="secondary" onClick={() => void load()}>
                <RotateCw />
                Coba lagi
              </Button>
            </EmptyState>
          )}
          {status === "ready" && threads.length === 0 && (
            <EmptyState
              icon={MessageCircle}
              title="Belum ada komentar"
              description="Jadilah yang pertama memulai obrolan."
            />
          )}
          {threads.length > 0 && (
            <ul className="space-y-5 [&>li+li]:border-t [&>li+li]:pt-5">
              {threads.map((thread) => (
                <CommentThread
                  key={thread.root.id}
                  thread={thread}
                  actions={{ post, edit, vote }}
                  onDelete={setToDelete}
                />
              ))}
            </ul>
          )}
        </div>
      </div>

      <AlertDialog open={toDelete !== null} onOpenChange={(open) => !open && setToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus komentar ini?</AlertDialogTitle>
            <AlertDialogDescription>
              Komentar yang dihapus tidak bisa dikembalikan. Balasannya tetap tampil.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={() => {
                if (toDelete) void remove(toDelete);
              }}
            >
              Hapus
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

export function CommentSkeleton() {
  return (
    <div className="space-y-7" role="status" aria-label="Memuat komentar">
      {[0, 1, 2].map((item) => (
        <div key={item} className="flex gap-3.5">
          <Skeleton className="size-11 shrink-0 rounded-full" />
          <div className="flex-1 space-y-2.5 pt-1">
            <Skeleton className="h-4 w-36" />
            <Skeleton className="h-4 w-full max-w-md" />
            <Skeleton className="h-4 w-2/3 max-w-xs" />
          </div>
        </div>
      ))}
    </div>
  );
}
