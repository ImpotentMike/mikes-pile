import type { RawgSearchResult } from "./types";

const BASE = "https://api.rawg.io/api";

export async function searchGames(query: string): Promise<RawgSearchResult[]> {
  const key = process.env.RAWG_API_KEY;
  if (!key) throw new Error("RAWG_API_KEY is not set");

  const url = `${BASE}/games?key=${key}&search=${encodeURIComponent(query)}&page_size=8&search_precise=false`;
  const res = await fetch(url, { next: { revalidate: 60 } });

  if (!res.ok) {
    throw new Error(`RAWG responded with ${res.status}`);
  }

  const data = await res.json() as {
    results: Array<{
      id: number;
      name: string;
      released: string | null;
      background_image: string | null;
    }>;
  };

  return (data.results ?? []).map((r) => ({
    rawgId: r.id,
    title: r.name,
    year: r.released ? new Date(r.released).getFullYear() : 0,
    cover: r.background_image ?? null,
  }));
}
