interface FactsProps {
  items: { label: string; value?: string | number | null }[];
}

/** Baris fakta di bawah judul. Yang kosong tidak ditampilkan. */
export default function Facts({ items }: Readonly<FactsProps>) {
  const known = items.filter((item) => item.value && item.value !== "?");
  if (!known.length) return null;
  return (
    <dl className="flex justify-center divide-x lg:justify-start">
      {known.map((item) => (
        <div key={item.label} className="flex flex-col-reverse px-3.5 first:pl-0 last:pr-0 sm:px-6">
          <dt className="text-muted-foreground text-sm">{item.label}</dt>
          <dd className="heading text-lg sm:text-xl">{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}
