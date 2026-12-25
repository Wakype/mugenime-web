import { ChevronDown, ExternalLink, Inbox, Users } from "lucide-react";
import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { DeleteCommentButton, RoleButton } from "@/components/admin/actionButtons";
import CommentBody from "@/components/comments/commentBody";
import EmptyState from "@/components/emptyState";
import PageHeader from "@/components/pageHeader";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import UserAvatar from "@/components/userAvatar";
import { DELETED_PLACEHOLDER } from "@/lib/comments";
import { relativeTime } from "@/lib/format";
import { isSitePath } from "@/lib/validation";
import { computeAdminCommentStats, getAdminComments, type AdminComment } from "@/services/admin-comment-service";
import { createClient } from "@/utils/supabase/server";

export const revalidate = 0;

export const metadata: Metadata = {
  title: "Dashboard Admin - Mugenime",
  description: "Kelola pengguna dan komentar Mugenime.",
  robots: { index: false },
};

interface UserRow {
  id: string;
  full_name: string | null;
  avatar_url: string | null;
  role: string;
  created_at: string | null;
}

const JOINED = new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeZone: "Asia/Jakarta" });
const plainText = (html: string) =>
  html === DELETED_PLACEHOLDER ? "Komentar dihapus" : html.replace(/<[^>]*>/g, "").replace(/&nbsp;/g, " ").trim();

export default async function AdminPage() {
  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/");

  const { data: caller } = await supabase.from("profiles").select("role").eq("id", user.id).single();
  if (caller?.role !== "admin" && caller?.role !== "superadmin") redirect("/");

  const [{ data, count }, comments] = await Promise.all([
    supabase.from("profiles").select("*", { count: "exact" }).order("role", { ascending: true }),
    getAdminComments(cookieStore),
  ]);
  const users = (data ?? []) as UserRow[];
  const stats = computeAdminCommentStats(comments);
  const groups = Object.entries(stats.groupedComments);

  return (
    <div className="shell">
      <PageHeader title="Dashboard admin" />
      <dl className="mb-8 grid grid-cols-2 gap-2.5 lg:grid-cols-4 lg:gap-4">
        <Stat label="Pengguna" value={count ?? users.length} />
        <Stat label="Komentar" value={stats.totalComments} />
        <Stat label="Komentar hari ini" value={stats.commentsToday} />
        <Stat label="Halaman dengan komentar" value={stats.activePages} />
      </dl>

      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-10">
        <Tabs defaultValue="users" className="min-w-0 gap-5">
          <TabsList aria-label="Bagian dashboard" className="max-sm:w-full">
            <TabsTrigger value="users">Pengguna</TabsTrigger>
            <TabsTrigger value="comments">Komentar</TabsTrigger>
          </TabsList>

          <TabsContent value="users">
            {users.length ? (
              <ul className="space-y-2">
                {users.map((row) => (
                  <UserItem
                    key={row.id}
                    row={row}
                    commentCount={stats.commentsByUser[row.id] ?? 0}
                    canChangeRole={caller.role === "superadmin" && row.role !== "superadmin"}
                  />
                ))}
              </ul>
            ) : (
              <EmptyState icon={Users} title="Belum ada pengguna" />
            )}
          </TabsContent>

          <TabsContent value="comments">
            {groups.length ? (
              <ul className="space-y-2.5">
                {groups.map(([slug, items], index) => (
                  <li key={slug}>
                    <CommentGroup slug={slug} comments={items} isOpen={index === 0} />
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState icon={Inbox} title="Belum ada komentar" />
            )}
          </TabsContent>
        </Tabs>

        <aside className="space-y-8">
          <section>
            <h2 className="heading mb-3 text-xl">Paling ramai</h2>
            <ol className="space-y-3">
              {stats.pageDistribution.map(({ slug, count: total }) => (
                <li key={slug}>
                  <p className="flex justify-between gap-3 text-[0.9375rem]">
                    <span className="truncate">{slug}</span>
                    <span className="font-semibold tabular-nums">{total}</span>
                  </p>
                  <span className="bg-muted mt-1.5 block h-1.5 overflow-hidden rounded-full" aria-hidden>
                    <span
                      className="bg-primary block h-full origin-left rounded-full"
                      style={{ transform: `scaleX(${total / stats.pageDistribution[0].count})` }}
                    />
                  </span>
                </li>
              ))}
            </ol>
          </section>
          <section>
            <h2 className="heading mb-3 text-xl">Komentar terbaru</h2>
            <ul className="space-y-4">
              {stats.recentActivity.map((comment) => (
                <li key={comment.id} className="flex gap-3">
                  <UserAvatar name={comment.profiles?.full_name} src={comment.profiles?.avatar_url} className="size-9 text-base" />
                  <div className="min-w-0">
                    <p className="text-[0.9375rem]">
                      <span className="font-semibold">{comment.profiles?.full_name || "Pengguna"}</span>{" "}
                      <span className="text-muted-foreground text-sm">{relativeTime(comment.created_at)}</span>
                    </p>
                    <p className="text-muted-foreground line-clamp-2 text-[0.9375rem]">
                      {plainText(comment.content) || "Gambar"}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </aside>
      </div>
    </div>
  );
}

function Stat({ label, value }: Readonly<{ label: string; value: number }>) {
  return (
    <div className="bg-card flex flex-col-reverse justify-end rounded-2xl p-4">
      <dt className="text-muted-foreground text-sm">{label}</dt>
      <dd className="heading text-3xl tabular-nums">{value.toLocaleString("id-ID")}</dd>
    </div>
  );
}

function UserItem({
  row,
  commentCount,
  canChangeRole,
}: Readonly<{ row: UserRow; commentCount: number; canChangeRole: boolean }>) {
  const name = row.full_name || "Tanpa nama";
  return (
    <li className="bg-card flex flex-wrap items-center gap-x-4 gap-y-3 rounded-2xl p-3 sm:px-4">
      <UserAvatar name={name} src={row.avatar_url} />
      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-2">
          <span className="truncate font-semibold">{name}</span>
          {row.role !== "user" && (
            <Badge variant="soft">{row.role === "superadmin" ? "Superadmin" : "Admin"}</Badge>
          )}
        </p>
        <p className="text-muted-foreground text-sm">
          {commentCount} komentar
          {row.created_at && <>, bergabung {JOINED.format(new Date(row.created_at))}</>}
        </p>
      </div>
      {canChangeRole && (
        <div className="max-sm:w-full max-sm:[&>button]:w-full">
          <RoleButton userId={row.id} name={name} role={row.role} />
        </div>
      )}
    </li>
  );
}

function CommentGroup({
  slug,
  comments,
  isOpen,
}: Readonly<{ slug: string; comments: AdminComment[]; isOpen: boolean }>) {
  const pageUrl = comments[0]?.page_url;
  return (
    <details open={isOpen} className="group bg-card rounded-2xl px-4">
      <summary className="flex min-h-14 items-center gap-3 rounded-xl">
        <span className="min-w-0 flex-1 truncate font-semibold">{slug}</span>
        <span className="text-muted-foreground text-sm tabular-nums">{comments.length}</span>
        <ChevronDown className="size-5 transition-transform group-open:rotate-180" aria-hidden />
      </summary>
      {isSitePath(pageUrl) && (
        <a
          href={pageUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-primary inline-flex min-h-11 items-center gap-2 text-[0.9375rem] font-semibold"
        >
          Buka halamannya
          <ExternalLink className="size-4" aria-hidden />
        </a>
      )}
      <ul className="divide-y pb-2">
        {comments.map((comment) => {
          const author = comment.profiles?.full_name || "Pengguna";
          const isDeleted = comment.content === DELETED_PLACEHOLDER;
          return (
            <li key={comment.id} className="flex gap-3 py-3">
              <UserAvatar name={author} src={comment.profiles?.avatar_url} className="size-9 text-base max-sm:hidden" />
              <div className="min-w-0 flex-1">
                <p className="text-[0.9375rem]">
                  <span className="font-semibold">{author}</span>{" "}
                  <span className="text-muted-foreground text-sm">
                    {relativeTime(comment.created_at)}
                    {comment.parent_id && ", balasan"}
                  </span>
                </p>
                {isDeleted ? (
                  <p className="text-muted-foreground">Komentar ini sudah dihapus.</p>
                ) : (
                  <CommentBody html={comment.content} />
                )}
              </div>
              {!isDeleted && <DeleteCommentButton commentId={comment.id} author={author} />}
            </li>
          );
        })}
      </ul>
    </details>
  );
}
