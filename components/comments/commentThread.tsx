"use client";

import { ChevronDown } from "lucide-react";
import { useState } from "react";
import CommentItem from "@/components/comments/commentItem";
import type { CommentActions } from "@/hooks/useComments";
import type { Thread } from "@/lib/comments";
import type { CommentData } from "@/services/comment-service";

const VISIBLE_REPLIES = 2;

interface CommentThreadProps {
  thread: Thread;
  actions: CommentActions;
  onDelete: (comment: CommentData) => void;
}

export default function CommentThread({ thread, actions, onDelete }: Readonly<CommentThreadProps>) {
  const [showAll, setShowAll] = useState(false);
  const { root, replies } = thread;
  // Balasan yang baru dikirim langsung terlihat.
  const ownActions: CommentActions = {
    ...actions,
    post: async (html, parentId) => {
      const sent = await actions.post(html, parentId);
      if (sent) setShowAll(true);
      return sent;
    },
  };
  const visible = showAll ? replies : replies.slice(0, VISIBLE_REPLIES);
  const hiddenCount = replies.length - visible.length;

  return (
    <li>
      <CommentItem comment={root} actions={ownActions} onDelete={onDelete} />
      {replies.length > 0 && (
        <ul className="mt-3 ml-5.5 space-y-4 border-l-2 pl-4 sm:pl-8">
          {visible.map((reply) => (
            <li key={reply.id}>
              <CommentItem comment={reply} actions={ownActions} onDelete={onDelete} isReply />
            </li>
          ))}
          {hiddenCount > 0 && (
            <li>
              <button
                type="button"
                onClick={() => setShowAll(true)}
                className="text-primary inline-flex min-h-11 items-center gap-2 font-semibold"
              >
                <ChevronDown className="size-4.5" aria-hidden />
                Lihat {hiddenCount} balasan lagi
              </button>
            </li>
          )}
        </ul>
      )}
    </li>
  );
}
