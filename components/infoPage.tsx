import type { ReactNode } from "react";
import PageHeader from "@/components/pageHeader";
import { cn } from "@/lib/utils";

export const CONTACT_EMAIL = "mugenime.id@gmail.com";

interface InfoPageProps {
  title: string;
  description?: ReactNode;
  children: ReactNode;
}

/** Halaman yang isinya teks: tentang, panduan, dan ketentuan. */
export default function InfoPage({ title, description, children }: Readonly<InfoPageProps>) {
  return (
    <div className="shell">
      <PageHeader title={title} description={description} />
      <div className="max-w-[68ch] space-y-10 lg:mt-2">{children}</div>
    </div>
  );
}

export function InfoSection({
  title,
  children,
  className,
}: Readonly<{ title: string; children: ReactNode; className?: string }>) {
  return (
    <section
      className={cn(
        "[&_a:not([class])]:text-primary space-y-3 leading-relaxed [&_a:not([class])]:underline [&_a:not([class])]:underline-offset-4 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5",
        className,
      )}
    >
      <h2 className="heading text-2xl">{title}</h2>
      {children}
    </section>
  );
}

/** Langkah yang memang harus berurutan. */
export function Steps({ items }: Readonly<{ items: { title: string; detail: string }[] }>) {
  return (
    <ol className="space-y-5 pt-1">
      {items.map((item, index) => (
        <li key={item.title} className="grid grid-cols-[2.25rem_minmax(0,1fr)] gap-x-3.5">
          <span className="bg-tint text-primary font-heading grid size-9 place-items-center rounded-full font-bold" aria-hidden>
            {index + 1}
          </span>
          <div className="pt-1">
            <h3 className="text-lg font-bold">{item.title}</h3>
            <p className="text-muted-foreground mt-0.5">{item.detail}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
