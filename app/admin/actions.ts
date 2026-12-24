"use server";

import { createClient as createAdminClient } from "@supabase/supabase-js";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { isRole, isRowId, isUuid } from "@/lib/validation";
import { createClient } from "@/utils/supabase/server";

type ActionResult = { success: true } | { error: string };

/** Klien service role melewati RLS. Tanpa kunci itu, lebih baik gagal. */
function getAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    throw new Error("SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY wajib diisi");
  }
  return createAdminClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

async function getCaller() {
  const supabase = createClient(await cookies());
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();
  return { id: user.id, role: profile?.role as string | undefined };
}

export async function adminDeleteComment(commentId: string): Promise<ActionResult> {
  if (!isRowId(commentId)) return { error: "Komentar tidak valid." };

  const caller = await getCaller();
  if (!caller) return { error: "Silakan masuk lebih dulu." };
  if (caller.role !== "admin" && caller.role !== "superadmin") {
    return { error: "Hanya admin yang dapat menghapus komentar ini." };
  }

  const admin = getAdminClient();
  const { data: replies, error: repliesError } = await admin
    .from("comments")
    .select("id")
    .eq("parent_id", commentId)
    .limit(1);
  if (repliesError) return fail(repliesError);

  // Komentar yang punya balasan hanya dikosongkan supaya balasannya tetap ada.
  const { error } = replies.length
    ? await admin.from("comments").update({ content: "[DELETED_COMMENT]" }).eq("id", commentId)
    : await admin.from("comments").delete().eq("id", commentId);
  if (error) return fail(error);

  revalidatePath("/admin");
  return { success: true };
}

export async function updateUserRole(
  targetUserId: string,
  newRole: string,
): Promise<ActionResult> {
  if (!isUuid(targetUserId) || !isRole(newRole)) return { error: "Data role tidak valid." };

  const caller = await getCaller();
  if (!caller) return { error: "Silakan masuk lebih dulu." };
  if (caller.role !== "superadmin") {
    return { error: "Hanya superadmin yang dapat mengubah role." };
  }
  // Mencegah superadmin terakhir mengunci dirinya sendiri di luar.
  if (caller.id === targetUserId) {
    return { error: "Role akun sendiri tidak bisa diubah." };
  }

  const { error } = await getAdminClient()
    .from("profiles")
    .update({ role: newRole })
    .eq("id", targetUserId);
  if (error) return fail(error);

  revalidatePath("/admin");
  return { success: true };
}

/** Detail database cukup di log, tidak perlu sampai ke browser. */
function fail(error: { message: string }): ActionResult {
  console.error("[Admin]", error);
  return { error: "Perubahan gagal disimpan. Coba lagi." };
}
