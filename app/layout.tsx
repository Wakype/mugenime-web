import type { Metadata, Viewport } from "next";
import { Inter, Outfit } from "next/font/google";
import "./globals.css";
import Footer from "@/components/footer";
import NextTopLoader from "nextjs-toploader";
import { Analytics } from "@vercel/analytics/next";
import { Toaster } from "@/components/ui/sonner";
import { ThemeProvider } from "@/components/theme-provider";
import ScrollToTop from "@/components/scrollToTop";
import ToggleNavbar from "@/components/toggleNavbar";

import { AuthProvider } from "@/context/auth-context";
import { pageMeta } from "@/lib/seo";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

const outfit = Outfit({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-outfit",
});

export const metadata: Metadata = {
  ...pageMeta({
    image: "beranda",
    title: "Mugenime - Nonton Anime Subtitle Indonesia Gratis",
    description:
      "Nonton anime subtitle Indonesia terbaru dan terlengkap secara gratis di Mugenime. Streaming anime favoritmu dengan kualitas HD tanpa iklan mengganggu.",
  }),
  icons: { icon: "/assets/icon.png", apple: "/assets/icon.png" },
  metadataBase: new URL("https://www.mugenime.my.id"),
  alternates: {
    canonical: "./",
  },
};

export const viewport: Viewport = {
  viewportFit: "cover",
  // Keyboard di layar menggeser isi, jadi editor komentar tidak tertutup.
  interactiveWidget: "resizes-content",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#17171c" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      className={`${inter.variable} ${outfit.variable}`}
    >
      <body>
        <AuthProvider>
          <ThemeProvider
            attribute="class"
            defaultTheme="system"
            enableSystem
            disableTransitionOnChange
          >
            <a
              href="#isi"
              className="bg-primary text-primary-foreground fixed top-2 left-2 z-100 -translate-y-20 rounded-full px-5 py-3 font-semibold focus:translate-y-0"
            >
              Lewati ke isi
            </a>
            <NextTopLoader color="var(--link)" showSpinner={false} />
            <ToggleNavbar />
            <main id="isi" tabIndex={-1} className="relative isolate min-h-[70vh] outline-none">
              {children}
            </main>
            <Footer />
            <ScrollToTop />
            <Toaster position="top-center" richColors />
            <Analytics />
          </ThemeProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
