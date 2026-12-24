"use client";

import dynamic from "next/dynamic";

/** Editor cukup berat, jadi baru diunduh saat seseorang mulai menulis. */
const LazyEditor = dynamic(() => import("@/components/comments/commentEditor"), {
  ssr: false,
  loading: () => <div className="bg-card h-44 animate-pulse rounded-2xl" role="status" aria-label="Membuka editor" />,
});

export default LazyEditor;
