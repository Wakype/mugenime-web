import Link from "next/link";
import { isLinkActive, type NavGroup } from "@/components/layout/navLinks";
import { cn } from "@/lib/utils";

interface MegaMenuProps {
  group: NavGroup;
  pathname: string;
  isOpen: boolean;
  onNavigate: () => void;
}

export default function MegaMenu({ group, pathname, isOpen, onNavigate }: Readonly<MegaMenuProps>) {
  return (
    <div
      id={`menu-${group.name}`}
      className={cn(
        "bg-background shadow-float absolute inset-x-0 top-full border-b transition-[transform,opacity,visibility] duration-200 max-lg:hidden",
        isOpen ? "visible opacity-100" : "invisible -translate-y-2 opacity-0",
      )}
    >
      <div className="shell grid grid-cols-[12rem_minmax(0,1fr)] gap-12 py-6.5">
        <div>
          <p className="heading text-2xl">{group.name}</p>
          <p className="text-muted-foreground mt-1.5 text-[0.9375rem] leading-normal">{group.description}</p>
        </div>
        <ul className="grid grid-cols-2 gap-1.5 xl:grid-cols-3">
          {group.links.map((link) => {
            const isActive = isLinkActive(pathname, link);
            return (
              <li key={link.href}>
                <Link
                  href={link.href}
                  prefetch={false}
                  onClick={onNavigate}
                  aria-current={isActive ? "page" : undefined}
                  className="group hover:bg-card grid grid-cols-[2.75rem_minmax(0,1fr)] items-center gap-3.5 rounded-2xl p-3 transition-colors"
                >
                  <span
                    className={cn(
                      "grid size-11 place-items-center rounded-xl transition-colors",
                      isActive
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-muted-foreground group-hover:bg-primary group-hover:text-primary-foreground",
                    )}
                  >
                    <link.icon className="size-5" aria-hidden />
                  </span>
                  <span>
                    <span className="block font-semibold">{link.name}</span>
                    <span className="text-muted-foreground block text-sm leading-snug">{link.description}</span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
