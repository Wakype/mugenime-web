import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";

/**
 * Player datang dari banyak host yang berganti-ganti, begitu juga poster dan
 * gambar komentar, jadi keduanya dibuka untuk https mana pun. Script hanya dari
 * situs sendiri dan statistik Cloudflare, yang disisipkan Cloudflare sendiri.
 * "unsafe-inline" dibutuhkan halaman statis Next: nonce akan memaksa semua
 * halaman dirender per request dan menambah beban API.
 */
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline' https://static.cloudflareinsights.com${isDev ? " 'unsafe-eval' https://va.vercel-scripts.com" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' https: data: blob: ${supabaseUrl}`,
  "font-src 'self' data:",
  `connect-src 'self' https://cloudflareinsights.com ${supabaseUrl} ${supabaseUrl.replace(/^http/, "ws")}${isDev ? " ws:" : ""}`,
  "frame-src https:",
  "media-src 'self' https: blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const httpsHost = (hostname: string, pathname = "/**") => ({
  protocol: "https" as const,
  hostname,
  pathname,
});

const nextConfig: NextConfig = {
  // Build dengan mock disimpan terpisah supaya tidak tercampur data asli.
  distDir: process.env.NEXT_DIST_DIR || ".next",
  poweredByHeader: false,
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  // Alamat sitemap lama tetap berfungsi karena sudah pernah didaftarkan ke
  // Google Search Console.
  async rewrites() {
    return [{ source: "/sitemap/sitemap.xml", destination: "/sitemap.xml" }];
  },
  images: {
    remotePatterns: [
      httpsHost("otakudesu.best"),
      httpsHost("otakudesu.blog"),
      httpsHost("otakudesu.cloud"),
      httpsHost("otakudesu.show"),
      httpsHost("wsrv.nl"),
      httpsHost("lh3.googleusercontent.com"),
      httpsHost("kusonime.com"),
      httpsHost("sv1.imgkc1.my.id"),
      httpsHost("be.komikcast.cc"),
      httpsHost("wzytosfptgmdhyygsrzh.supabase.co", "/storage/v1/object/public/**"),
      httpsHost("cvr.voratoon.id"),
    ],
  },
};

export default nextConfig;
