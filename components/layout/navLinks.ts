import {
  BookOpen,
  CalendarDays,
  CircleCheckBig,
  Compass,
  Flame,
  House,
  Library,
  List,
  Package2,
  Tags,
  Tv,
  Zap,
  type LucideIcon,
} from "lucide-react";

export interface NavLink {
  name: string;
  href: string;
  icon: LucideIcon;
  description: string;
}

export interface NavGroup {
  name: string;
  icon: LucideIcon;
  description: string;
  /** Jalan pintas di samping menu. */
  highlight: { name: string; href: string };
  links: NavLink[];
}

export const navGroups: NavGroup[] = [
  {
    name: "Anime",
    icon: Tv,
    description: "Nonton anime dari berbagai kategori.",
    highlight: { name: "Lihat yang baru rilis", href: "/ongoing-anime" },
    links: [
      { name: "Jadwal Rilis", href: "/jadwal-anime", icon: CalendarDays, description: "Jadwal tayang setiap minggu." },
      { name: "Ongoing", href: "/ongoing-anime", icon: Zap, description: "Anime yang sedang tayang musim ini." },
      { name: "Completed", href: "/completed-anime", icon: CircleCheckBig, description: "Anime tamat yang siap dimaraton." },
      { name: "Batch", href: "/batch-anime", icon: Package2, description: "Unduh satu musim sekaligus." },
      { name: "Genre", href: "/genre-anime", icon: Tags, description: "Cari anime dari genre favoritmu." },
      { name: "List (A–Z)", href: "/list-anime", icon: List, description: "Semua judul, urut abjad." },
    ],
  },
  {
    name: "Komik",
    icon: BookOpen,
    description: "Baca manga, manhwa, dan manhua favoritmu.",
    highlight: { name: "Buka beranda komik", href: "/komik" },
    links: [
      { name: "Beranda Komik", href: "/komik", icon: House, description: "Halaman utama komik." },
      { name: "Update Terbaru", href: "/update-komik", icon: Zap, description: "Chapter yang rilis hari ini." },
      { name: "Format Komik", href: "/format-komik", icon: Library, description: "Manga, manhwa, atau manhua." },
      { name: "Popular", href: "/popular-komik", icon: Flame, description: "Paling banyak dibaca saat ini." },
      { name: "Explore", href: "/explore-komik", icon: Compass, description: "Pencarian dengan banyak filter." },
      { name: "Genre", href: "/genre-komik", icon: Tags, description: "Jelajahi komik menurut genre." },
    ],
  },
];

const isInside = (pathname: string, href: string) =>
  pathname === href || pathname.startsWith(`${href}/`);

export const isLinkActive = (pathname: string, link: NavLink) => isInside(pathname, link.href);

/** Bagian situs yang sedang dibuka, termasuk halaman detail dan nonton. */
export function activeSection(pathname: string): string | null {
  if (pathname === "/") return "Beranda";
  if (["/anime", "/watch"].some((path) => isInside(pathname, path))) return "Anime";
  return navGroups.find((group) => group.links.some((link) => isLinkActive(pathname, link)))?.name ?? null;
}
