"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

/** Terpotong di mobile saja, supaya daftar episode tidak terdorong jauh ke bawah. */
export default function Synopsis({ paragraphs }: Readonly<{ paragraphs: string[] }>) {
  const [isOpen, setIsOpen] = useState(false);
  const isLong = paragraphs.join(" ").length > 220;
  if (!paragraphs.length) return <p className="text-muted-foreground">Sinopsis belum tersedia.</p>;

  return (
    <div className="max-w-[72ch] text-left">
      <div className={cn("space-y-3 leading-relaxed", isLong && !isOpen && "max-lg:line-clamp-4")}>
        {paragraphs.map((text, index) => (
          <p key={index}>{text}</p>
        ))}
      </div>
      {isLong && (
        <button
          type="button"
          aria-expanded={isOpen}
          onClick={() => setIsOpen((value) => !value)}
          className="text-primary min-h-11 font-semibold lg:hidden"
        >
          {isOpen ? "Tutup sinopsis" : "Baca selengkapnya"}
        </button>
      )}
    </div>
  );
}
