import { ChevronRight, TriangleAlert } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

/** Sengaja mencolok: laporan pengunjung adalah cara tercepat tahu ada tautan mati. */
export default function ReportLink({ onClick, className }: Readonly<{ onClick?: () => void; className?: string }>) {
  return (
    <Link
      href="/report"
      prefetch={false}
      onClick={onClick}
      className={cn(
        "bg-destructive/10 border-destructive/30 hover:bg-destructive/16 flex items-center gap-3.5 rounded-2xl border p-3.5 transition-colors",
        className,
      )}
    >
      <TriangleAlert className="text-destructive size-6 shrink-0" aria-hidden />
      <span className="min-w-0 flex-1">
        <span className="text-destructive block font-semibold">Lapor masalah</span>
        <span className="block text-sm">Video error atau tautan rusak</span>
      </span>
      <ChevronRight className="text-destructive size-5 shrink-0" aria-hidden />
    </Link>
  );
}
