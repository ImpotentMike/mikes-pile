"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Game, GameStatus, PsnSyncPatch } from "@/lib/types";
import seedGames from "@/seed/games.json";

export type StatusFilter = "all" | Exclude<GameStatus, "backlog">;
export type RatingFilter = "all" | "5" | "4" | "3" | "2" | "1" | "unrated";

const STORE_VERSION = 3;

interface GameStore {
  games: Game[];
  statusFilter: StatusFilter;
  ratingFilter: RatingFilter;
  search: string;
  openId: string | null;
  lastSyncedAt: string | null;
  addGame: (game: Game) => void;
  addGames: (games: Game[]) => void;
  updateGame: (game: Game) => void;
  deleteGame: (id: string) => void;
  setStatusFilter: (f: StatusFilter) => void;
  setRatingFilter: (f: RatingFilter) => void;
  setSearch: (s: string) => void;
  setOpenId: (id: string | null) => void;
  applyPsnPatches: (patches: PsnSyncPatch[], syncedAt: string) => void;
}

export const useGameStore = create<GameStore>()(
  persist(
    (set) => ({
      games: seedGames as Game[],
      statusFilter: "all",
      ratingFilter: "all",
      search: "",
      openId: null,
      lastSyncedAt: null,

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
      setSearch: (search) => set({ search }),
      setOpenId: (openId) => set({ openId }),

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
      partialize: (s) => ({ games: s.games, lastSyncedAt: s.lastSyncedAt }),
    }
  )
);

export const selectStatusCounts = (games: Game[]) => {
  const played = games.filter((g) => g.status !== "backlog");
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
  const played = games.filter((g) => g.status !== "backlog");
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
