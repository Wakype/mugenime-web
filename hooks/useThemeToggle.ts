"use client";

import { useTheme } from "next-themes";
import { useCallback, type MouseEvent } from "react";

/** Ganti tema dengan lingkaran yang membesar dari tombolnya. */
export function useThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();

  return useCallback(
    (event: MouseEvent<HTMLElement>) => {
      const next = resolvedTheme === "dark" ? "light" : "dark";
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (!document.startViewTransition || reduced) return setTheme(next);

      const box = event.currentTarget.getBoundingClientRect();
      const x = box.left + box.width / 2;
      const y = box.top + box.height / 2;
      const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));

      const transition = document.startViewTransition(() => setTheme(next));
      transition.ready
        .then(() =>
          document.documentElement.animate(
            { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
            {
              duration: 400,
              easing: "cubic-bezier(0.2, 0.8, 0.2, 1)",
              pseudoElement: "::view-transition-new(root)",
            },
          ),
        )
        // Transisi dibatalkan kalau tombol ditekan lagi. Temanya tetap berganti.
        .catch(() => {});
    },
    [resolvedTheme, setTheme],
  );
}
