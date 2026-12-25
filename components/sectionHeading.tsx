import Link from "next/link";
import { ChevronRight, type LucideIcon } from "lucide-react";

interface SectionHeadingProps {
  icon?: LucideIcon;
  title: string;
  href?: string;
}

export default function SectionHeading({ icon: Icon, title, href }: Readonly<SectionHeadingProps>) {
  return (
    <div className="mb-4.5 flex items-center justify-between gap-3">
      <h2 className="heading flex items-center gap-2.5 text-2xl lg:text-3xl">
        {Icon ? <Icon className="text-primary size-6 shrink-0" aria-hidden /> : null}
        {title}
      </h2>
      {href ? (
        <Link
          href={href}
          prefetch={false}
          aria-label={`Lihat semua ${title}`}
          className="text-muted-foreground hover:text-primary inline-flex min-h-11 shrink-0 items-center gap-1 text-[0.9375rem] font-semibold transition-colors"
        >
          Lihat semua
          <ChevronRight className="size-4.5" aria-hidden />
        </Link>
      ) : null}
    </div>
  );
}
