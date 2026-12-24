import { NextRequest, NextResponse } from "next/server";
import { getBatch } from "@/lib/catalogue";
import { toSegment } from "@/lib/slug";
import { UpstreamBusyError } from "@/lib/upstream/limiter";
import { allowVisitor } from "@/lib/visitorLimit";

export async function GET(request: NextRequest) {
  const slug = request.nextUrl.searchParams.get("slug") ?? "";
  if (!toSegment(slug)) {
    return NextResponse.json({ error: "Slug tidak valid" }, { status: 400 });
  }
  if (!(await allowVisitor("batch", 20))) {
    return NextResponse.json({ error: "Terlalu banyak permintaan" }, { status: 429 });
  }

  try {
    return NextResponse.json({ data: await getBatch(slug) });
  } catch (error) {
    console.error("[API Batch]", error);
    return NextResponse.json(
      { error: "Gagal mengambil data batch" },
      { status: error instanceof UpstreamBusyError ? 503 : 502 },
    );
  }
}
