"use client";

import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type MouseEvent } from "react";
import { sanitizeCommentHtml } from "@/lib/sanitizeComment";
import { cn } from "@/lib/utils";

const COLLAPSED_HEIGHT = 380;

/** Isi komentar yang sudah disaring. Spoiler dan gambar dibuka saat diketuk. */
export default function CommentBody({ html }: Readonly<{ html: string }>) {
  const ref = useRef<HTMLDivElement>(null);
  const [isLong, setIsLong] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const safeHtml = useMemo(() => sanitizeCommentHtml(html), [html]);

  useEffect(() => {
    const body = ref.current;
    if (!body) return;
    for (const item of body.querySelectorAll<HTMLElement>(".spoiler-text, .uc-image-wrapper")) {
      item.tabIndex = 0;
      item.setAttribute("role", "button");
      item.setAttribute("aria-label", item.matches(".spoiler-text") ? "Tampilkan spoiler" : "Perbesar gambar");
    }
    const observer = new ResizeObserver(() => setIsLong(body.scrollHeight > COLLAPSED_HEIGHT + 60));
    observer.observe(body);
    return () => observer.disconnect();
  }, [safeHtml]);

  const activate = (target: EventTarget) => {
    const element = target as HTMLElement;
    const spoiler = element.closest<HTMLElement>(".spoiler-text");
    if (spoiler) {
      const isOpen = spoiler.toggleAttribute("data-open");
      if (isOpen) spoiler.removeAttribute("aria-label");
      else spoiler.setAttribute("aria-label", "Tampilkan spoiler");
      return true;
    }
    const image = element.closest(".uc-image-wrapper");
    image?.toggleAttribute("data-zoomed");
    return Boolean(image);
  };

  return (
    <div>
      <div
        ref={ref}
        className={cn(
          "comment-body",
          isLong && !isExpanded && "overflow-hidden mask-[linear-gradient(#000_75%,transparent)]",
        )}
        style={isLong && !isExpanded ? { maxHeight: COLLAPSED_HEIGHT } : undefined}
        onClick={(event: MouseEvent) => {
          // Ketukan pertama hanya membuka spoiler, bukan tautan di dalamnya.
          const hidden = (event.target as HTMLElement).closest(".spoiler-text:not([data-open])");
          if (activate(event.target) && hidden) event.preventDefault();
        }}
        onKeyDown={(event: KeyboardEvent) => {
          if (event.key !== "Enter" && event.key !== " ") return;
          if ((event.target as HTMLElement).tagName === "A") return;
          if (activate(event.target)) event.preventDefault();
        }}
        dangerouslySetInnerHTML={{ __html: safeHtml }}
      />
      {isLong && (
        <button
          type="button"
          aria-expanded={isExpanded}
          onClick={() => setIsExpanded((value) => !value)}
          className="text-primary min-h-11 font-semibold"
        >
          {isExpanded ? "Sembunyikan" : "Baca selengkapnya"}
        </button>
      )}
    </div>
  );
}
