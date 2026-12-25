import { NextRequest, NextResponse } from "next/server";
import { fullSearch, hasRoomForPosters } from "@/lib/fullSearch";
import { MIN_KEYWORD, normalizeKeyword } from "@/lib/search";
import { allowVisitor, SEARCHES_PER_MINUTE } from "@/lib/visitorLimit";

const AUTOMATIC_PER_MINUTE = 6;

/**
 * Poster, skor, dan batch untuk panel pencarian. Bukan server action, karena
 * action dikirim satu per satu: saran untuk ketikan berikutnya jadi ikut menunggu.
 * `auto=1` dipakai saat panelnya memuat sendiri, dan mengalah kalau kuota menipis.
 */
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const keyword = normalizeKeyword(searchParams.get("q") ?? "");
  if (keyword.length < MIN_KEYWORD) {
    return NextResponse.json({ error: "Kata kunci terlalu pendek" }, { status: 400 });
  }

  const isAutomatic = searchParams.get("auto") === "1";
  const isAllowed = isAutomatic
    ? (await allowVisitor("auto-search", AUTOMATIC_PER_MINUTE)) && hasRoomForPosters()
    : await allowVisitor("search", SEARCHES_PER_MINUTE);
  if (!isAllowed) return NextResponse.json({ error: "Terlalu banyak permintaan" }, { status: 429 });

  const results = await fullSearch(keyword);
  return results
    ? NextResponse.json(results)
    : NextResponse.json({ error: "Hasil belum bisa dimuat" }, { status: 503 });
}
