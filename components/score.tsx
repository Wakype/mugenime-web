import { Star } from "lucide-react";

export default function Score({ value }: Readonly<{ value?: string | null }>) {
  if (!value) return null;
  return (
    <span className="inline-flex shrink-0 items-center gap-1 font-bold">
      <Star className="text-star size-4 fill-current" aria-hidden />
      <span className="sr-only">Skor </span>
      {value}
    </span>
  );
}
