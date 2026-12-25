import type { DownloadGroup } from "@/lib/downloads";

interface DownloadLinksProps {
  groups: DownloadGroup[];
  onDownload?: () => void;
}

export default function DownloadLinks({ groups, onDownload }: Readonly<DownloadLinksProps>) {
  return (
    <ul className="space-y-5">
      {groups.map((group, index) => (
        <li key={`${group.label}-${index}`}>
          <p className="mb-2 flex items-baseline gap-2.5">
            <span className="font-heading text-lg font-bold">{group.label}</span>
            {group.size && <span className="text-muted-foreground text-sm">{group.size}</span>}
          </p>
          <ul className="flex flex-wrap gap-2">
            {group.links.map((link, linkIndex) => (
              <li key={`${link.url}-${linkIndex}`}>
                <a
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={onDownload}
                  className="bg-background hover:bg-primary hover:text-primary-foreground inline-flex min-h-11 items-center rounded-xl px-4 text-[0.9375rem] font-semibold transition-colors"
                >
                  {link.name}
                </a>
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ul>
  );
}
