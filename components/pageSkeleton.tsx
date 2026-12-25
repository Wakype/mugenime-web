import { AnimeGridSkeleton } from "@/components/animeGrid";
import { rowGrid } from "@/components/animeRow";
import { Skeleton } from "@/components/ui/skeleton";

interface PageSkeletonProps {
  content: "posters" | "rows" | "batch" | "chips" | "text";
}

const times = (count: number, render: (index: number) => React.ReactNode) =>
  Array.from({ length: count }, (_, index) => render(index));

const CONTENT: Record<PageSkeletonProps["content"], React.ReactNode> = {
  posters: <AnimeGridSkeleton count={15} />,
  rows: <div className={rowGrid}>{times(12, (i) => <Skeleton key={i} className="h-26 rounded-2xl" />)}</div>,
  batch: (
    <div className="grid gap-x-5 gap-y-7 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
      {times(9, (i) => <Skeleton key={i} className="aspect-video" />)}
    </div>
  ),
  chips: (
    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-5">
      {times(24, (i) => <Skeleton key={i} className="h-14" />)}
    </div>
  ),
  text: <div className="max-w-2xl space-y-3">{times(6, (i) => <Skeleton key={i} className="h-5" />)}</div>,
};

/** Kerangka yang bentuknya sama dengan halamannya, supaya isi tidak melompat saat datang. */
export default function PageSkeleton({ content }: Readonly<PageSkeletonProps>) {
  return (
    <div className="shell" role="status" aria-label="Memuat halaman">
      <div className="pt-6 pb-6 lg:pt-10 lg:pb-8">
        <Skeleton className="h-9 w-64 max-w-full lg:h-13 lg:w-96" />
        <Skeleton className="mt-3 h-5 w-full max-w-lg" />
      </div>
      {CONTENT[content]}
    </div>
  );
}
