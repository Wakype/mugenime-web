"use client";

import Image from "next/image";
import { ImageOff } from "lucide-react";
import { useState } from "react";
import { isValidPoster } from "@/lib/format";
import { cn } from "@/lib/utils";

interface PosterProps {
  src?: string | null;
  /** Kosongkan kalau judulnya sudah tertulis di samping gambar. */
  alt?: string;
  priority?: boolean;
  className?: string;
}

/**
 * Gambar poster dengan pengganti saat kosong atau gagal dimuat. Berkas asalnya
 * hanya sekitar 225×318 px, jadi dikirim apa adanya tanpa optimasi gambar.
 */
export default function Poster({ src, alt = "", priority, className }: Readonly<PosterProps>) {
  const [failed, setFailed] = useState<string | null>(null);
  const usable = isValidPoster(src) && failed !== src;

  return (
    <span
      className={cn(
        "bg-muted relative block aspect-[225/318] w-full overflow-hidden rounded-xl",
        className,
      )}
    >
      {usable ? (
        <Image
          src={src}
          alt={alt}
          fill
          unoptimized
          priority={priority}
          referrerPolicy="no-referrer"
          className="object-cover"
          onError={() => setFailed(src)}
        />
      ) : (
        <span className="text-muted-foreground absolute inset-0 grid place-items-center">
          <ImageOff className="size-6" aria-hidden />
          {alt && <span className="sr-only">{alt}</span>}
        </span>
      )}
    </span>
  );
}
