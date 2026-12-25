"use client";

import { ImageIcon, LogIn } from "lucide-react";
import { useState } from "react";
import LazyEditor from "@/components/comments/lazyEditor";
import { Button } from "@/components/ui/button";
import UserAvatar from "@/components/userAvatar";
import { useAuth } from "@/context/auth-context";

/** Kolom tulis yang membesar menjadi editor, atau ajakan masuk untuk tamu. */
export default function Composer({ onSubmit }: Readonly<{ onSubmit: (html: string) => Promise<boolean> }>) {
  const { user, isAuthLoading, loginWithGoogle } = useAuth();
  const [isOpen, setIsOpen] = useState(false);

  if (isAuthLoading) return <div className="bg-card h-20 animate-pulse rounded-3xl" />;

  if (!user) {
    return (
      <div className="bg-tint flex flex-wrap items-center justify-between gap-x-6 gap-y-3.5 rounded-3xl p-4 sm:p-5">
        <div>
          <p className="heading text-xl">Ikut ngobrol, yuk</p>
          <p className="text-muted-foreground mt-0.5 text-[0.9375rem]">Masuk dulu untuk berkomentar dan memberi reaksi.</p>
        </div>
        <Button size="lg" onClick={() => loginWithGoogle()} className="max-sm:w-full">
          <LogIn />
          Masuk dengan Google
        </Button>
      </div>
    );
  }

  if (!isOpen) {
    return (
      <div className="bg-card flex items-center gap-3 rounded-3xl p-3.5 sm:p-4">
        <UserAvatar name={user.db_full_name} src={user.db_avatar_url} />
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="bg-background text-muted-foreground hover:text-foreground flex min-h-12 min-w-0 flex-1 items-center justify-between gap-3 rounded-full px-5 text-left transition-colors"
        >
          Tulis komentarmu…
          <ImageIcon className="size-5 shrink-0" aria-hidden />
        </button>
      </div>
    );
  }

  return (
    <div className="bg-card rounded-3xl p-3.5 sm:p-4">
      <p className="mb-3 flex min-w-0 items-center gap-3">
        <UserAvatar name={user.db_full_name} src={user.db_avatar_url} />
        <span className="min-w-0 truncate font-semibold">{user.db_full_name || "Pengguna"}</span>
      </p>
      <LazyEditor
        onCancel={() => setIsOpen(false)}
        onSubmit={async (html) => {
          const sent = await onSubmit(html);
          if (sent) setIsOpen(false);
          return sent;
        }}
      />
    </div>
  );
}
