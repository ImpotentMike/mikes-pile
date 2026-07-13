export type GameStatus = "playing" | "backlog" | "completed" | "dropped" | "wishlist";

/** Expressive collector moods (The Vault). Stored uppercase; null = unset. */
export const MOODS = [
  "OBSESSED", "EPIC", "ELECTRIC", "JOY", "PROUD", "TENDER", "SERENE",
  "AWE", "MELANCHOLY", "HAUNTED", "TENSE", "LONELY", "DEFEATED", "SOMEDAY", "FRESH",
] as const;
export type GameMood = (typeof MOODS)[number] | null;

export interface Game {
  id: string;
  rawgId?: number | null;
  /** RAWG slug — links library entries to their /game/[slug] page. */
  slug?: string | null;
  psnConceptId?: number | null;
  key: string;
  title: string;
  year: number;
  cover?: string | null;
  /** Muted hex used for per-game glow/backdrop tint. Falls back to accent. */
  tint?: string | null;
  status: GameStatus;
  platinum: boolean;
  /** When the platinum was earned (ISO date). Drives the Vault ordering. */
  platinumDate?: string | null;
  /** Trophy completion 0–100 (from PSN sync), for the platinum hunt list. */
  platProgress?: number | null;
  targetPlat: boolean;
  mood: GameMood;
  playtime: number;
  score: number | null;
  /** 0–5 difficulty (0 = unset). */
  difficulty: number;
  started: string | null;
  completed: string | null;
  note: string;
  youtube: string;
  clipTitle?: string | null;
  addedAt: string;
}

export interface RawgSearchResult {
  rawgId: number;
  slug?: string | null;
  title: string;
  year: number;
  cover?: string | null;
}

/** Card-level catalog data (trending, browse, detail shelves). One shape everywhere. */
export interface CatalogCard {
  rawgId: number;
  slug: string;
  title: string;
  year: number;
  cover: string | null;
  /** RAWG community rating, 0–5. 0 = unrated. */
  rating: number;
  ratingsCount: number;
  metacritic: number | null;
  genres: string[];
  /** Parent platform slugs: pc, playstation, xbox, nintendo… */
  platforms: string[];
  released: string | null;
}

/** Full catalog detail for /game/[slug]. */
export interface CatalogDetail extends CatalogCard {
  description: string;
  backdrop: string | null;
  developers: string[];
  publishers: string[];
  esrb: string | null;
  website: string | null;
  /** RAWG community shelf counts (their equivalent of Backloggd's plays/backlogs/wishlists). */
  shelves: { owned: number; beaten: number; toplay: number; playing: number; dropped: number };
  playtime: number;
  screenshots: string[];
  storeLinks: { store: string; url: string }[];
}

/** PS Store price for one product, formatted in the configured locale's currency. */
export interface PsPrice {
  productId: string;
  name: string;
  basePrice: string;
  discountedPrice: string;
  /** e.g. "-50%" when on sale, null otherwise. */
  discountText: string | null;
  /** Discounted through or included in PS Plus. */
  plus: boolean;
  url: string;
}

export interface PsnTitle {
  conceptId: number;
  titleId: string;
  title: string;
  year: number;
  cover: string | null;
  playMinutes: number;
  lastPlayed: string | null;
  category: string;
}

export interface PsnSyncPatch {
  id: string;
  changes: Partial<
    Pick<Game, "platinum" | "platinumDate" | "platProgress" | "playtime" | "started" | "completed">
  >;
}

export interface PsnDiscoveredTitle {
  npCommunicationId: string | null;
  title: string;
  iconUrl: string | null;
  platinum: boolean;
  playtime: number;
  firstPlayed: string | null;
  lastPlayed: string | null;
  progress: number;
}

export interface PsnSyncResponse {
  updates: PsnSyncPatch[];
  discovered: PsnDiscoveredTitle[];
  syncedAt: string;
}
