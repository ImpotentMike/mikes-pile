import { NextResponse } from "next/server";
import { getPsnLibrary } from "@/lib/psn";

export async function GET() {
  try {
    const titles = await getPsnLibrary();
    return NextResponse.json({ titles });
  } catch (err) {
    const message = err instanceof Error ? err.message : "PSN unavailable";
    return NextResponse.json({ error: message, titles: [] }, { status: 502 });
  }
}
