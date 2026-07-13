import type { Game } from "@/lib/types";

// Single source of truth for status naming + dot colors (card, detail modal, filters).
export const STATUS_LABEL: Record<Game["status"], string> = {
  playing: "Playing",
  backlog: "Backlog",
  completed: "Completed",
  dropped: "Dropped",
  wishlist: "Wishlist",
};

export const STATUS_DOT: Record<Game["status"], string> = {
  playing: "var(--playing)",
  backlog: "var(--ink-faint)",
  completed: "var(--ac)",
  dropped: "var(--dropped)",
  wishlist: "var(--gold)",
};

/** Games you actually play. Wishlist entries are wants, not owned copies. */
export const isPlayed = (g: Game): boolean =>
  g.status !== "backlog" && g.status !== "wishlist";
