export type GameStatus = "playing" | "backlog" | "completed" | "dropped";

/** Expressive collector moods (The Vault). Stored uppercase; null = unset. */
export const MOODS = [
  "OBSESSED", "EPIC", "ELECTRIC", "JOY", "PROUD", "TENDER", "SERENE",
  "AWE", "MELANCHOLY", "HAUNTED", "TENSE", "LONELY", "DEFEATED", "SOMEDAY", "FRESH",
] as const;
export type GameMood = (typeof MOODS)[number] | null;

export interface Game {
  id: string;
  rawgId?: number | null;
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
  title: string;
  year: number;
  cover?: string | null;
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
