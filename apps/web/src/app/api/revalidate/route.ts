import { NextRequest, NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { timingSafeEqual } from "crypto";

const ALLOWED_TAGS = ["profile", "destinations", "tours", "reviews", "gallery", "legal"];

function safeEqual(a: string, b: string) {
  const x = Buffer.from(a), y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

// Called by the NestJS API after any content change in the back office.
export async function POST(req: NextRequest) {
  const expected = process.env.REVALIDATION_SECRET ?? "";
  const given = req.headers.get("x-revalidation-secret") ?? "";
  if (!expected || !safeEqual(given, expected)) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }
  const tag = req.nextUrl.searchParams.get("tag");
  if (!tag || !ALLOWED_TAGS.includes(tag)) {
    return NextResponse.json({ ok: false, error: "unknown tag" }, { status: 400 });
  }
  revalidateTag(tag);
  return NextResponse.json({ revalidated: true, tag, now: Date.now() });
}
