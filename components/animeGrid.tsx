import AnimeCard from "@/components/animeCard";
import { Skeleton } from "@/components/ui/skeleton";
import type { Anime } from "@/lib/types";
import { cn } from "@/lib/utils";

const grid = "grid grid-cols-2 gap-x-3.5 gap-y-6 sm:grid-cols-4 sm:gap-x-4.5 lg:grid-cols-5 lg:gap-x-5.5 2xl:grid-cols-6 lg:gap-y-8";

export default function AnimeGrid({
  list,
  priorityCount = 0,
  className,
}: Readonly<{ list: Anime[]; priorityCount?: number; className?: string }>) {
  return (
    <ul className={cn(grid, className)}>
      {list.map((anime, index) => (
        <li key={anime.animeId} className="min-w-0">
          <AnimeCard anime={anime} priority={index < priorityCount} />
        </li>
      ))}
    </ul>
  );
}

export function AnimeGridSkeleton({ count = 10 }: Readonly<{ count?: number }>) {
  return (
    <div className={grid} aria-hidden>
      {Array.from({ length: count }, (_, index) => (
        <div key={index}>
          <Skeleton className="aspect-[225/318] w-full" />
          <Skeleton className="mt-3 h-4 w-4/5 rounded-md" />
        </div>
      ))}
    </div>
  );
}
