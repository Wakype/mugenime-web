import { Copyright, Download, Heart, MonitorPlay, ScrollText, ShieldCheck, TriangleAlert, type LucideIcon } from "lucide-react";

export type InfoPath = "/about" | "/guide/streaming" | "/guide/download" | "/report" | "/dmca" | "/privacy" | "/terms";

/** Halaman informasi, dipakai oleh footer dan navigasi di dalam halamannya. */
export const infoPages: { name: string; href: InfoPath; icon: LucideIcon }[] = [
  { name: "Tentang Mugenime", href: "/about", icon: Heart },
  { name: "Cara streaming", href: "/guide/streaming", icon: MonitorPlay },
  { name: "Cara unduh", href: "/guide/download", icon: Download },
  { name: "Lapor masalah", href: "/report", icon: TriangleAlert },
  { name: "DMCA", href: "/dmca", icon: Copyright },
  { name: "Kebijakan privasi", href: "/privacy", icon: ShieldCheck },
  { name: "Ketentuan layanan", href: "/terms", icon: ScrollText },
];
