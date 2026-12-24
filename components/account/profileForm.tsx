"use client";

import { Camera, Check, Loader2, LogIn, LogOut, Trash2, UserRound } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { toast } from "sonner";
import ConfirmDialog from "@/components/confirmDialog";
import EmptyState from "@/components/emptyState";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import UserAvatar from "@/components/userAvatar";
import { useAuth, type ExtendedUser } from "@/context/auth-context";
import { createClient } from "@/utils/supabase/client";

const BUCKET = "avatars";
const MAX_BYTES = 2 * 1024 * 1024;
const EXTENSIONS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};

export default function ProfileForm() {
  const { user, isAuthLoading, loginWithGoogle } = useAuth();
  if (isAuthLoading) {
    return (
      <div className="max-w-2xl space-y-4" role="status" aria-label="Memuat profil">
        <Skeleton className="h-72 rounded-3xl" />
        <Skeleton className="h-28 rounded-3xl" />
      </div>
    );
  }
  if (!user) {
    return (
      <EmptyState icon={UserRound} title="Kamu belum masuk" description="Masuk dulu untuk mengatur nama dan foto profil.">
        <Button onClick={() => loginWithGoogle()}>
          <LogIn />
          Masuk dengan Google
        </Button>
      </EmptyState>
    );
  }
  return <Settings key={user.id} user={user} />;
}

function Settings({ user }: Readonly<{ user: ExtendedUser }>) {
  const router = useRouter();
  const { logout, refreshProfile } = useAuth();
  const [name, setName] = useState(user.db_full_name ?? "");
  const [photo, setPhoto] = useState<{ file: File; preview: string } | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!photo) return;
    return () => URL.revokeObjectURL(photo.preview);
  }, [photo]);

  const onFile = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!EXTENSIONS[file.type]) return void toast.error("Pakai gambar JPG, PNG, WebP, atau GIF.");
    if (file.size > MAX_BYTES) return void toast.error("Ukuran foto maksimal 2 MB.");
    setPhoto({ file, preview: URL.createObjectURL(file) });
  };

  const save = async (event: FormEvent) => {
    event.preventDefault();
    setIsSaving(true);
    try {
      const supabase = createClient();
      const full_name = name.trim();
      const avatar_url = photo ? await uploadAvatar(user, photo.file) : (user.db_avatar_url ?? "");

      const { error: authError } = await supabase.auth.updateUser({ data: { full_name, avatar_url } });
      if (authError) throw authError;
      const { error } = await supabase.from("profiles").update({ full_name, avatar_url }).eq("id", user.id);
      if (error) throw error;

      setPhoto(null);
      await refreshProfile();
      toast.success("Profil diperbarui");
    } catch (error) {
      console.error("Profil gagal disimpan:", error);
      toast.error("Profil gagal disimpan. Coba lagi.");
    } finally {
      setIsSaving(false);
    }
  };

  const deleteAccount = async () => {
    const { error } = await createClient().rpc("delete_user_account");
    if (error) {
      console.error("Akun gagal dihapus:", error);
      return void toast.error("Akun gagal dihapus. Coba lagi.");
    }
    toast("Akunmu sudah dihapus");
    await logout();
    router.push("/");
  };

  const isChanged = Boolean(photo) || name.trim() !== (user.db_full_name ?? "");

  return (
    <div className="max-w-2xl space-y-4">
      <form onSubmit={save} className="bg-card space-y-6 rounded-3xl p-4 sm:p-6">
        <div className="flex items-center gap-4 sm:gap-5">
          {photo ? (
            // eslint-disable-next-line @next/next/no-img-element -- pratinjau dari berkas di perangkat
            <img src={photo.preview} alt="Pratinjau foto baru" className="size-20 rounded-full object-cover sm:size-24" />
          ) : (
            <UserAvatar name={name} src={user.db_avatar_url} className="size-20 text-3xl sm:size-24" />
          )}
          <div>
            <input
              ref={fileInput}
              type="file"
              accept={Object.keys(EXTENSIONS).join(",")}
              onChange={onFile}
              className="hidden"
              tabIndex={-1}
            />
            <Button type="button" variant="secondary" onClick={() => fileInput.current?.click()}>
              <Camera />
              Ganti foto
            </Button>
            <p className="text-muted-foreground mt-2 text-sm">JPG, PNG, WebP, atau GIF. Maksimal 2 MB.</p>
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="nama">Nama tampilan</Label>
          <Input
            id="nama"
            value={name}
            onChange={(event) => setName(event.target.value)}
            autoComplete="nickname"
            maxLength={60}
            required
          />
        </div>
        <div>
          <p className="text-sm font-medium">Email</p>
          <p className="mt-1 break-all">{user.email}</p>
          <p className="text-muted-foreground text-sm">Mengikuti akun Google, jadi tidak bisa diubah di sini.</p>
        </div>
        <Button type="submit" size="lg" disabled={isSaving || !name.trim() || !isChanged} className="max-sm:w-full">
          {isSaving ? <Loader2 className="animate-spin" /> : <Check />}
          Simpan
        </Button>
      </form>

      <section className="bg-card flex flex-wrap items-center justify-between gap-3 rounded-3xl p-4 sm:p-6">
        <div>
          <h2 className="heading text-lg">Keluar</h2>
          <p className="text-muted-foreground text-[0.9375rem]">Riwayat di akunmu tetap tersimpan.</p>
        </div>
        <Button
          variant="secondary"
          onClick={async () => {
            await logout();
            router.push("/");
          }}
          className="max-sm:w-full"
        >
          <LogOut />
          Keluar dari akun
        </Button>
      </section>

      <section className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border p-4 sm:p-6">
        <div className="max-w-[44ch]">
          <h2 className="heading text-lg">Hapus akun</h2>
          <p className="text-muted-foreground text-[0.9375rem]">Profil dan riwayat tontonanmu dihapus selamanya.</p>
        </div>
        <ConfirmDialog
          trigger={
            <Button variant="destructive" className="max-sm:w-full">
              <Trash2 />
              Hapus akun
            </Button>
          }
          title="Hapus akunmu selamanya?"
          description="Profil dan riwayat tontonanmu tidak bisa dikembalikan. Komentarmu mungkin tetap tampil dengan nama Pengguna, jadi hapus dulu kalau kamu tidak mau meninggalkannya."
          confirmLabel="Hapus akun"
          onConfirm={deleteAccount}
        />
      </section>
    </div>
  );
}

/** Unggah foto baru, lalu buang yang lama. Mengembalikan alamat publiknya. */
async function uploadAvatar(user: ExtendedUser, file: File): Promise<string> {
  const storage = createClient().storage.from(BUCKET);
  const path = `${user.id}/${Date.now()}.${EXTENSIONS[file.type]}`;
  const { error } = await storage.upload(path, file, { contentType: file.type });
  if (error) throw error;

  const oldPath = user.db_avatar_url?.split(`${BUCKET}/`)[1];
  if (oldPath) await storage.remove([oldPath]);
  return storage.getPublicUrl(path).data.publicUrl;
}
