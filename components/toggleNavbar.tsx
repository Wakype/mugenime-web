"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import Navbar from "@/components/navbar";
import { cn } from "@/lib/utils";

/** Halaman baca komik: /komik/[slug]/[chapter]. */
const isReader = (pathname: string) =>
  pathname.startsWith("/komik/") && pathname.split("/").length === 4;

export default function ToggleNavbar() {
  const pathname = usePathname() ?? "/";
  // key mengulang keadaan tersembunyi setiap kali pindah chapter.
  return isReader(pathname) ? <ReaderNavbar key={pathname} /> : <Navbar />;
}

/** Tersembunyi saat membaca, muncul dan hilang saat layar diketuk. */
function ReaderNavbar() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
      if (window.scrollY > lastY && window.scrollY > 50) setIsVisible(false);
      lastY = window.scrollY;
    };
    const onClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (target.closest("#navbar-wrapper, [role=dialog]")) return;
      setIsVisible((visible) => !visible);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("click", onClick);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("click", onClick);
    };
  }, []);

  return (
    <div
      id="navbar-wrapper"
      inert={!isVisible}
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-transform duration-300 ease-out",
        !isVisible && "-translate-y-full",
      )}
    >
      <Navbar solid />
    </div>
  );
}
