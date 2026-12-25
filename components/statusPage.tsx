import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

interface StatusPageProps {
  icon: LucideIcon;
  title: string;
  description: ReactNode;
  children?: ReactNode;
}

/** Halaman penuh untuk 404, gangguan, dan perbaikan. */
export default function StatusPage({ icon: Icon, title, description, children }: Readonly<StatusPageProps>) {
  return (
    <div className="shell grid min-h-[70vh] place-content-center justify-items-center py-16 text-center">
      <Icon className="text-primary size-12" strokeWidth={1.75} aria-hidden />
      <h1 className="heading mt-6 text-3xl font-black sm:text-4xl">{title}</h1>
      <p className="text-muted-foreground mt-3 max-w-[48ch] text-lg">{description}</p>
      <div className="mt-7 flex flex-wrap justify-center gap-2.5">{children}</div>
    </div>
  );
}
