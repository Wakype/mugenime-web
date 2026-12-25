import { NextRequest, NextResponse } from "next/server";
import { getServerUrl } from "@/lib/catalogue";
import { UpstreamBusyError } from "@/lib/upstream/limiter";
import { allowVisitor } from "@/lib/visitorLimit";

const SERVER_ID = /^[\w-]{1,120}$/;

export async function GET(request: NextRequest) {
  const id = request.nextUrl.searchParams.get("id") ?? "";
  if (!SERVER_ID.test(id)) {
    return NextResponse.json({ error: "Server tidak valid" }, { status: 400 });
  }
  if (!(await allowVisitor("server", 20))) {
    return NextResponse.json({ error: "Terlalu banyak permintaan" }, { status: 429 });
  }

  try {
    const { url } = await getServerUrl(id);
    // Alamat ini dipasang di iframe, jadi skema selain https ditolak.
    if (typeof url !== "string" || !url.startsWith("https://")) {
      return NextResponse.json({ error: "Alamat video tidak tersedia" }, { status: 502 });
    }
    return NextResponse.json({ url });
  } catch (error) {
    console.error("[API Server]", error);
    return NextResponse.json(
      { error: "Gagal mengambil alamat video" },
      { status: error instanceof UpstreamBusyError ? 503 : 502 },
    );
  }
}
