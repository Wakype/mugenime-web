import { ArrowRight } from "lucide-react";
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
        "absolute inset-x-0 top-full transition-[transform,opacity,visibility] duration-200 max-lg:hidden",
        isOpen ? "visible opacity-100" : "pointer-events-none invisible -translate-y-2 opacity-0",
      )}
    >
      <div className="shell">
        <div className="bg-popover shadow-float mt-1 grid max-w-6xl grid-cols-[16rem_minmax(0,1fr)] gap-3 rounded-3xl border p-3">
          <div className="bg-tint flex flex-col rounded-2xl p-5">
            <group.icon className="text-primary size-8" aria-hidden />
            <p className="heading mt-auto pt-10 text-2xl">{group.name}</p>
            <p className="text-muted-foreground mt-1.5 text-[0.9375rem] leading-normal">{group.description}</p>
            <Link
              href={group.highlight.href}
              prefetch={false}
              onClick={onNavigate}
              className="text-primary group/cta mt-3 inline-flex min-h-11 items-center gap-2 font-semibold"
            >
              {group.highlight.name}
              <ArrowRight className="size-4.5 transition-transform group-hover/cta:translate-x-1" aria-hidden />
            </Link>
          </div>
          <ul className="grid grid-cols-2 content-center gap-1 xl:grid-cols-3">
            {group.links.map((link) => {
              const isActive = isLinkActive(pathname, link);
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    prefetch={false}
                    onClick={onNavigate}
                    aria-current={isActive ? "page" : undefined}
                    className="group hover:bg-accent aria-[current=page]:bg-accent flex h-full flex-col gap-3 rounded-2xl p-4 transition-colors"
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
                      <span className="text-muted-foreground mt-0.5 block text-sm leading-snug">{link.description}</span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
}
