"use client";

import { Bookmark, History, House, LogIn, LogOut, Moon, Search, Settings, ShieldCheck, Sun, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { isStaff } from "@/components/layout/accountMenu";
import Logo from "@/components/layout/logo";
import { isLinkActive, navGroups } from "@/components/layout/navLinks";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import UserAvatar from "@/components/userAvatar";
import { useAuth } from "@/context/auth-context";
import { useThemeToggle } from "@/hooks/useThemeToggle";

interface MobileMenuProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  pathname: string;
  onSearch: () => void;
}

export default function MobileMenu({ open, onOpenChange, pathname, onSearch }: Readonly<MobileMenuProps>) {
  const { user, loginWithGoogle, logout } = useAuth();
  const toggleTheme = useThemeToggle();
  const close = () => onOpenChange(false);

  const main = [
    { name: "Beranda", href: "/", icon: House },
    { name: "Riwayat", href: "/history", icon: History },
    { name: "Bookmark", href: "/bookmark", icon: Bookmark },
    ...(user ? [{ name: "Profil", href: "/profile", icon: Settings }] : []),
    ...(user && isStaff(user.role) ? [{ name: "Admin", href: "/admin", icon: ShieldCheck }] : []),
  ];

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        aria-describedby={undefined}
        onOpenAutoFocus={(event) => event.preventDefault()}
        className="w-[min(88vw,24rem)] gap-0 sm:max-w-none"
      >
        <SheetTitle className="flex h-(--header) shrink-0 items-center border-b px-4.5">
          <Logo className="w-31 lg:w-31" />
          <span className="sr-only">Menu</span>
        </SheetTitle>

        <div className="custom-scrollbar flex-1 overflow-y-auto overscroll-contain p-4">
          {user && (
            <div className="mb-4 flex items-center gap-3">
              <UserAvatar name={user.db_full_name} src={user.db_avatar_url} />
              <div className="min-w-0">
                <p className="truncate font-semibold">{user.db_full_name || "Pengguna"}</p>
                <p className="text-muted-foreground truncate text-sm">{user.email}</p>
              </div>
            </div>
          )}
          <button
            type="button"
            onClick={onSearch}
            className="bg-card text-muted-foreground flex h-12 w-full items-center gap-3 rounded-xl px-4"
          >
            <Search className="size-5" aria-hidden />
            Cari anime atau komik
          </button>

          <MenuGroup title="Utama" icon={House}>
            {main.map((link) => (
              <MenuTile key={link.href} {...link} isActive={pathname === link.href} onClick={close} />
            ))}
          </MenuGroup>
          {navGroups.map((group) => (
            <MenuGroup key={group.name} title={group.name} icon={group.icon}>
              {group.links.map((link) => (
                <MenuTile key={link.href} {...link} isActive={isLinkActive(pathname, link)} onClick={close} />
              ))}
            </MenuGroup>
          ))}
        </div>

        <div className="grid shrink-0 gap-2.5 border-t px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
          <button
            type="button"
            onClick={toggleTheme}
            className="flex min-h-12 items-center gap-3 rounded-xl font-semibold"
          >
            <Sun className="hidden size-5 dark:block" aria-hidden />
            <Moon className="size-5 dark:hidden" aria-hidden />
            <span className="flex-1 text-left">
              <span className="dark:hidden">Pakai mode gelap</span>
              <span className="hidden dark:inline">Pakai mode terang</span>
            </span>
            <span
              aria-hidden
              className="bg-input dark:bg-primary relative h-7 w-11.5 rounded-full transition-colors after:absolute after:top-0.75 after:left-0.75 after:size-5.5 after:rounded-full after:bg-white after:transition-transform dark:after:translate-x-4.5"
            />
          </button>
          {user ? (
            <Button
              variant="secondary"
              size="lg"
              className="text-destructive"
              onClick={() => {
                close();
                void logout();
              }}
            >
              <LogOut />
              Keluar
            </Button>
          ) : (
            <Button size="lg" onClick={() => loginWithGoogle()}>
              <LogIn />
              Masuk dengan Google
            </Button>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}

function MenuGroup({
  title,
  icon: Icon,
  children,
}: Readonly<{ title: string; icon: LucideIcon; children: React.ReactNode }>) {
  return (
    <section className="mt-5.5">
      <h2 className="heading mb-2 flex items-center gap-2 text-[1.0625rem]">
        <Icon className="text-primary size-4.5" aria-hidden />
        {title}
      </h2>
      <div className="grid grid-cols-2 gap-2">{children}</div>
    </section>
  );
}

function MenuTile({
  name,
  href,
  icon: Icon,
  isActive,
  onClick,
}: Readonly<{ name: string; href: string; icon: LucideIcon; isActive: boolean; onClick: () => void }>) {
  return (
    <Link
      href={href}
      prefetch={false}
      onClick={onClick}
      aria-current={isActive ? "page" : undefined}
      className="bg-card aria-[current=page]:bg-tint aria-[current=page]:text-primary active:bg-accent flex min-h-13 items-center gap-2.5 rounded-xl px-3 text-[0.9375rem] leading-tight font-semibold transition-colors"
    >
      <Icon className="size-4.5 shrink-0 opacity-75" aria-hidden />
      {name}
    </Link>
  );
}
