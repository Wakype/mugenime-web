import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { announcements, type AnnouncementItem } from "@/lib/announcements";
import { cn } from "@/lib/utils";

/** Pengumuman yang digeser di mobile dan berjejer di layar lebar. */
export default function Announcement() {
  return (
    <section aria-label="Pengumuman">
      <ul className="no-scrollbar bleed grid snap-x auto-cols-[84%] grid-flow-col gap-3 overflow-x-auto scroll-px-(--gutter) sm:auto-cols-[46%] xl:auto-cols-fr">
        {announcements.map((item, index) => (
          <li key={item.title} className="snap-start">
            <Card item={item} isNew={index === 0} />
          </li>
        ))}
      </ul>
    </section>
  );
}

function Card({ item, isNew }: Readonly<{ item: AnnouncementItem; isNew: boolean }>) {
  const className = cn("flex h-full gap-3.5 rounded-2xl p-4", isNew ? "bg-tint" : "bg-card");
  const content = (
    <>
      <item.icon className="text-primary mt-0.5 size-5.5 shrink-0" aria-hidden />
      <span className="min-w-0">
        <span className="block font-semibold">{item.title}</span>
        <span className="text-muted-foreground mt-1 block text-[0.9375rem] leading-snug">{item.content}</span>
        <span className="text-muted-foreground mt-2.5 flex items-center gap-2 text-sm">
          {isNew && <Badge>Baru</Badge>}
          {item.date}
        </span>
      </span>
    </>
  );
  if (!item.href) return <div className={className}>{content}</div>;
  return (
    <Link href={item.href} prefetch={false} className={cn(className, "transition-colors", isNew ? "hover:bg-tint/75" : "hover:bg-accent")}>
      {content}
    </Link>
  );
}
