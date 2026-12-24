import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div
      role="status"
      aria-label="Memuat episode"
      className="grid grid-cols-1 gap-y-5 lg:grid-cols-[minmax(0.5rem,1fr)_minmax(0,53.5rem)_21rem_minmax(0.5rem,1fr)] lg:gap-x-6"
    >
      <div className="aspect-video w-full bg-black lg:col-start-2 lg:mt-5 lg:rounded-2xl" />
      <div className="space-y-5 px-4 sm:px-8 lg:col-start-2 lg:px-0">
        <Skeleton className="h-9 w-3/4" />
        <Skeleton className="h-44 rounded-3xl" />
      </div>
      <Skeleton className="hidden h-96 rounded-3xl lg:col-start-3 lg:row-span-2 lg:row-start-1 lg:mt-5 lg:block" />
    </div>
  );
}
