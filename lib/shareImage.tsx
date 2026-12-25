import "server-only";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { SHARE_SIZE } from "@/lib/seo";

/** Kartu pratinjau tautan. Warnanya sama dengan tema gelap di `app/globals.css`. */
const COLOR = { background: "#17171c", text: "#fafafa", muted: "#a9a9b6", tint: "#2a2748", chip: "#2b2b34", star: "#fbbf24", link: "#a99fff" };

const DAY = 24 * 60 * 60;
const MAX_IMAGE_BYTES = 4_000_000;
const IMAGE_TIMEOUT_MS = 4_000;

const toDataUrl = (type: string, bytes: Buffer) => `data:${type};base64,${bytes.toString("base64")}`;
// Alamatnya ditulis utuh supaya Next tahu persis berkas mana yang ikut dikirim ke server.
let assets: Promise<{ outfit: Buffer; inter: Buffer; logo: string; icon: string }> | undefined;
const loadAssets = () =>
  (assets ??= Promise.all([
    readFile(join(process.cwd(), "assets/og/outfit-800.woff")),
    readFile(join(process.cwd(), "assets/og/inter-600.woff")),
    readFile(join(process.cwd(), "public/assets/logo.png")),
    readFile(join(process.cwd(), "public/assets/icon.png")),
  ]).then(([outfit, inter, logo, icon]) => ({ outfit, inter, logo: toDataUrl("image/png", logo), icon: toDataUrl("image/png", icon) })));

/** Pembuat gambarnya hanya mengenal PNG dan JPEG. Poster lain dilewati, bukan menggagalkan kartu. */
function imageType(bytes: Buffer): string | null {
  if (bytes.subarray(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47]))) return "image/png";
  if (bytes.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) return "image/jpeg";
  return null;
}

async function loadPoster(src: string | null | undefined): Promise<string | null> {
  if (!src?.startsWith("https://")) return null;
  try {
    const response = await fetch(src, { signal: AbortSignal.timeout(IMAGE_TIMEOUT_MS), cache: "no-store" });
    if (!response.ok) {
      console.error(`Poster untuk kartu pratinjau ditolak (${response.status}): ${new URL(src).host}`);
      return null;
    }
    if (Number(response.headers.get("content-length") ?? 0) > MAX_IMAGE_BYTES) return null;
    const bytes = Buffer.from(await response.arrayBuffer());
    const type = bytes.length <= MAX_IMAGE_BYTES ? imageType(bytes) : null;
    return type && toDataUrl(type, bytes);
  } catch (error) {
    console.error("Poster untuk kartu pratinjau gagal dimuat:", error);
    return null;
  }
}

interface ShareCard {
  title: string;
  /** Baris kecil di bawah judul: kalimat, atau daftar genre. */
  detail?: string;
  score?: string;
  chips?: string[];
  /** Satu poster memenuhi sisi kanan, beberapa poster berjejer. */
  posters?: (string | null | undefined)[];
  /** Gambar batch melebar, bukan tegak. */
  isWide?: boolean;
}

const titleSize = (length: number) => (length > 70 ? 46 : length > 40 ? 56 : length > 22 ? 68 : 80);

export async function shareImage({ title, detail, score, chips = [], posters = [], isWide }: ShareCard): Promise<Response> {
  const [{ outfit, inter, logo, icon }, loaded] = await Promise.all([loadAssets(), Promise.all(posters.map(loadPoster))]);
  const images = loaded.filter((image) => image !== null);
  // Tanpa poster, sisi kanan diisi ikon situs.
  const pictures = images.length > 0 ? images : [icon];
  const isPair = images.length > 1;
  const size = images.length === 0 ? { width: 240, height: 240 } : isPair ? { width: 196, height: 277 } : isWide ? { width: 500, height: 282 } : { width: 354, height: 500 };

  return new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", background: COLOR.background, color: COLOR.text, fontFamily: "Inter" }}>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", flex: 1, padding: "56px 48px 56px 64px" }}>
          {/* eslint-disable-next-line @next/next/no-img-element -- ini gambar, bukan halaman */}
          <img src={logo} alt="" width={229} height={50} />
          <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
            <div
              style={{
                display: "block",
                fontFamily: "Outfit",
                fontSize: titleSize(title.length),
                lineHeight: 1.1,
                letterSpacing: "-0.02em",
                lineClamp: 4,
              }}
            >
              {title}
            </div>
            {(score || chips.length > 0) && (
              <div style={{ display: "flex", flexWrap: "wrap", gap: 12, fontSize: 28 }}>
                {score && (
                  <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 20px", borderRadius: 999, background: COLOR.chip }}>
                    <svg width="26" height="26" viewBox="0 0 24 24" fill={COLOR.star}>
                      <path d="M12 2l3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21 7 14.2l-5-4.9 6.9-1z" />
                    </svg>
                    {score}
                  </div>
                )}
                {chips.map((chip) => (
                  <div key={chip} style={{ display: "flex", padding: "8px 20px", borderRadius: 999, background: COLOR.tint, color: COLOR.link }}>
                    {chip}
                  </div>
                ))}
              </div>
            )}
            {detail && <div style={{ display: "block", fontSize: 28, lineHeight: 1.4, color: COLOR.muted, lineClamp: 2 }}>{detail}</div>}
          </div>
          <div style={{ display: "flex", fontSize: 26, color: COLOR.link }}>mugenime.my.id</div>
        </div>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 20,
            width: isPair ? 492 : size.width + (images.length === 0 ? 160 : 90),
            background: COLOR.tint,
            overflow: "hidden",
          }}
        >
            {pictures.map((image, index) => (
              // eslint-disable-next-line @next/next/no-img-element -- ini gambar, bukan halaman
              <img
                key={index}
                src={image}
                alt=""
                {...size}
                style={{ objectFit: "cover", borderRadius: 20, marginTop: isPair ? (index % 2 ? 130 : -130) : 0 }}
              />
            ))}
        </div>
      </div>
    ),
    {
      ...SHARE_SIZE,
      fonts: [
        { name: "Outfit", data: outfit, weight: 800 },
        { name: "Inter", data: inter, weight: 600 },
      ],
      headers: {
        // Kartu tanpa poster dibuat ulang lebih cepat, karena mungkin hanya gangguan sesaat.
        "Cache-Control": `public, max-age=3600, s-maxage=${posters.length > 0 && images.length === 0 ? 600 : 7 * DAY}`,
      },
    },
  );
}
