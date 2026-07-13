import type { CatalogCard, CatalogDetail, RawgSearchResult } from "./types";

const BASE = "https://api.rawg.io/api";

// Per-surface cache TTLs (seconds). One user + these = far under RAWG's 20k req/month.
const TTL = {
  search: 60,
  trending: 21600, // 6h; upstream list shifts slowly
  browse: 3600,
  detail: 86400,
  shelf: 86400, // additions / series / screenshots / stores / related
} as const;

// RAWG store ids → display names (embedded stores[].url is always empty; /stores has real URLs).
const STORE_NAME: Record<number, string> = {
  1: "Steam",
  2: "Xbox Store",
  3: "PlayStation Store",
  4: "App Store",
  5: "GOG",
  6: "Nintendo eShop",
  7: "Xbox 360 Store",
  8: "Google Play",
  9: "itch.io",
  11: "Epic Games",
};

interface RawgGameItem {
  id: number;
  slug: string;
  name: string;
  released: string | null;
  background_image: string | null;
  rating: number;
  ratings_count: number;
  metacritic: number | null;
  genres?: { name: string; slug: string }[];
  parent_platforms?: { platform: { slug: string } }[];
}

interface RawgGameDetail extends RawgGameItem {
  description_raw?: string;
  background_image_additional: string | null;
  developers?: { name: string }[];
  publishers?: { name: string }[];
  esrb_rating: { name: string } | null;
  website: string | null;
  added_by_status: {
    owned?: number;
    beaten?: number;
    toplay?: number;
    playing?: number;
    dropped?: number;
  } | null;
  playtime: number;
  tags?: { slug: string; language: string }[];
  redirect?: boolean;
}

export class RawgError extends Error {
  constructor(public status: number) {
    super(`RAWG responded with ${status}`);
  }
}

async function rawg<T>(
  path: string,
  params: Record<string, string>,
  revalidate: number,
  tags?: string[]
): Promise<T> {
  const key = process.env.RAWG_API_KEY;
  if (!key) throw new Error("RAWG_API_KEY is not set");

  const qs = new URLSearchParams({ key, ...params });
  const res = await fetch(`${BASE}${path}?${qs}`, { next: { revalidate, tags } });
  if (!res.ok) throw new RawgError(res.status);
  return res.json() as Promise<T>;
}

const toCard = (r: RawgGameItem): CatalogCard => ({
  rawgId: r.id,
  slug: r.slug,
  title: r.name,
  year: r.released ? new Date(r.released).getFullYear() : 0,
  cover: r.background_image ?? null,
  rating: r.rating ?? 0,
  ratingsCount: r.ratings_count ?? 0,
  metacritic: r.metacritic ?? null,
  genres: (r.genres ?? []).slice(0, 3).map((g) => g.name),
  platforms: (r.parent_platforms ?? []).map((p) => p.platform.slug),
  released: r.released ?? null,
});

const isoDate = (d: Date) => d.toISOString().slice(0, 10);

// ---------------------------------------------------------------------------
// Search (add-game modal keeps the lean shape)
// ---------------------------------------------------------------------------

export async function searchGames(query: string): Promise<RawgSearchResult[]> {
  const data = await rawg<{ results: RawgGameItem[] }>(
    "/games",
    { search: query, search_precise: "true", page_size: "8" },
    TTL.search
  );
  return (data.results ?? []).map((r) => ({
    rawgId: r.id,
    slug: r.slug ?? null,
    title: r.name,
    year: r.released ? new Date(r.released).getFullYear() : 0,
    cover: r.background_image ?? null,
  }));
}

// ---------------------------------------------------------------------------
// Trending
// ---------------------------------------------------------------------------

/**
 * rawg.io's own "New and Trending" list. Undocumented — may vanish without
 * notice, so it falls back to the documented recent-window query.
 */
export async function getTrending(limit = 12): Promise<CatalogCard[]> {
  const size = String(Math.min(limit, 40));
  try {
    const data = await rawg<{ results: RawgGameItem[] }>(
      "/games/lists/main",
      { discover: "true", ordering: "-relevance", page_size: size },
      TTL.trending,
      ["trending"]
    );
    const cards = (data.results ?? []).filter((r) => r.background_image).map(toCard);
    if (cards.length > 0) return cards;
  } catch {
    // fall through to the documented query
  }

  const now = new Date();
  const start = new Date(now);
  start.setDate(start.getDate() - 90);
  const data = await rawg<{ results: RawgGameItem[] }>(
    "/games",
    {
      dates: `${isoDate(start)},${isoDate(now)}`,
      ordering: "-added",
      exclude_additions: "true",
      page_size: size,
    },
    TTL.trending,
    ["trending"]
  );
  return (data.results ?? []).filter((r) => r.background_image).map(toCard);
}

// ---------------------------------------------------------------------------
// Catalog browse
// ---------------------------------------------------------------------------

export const BROWSE_ORDERINGS = {
  "-added": "Popular",
  "-released": "New",
  "-rating": "Top rated",
  name: "A to Z",
} as const;
export type BrowseOrdering = keyof typeof BROWSE_ORDERINGS;

export interface BrowseParams {
  search?: string;
  genre?: string;
  platform?: string; // parent platform id: 1 pc, 2 playstation, 3 xbox, 7 nintendo
  ordering?: BrowseOrdering;
  page?: number;
}

export interface BrowsePage {
  results: CatalogCard[];
  count: number;
  hasNext: boolean;
}

export async function browseGames(opts: BrowseParams): Promise<BrowsePage> {
  const searching = !!opts.search?.trim();
  const params: Record<string, string> = {
    page_size: "40",
    page: String(Math.max(1, opts.page ?? 1)),
  };

  if (searching) {
    params.search = opts.search!.trim();
    params.search_precise = "true";
  } else {
    // Catalog view: hide DLC/edition noise, order deterministically.
    params.exclude_additions = "true";
    params.ordering = opts.ordering && opts.ordering in BROWSE_ORDERINGS ? opts.ordering : "-added";
  }
  if (opts.genre) params.genres = opts.genre;
  if (opts.platform) params.parent_platforms = opts.platform;

  const data = await rawg<{ results: RawgGameItem[]; count: number; next: string | null }>(
    "/games",
    params,
    searching ? TTL.search : TTL.browse
  );
  return {
    results: (data.results ?? []).map(toCard),
    count: data.count ?? 0,
    hasNext: !!data.next,
  };
}

// ---------------------------------------------------------------------------
// Game detail + shelves
// ---------------------------------------------------------------------------

/** Top english tag slugs, used to build the related-games query. */
export interface DetailWithTags {
  detail: CatalogDetail;
  genreSlugs: string[];
  tagSlugs: string[];
}

/** Null means the game does not exist; upstream failures throw. */
export async function getGame(slug: string): Promise<DetailWithTags | null> {
  let data: RawgGameDetail;
  try {
    data = await rawg<RawgGameDetail>(`/games/${encodeURIComponent(slug)}`, {}, TTL.detail, [
      `game-${slug}`,
    ]);
    // RAWG sometimes answers with a redirect envelope instead of the game.
    if (data.redirect && data.slug && data.slug !== slug) {
      data = await rawg<RawgGameDetail>(`/games/${encodeURIComponent(data.slug)}`, {}, TTL.detail, [
        `game-${data.slug}`,
      ]);
    }
  } catch (err) {
    if (err instanceof RawgError && err.status === 404) return null;
    throw err;
  }
  if (!data?.id) return null;

  const shelves = data.added_by_status ?? {};
  const detail: CatalogDetail = {
    ...toCard(data),
    description: (data.description_raw ?? "").trim(),
    backdrop: data.background_image_additional ?? data.background_image ?? null,
    developers: (data.developers ?? []).map((d) => d.name),
    publishers: (data.publishers ?? []).map((p) => p.name),
    esrb: data.esrb_rating?.name ?? null,
    website: data.website ?? null,
    shelves: {
      owned: shelves.owned ?? 0,
      beaten: shelves.beaten ?? 0,
      toplay: shelves.toplay ?? 0,
      playing: shelves.playing ?? 0,
      dropped: shelves.dropped ?? 0,
    },
    playtime: data.playtime ?? 0,
    screenshots: [],
    storeLinks: [],
  };

  return {
    detail,
    genreSlugs: (data.genres ?? []).slice(0, 2).map((g) => g.slug),
    tagSlugs: (data.tags ?? [])
      .filter((t) => t.language === "eng")
      .slice(0, 3)
      .map((t) => t.slug),
  };
}

export async function getScreenshots(id: number): Promise<string[]> {
  const data = await rawg<{ results: { image: string; is_deleted: boolean }[] }>(
    `/games/${id}/screenshots`,
    { page_size: "12" },
    TTL.shelf
  );
  return (data.results ?? []).filter((s) => !s.is_deleted).map((s) => s.image);
}

export interface AdditionShelves {
  dlc: CatalogCard[];
  editions: CatalogCard[];
}

/** RAWG conflates DLC and editions in /additions — split by name. */
export async function getAdditions(id: number): Promise<AdditionShelves> {
  const data = await rawg<{ results: RawgGameItem[] }>(
    `/games/${id}/additions`,
    { page_size: "40" },
    TTL.shelf
  );
  const cards = (data.results ?? []).map(toCard);
  const editionRe = /edition|deluxe|complete|goty|game of the year|bundle|remaster|definitive/i;
  return {
    editions: cards.filter((c) => editionRe.test(c.title)),
    dlc: cards.filter((c) => !editionRe.test(c.title)),
  };
}

export async function getGameSeries(id: number): Promise<CatalogCard[]> {
  const data = await rawg<{ results: RawgGameItem[] }>(
    `/games/${id}/game-series`,
    { page_size: "12" },
    TTL.shelf
  );
  return (data.results ?? []).map(toCard);
}

export async function getStoreLinks(id: number): Promise<{ store: string; url: string }[]> {
  const data = await rawg<{ results: { store_id: number; url: string }[] }>(
    `/games/${id}/stores`,
    {},
    TTL.shelf
  );
  return (data.results ?? [])
    .filter((s) => s.url)
    .map((s) => ({ store: STORE_NAME[s.store_id] ?? "Store", url: s.url }));
}

/**
 * Similar games. RAWG's /suggested endpoint is paywalled, so this queries by
 * shared genres + tags instead; callers should drop games already shown.
 */
export async function getRelated(
  genreSlugs: string[],
  tagSlugs: string[],
  excludeIds: number[]
): Promise<CatalogCard[]> {
  if (genreSlugs.length === 0) return [];
  const params: Record<string, string> = {
    genres: genreSlugs.join(","),
    exclude_additions: "true",
    ordering: "-added",
    page_size: "18",
  };
  if (tagSlugs.length > 0) params.tags = tagSlugs.join(",");

  const excluded = new Set(excludeIds);
  const fetchCards = async () => {
    const data = await rawg<{ results: RawgGameItem[] }>("/games", params, TTL.shelf);
    return (data.results ?? []).map(toCard).filter((c) => !excluded.has(c.rawgId));
  };

  let cards = await fetchCards().catch(() => [] as CatalogCard[]);
  if (cards.length < 4 && params.tags) {
    // Tag combos can over-narrow to nothing useful; retry on genres alone.
    delete params.tags;
    cards = await fetchCards().catch(() => cards);
  }
  return cards.slice(0, 12);
}
