"use client";

import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useThemeToggle } from "@/hooks/useThemeToggle";

/** Ikon dipilih lewat CSS, jadi benar sejak HTML pertama tanpa menunggu JS. */
export function ModeToggle({ className }: Readonly<{ className?: string }>) {
  const toggle = useThemeToggle();
  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={toggle}
      aria-label="Ganti tema"
      title="Ganti tema"
      className={className}
    >
      <Sun className="hidden dark:block" />
      <Moon className="dark:hidden" />
    </Button>
  );
}
