import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { pageNumbers } from "@/lib/pagination";
import { cn } from "@/lib/utils";

export interface PaginationProps {
  currentPage: number;
  /** Kosongkan kalau upstream tidak memberi tahu jumlah halamannya. */
  totalPages?: number;
  hasPrevPage?: boolean;
  hasNextPage?: boolean;
  /** Alamat halaman dengan penanda {page}, misalnya "/ongoing-anime?page={page}". */
  pageUrlTemplate: string;
  className?: string;
}

export default function Pagination({
  currentPage,
  totalPages,
  hasPrevPage = currentPage > 1,
  hasNextPage = totalPages !== undefined && currentPage < totalPages,
  pageUrlTemplate,
  className,
}: Readonly<PaginationProps>) {
  if (!hasPrevPage && !hasNextPage) return null;
  const urlOf = (page: number) => pageUrlTemplate.replace(/\{page\}|%7Bpage%7D/gi, String(page));

  return (
    <nav
      aria-label="Halaman"
      className={cn("flex items-center justify-between gap-2 pt-10 sm:justify-center sm:gap-3", className)}
    >
      <Step href={hasPrevPage ? urlOf(currentPage - 1) : null} rel="prev">
        <ChevronLeft />
        Sebelumnya
      </Step>
      <p className={cn("text-center text-[0.9375rem] font-semibold tabular-nums", totalPages && "sm:hidden")}>
        <span className="max-sm:sr-only">Halaman </span>
        {currentPage}
        {totalPages ? <span className="text-muted-foreground"> / {totalPages}</span> : null}
      </p>
      {totalPages ? (
        <ul className="hidden items-center gap-1 sm:flex">
          {pageNumbers(currentPage, totalPages).map((page, index) => (
            <li key={page ?? `jeda-${index}`}>
              {page === null ? (
                <span className="text-muted-foreground px-1.5" aria-hidden>
                  …
                </span>
              ) : (
                <Link
                  href={urlOf(page)}
                  prefetch={false}
                  aria-label={`Halaman ${page}`}
                  aria-current={page === currentPage ? "page" : undefined}
                  className="text-muted-foreground hover:bg-accent hover:text-foreground aria-[current=page]:bg-tint aria-[current=page]:text-primary grid h-11 min-w-11 place-items-center rounded-full px-2 font-semibold tabular-nums transition-colors"
                >
                  {page}
                </Link>
              )}
            </li>
          ))}
        </ul>
      ) : null}
      <Step href={hasNextPage ? urlOf(currentPage + 1) : null} rel="next">
        Selanjutnya
        <ChevronRight />
      </Step>
    </nav>
  );
}

function Step({ href, rel, children }: Readonly<{ href: string | null; rel: "prev" | "next"; children: React.ReactNode }>) {
  if (!href) {
    return (
      <Button variant="secondary" disabled className="max-sm:px-4">
        {children}
      </Button>
    );
  }
  return (
    <Button asChild variant="secondary" className="max-sm:px-4">
      <Link href={href} prefetch={false} rel={rel}>
        {children}
      </Link>
    </Button>
  );
}
