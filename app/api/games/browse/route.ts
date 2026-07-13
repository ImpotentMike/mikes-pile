import { NextRequest, NextResponse } from "next/server";
import { browseGames, BROWSE_ORDERINGS, type BrowseOrdering } from "@/lib/rawg";

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const orderingParam = sp.get("ordering");
  const ordering =
    orderingParam && orderingParam in BROWSE_ORDERINGS
      ? (orderingParam as BrowseOrdering)
      : undefined;

  try {
    const page = await browseGames({
      search: sp.get("q") ?? undefined,
      genre: sp.get("genre") ?? undefined,
      platform: sp.get("platform") ?? undefined,
      ordering,
      page: Number(sp.get("page")) || 1,
    });
    return NextResponse.json(page);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Browse unavailable";
    return NextResponse.json(
      { error: message, results: [], count: 0, hasNext: false },
      { status: 502 }
    );
  }
}
