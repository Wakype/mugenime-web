"use client";

import { ArrowUp } from "lucide-react";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

export default function ScrollToTop() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setIsVisible(window.scrollY > 900);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <button
      type="button"
      data-scroll-top
      aria-label="Kembali ke atas"
      inert={!isVisible}
      // Gerakannya mengikuti scroll-behavior di CSS, jadi menghormati reduced motion.
      onClick={() => window.scrollTo({ top: 0 })}
      className={cn(
        "bg-popover hover:bg-accent fixed right-4 bottom-[calc(var(--bottom-bar)+env(safe-area-inset-bottom)+1rem)] z-40 grid size-11 place-items-center rounded-full border shadow-lg transition-[opacity,transform,background-color] duration-200 sm:right-8",
        !isVisible && "translate-y-4 opacity-0",
      )}
    >
      <ArrowUp className="size-5" aria-hidden />
    </button>
  );
}
