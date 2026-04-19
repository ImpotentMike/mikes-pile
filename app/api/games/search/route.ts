import { NextRequest, NextResponse } from "next/server";
import { searchGames } from "@/lib/rawg";

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get("q")?.trim();

  if (!q) {
    return NextResponse.json({ results: [] });
  }

  try {
    const results = await searchGames(q);
    return NextResponse.json({ results });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Search unavailable";
    return NextResponse.json({ error: message, results: [] }, { status: 502 });
  }
}
