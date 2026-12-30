import { createHash, timingSafeEqual } from "crypto";
import { NextResponse } from "next/server";
import { runFollowUps } from "@/lib/follow-up-run";

// Runs once a day around 10 AM Arizona time (vercel.json), the most the free Vercel plan allows. Vercel sends CRON_SECRET as a bearer token.

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

function isAuthorized(request: Request): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  const digest = (value: string) => createHash("sha256").update(value).digest();
  return timingSafeEqual(digest(request.headers.get("authorization") ?? ""), digest(`Bearer ${secret}`));
}

export async function GET(request: Request) {
  if (!isAuthorized(request)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    return NextResponse.json(await runFollowUps());
  } catch (error) {
    console.error("[follow-up] Run failed:", error);
    return NextResponse.json({ error: "Run failed" }, { status: 500 });
  }
}
