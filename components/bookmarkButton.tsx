"use client";

import { Bookmark } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useStoreReady } from "@/hooks/useStoreReady";
import { useStore, type BookmarkItem } from "@/lib/store";
import { cn } from "@/lib/utils";

interface BookmarkButtonProps {
  data: BookmarkItem;
  className?: string;
}

/** Bookmark disimpan di perangkat ini, bukan di akun. */
export default function BookmarkButton({ data, className }: Readonly<BookmarkButtonProps>) {
  const ready = useStoreReady();
  const { bookmarks, addBookmark, removeBookmark } = useStore();
  const isSaved = ready && bookmarks.some((item) => item.slug === data.slug);

  const toggle = () => {
    if (isSaved) {
      removeBookmark(data.slug);
      toast("Dihapus dari bookmark");
    } else {
      addBookmark(data);
      toast.success("Disimpan ke bookmark");
    }
  };

  return (
    <Button
      onClick={toggle}
      disabled={!ready}
      size="xl"
      variant={isSaved ? "soft" : "secondary"}
      aria-pressed={isSaved}
      className={cn("disabled:opacity-100", className)}
    >
      <Bookmark className={cn(isSaved && "fill-current")} />
      {isSaved ? "Tersimpan" : "Simpan"}
    </Button>
  );
}
