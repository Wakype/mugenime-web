import { Facebook } from "lucide-react";
import Link from "next/link";
import Logo from "@/components/layout/logo";
import { navGroups } from "@/components/layout/navLinks";

const infoLinks = [
  { name: "Tentang Mugenime", href: "/about" },
  { name: "Cara streaming", href: "/guide/streaming" },
  { name: "Cara unduh", href: "/guide/download" },
  { name: "Lapor masalah", href: "/report" },
  { name: "DMCA", href: "/dmca" },
  { name: "Kebijakan privasi", href: "/privacy" },
  { name: "Ketentuan layanan", href: "/terms" },
];

const FACEBOOK_URL = "https://www.facebook.com/profile.php?id=61584752845992";

export default function Footer() {
  const columns = [
    ...navGroups.map(({ name, links }) => ({ name, links: links.map(({ name, href }) => ({ name, href })) })),
    { name: "Informasi", links: infoLinks },
  ];

  return (
    <footer className="mt-18 border-t">
      <div className="shell grid gap-10 pt-10 pb-8 lg:grid-cols-[minmax(0,1.4fr)_repeat(3,minmax(0,1fr))] lg:gap-12 lg:pt-14">
        <div className="space-y-4">
          <Link href="/" prefetch={false} className="inline-flex min-h-11 items-center rounded-lg">
            <Logo />
          </Link>
          <p className="text-muted-foreground max-w-[38ch]">
            Nonton dan unduh anime subtitle Indonesia, dari yang sedang tayang sampai yang sudah tamat.
          </p>
          <a
            href={FACEBOOK_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="text-muted-foreground hover:text-primary inline-flex min-h-11 items-center gap-2 font-semibold transition-colors"
          >
            <Facebook className="size-5" aria-hidden />
            Facebook Mugenime
          </a>
        </div>
        <div className="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-3 lg:contents">
          {columns.map((column) => (
            <nav key={column.name} aria-label={column.name}>
              <h2 className="heading mb-1.5 text-lg">{column.name}</h2>
              <ul>
                {column.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      prefetch={false}
                      className="text-muted-foreground hover:text-foreground flex min-h-11 items-center font-medium transition-colors"
                    >
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
      </div>
      <div className="shell text-muted-foreground pb-[calc(1.5rem+var(--bottom-bar)+env(safe-area-inset-bottom))] text-sm">
        <p className="border-t pt-6">
          © {new Date().getFullYear()} Mugenime. Tidak ada video yang disimpan di server kami. Semua video berasal
          dari layanan pihak ketiga.
        </p>
      </div>
    </footer>
  );
}
