import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description?: ReactNode;
  /** Tombol untuk langkah berikutnya. */
  children?: ReactNode;
  className?: string;
}

export default function EmptyState({
  icon: Icon,
  title,
  description,
  children,
  className,
}: Readonly<EmptyStateProps>) {
  return (
    <div
      className={cn(
        "bg-card flex flex-col items-center rounded-3xl px-6 py-12 text-center lg:py-16",
        className,
      )}
    >
      <Icon className="text-muted-foreground size-9" aria-hidden />
      <p className="heading mt-4 text-xl">{title}</p>
      {description ? (
        <p className="text-muted-foreground mt-1.5 max-w-[46ch]">{description}</p>
      ) : null}
      {children ? <div className="mt-5 flex flex-wrap justify-center gap-2.5">{children}</div> : null}
    </div>
  );
}
