import type { CatalogCard, Game, GameStatus } from "./types";
import { generateCoverDataUri, tintFrom } from "./cover";

/** Fold a title to a match key (drops trademark glyphs, punctuation, spacing). */
export const titleKey = (title: string): string =>
  title.toLowerCase().replace(/[®™©]/g, "").replace(/[^a-z0-9]+/g, "");

/**
 * The library entry a catalog game maps to, if any. Matches on RAWG id first,
 * then normalized title — so a game imported from PSN (no rawgId) still counts
 * as owned and can't be added a second time from the catalog.
 */
export function findLibraryEntry(
  games: Game[],
  card: { rawgId?: number | null; title: string }
): Game | null {
  if (card.rawgId != null) {
    const byId = games.find((g) => g.rawgId === card.rawgId);
    if (byId) return byId;
  }
  const key = titleKey(card.title);
  return games.find((g) => titleKey(g.title) === key) ?? null;
}

/** New library entry from a catalog card (discover page, game detail actions). */
export function gameFromCatalog(card: CatalogCard, status: GameStatus): Game {
  const key = card.title.toLowerCase().replace(/\s+/g, "");
  return {
    id: crypto.randomUUID(),
    rawgId: card.rawgId,
    slug: card.slug,
    key,
    title: card.title,
    year: card.year,
    cover: card.cover ?? generateCoverDataUri(key, card.title),
    tint: tintFrom(key),
    status,
    platinum: false,
    platinumDate: null,
    platProgress: null,
    targetPlat: false,
    mood: null,
    playtime: 0,
    score: null,
    difficulty: 0,
    started: null,
    completed: null,
    note: "",
    youtube: "",
    clipTitle: null,
    addedAt: new Date().toISOString(),
  };
}
