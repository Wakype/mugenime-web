"use client";

import { BookOpen, ChevronRight, Tv } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";

const SEEN_KEY = "welcomeDialogShown";

/** Sekali per sesi di mobile: mau nonton atau baca komik. */
export default function MobileWelcomeDialog() {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (!window.matchMedia("(max-width: 767px)").matches) return;
    const timer = setTimeout(() => {
      if (sessionStorage.getItem(SEEN_KEY)) return;
      sessionStorage.setItem(SEEN_KEY, "true");
      setIsOpen(true);
    }, 500);
    return () => clearTimeout(timer);
  }, []);

  const choices = [
    { label: "Nonton anime", detail: "Streaming dan unduh batch", icon: Tv, href: null },
    { label: "Baca komik", detail: "Manga, manhwa, dan manhua", icon: BookOpen, href: "/komik" },
  ];

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="max-w-sm">
        <DialogTitle>Mau ngapain hari ini?</DialogTitle>
        <DialogDescription className="sr-only">Pilih bagian Mugenime yang ingin dibuka.</DialogDescription>
        <div className="grid gap-2.5">
          {choices.map(({ label, detail, icon: Icon, href }) => (
            <button
              key={label}
              type="button"
              onClick={() => {
                setIsOpen(false);
                if (href) router.push(href);
              }}
              className="bg-card hover:bg-accent flex min-h-17 items-center gap-3.5 rounded-2xl px-3.5 text-left transition-colors"
            >
              <span className="bg-tint text-primary grid size-11 shrink-0 place-items-center rounded-xl">
                <Icon className="size-5" aria-hidden />
              </span>
              <span className="flex-1">
                <span className="block font-semibold">{label}</span>
                <span className="text-muted-foreground block text-sm">{detail}</span>
              </span>
              <ChevronRight className="text-muted-foreground size-5" aria-hidden />
            </button>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
