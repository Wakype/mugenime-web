"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { adminDeleteComment } from "@/app/admin/actions";
import { useAuth } from "@/context/auth-context";
import { DELETED_PLACEHOLDER } from "@/lib/comments";
import {
  deleteCommentByUser,
  getCommentsAndReactions,
  postComment,
  toggleCommentVote,
  togglePageReaction,
  updateCommentContent,
  type CommentData,
  type PageReaction,
} from "@/services/comment-service";

interface State {
  status: "loading" | "ready" | "error";
  comments: CommentData[];
  reactions: PageReaction[];
}

/** Data dan aksi komentar untuk satu halaman. Setiap aksi mengembalikan true kalau berhasil. */
export function useComments(identifier: string, pageUrl: string) {
  const { user } = useAuth();
  const [state, setState] = useState<State>({ status: "loading", comments: [], reactions: [] });

  const load = useCallback(async () => {
    const { comments, reactions, error } = await getCommentsAndReactions(identifier);
    setState((previous) => {
      // Gagal memuat ulang tidak membuang komentar yang sudah tampil.
      if (error) return previous.status === "ready" ? previous : { ...previous, status: "error" };
      return { status: "ready", comments, reactions };
    });
  }, [identifier]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- state diisi setelah permintaan selesai
    void load();
  }, [load]);

  const post = async (content: string, parentId: string | null = null) => {
    if (!user) return false;
    const { error } = await postComment({ identifier, pageUrl, userId: user.id, content, parentId });
    if (error) {
      toast.error("Komentar gagal dikirim. Tulisanmu masih ada, coba kirim lagi.");
      return false;
    }
    toast.success(parentId ? "Balasan terkirim" : "Komentar terkirim");
    await load();
    return true;
  };

  const edit = async (commentId: string, newContent: string) => {
    if (!user) return false;
    const { error } = await updateCommentContent({ commentId, userId: user.id, newContent });
    if (error) {
      toast.error("Perubahan gagal disimpan. Coba lagi.");
      return false;
    }
    toast.success("Komentar diperbarui");
    await load();
    return true;
  };

  const remove = async (comment: CommentData) => {
    if (!user) return false;
    const isStaff = user.role === "admin" || user.role === "superadmin";
    let failed: boolean;
    if (isStaff) {
      failed = "error" in (await adminDeleteComment(comment.id));
    } else {
      const { error } = await deleteCommentByUser({
        commentId: comment.id,
        userId: user.id,
        hasReplies: state.comments.some((item) => item.parent_id === comment.id),
        deletedPlaceholder: DELETED_PLACEHOLDER,
      });
      failed = Boolean(error);
    }
    if (failed) toast.error("Komentar gagal dihapus. Coba lagi.");
    else toast.success("Komentar dihapus");
    await load();
    return !failed;
  };

  const vote = async (comment: CommentData, voteType: 1 | -1) => {
    if (!user) return void toast("Masuk dulu untuk menilai komentar.");
    const existingVote = comment.comment_votes?.find((item) => item.user_id === user.id);
    const others = comment.comment_votes?.filter((item) => item.user_id !== user.id) ?? [];
    const votes =
      existingVote?.vote_type === voteType
        ? others
        : [...others, { user_id: user.id, vote_type: voteType }];
    // Tampilkan dulu, lalu samakan dengan server.
    setState((previous) => ({
      ...previous,
      comments: previous.comments.map((item) =>
        item.id === comment.id ? { ...item, comment_votes: votes } : item,
      ),
    }));
    const { error } = await toggleCommentVote({
      commentId: comment.id,
      userId: user.id,
      voteType,
      existingVote,
    });
    if (error) toast.error("Penilaianmu gagal disimpan. Coba lagi.");
    await load();
  };

  const react = async (reactionType: string) => {
    if (!user) return void toast("Masuk dulu untuk memberi reaksi.");
    const existingReaction = state.reactions.find((item) => item.user_id === user.id);
    const { error } = await togglePageReaction({
      identifier,
      userId: user.id,
      reactionType,
      existingReaction,
    });
    if (error) toast.error("Reaksimu gagal disimpan. Coba lagi.");
    await load();
  };

  return { ...state, load, post, edit, remove, vote, react };
}

export type CommentActions = Pick<ReturnType<typeof useComments>, "post" | "edit" | "vote">;
