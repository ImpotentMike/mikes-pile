export type GameStatus = "playing" | "backlog" | "completed" | "dropped";
export type GameMood = "loved" | "liked" | "meh" | null;

export interface Game {
  id: string;
  rawgId?: number | null;
  psnConceptId?: number | null;
  key: string;
  title: string;
  year: number;
  cover?: string | null;
  status: GameStatus;
  platinum: boolean;
  targetPlat: boolean;
  mood: GameMood;
  playtime: number;
  score: number | null;
  difficulty: string;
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
  changes: Partial<Pick<Game, "platinum" | "playtime" | "started" | "completed">>;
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
