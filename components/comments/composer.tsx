"use client";

import { LogIn } from "lucide-react";
import { useState } from "react";
import LazyEditor from "@/components/comments/lazyEditor";
import { Button } from "@/components/ui/button";
import UserAvatar from "@/components/userAvatar";
import { useAuth } from "@/context/auth-context";

/** Kolom tulis yang membesar menjadi editor, atau ajakan masuk untuk tamu. */
export default function Composer({ onSubmit }: Readonly<{ onSubmit: (html: string) => Promise<boolean> }>) {
  const { user, isAuthLoading, loginWithGoogle } = useAuth();
  const [isOpen, setIsOpen] = useState(false);

  if (isAuthLoading) return <div className="bg-card h-19 animate-pulse rounded-3xl" />;

  if (!user) {
    return (
      <div className="bg-card flex flex-wrap items-center justify-between gap-x-6 gap-y-3.5 rounded-3xl p-4 sm:px-5">
        <div>
          <p className="heading text-lg">Ikut ngobrol, yuk</p>
          <p className="text-muted-foreground text-[0.9375rem]">Masuk dulu untuk berkomentar dan memberi reaksi.</p>
        </div>
        <Button onClick={() => loginWithGoogle()} className="max-sm:w-full">
          <LogIn />
          Masuk dengan Google
        </Button>
      </div>
    );
  }

  return (
    <div className="flex gap-3 sm:gap-3.5">
      <UserAvatar name={user.db_full_name} src={user.db_avatar_url} className={isOpen ? "max-sm:hidden" : undefined} />
      <div className="min-w-0 flex-1">
        {isOpen ? (
          <LazyEditor
            onCancel={() => setIsOpen(false)}
            onSubmit={async (html) => {
              const sent = await onSubmit(html);
              if (sent) setIsOpen(false);
              return sent;
            }}
          />
        ) : (
          <button
            type="button"
            onClick={() => setIsOpen(true)}
            className="bg-card text-muted-foreground hover:bg-accent min-h-13 w-full rounded-2xl px-4 text-left transition-colors"
          >
            Tulis komentarmu…
          </button>
        )}
      </div>
    </div>
  );
}
