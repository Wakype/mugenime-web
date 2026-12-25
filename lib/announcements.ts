import { MessageCircle, Package2, RectangleHorizontal, Sparkles, type LucideIcon } from "lucide-react";

export interface AnnouncementItem {
  date: string;
  icon: LucideIcon;
  title: string;
  content: string;
  href?: string;
}

/** Pengumuman di beranda, terbaru di atas. Yang pertama ditandai "Baru". */
export const announcements: AnnouncementItem[] = [
  {
    date: "25 Desember 2026",
    icon: Sparkles,
    title: "Mugenime punya tampilan baru",
    content: "Lebih rapi, lebih cepat, dan enak dipakai di HP. Ada yang aneh? Kabari kami.",
    href: "/report",
  },
  {
    date: "3 Mei 2026",
    icon: RectangleHorizontal,
    title: "Mode teater sudah hadir",
    content: "Tekan T saat menonton di laptop untuk memperbesar player.",
  },
  {
    date: "26 April 2026",
    icon: MessageCircle,
    title: "Kolom komentar sudah dibuka",
    content: "Masuk dengan Google untuk ikut ngobrol.",
  },
  {
    date: "20 April 2026",
    icon: Package2,
    title: "Batch punya halaman sendiri",
    content: "Unduh satu musim atau movie sekaligus dari sana.",
    href: "/batch-anime",
  },
];
