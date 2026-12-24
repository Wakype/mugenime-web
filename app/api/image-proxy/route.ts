import { NextRequest, NextResponse } from "next/server";

// Hanya poster anime yang boleh lewat proxy ini. TLD dibiarkan bebas karena
// otakudesu sering berpindah domain (.best, .blog, .cloud, .show, ...).
const ALLOWED_HOST = /^otakudesu\.[a-z]+$/;
// Tanpa SVG: SVG yang dibuka langsung bisa menjalankan skrip di domain kita.
const ALLOWED_TYPE = /^image\/(jpeg|png|webp|gif|avif)\b/i;

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const imageUrl = searchParams.get("url");

  // 1. Validasi URL yang lebih ketat
  if (!imageUrl || imageUrl === "null" || imageUrl === "undefined") {
    return NextResponse.json(
      { error: "URL gambar tidak valid" },
      { status: 400 }
    );
  }

  let target: URL;
  try {
    target = new URL(imageUrl);
  } catch {
    return NextResponse.json(
      { error: "Format URL salah" },
      { status: 400 }
    );
  }

  if (target.protocol !== "https:" || !ALLOWED_HOST.test(target.host)) {
    return NextResponse.json(
      { error: "Sumber gambar tidak diizinkan" },
      { status: 403 }
    );
  }

  try {
    const response = await fetch(target, {
      // Redirect ditolak agar tidak bisa keluar dari host yang diizinkan.
      redirect: "error",
      signal: AbortSignal.timeout(10_000),
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36",
        Referer: target.origin,
      },
    });

    if (!response.ok) {
      throw new Error(`Gagal mengambil gambar: ${response.statusText}`);
    }

    const contentType = response.headers.get("content-type") ?? "";
    if (!ALLOWED_TYPE.test(contentType)) {
      throw new Error(`Bukan gambar: ${contentType}`);
    }

    const imageBuffer = await response.arrayBuffer();

    return new NextResponse(Buffer.from(imageBuffer), {
      headers: {
        "Content-Type": contentType,
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch (error) {
    console.error("[Image Proxy Error]", error); // Tetap log server error untuk debugging
    // Kembalikan gambar transparan 1x1 pixel base64 agar UI tidak broken (Optional)
    // Atau return JSON error
    return NextResponse.json(
      { error: "Gagal memproses gambar" },
      { status: 500 }
    );
  }
}