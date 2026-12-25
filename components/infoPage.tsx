import { Check, type LucideIcon } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { infoPages, type InfoPath } from "@/lib/infoPages";
import { cn } from "@/lib/utils";

export const CONTACT_EMAIL = "mugenime.id@gmail.com";

interface InfoPageProps {
  path: InfoPath;
  title: string;
  description?: ReactNode;
  children: ReactNode;
}

/** Kerangka halaman informasi: pembuka, isi, dan jalan ke halaman informasi lain. */
export default function InfoPage({ path, title, description, children }: Readonly<InfoPageProps>) {
  const Icon = infoPages.find((page) => page.href === path)!.icon;
  return (
    <div className="shell grid gap-10 pt-5 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-10 lg:pt-8 2xl:gap-14">
      <div className="min-w-0">
        <header className="bg-tint relative isolate overflow-hidden rounded-3xl px-5 py-8 sm:px-8 lg:px-10 lg:py-14">
          <Icon
            className="text-primary absolute -right-7 -bottom-9 -z-10 size-34 opacity-15 lg:right-6 lg:-bottom-14 lg:size-72"
            strokeWidth={1.5}
            aria-hidden
          />
          <h1 className="heading max-w-[20ch] text-[2rem] font-black sm:text-4xl lg:text-5xl">{title}</h1>
          {description && <p className="mt-3 max-w-[54ch] text-base lg:text-lg">{description}</p>}
        </header>
        <div className="mt-10 space-y-12 lg:mt-14 lg:space-y-16">{children}</div>
      </div>

      <nav aria-label="Halaman informasi" className="self-start max-lg:border-t max-lg:pt-8 lg:sticky lg:top-[calc(var(--header)+1rem)] lg:order-first">
        <ul className="grid gap-1 sm:max-lg:grid-cols-2">
          {infoPages.map((page) => (
            <li key={page.href}>
              <Link
                href={page.href}
                prefetch={false}
                aria-current={page.href === path ? "page" : undefined}
                className="text-muted-foreground hover:bg-card hover:text-foreground aria-[current=page]:bg-tint aria-[current=page]:text-primary flex min-h-12 items-center gap-3 rounded-2xl px-4 font-semibold transition-colors"
              >
                <page.icon className="size-5 shrink-0" aria-hidden />
                {page.name}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}

const prose =
  "leading-relaxed [&_a:not([class])]:text-primary [&_a:not([class])]:underline [&_a:not([class])]:underline-offset-4 [&_ul:not([class])]:list-disc [&_ul:not([class])]:space-y-2 [&_ul:not([class])]:pl-5";

export function InfoSection({
  id,
  title,
  description,
  children,
  className,
}: Readonly<{ id?: string; title: string; description?: ReactNode; children: ReactNode; className?: string }>) {
  return (
    <section id={id} className={cn(prose, className)}>
      <h2 className="heading text-2xl lg:text-3xl">{title}</h2>
      {description && <p className="text-muted-foreground mt-1.5 max-w-[68ch]">{description}</p>}
      <div className="mt-5">{children}</div>
    </section>
  );
}

export interface InfoCardItem {
  icon: LucideIcon;
  title: string;
  detail: ReactNode;
}

/** Hal-hal setara yang tidak perlu dibaca berurutan. */
export function InfoCards({ items, className }: Readonly<{ items: InfoCardItem[]; className?: string }>) {
  return (
    <ul className={cn("grid gap-3 sm:grid-cols-2 lg:gap-4", className)}>
      {items.map(({ icon: Icon, title, detail }) => (
        <li key={title} className="bg-card rounded-3xl p-5 lg:p-6">
          <Icon className="text-primary size-7" aria-hidden />
          <h3 className="mt-4 text-lg font-bold">{title}</h3>
          <div className="text-muted-foreground mt-1">{detail}</div>
        </li>
      ))}
    </ul>
  );
}

/** Langkah yang memang harus berurutan. */
export function Steps({ items }: Readonly<{ items: { title: string; detail: string }[] }>) {
  return (
    <ol>
      {items.map((item, index) => (
        <li
          key={item.title}
          className="before:bg-border relative grid grid-cols-[2.5rem_minmax(0,1fr)] gap-x-4 pb-7 before:absolute before:top-10 before:bottom-0 before:left-[calc(1.25rem-1px)] before:w-0.5 last:pb-0 last:before:hidden"
        >
          <span className="bg-primary text-primary-foreground font-heading grid size-10 place-items-center rounded-full text-lg font-bold" aria-hidden>
            {index + 1}
          </span>
          <div className="pt-1.5">
            <h3 className="text-lg font-bold">{item.title}</h3>
            <p className="text-muted-foreground mt-0.5">{item.detail}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

export interface LegalSection {
  id: string;
  title: string;
  body: ReactNode;
}

/** Teks hukum: ringkasan dan daftar isi di atas, lalu pasal-pasalnya. */
export function LegalText({ summary, sections }: Readonly<{ summary: string[]; sections: LegalSection[] }>) {
  return (
    <>
      <div className="bg-card grid gap-8 rounded-3xl p-5 sm:p-7 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] xl:gap-12">
        <section>
          <h2 className="heading text-xl">Singkatnya</h2>
          <ul className="mt-3 space-y-2.5">
            {summary.map((point) => (
              <li key={point} className="flex gap-3">
                <Check className="text-success mt-0.5 size-5 shrink-0" aria-hidden />
                {point}
              </li>
            ))}
          </ul>
          <p className="text-muted-foreground mt-4 text-sm">
            Ringkasan ini hanya untuk membantu membaca. Yang berlaku adalah teks lengkap di bawah.
          </p>
        </section>
        <nav aria-label="Isi halaman">
          <h2 className="heading text-xl">Isi halaman</h2>
          <ul className="mt-1.5">
            {sections.map((section) => (
              <li key={section.id}>
                <a href={`#${section.id}`} className="hover:text-primary flex min-h-11 items-center font-medium transition-colors">
                  {section.title}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="divide-y">
        {sections.map((section) => (
          <section
            key={section.id}
            id={section.id}
            className="grid gap-x-12 gap-y-3 py-9 first:pt-0 last:pb-0 xl:grid-cols-[17rem_minmax(0,1fr)]"
          >
            <h2 className="heading text-2xl">{section.title}</h2>
            <div className={cn(prose, "max-w-[72ch] space-y-3.5")}>{section.body}</div>
          </section>
        ))}
      </div>
    </>
  );
}
