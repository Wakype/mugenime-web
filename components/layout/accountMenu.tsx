"use client";

import { ChevronDown, LogOut, Settings, ShieldCheck } from "lucide-react";
import Link from "next/link";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import UserAvatar from "@/components/userAvatar";
import { useAuth } from "@/context/auth-context";

export const isStaff = (role?: string) => role === "admin" || role === "superadmin";

export default function AccountMenu() {
  const { user, logout } = useAuth();
  if (!user) return null;
  const name = user.db_full_name || "Pengguna";

  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger
        className="bg-veil hover:bg-veil-strong flex h-12 items-center gap-2.5 rounded-full p-1.25 text-[0.9375rem] font-semibold transition-colors xl:pr-3.5"
      >
        <UserAvatar name={name} src={user.db_avatar_url} className="size-9.5 text-[0.9375rem]" />
        <span className="sr-only">Akun </span>
        <span className="max-w-24 truncate max-xl:sr-only">{name}</span>
        <ChevronDown className="size-4 opacity-60 max-xl:mr-1" aria-hidden />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={8} className="w-66">
        <div className="px-3 py-2">
          <p className="truncate font-semibold">{name}</p>
          <p className="text-muted-foreground truncate text-sm">{user.email}</p>
        </div>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link href="/profile" prefetch={false}>
            <Settings className="size-4.5" />
            Pengaturan profil
          </Link>
        </DropdownMenuItem>
        {isStaff(user.role) && (
          <DropdownMenuItem asChild>
            <Link href="/admin" prefetch={false}>
              <ShieldCheck className="size-4.5" />
              Dashboard admin
            </Link>
          </DropdownMenuItem>
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onSelect={() => void logout()}>
          <LogOut className="size-4.5" />
          Keluar
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
