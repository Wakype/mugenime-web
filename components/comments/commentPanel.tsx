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
import { Skeleton } from "@/components/ui/skeleton";
import { useComments } from "@/hooks/useComments";
import { buildThreads, isDeleted, type CommentSort } from "@/lib/comments";
import { cn } from "@/lib/utils";
import type { CommentData } from "@/services/comment-service";

const SORTS: { value: CommentSort; label: string }[] = [
  { value: "newest", label: "Terbaru" },
  { value: "oldest", label: "Terlama" },
  { value: "popular", label: "Populer" },
];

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
          {count > 0 && (
            <span className="bg-tint text-primary rounded-full px-3 py-0.5 text-lg font-bold tabular-nums">{count}</span>
          )}
        </h2>
        {threads.length > 1 && (
          <div role="group" aria-label="Urutkan komentar" className="bg-veil flex rounded-full p-0.5 max-sm:w-full">
            {SORTS.map((option) => (
              <button
                key={option.value}
                type="button"
                aria-pressed={sort === option.value}
                onClick={() => setSort(option.value)}
                className={cn(
                  "min-h-11 flex-1 rounded-full px-4.5 text-[0.9375rem] font-semibold transition-colors",
                  sort === option.value ? "bg-raised" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {option.label}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_21rem] lg:gap-6">
        <aside className="grid gap-3 lg:sticky lg:top-[calc(var(--header)+1rem)] lg:order-2">
          <Reactions prompt={prompt} reactions={reactions} onReact={(type) => void react(type)} />
          <Rules />
        </aside>

        <div className="min-w-0 space-y-3.5">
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
            <ul className="space-y-3.5">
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
    <div className="space-y-3.5" role="status" aria-label="Memuat komentar">
      {[0, 1, 2].map((item) => (
        <div key={item} className="bg-card flex gap-3.5 rounded-3xl p-5">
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
