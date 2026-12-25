import { Megaphone } from "lucide-react";
import Link from "next/link";
import SectionHeading from "@/components/sectionHeading";
import { Badge } from "@/components/ui/badge";
import { announcements, type AnnouncementItem } from "@/lib/announcements";
import { cn } from "@/lib/utils";

/** Pengumuman bertumpuk di HP dan berjejer mulai layar tablet. */
export default function Announcement() {
  return (
    <section>
      <SectionHeading icon={Megaphone} title="Pengumuman" />
      <ul className="grid gap-3 md:auto-cols-fr md:grid-flow-col">
        {announcements.map((item, index) => (
          <li key={item.title}>
            <Card item={item} isNew={index === 0} />
          </li>
        ))}
      </ul>
    </section>
  );
}

function Card({ item, isNew }: Readonly<{ item: AnnouncementItem; isNew: boolean }>) {
  const className = cn("flex h-full gap-4 rounded-2xl p-4 sm:p-5", isNew ? "bg-tint" : "bg-card");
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
