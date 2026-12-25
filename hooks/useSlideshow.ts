"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type TouchEvent } from "react";

const QUERY = "(prefers-reduced-motion: reduce)";
const subscribe = (onChange: () => void) => {
  const media = window.matchMedia(QUERY);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
};
const SWIPE_PX = 48;

/**
 * Slide yang berganti sendiri. Berhenti saat disorot, difokus, tidak terlihat,
 * dijeda pengunjung, atau saat perangkatnya meminta gerakan dikurangi.
 *
 * Penghitung waktunya adalah animasi bilah sisa waktu: panggil `next` di
 * onAnimationEnd, jadi setelah jeda bilah dan slide melanjutkan dari titik yang sama.
 */
export function useSlideshow(count: number) {
  const ref = useRef<HTMLElement>(null);
  const touchX = useRef<number | null>(null);
  const [index, setIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isBusy, setIsBusy] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const prefersStill = useSyncExternalStore(subscribe, () => window.matchMedia(QUERY).matches, () => false);

  const canPlay = count > 1 && !prefersStill;
  const isRunning = canPlay && !isPaused && !isBusy && isVisible;

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    let inView = true;
    const update = () => setIsVisible(inView && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      update();
    });
    observer.observe(element);
    document.addEventListener("visibilitychange", update);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  }, []);

  const step = useCallback((by: number) => setIndex((value) => (value + by + count) % count), [count]);

  return {
    index,
    select: setIndex,
    next: () => step(1),
    canPlay,
    isPaused,
    isRunning,
    togglePause: () => setIsPaused((value) => !value),
    /** Pasang di elemen pembungkus slide. */
    bind: {
      ref,
      onMouseEnter: () => setIsBusy(true),
      onMouseLeave: () => setIsBusy(false),
      onFocus: (event: React.FocusEvent) => event.target.matches(":focus-visible") && setIsBusy(true),
      onBlur: () => setIsBusy(false),
      onTouchStart: (event: TouchEvent) => {
        touchX.current = event.touches[0].clientX;
      },
      onTouchEnd: (event: TouchEvent) => {
        if (touchX.current === null) return;
        const moved = event.changedTouches[0].clientX - touchX.current;
        touchX.current = null;
        if (Math.abs(moved) > SWIPE_PX) step(moved < 0 ? 1 : -1);
      },
    },
  };
}
