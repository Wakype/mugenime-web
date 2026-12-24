"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";

const Placeholder = () => (
  <div className="min-h-96" role="status" aria-label="Memuat komentar">
    <Skeleton className="h-8 w-48" />
  </div>
);
const CommentPanel = dynamic(() => import("@/components/comments/commentPanel"), {
  ssr: false,
  loading: Placeholder,
});

interface CommentSectionProps {
  /** Kunci utas di database. Mengubahnya membuat komentar lama hilang dari halaman. */
  identifier: string;
  page_url: string;
  title?: string;
  prompt?: string;
}

/** Komentar baru dimuat saat hampir terlihat, karena letaknya selalu di bawah. */
export default function CommentSection({
  identifier,
  page_url,
  title = "Komentar",
  prompt = "Gimana menurutmu?",
}: Readonly<CommentSectionProps>) {
  const ref = useRef<HTMLElement>(null);
  const [isNear, setIsNear] = useState(false);

  useEffect(() => {
    const section = ref.current;
    if (!section) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setIsNear(true);
        observer.disconnect();
      },
      { rootMargin: "600px" },
    );
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  return (
    <section ref={ref} id="komentar" aria-label={title}>
      {isNear ? (
        <CommentPanel key={identifier} identifier={identifier} pageUrl={page_url} title={title} prompt={prompt} />
      ) : (
        <Placeholder />
      )}
    </section>
  );
}
