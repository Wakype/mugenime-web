"use client";

import { ChevronDown } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";
import DownloadLinks from "@/components/downloadLinks";
import type { DownloadGroup } from "@/lib/downloads";

interface DownloadPanelProps {
  title: string;
  groups: DownloadGroup[];
  /** Panel terbuka sendiri kalau alamat halaman menunjuk ke id ini. */
  id?: string;
  onDownload?: () => void;
  children?: ReactNode;
}

export default function DownloadPanel({ title, groups, id, onDownload, children }: Readonly<DownloadPanelProps>) {
  const ref = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    if (id && ref.current && location.hash === `#${id}`) ref.current.open = true;
  }, [id]);

  return (
    <details ref={ref} id={id} className="group bg-card rounded-3xl px-4 sm:px-5">
      <summary className="heading flex min-h-15 items-center justify-between rounded-xl text-xl">
        {title}
        <ChevronDown className="size-5 transition-transform group-open:rotate-180" aria-hidden />
      </summary>
      <div className="pt-1 pb-5">
        {groups.length ? (
          <DownloadLinks groups={groups} onDownload={onDownload} />
        ) : (
          <p className="text-muted-foreground">Tautan unduhan belum tersedia.</p>
        )}
        {children}
      </div>
    </details>
  );
}
