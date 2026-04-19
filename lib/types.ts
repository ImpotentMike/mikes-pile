export type GameStatus = "playing" | "backlog" | "completed" | "dropped";
export type GameMood = "loved" | "liked" | "meh" | null;

export interface Game {
  id: string;
  rawgId?: number | null;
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
