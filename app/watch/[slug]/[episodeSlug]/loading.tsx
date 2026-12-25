import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div
      role="status"
      aria-label="Memuat episode"
      className="grid grid-cols-1 gap-y-5 lg:grid-cols-[minmax(1rem,1fr)_minmax(0,calc(var(--shell)-24.5rem))_22.5rem_minmax(1rem,1fr)]"
    >
      <div className="aspect-video w-full bg-black lg:col-start-2 lg:mt-5 lg:rounded-2xl" />
      <div className="space-y-5 px-(--gutter) lg:col-start-2 lg:px-0">
        <Skeleton className="h-9 w-3/4" />
        <Skeleton className="h-44 rounded-3xl" />
      </div>
      <Skeleton className="ml-6 hidden h-96 rounded-3xl lg:col-start-3 lg:row-span-2 lg:row-start-1 lg:mt-5 lg:block" />
    </div>
  );
}
