import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

/** Kerangka halaman detail anime dan batch. */
export default function DetailSkeleton({ isWide }: Readonly<{ isWide?: boolean }>) {
  return (
    <div className="shell" role="status" aria-label="Memuat halaman">
      <div
        className={cn(
          "grid justify-items-center gap-5 pt-4 lg:items-center lg:justify-items-start lg:gap-13 lg:pt-10",
          isWide ? "lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]" : "lg:grid-cols-[18.75rem_minmax(0,1fr)]",
        )}
      >
        <Skeleton className={cn("rounded-2xl", isWide ? "aspect-video w-full" : "aspect-[225/318] w-46 lg:w-full")} />
        <div className="flex w-full flex-col items-center gap-4 lg:items-start">
          <Skeleton className="h-10 w-4/5 lg:h-14" />
          <Skeleton className="h-5 w-48" />
          <Skeleton className="h-12 w-72 max-w-full" />
          <Skeleton className="h-13 w-full rounded-full sm:w-96" />
          <Skeleton className="h-28 w-full max-w-[72ch]" />
        </div>
      </div>
      <div className="mt-8 grid gap-4 lg:mt-14 lg:grid-cols-[minmax(0,1fr)_21rem] lg:gap-5.5">
        <Skeleton className="h-72 rounded-3xl" />
        <Skeleton className="h-48 rounded-3xl" />
      </div>
    </div>
  );
}
