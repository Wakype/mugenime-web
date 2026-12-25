"use client";

import { MoreHorizontal, Pencil, Reply, ShieldCheck, ThumbsDown, ThumbsUp, Trash2, UserRound } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import CommentBody from "@/components/comments/commentBody";
import LazyEditor from "@/components/comments/lazyEditor";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
  actions: Pick<CommentActions, "edit" | "vote">;
  onDelete: (comment: CommentData) => void;
  onReply: (comment: CommentData) => void;
  /** Editor balasan untuk komentar ini sedang terbuka di bawah utas. */
  isReplying: boolean;
  isReply?: boolean;
}

export default function CommentItem({
  comment,
  actions,
  onDelete,
  onReply,
  isReplying,
  isReply,
}: Readonly<CommentItemProps>) {
  const { user } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const deleted = isDeleted(comment);
  const name = comment.profiles?.full_name || "Pengguna";
  const isOwner = user?.id === comment.user_id;
  const myVote = user && comment.comment_votes?.find((vote) => vote.user_id === user.id)?.vote_type;
  // Ukuran ini dipakai juga oleh garis utas di app/globals.css (.thread).
  const avatarSize = isReply ? "size-8 text-sm sm:size-9 sm:text-base" : "size-11";

  return (
    <article
      className={cn("flex", isReply ? "gap-2.5 sm:gap-3" : "gap-3 sm:gap-3.5")}
      aria-label={deleted ? "Komentar dihapus" : `Komentar ${name}`}
    >
      {deleted ? (
        <span className={cn("bg-muted text-muted-foreground grid shrink-0 place-items-center rounded-full", avatarSize)}>
          <UserRound className="size-4.5" aria-hidden />
        </span>
      ) : (
        <UserAvatar name={name} src={comment.profiles?.avatar_url} className={avatarSize} />
      )}

      {deleted ? (
        <p className={cn("text-muted-foreground italic", isReply ? "pt-1 sm:pt-1.5" : "pt-2.5")}>
          Komentar ini sudah dihapus.
        </p>
      ) : (
        <div className="min-w-0 flex-1">
          <header className="flex min-h-9 items-start gap-2">
            <div className={cn("min-w-0 flex-1", isReply && "flex flex-wrap items-center gap-x-2 pt-1 sm:pt-1.5")}>
              <p className="flex max-w-full min-w-0 flex-wrap items-center gap-x-2 gap-y-0.5 leading-6">
                <span className="max-w-full truncate font-semibold">{name}</span>
                {isStaff(comment.profiles?.role) && (
                  <Badge variant="soft">
                    <ShieldCheck aria-hidden />
                    Admin
                  </Badge>
                )}
                {isOwner && <Badge variant="secondary">Kamu</Badge>}
              </p>
              <time
                dateTime={comment.created_at}
                title={FULL_DATE.format(new Date(comment.created_at))}
                className="text-muted-foreground block text-sm"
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
                    <DropdownMenuItem onSelect={() => setIsEditing(true)}>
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

          {isEditing ? (
            <div className="mt-2">
              <LazyEditor
                initialHtml={comment.content}
                submitLabel="Simpan"
                onCancel={() => setIsEditing(false)}
                onSubmit={async (html) => {
                  const saved = await actions.edit(comment.id, html);
                  if (saved) setIsEditing(false);
                  return saved;
                }}
              />
            </div>
          ) : (
            <>
              <div className="mt-1.5">
                <CommentBody html={comment.content} />
              </div>
              <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                <div className="bg-veil flex items-center rounded-full">
                  <VoteButton
                    label="Suka"
                    icon={ThumbsUp}
                    count={countVotes(comment, 1)}
                    isActive={myVote === 1}
                    onClick={() => void actions.vote(comment, 1)}
                  />
                  <span className="bg-foreground/15 h-5 w-px" aria-hidden />
                  <VoteButton
                    label="Tidak suka"
                    icon={ThumbsDown}
                    count={countVotes(comment, -1)}
                    isActive={myVote === -1}
                    onClick={() => void actions.vote(comment, -1)}
                  />
                </div>
                <Button
                  variant="ghost"
                  aria-expanded={isReplying}
                  aria-label={`Balas ${name}`}
                  onClick={() => {
                    if (!user) return void toast("Masuk dulu untuk membalas komentar.");
                    onReply(comment);
                  }}
                  className="aria-expanded:text-primary px-4"
                >
                  <Reply />
                  Balas
                </Button>
              </div>
            </>
          )}
        </div>
      )}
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
      className="text-muted-foreground hover:text-foreground aria-pressed:text-primary inline-flex min-h-11 min-w-12 items-center justify-center gap-2 rounded-full px-3.5 text-[0.9375rem] font-semibold tabular-nums transition-[color,transform] active:scale-95"
    >
      <Icon className={cn("size-4.5", isActive && "fill-current")} aria-hidden />
      {count > 0 && count}
    </button>
  );
}
