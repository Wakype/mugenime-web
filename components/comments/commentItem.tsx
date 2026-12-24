"use client";

import { MoreHorizontal, Pencil, Reply, ShieldCheck, ThumbsDown, ThumbsUp, Trash2, UserRound } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import CommentBody from "@/components/comments/commentBody";
import LazyEditor from "@/components/comments/lazyEditor";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import UserAvatar from "@/components/userAvatar";
import { useAuth } from "@/context/auth-context";
import type { CommentActions } from "@/hooks/useComments";
import { countVotes, isDeleted } from "@/lib/comments";
import { relativeTime } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { CommentData } from "@/services/comment-service";

const FULL_DATE = new Intl.DateTimeFormat("id-ID", { dateStyle: "long", timeStyle: "short" });
const isStaff = (role?: string) => role === "admin" || role === "superadmin";

interface CommentItemProps {
  comment: CommentData;
  actions: CommentActions;
  onDelete: (comment: CommentData) => void;
  isReply?: boolean;
}

export default function CommentItem({ comment, actions, onDelete, isReply }: Readonly<CommentItemProps>) {
  const { user } = useAuth();
  const [mode, setMode] = useState<"view" | "edit" | "reply">("view");
  const deleted = isDeleted(comment);
  const name = comment.profiles?.full_name || "Pengguna";
  const isOwner = user?.id === comment.user_id;
  const myVote = user && comment.comment_votes?.find((vote) => vote.user_id === user.id)?.vote_type;
  const avatarSize = isReply ? "size-9 text-base" : "size-11";

  return (
    <article className="flex gap-3 sm:gap-3.5" aria-label={deleted ? "Komentar dihapus" : `Komentar ${name}`}>
      {deleted ? (
        <span className={cn("bg-muted text-muted-foreground grid shrink-0 place-items-center rounded-full", avatarSize)}>
          <UserRound className="size-4.5" aria-hidden />
        </span>
      ) : (
        <UserAvatar name={name} src={comment.profiles?.avatar_url} className={avatarSize} />
      )}

      <div className="min-w-0 flex-1">
        {deleted ? (
          <p className="text-muted-foreground py-2">Komentar ini sudah dihapus.</p>
        ) : (
          <>
            <header className="flex min-h-9 items-center gap-2">
              <div className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-2">
                <span className="max-w-full truncate font-semibold">{name}</span>
                {isStaff(comment.profiles?.role) && (
                  <span className="text-primary inline-flex items-center gap-1 text-sm font-semibold">
                    <ShieldCheck className="size-4 self-center" aria-hidden />
                    Admin
                  </span>
                )}
                {isOwner && <span className="text-muted-foreground text-sm font-semibold">Kamu</span>}
                <time
                  dateTime={comment.created_at}
                  title={FULL_DATE.format(new Date(comment.created_at))}
                  className="text-muted-foreground text-sm"
                >
                  {relativeTime(comment.created_at)}
                </time>
              </div>
              {(isOwner || isStaff(user?.role)) && (
                <DropdownMenu modal={false}>
                  <DropdownMenuTrigger
                    aria-label={`Kelola komentar ${name}`}
                    className="text-muted-foreground hover:bg-accent hover:text-foreground -my-1 -mr-2 grid size-11 shrink-0 place-items-center rounded-full transition-colors"
                  >
                    <MoreHorizontal className="size-5" aria-hidden />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    {isOwner && (
                      <DropdownMenuItem onSelect={() => setMode("edit")}>
                        <Pencil className="size-4.5" />
                        Ubah
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuItem variant="destructive" onSelect={() => onDelete(comment)}>
                      <Trash2 className="size-4.5" />
                      Hapus
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
            </header>

            {mode === "edit" ? (
              <div className="mt-1.5">
                <LazyEditor
                  initialHtml={comment.content}
                  submitLabel="Simpan"
                  onCancel={() => setMode("view")}
                  onSubmit={async (html) => {
                    const saved = await actions.edit(comment.id, html);
                    if (saved) setMode("view");
                    return saved;
                  }}
                />
              </div>
            ) : (
              <CommentBody html={comment.content} />
            )}

            {mode !== "edit" && (
              <div className="-ml-2.5 flex items-center">
                <VoteButton
                  label="Suka"
                  icon={ThumbsUp}
                  count={countVotes(comment, 1)}
                  isActive={myVote === 1}
                  onClick={() => void actions.vote(comment, 1)}
                />
                <VoteButton
                  label="Tidak suka"
                  icon={ThumbsDown}
                  count={countVotes(comment, -1)}
                  isActive={myVote === -1}
                  onClick={() => void actions.vote(comment, -1)}
                />
                  <button
                    type="button"
                    aria-expanded={mode === "reply"}
                    onClick={() => {
                      if (!user) return void toast("Masuk dulu untuk membalas komentar.");
                      setMode((value) => (value === "reply" ? "view" : "reply"));
                    }}
                    className="text-muted-foreground hover:text-primary aria-expanded:text-primary inline-flex min-h-11 items-center gap-2 rounded-full px-3 text-[0.9375rem] font-semibold transition-colors"
                  >
                    <Reply className="size-4.5" aria-hidden />
                    Balas
                  </button>
              </div>
            )}

            {mode === "reply" && (
              <div className="mt-1.5">
                <LazyEditor
                  replyTo={name}
                  submitLabel="Balas"
                  onCancel={() => setMode("view")}
                  onSubmit={async (html) => {
                    const sent = await actions.post(html, comment.id);
                    if (sent) setMode("view");
                    return sent;
                  }}
                />
              </div>
            )}
          </>
        )}
      </div>
    </article>
  );
}

function VoteButton({
  label,
  icon: Icon,
  count,
  isActive,
  onClick,
}: Readonly<{ label: string; icon: typeof ThumbsUp; count: number; isActive: boolean; onClick: () => void }>) {
  return (
    <button
      type="button"
      aria-label={`${label}, ${count}`}
      aria-pressed={isActive}
      onClick={onClick}
      className="text-muted-foreground hover:text-primary aria-pressed:text-primary inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-full px-2.5 text-[0.9375rem] font-semibold tabular-nums transition-colors"
    >
      <Icon className={cn("size-4.5", isActive && "fill-current")} aria-hidden />
      {count > 0 && count}
    </button>
  );
}
