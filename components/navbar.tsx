"use client";

import { Bookmark, ChevronDown, History, House, LogIn, Menu, Search } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import AccountMenu from "@/components/layout/accountMenu";
import Logo from "@/components/layout/logo";
import MegaMenu from "@/components/layout/megaMenu";
import MobileMenu from "@/components/layout/mobileMenu";
import { activeSection, navGroups } from "@/components/layout/navLinks";
import SearchDialog from "@/components/layout/searchDialog";
import { ModeToggle } from "@/components/modeToggle";
import SearchInput from "@/components/searchInput";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/auth-context";
import { cn } from "@/lib/utils";

const CLOSE_DELAY_MS = 150;
const navItem =
  "relative inline-flex min-h-11 items-center gap-2 rounded-xl px-3 text-[0.9375rem] font-semibold transition-colors xl:px-4";

export default function Navbar({ solid = false }: Readonly<{ solid?: boolean }>) {
  const pathname = usePathname() ?? "/";
  const { user, isAuthLoading, loginWithGoogle } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [openGroup, setOpenGroup] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const headerRef = useRef<HTMLElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const pillRef = useRef<HTMLSpanElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const current = activeSection(pathname);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  /** Geser penanda ke satu menu. Tanpa nama, kembali ke halaman yang aktif. */
  const movePill = (name: string | null) => {
    const pill = pillRef.current;
    const target = navRef.current?.querySelector<HTMLElement>(`[data-nav="${name ?? current}"]`);
    if (!pill) return;
    pill.style.opacity = target ? "1" : "0";
    if (!target) return;
    pill.style.width = `${target.offsetWidth}px`;
    pill.style.transform = `translateX(${target.offsetLeft}px)`;
  };

  useEffect(() => {
    const nav = navRef.current;
    if (!nav) return;
    const observer = new ResizeObserver(() => movePill(openGroup));
    observer.observe(nav);
    movePill(openGroup);
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- movePill hanya bergantung pada dua nilai ini
  }, [current, openGroup]);

  useEffect(() => {
    if (!openGroup) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpenGroup(null);
    };
    const onPointerDown = (event: globalThis.PointerEvent) => {
      if (!headerRef.current?.contains(event.target as Node)) setOpenGroup(null);
    };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [openGroup]);

  const onEnter = (event: PointerEvent, name: string, group: string | null) => {
    if (event.pointerType !== "mouse") return;
    clearTimeout(closeTimer.current);
    setOpenGroup(group);
    movePill(name);
  };
  const onLeave = (event: PointerEvent) => {
    if (event.pointerType !== "mouse") return;
    closeTimer.current = setTimeout(() => {
      setOpenGroup(null);
      movePill(null);
    }, CLOSE_DELAY_MS);
  };

  const isSolid = solid || scrolled || openGroup !== null;

  return (
    <header
      ref={headerRef}
      onPointerEnter={() => clearTimeout(closeTimer.current)}
      onPointerLeave={onLeave}
      onBlur={(event) => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpenGroup(null);
      }}
      className={cn(
        "sticky top-0 z-50 w-full",
        "before:bg-background/85 before:absolute before:inset-0 before:-z-10 before:border-b before:backdrop-blur-lg before:transition-opacity before:duration-200",
        isSolid ? "before:opacity-100" : "before:opacity-0",
      )}
    >
      <div className="shell flex h-(--header) items-center gap-1.5">
        <Link
          href={pathname.includes("komik") ? "/komik" : "/"}
          prefetch={false}
          className="mr-auto flex min-h-11 shrink-0 items-center rounded-lg lg:mr-4"
        >
          <Logo />
        </Link>

        <nav ref={navRef} aria-label="Utama" className="relative mr-auto hidden items-center gap-0.5 lg:flex">
          <span
            ref={pillRef}
            aria-hidden
            className="bg-veil absolute top-0 left-0 h-11 rounded-xl opacity-0 transition-[transform,width] duration-240 ease-out"
          />
          <Link
            href="/"
            prefetch={false}
            data-nav="Beranda"
            aria-current={pathname === "/" ? "page" : undefined}
            onPointerEnter={(event) => onEnter(event, "Beranda", null)}
            className={cn(navItem, current === "Beranda" ? "text-foreground" : "text-muted-foreground hover:text-foreground")}
          >
            <House className={cn("size-4.5 max-xl:hidden", current === "Beranda" && "text-primary")} aria-hidden />
            Beranda
            {current === "Beranda" && <ActiveBar />}
          </Link>
          {navGroups.map((group) => {
            const isActive = current === group.name;
            const isOpen = openGroup === group.name;
            return (
              <button
                key={group.name}
                type="button"
                data-nav={group.name}
                aria-expanded={isOpen}
                aria-controls={`menu-${group.name}`}
                onPointerEnter={(event) => onEnter(event, group.name, group.name)}
                // Klik mouse tidak menutup menu yang baru saja dibuka oleh hover.
                onClick={(event) => {
                  const byMouse =
                    event.detail > 0 && (event.nativeEvent as globalThis.PointerEvent).pointerType === "mouse";
                  setOpenGroup(isOpen && !byMouse ? null : group.name);
                }}
                className={cn(
                  navItem,
                  isActive || isOpen ? "text-foreground" : "text-muted-foreground hover:text-foreground",
                )}
              >
                <group.icon className={cn("size-4.5 max-xl:hidden", isActive && "text-primary")} aria-hidden />
                {group.name}
                <ChevronDown
                  className={cn("size-4 opacity-55 transition-transform duration-200", isOpen && "rotate-180")}
                  aria-hidden
                />
                {isActive && <ActiveBar />}
              </button>
            );
          })}
        </nav>

        <SearchInput className="hidden w-52 lg:block xl:w-72" />

        <div className="hidden items-center lg:flex">
          <Button asChild variant="ghost" size="icon">
            <Link href="/history" prefetch={false} aria-label="Riwayat tontonan" title="Riwayat tontonan">
              <History />
            </Link>
          </Button>
          <Button asChild variant="ghost" size="icon">
            <Link href="/bookmark" prefetch={false} aria-label="Bookmark" title="Bookmark">
              <Bookmark />
            </Link>
          </Button>
          <ModeToggle />
          <span className="bg-border mx-2 h-5.5 w-px" aria-hidden />
          {user ? (
            <AccountMenu />
          ) : (
            <Button onClick={() => loginWithGoogle()} disabled={isAuthLoading} className="disabled:opacity-100">
              <LogIn />
              Masuk
            </Button>
          )}
        </div>

        <div className="-mr-2 flex items-center lg:hidden">
          <Button variant="ghost" size="icon" aria-label="Cari" onClick={() => setSearchOpen(true)} className="text-xl">
            <Search />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Buka menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(true)}
            className="text-[1.375rem]"
          >
            <Menu />
          </Button>
        </div>
      </div>

      {navGroups.map((group) => (
        <MegaMenu
          key={group.name}
          group={group}
          pathname={pathname}
          isOpen={openGroup === group.name}
          onNavigate={() => setOpenGroup(null)}
        />
      ))}

      <SearchDialog open={searchOpen} onOpenChange={setSearchOpen} />
      <MobileMenu
        open={menuOpen}
        onOpenChange={setMenuOpen}
        pathname={pathname}
        onSearch={() => {
          setMenuOpen(false);
          setSearchOpen(true);
        }}
      />
    </header>
  );
}

function ActiveBar() {
  return (
    <span
      aria-hidden
      className="bg-link absolute bottom-0.5 left-1/2 h-0.75 w-4 -translate-x-1/2 rounded-full"
    />
  );
}
