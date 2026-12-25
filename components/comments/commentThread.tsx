"use client";

import { ChevronDown } from "lucide-react";
import { useState, type CSSProperties } from "react";
import CommentItem from "@/components/comments/commentItem";
import LazyEditor from "@/components/comments/lazyEditor";
import { Button } from "@/components/ui/button";
import type { CommentActions } from "@/hooks/useComments";
import type { Thread } from "@/lib/comments";
import type { CommentData } from "@/services/comment-service";

const VISIBLE_REPLIES = 2;
/** Tombolnya baru berguna kalau yang disembunyikan lebih dari satu. */
const COLLAPSE_FROM = VISIBLE_REPLIES + 2;

interface CommentThreadProps {
  thread: Thread;
  actions: CommentActions;
  onDelete: (comment: CommentData) => void;
}

/** Satu komentar beserta balasannya. Garis penghubungnya ada di app/globals.css (.thread). */
export default function CommentThread({ thread, actions, onDelete }: Readonly<CommentThreadProps>) {
  const [showAll, setShowAll] = useState(false);
  const [replyTo, setReplyTo] = useState<CommentData | null>(null);
  const { root, replies } = thread;
  const visible = showAll || replies.length < COLLAPSE_FROM ? replies : replies.slice(0, VISIBLE_REPLIES);
  const hiddenCount = replies.length - visible.length;

  const item = (comment: CommentData, isReply = false) => (
    <CommentItem
      comment={comment}
      actions={actions}
      onDelete={onDelete}
      onReply={(target) => setReplyTo((current) => (current?.id === target.id ? null : target))}
      isReplying={replyTo?.id === comment.id}
      isReply={isReply}
    />
  );

  return (
    <li className="thread bg-card rounded-3xl p-4 sm:p-5">
      <div data-has-replies={replies.length > 0 || undefined}>{item(root)}</div>
      {replies.length > 0 && (
        <ul data-replies>
          {visible.map((reply) => (
            <li key={reply.id}>{item(reply, true)}</li>
          ))}
          {hiddenCount > 0 && (
            <li style={{ "--turn": "2.375rem" } as CSSProperties}>
              <Button variant="soft" onClick={() => setShowAll(true)}>
                <ChevronDown />
                Lihat {hiddenCount} balasan lagi
              </Button>
            </li>
          )}
        </ul>
      )}
      {replyTo && (
        <div className="mt-4 border-t pt-4">
          <LazyEditor
            key={replyTo.id}
            replyTo={replyTo.profiles?.full_name || "Pengguna"}
            submitLabel="Balas"
            onCancel={() => setReplyTo(null)}
            onSubmit={async (html) => {
              const sent = await actions.post(html, replyTo.id);
              if (sent) {
                setReplyTo(null);
                // Balasan yang baru dikirim langsung terlihat.
                setShowAll(true);
              }
              return sent;
            }}
          />
        </div>
      )}
    </li>
  );
}
