import { ChevronDown, ScrollText } from "lucide-react";

const RULES = [
  "Pakai bahasa yang sopan dan saling menghargai.",
  "Jangan menyebar tautan ilegal, spam, pornografi, atau promosi.",
  "Hargai pendapat orang lain dan hindari perdebatan SARA.",
  "Komentar yang melanggar dihapus tanpa pemberitahuan.",
];

export default function Rules() {
  return (
    <details className="group bg-card rounded-3xl px-4">
      <summary className="flex min-h-13 items-center gap-2.5 rounded-xl font-semibold">
        <ScrollText className="text-primary size-5" aria-hidden />
        <span className="flex-1">Aturan berkomentar</span>
        <ChevronDown className="text-muted-foreground size-5 transition-transform group-open:rotate-180" aria-hidden />
      </summary>
      <ul className="text-muted-foreground list-disc space-y-1.5 pb-4 pl-5 text-[0.9375rem]">
        {RULES.map((rule) => (
          <li key={rule}>{rule}</li>
        ))}
      </ul>
    </details>
  );
}
