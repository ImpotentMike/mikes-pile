"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Game, GameStatus, PsnSyncPatch } from "@/lib/types";
import seedGames from "@/seed/games.json";

export type FilterKey = "all" | GameStatus;

interface GameStore {
  version: number;
  games: Game[];
  filter: FilterKey;
  search: string;
  openId: string | null;
  lastSyncedAt: string | null;
  addGame: (game: Game) => void;
  addGames: (games: Game[]) => void;
  updateGame: (game: Game) => void;
  deleteGame: (id: string) => void;
  setFilter: (f: FilterKey) => void;
  setSearch: (s: string) => void;
  setOpenId: (id: string | null) => void;
  applyPsnPatches: (patches: PsnSyncPatch[], syncedAt: string) => void;
}

export const useGameStore = create<GameStore>()(
  persist(
    (set) => ({
      version: 2,
      games: seedGames as Game[],
      filter: "all",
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

      setFilter: (filter) => set({ filter }),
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
      partialize: (s) => ({ version: s.version, games: s.games, lastSyncedAt: s.lastSyncedAt }),
    }
  )
);

export const selectCounts = (games: Game[]) => {
  const counts: Record<string, number> = { all: games.length, playing: 0, backlog: 0, completed: 0, dropped: 0 };
  for (const g of games) counts[g.status] = (counts[g.status] ?? 0) + 1;
  return counts;
};
