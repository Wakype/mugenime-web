import type { LucideIcon } from "lucide-react";

interface InfoCardProps {
  items: { icon: LucideIcon; label: string; value?: string | null }[];
}

export default function InfoCard({ items }: Readonly<InfoCardProps>) {
  const known = items.filter((item) => item.value && item.value !== "?");
  if (!known.length) return null;
  return (
    <section className="bg-card rounded-3xl p-4 sm:p-5">
      <h2 className="heading text-xl">Informasi</h2>
      <dl className="mt-3 space-y-3">
        {known.map(({ icon: Icon, label, value }) => (
          <div key={label} className="grid grid-cols-[1.25rem_minmax(0,1fr)] gap-x-3.5">
            <dt className="text-muted-foreground col-start-2 text-sm">{label}</dt>
            <Icon className="text-primary col-start-1 row-start-1 mt-0.5 size-5" aria-hidden />
            <dd className="col-start-2 font-semibold">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
