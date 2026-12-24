import { Megaphone } from "lucide-react";
import { announcements } from "@/lib/announcements";

export default function Announcement() {
  const [latest] = announcements;
  if (!latest) return null;
  return (
    <p className="bg-card flex items-start gap-3 rounded-2xl px-4 py-3.5 text-[0.9375rem]">
      <Megaphone className="text-primary mt-0.5 size-5 shrink-0" aria-hidden />
      <span>
        <b className="font-semibold">{latest.title}</b>{" "}
        <span className="text-muted-foreground">{latest.content}</span>
      </span>
    </p>
  );
}
