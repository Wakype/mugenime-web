"use client";

import { ShieldCheck, ShieldOff, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { adminDeleteComment, updateUserRole } from "@/app/admin/actions";
import ConfirmDialog from "@/components/confirmDialog";
import { Button } from "@/components/ui/button";

export function DeleteCommentButton({ commentId, author }: Readonly<{ commentId: string; author: string }>) {
  return (
    <ConfirmDialog
      trigger={
        <Button variant="ghost" size="icon" aria-label={`Hapus komentar ${author}`}>
          <Trash2 />
        </Button>
      }
      title={`Hapus komentar ${author}?`}
      description="Komentar yang dihapus tidak bisa dikembalikan. Balasannya tetap tampil."
      confirmLabel="Hapus"
      onConfirm={async () => {
        const result = await adminDeleteComment(commentId);
        if ("error" in result) toast.error(result.error);
        else toast.success("Komentar dihapus");
      }}
    />
  );
}

export function RoleButton({ userId, name, role }: Readonly<{ userId: string; name: string; role: string }>) {
  const isAdmin = role === "admin";
  return (
    <ConfirmDialog
      trigger={
        <Button variant="secondary">
          {isAdmin ? <ShieldOff /> : <ShieldCheck />}
          {isAdmin ? "Cabut admin" : "Jadikan admin"}
        </Button>
      }
      title={isAdmin ? `Cabut akses admin ${name}?` : `Jadikan ${name} admin?`}
      description={
        isAdmin
          ? "Pengguna ini tidak bisa lagi menghapus komentar orang lain atau membuka dashboard."
          : "Pengguna ini bisa membuka dashboard dan menghapus komentar siapa pun."
      }
      confirmLabel={isAdmin ? "Cabut admin" : "Jadikan admin"}
      isDestructive={isAdmin}
      onConfirm={async () => {
        const result = await updateUserRole(userId, isAdmin ? "user" : "admin");
        if ("error" in result) toast.error(result.error);
        else toast.success(isAdmin ? "Akses admin dicabut" : `${name} sekarang admin`);
      }}
    />
  );
}
