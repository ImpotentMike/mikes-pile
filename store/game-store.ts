"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Game, GameStatus, PsnSyncPatch } from "@/lib/types";
import { isPlayed } from "@/lib/status";
import seedGames from "@/seed/games.json";

export type StatusFilter = "all" | Exclude<GameStatus, "backlog" | "wishlist">;
export type RatingFilter = "all" | "5" | "4" | "3" | "2" | "1" | "unrated";
export type AccentKey = "jade" | "violet" | "ember";

const STORE_VERSION = 4;

/** Grid card sizing — the min column width (px) the density slider drives. */
export const CARD_SIZE_MIN = 120;
export const CARD_SIZE_MAX = 240;
export const CARD_SIZE_STEP = 4;
export const CARD_SIZE_DEFAULT = 160;

interface GameStore {
  games: Game[];
  statusFilter: StatusFilter;
  ratingFilter: RatingFilter;
  /** Selected moods (uppercase, matching MOODS). Empty = no mood filter. */
  moodFilter: string[];
  search: string;
  openId: string | null;
  lastSyncedAt: string | null;
  accent: AccentKey;
  grain: boolean;
  cardSize: number;
  addGame: (game: Game) => void;
  addGames: (games: Game[]) => void;
  updateGame: (game: Game) => void;
  deleteGame: (id: string) => void;
  setStatusFilter: (f: StatusFilter) => void;
  setRatingFilter: (f: RatingFilter) => void;
  setMoodFilter: (m: string[]) => void;
  setSearch: (s: string) => void;
  setOpenId: (id: string | null) => void;
  setAccent: (a: AccentKey) => void;
  setGrain: (g: boolean) => void;
  setCardSize: (n: number) => void;
  applyPsnPatches: (patches: PsnSyncPatch[], syncedAt: string) => void;
}

export const useGameStore = create<GameStore>()(
  persist(
    (set) => ({
      games: seedGames as Game[],
      statusFilter: "all",
      ratingFilter: "all",
      moodFilter: [],
      search: "",
      openId: null,
      lastSyncedAt: null,
      accent: "jade",
      grain: true,
      cardSize: CARD_SIZE_DEFAULT,

      addGame: (game) =>
        set((s) => ({ games: [game, ...s.games] })),

      addGames: (games) =>
        set((s) => ({ games: [...games, ...s.games] })),

      updateGame: (game) =>
        set((s) => ({ games: s.games.map((g) => (g.id === game.id ? game : g)) })),

      deleteGame: (id) =>
        set((s) => ({ games: s.games.filter((g) => g.id !== id) })),

      setStatusFilter: (statusFilter) => set({ statusFilter }),
      setRatingFilter: (ratingFilter) => set({ ratingFilter }),
      setMoodFilter: (moodFilter) => set({ moodFilter }),
      setSearch: (search) => set({ search }),
      setOpenId: (openId) => set({ openId }),
      setAccent: (accent) => set({ accent }),
      setGrain: (grain) => set({ grain }),
      setCardSize: (n) =>
        set({ cardSize: Math.min(CARD_SIZE_MAX, Math.max(CARD_SIZE_MIN, Math.round(n))) }),

      applyPsnPatches: (patches, syncedAt) =>
        set((s) => {
          if (patches.length === 0) return { lastSyncedAt: syncedAt };
          const byId = new Map(patches.map((p) => [p.id, p.changes]));
          return {
            lastSyncedAt: syncedAt,
            games: s.games.map((g) => {
              const c = byId.get(g.id);
              return c ? { ...g, ...c } : g;
            }),
          };
        }),
    }),
    {
      name: "mikes-pile-store",
      version: STORE_VERSION,
      migrate: (persisted, version) => {
        if (version < STORE_VERSION) {
          return { games: [] as Game[], lastSyncedAt: null };
        }
        return persisted as { games: Game[]; lastSyncedAt: string | null };
      },
      partialize: (s) => ({
        games: s.games,
        lastSyncedAt: s.lastSyncedAt,
        accent: s.accent,
        grain: s.grain,
        cardSize: s.cardSize,
      }),
    }
  )
);

// ---------------------------------------------------------------------------
// Filter selectors
// ---------------------------------------------------------------------------

export const selectStatusCounts = (games: Game[]) => {
  const played = games.filter(isPlayed);
  const counts: Record<StatusFilter, number> = {
    all: played.length,
    playing: 0,
    completed: 0,
    dropped: 0,
  };
  for (const g of played) {
    if (g.status === "playing" || g.status === "completed" || g.status === "dropped") {
      counts[g.status] += 1;
    }
  }
  return counts;
};

export const ratingBucket = (score: number | null): RatingFilter => {
  if (score == null) return "unrated";
  const bucket = Math.ceil(score / 2);
  if (bucket >= 5) return "5";
  if (bucket === 4) return "4";
  if (bucket === 3) return "3";
  if (bucket === 2) return "2";
  return "1";
};

export const selectRatingCounts = (games: Game[]) => {
  const played = games.filter(isPlayed);
  const counts: Record<RatingFilter, number> = {
    all: played.length,
    "5": 0,
    "4": 0,
    "3": 0,
    "2": 0,
    "1": 0,
    unrated: 0,
  };
  for (const g of played) counts[ratingBucket(g.score)] += 1;
  return counts;
};

// ---------------------------------------------------------------------------
// The Vault — trophy + stats selectors
// ---------------------------------------------------------------------------

const platTime = (g: Game): number =>
  Date.parse(g.platinumDate ?? g.completed ?? g.addedAt ?? "") || 0;

/** A platinum belongs to a game you own — never a wishlist want. */
const isEarnedPlatinum = (g: Game): boolean => g.platinum && g.status !== "wishlist";

/** Platinums, most-recent first — powers the trophy case + featured plat. */
export const selectPlatinums = (games: Game[]): Game[] =>
  games.filter(isEarnedPlatinum).sort((a, b) => platTime(b) - platTime(a));

/** Wishlist, newest first — powers the discover page shelf. */
export const selectWishlist = (games: Game[]): Game[] =>
  games
    .filter((g) => g.status === "wishlist")
    .sort((a, b) => (Date.parse(b.addedAt) || 0) - (Date.parse(a.addedAt) || 0));

export interface RatingBar {
  label: string;
  count: number;
  pct: number;
}

export interface HeatCell {
  label: string;
  intensity: number; // 0–1
}

export interface VaultStats {
  platCount: number;
  playedCount: number;
  completionPct: number;
  totalHours: number;
  ratingBars: RatingBar[];
  hunts: Game[];
  heat: HeatCell[];
  yearBig: number;
  yearFinished: number;
  yearPlats: number;
}

const MONTH_LABELS = [
  "JAN", "FEB", "MAR", "APR", "MAY", "JUN",
  "JUL", "AUG", "SEP", "OCT", "NOV", "DEC",
];

export const selectVaultStats = (games: Game[]): VaultStats => {
  const played = games.filter(isPlayed);
  const plats = games.filter(isEarnedPlatinum);
  const completed = played.filter((g) => g.status === "completed").length;
  const completionPct = played.length ? Math.round((completed / played.length) * 100) : 0;
  const totalHours = played.reduce((a, g) => a + (g.playtime || 0), 0);

  // rating distribution (5★ … 1★), reusing the app's bucketing
  const buckets: Record<string, number> = { "5": 0, "4": 0, "3": 0, "2": 0, "1": 0 };
  for (const g of played) {
    if (g.score != null) buckets[ratingBucket(g.score)] += 1;
  }
  const maxBar = Math.max(1, ...Object.values(buckets));
  const ratingBars: RatingBar[] = ["5", "4", "3", "2", "1"].map((n) => ({
    label: `${n}★`,
    count: buckets[n],
    pct: Math.round((buckets[n] / maxBar) * 100),
  }));

  // platinum hunt — targeting but not yet earned, by progress (owned games only)
  const hunts = games
    .filter((g) => g.targetPlat && !g.platinum && g.status !== "wishlist")
    .sort((a, b) => (b.platProgress ?? 0) - (a.platProgress ?? 0));

  // activity heat — last 12 months by completed/started/addedAt
  const now = new Date();
  const months: { label: string; key: string }[] = [];
  for (let i = 11; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    months.push({ label: MONTH_LABELS[d.getMonth()], key: `${d.getFullYear()}-${d.getMonth()}` });
  }
  const monthCounts = new Map<string, number>();
  for (const g of games) {
    if (g.status === "wishlist") continue; // wishlisting isn't gaming activity
    const raw = g.completed ?? g.started ?? g.addedAt;
    if (!raw) continue;
    const d = new Date(raw);
    if (Number.isNaN(d.getTime())) continue;
    const key = `${d.getFullYear()}-${d.getMonth()}`;
    monthCounts.set(key, (monthCounts.get(key) ?? 0) + 1);
  }
  const maxMonth = Math.max(1, ...months.map((m) => monthCounts.get(m.key) ?? 0));
  const heat: HeatCell[] = months.map((m) => ({
    label: m.label,
    intensity: (monthCounts.get(m.key) ?? 0) / maxMonth,
  }));

  const yearBig = now.getFullYear();
  const inYear = (s: string | null | undefined) => !!s && new Date(s).getFullYear() === yearBig;
  const yearFinished = played.filter((g) => g.status === "completed" && inYear(g.completed)).length;
  const yearPlats = plats.filter((g) => inYear(g.platinumDate ?? g.completed)).length;

  return {
    platCount: plats.length,
    playedCount: played.length,
    completionPct,
    totalHours,
    ratingBars,
    hunts,
    heat,
    yearBig,
    yearFinished,
    yearPlats,
  };
};
