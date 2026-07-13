import { NextRequest, NextResponse } from "next/server";
import { findPsPrice } from "@/lib/ps-store";

export async function GET(req: NextRequest) {
  const title = req.nextUrl.searchParams.get("title")?.trim();
  if (!title) {
    return NextResponse.json({ price: null });
  }

  try {
    const price = await findPsPrice(title);
    return NextResponse.json({ price });
  } catch {
    // Price is a progressive enhancement; clients render nothing on null.
    return NextResponse.json({ price: null }, { status: 502 });
  }
}
