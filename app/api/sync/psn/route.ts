import { NextRequest, NextResponse } from "next/server";
import { runPsnSync } from "@/lib/psn";
import type { Game } from "@/lib/types";

export async function POST(req: NextRequest) {
  let body: { games?: Game[] };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const games = Array.isArray(body.games) ? body.games : [];

  try {
    const result = await runPsnSync(games);
    return NextResponse.json(result);
  } catch (err) {
    console.error("[PSN sync] failed:", err);
    const message = err instanceof Error ? err.message : "PSN sync failed";
    const expired = /npsso|access_denied|invalid_grant/i.test(message);
    return NextResponse.json(
      { error: message, expired },
      { status: expired ? 401 : 502 }
    );
  }
}
