import type { CommentData } from "@/services/comment-service";

export const DELETED_PLACEHOLDER = "[DELETED_COMMENT]";

export type CommentSort = "newest" | "oldest" | "popular";

export interface Thread {
  root: CommentData;
  /** Semua balasan di bawahnya, urut mengikuti alur percakapan. */
  replies: CommentData[];
}

export const isDeleted = (comment: CommentData) => comment.content === DELETED_PLACEHOLDER;

export const countVotes = (comment: CommentData, type: 1 | -1) =>
  comment.comment_votes?.filter((vote) => vote.vote_type === type).length ?? 0;

const time = (comment: CommentData) => new Date(comment.created_at).getTime();
const score = (comment: CommentData) => countVotes(comment, 1) - countVotes(comment, -1);

const ORDER: Record<CommentSort, (a: CommentData, b: CommentData) => number> = {
  newest: (a, b) => time(b) - time(a),
  oldest: (a, b) => time(a) - time(b),
  popular: (a, b) => score(b) - score(a) || time(b) - time(a),
};

/**
 * Susun komentar menjadi utas. Balasan bertingkat diratakan menjadi satu
 * tingkat supaya tetap terbaca di layar sempit.
 */
export function buildThreads(comments: CommentData[], sort: CommentSort): Thread[] {
  const children = new Map<string, CommentData[]>();
  for (const comment of comments) {
    if (!comment.parent_id) continue;
    children.set(comment.parent_id, [...(children.get(comment.parent_id) ?? []), comment]);
  }
  const collect = (id: string): CommentData[] =>
    (children.get(id) ?? [])
      .sort(ORDER.oldest)
      .flatMap((reply) => [reply, ...collect(reply.id)]);

  return comments
    .filter((comment) => !comment.parent_id)
    .sort(ORDER[sort])
    .map((root) => ({ root, replies: collect(root.id) }));
}
