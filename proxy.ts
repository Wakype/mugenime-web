import { type NextRequest, NextResponse } from "next/server";
import { isSeoCrawler } from "@/lib/seoCrawlers";
import { updateSession } from "@/utils/supabase/middleware";

export async function proxy(request: NextRequest) {
  if (isSeoCrawler(request.headers.get("user-agent")) && request.nextUrl.pathname !== "/robots.txt") {
    return new NextResponse(null, { status: 403 });
  }
  return await updateSession(request);
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|assets|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
