"use client";

import { useMemo } from "react";
import { Plus, Bookmark, SquareArrowOutUpRight } from "lucide-react";
import type { CatalogCard } from "@/lib/types";
import { useGameStore } from "@/store/game-store";
import { gameFromCatalog, findLibraryEntry } from "@/lib/game-factory";
import { STATUS_DOT, STATUS_LABEL } from "@/lib/status";
import { useToast } from "@/hooks/use-toast";
import { Toast } from "@/components/ui/toast";

/** Detail-page action row: add/wishlist when unknown, your shelf state when owned. */
export function CatalogActions({ card }: { card: CatalogCard }) {
  const games = useGameStore((s) => s.games);
  const addGame = useGameStore((s) => s.addGame);
  const updateGame = useGameStore((s) => s.updateGame);
  const setOpenId = useGameStore((s) => s.setOpenId);
  const { toast, showToast } = useToast();

  const entry = useMemo(() => findLibraryEntry(games, card), [games, card]);

  const add = (status: "backlog" | "wishlist") => {
    addGame(gameFromCatalog(card, status));
    showToast(
      status === "wishlist" ? `"${card.title}" wishlisted` : `Added "${card.title}" to backlog`
    );
  };

  return (
    <div className="flex flex-wrap items-center gap-2.5">
      {entry ? (
        <>
          <span className="inline-flex items-center gap-2 rounded-full border border-white/[0.1] bg-white/[0.04] px-3.5 py-2 font-mono text-[11px] tracking-[0.14em] text-[color:var(--ink-dim)]">
            <span className="h-[7px] w-[7px] rounded-full" style={{ background: STATUS_DOT[entry.status] }} />
            {STATUS_LABEL[entry.status].toUpperCase()}
          </span>
          {entry.status === "wishlist" && (
            <button
              onClick={() => {
                updateGame({ ...entry, status: "backlog" });
                showToast(`Moved "${entry.title}" to backlog`);
              }}
              className="inline-flex items-center gap-2 rounded-[12px] border border-white/[0.12] px-4 py-2 text-[13px] font-semibold text-[color:var(--ink-dim)] transition-[border-color,color,scale] hover:border-white/[0.2] hover:text-[color:var(--ink)] active:scale-[0.97]"
            >
              <Plus size={14} strokeWidth={2.2} /> Move to backlog
            </button>
          )}
          <button
            onClick={() => setOpenId(entry.id)}
            className="inline-flex items-center gap-2 rounded-[12px] border border-white/[0.14] bg-[color:var(--ac)] px-4 py-2 text-[13px] font-bold text-[color:var(--ac-ink)] transition-[filter,scale] hover:brightness-110 active:scale-[0.97]"
          >
            <SquareArrowOutUpRight size={14} strokeWidth={2.2} /> Open details
          </button>
        </>
      ) : (
        <>
          <button
            onClick={() => add("backlog")}
            className="inline-flex items-center gap-2 rounded-[12px] border border-white/[0.14] bg-[color:var(--ac)] px-4.5 py-2.5 text-[13.5px] font-bold text-[color:var(--ac-ink)] transition-[filter,scale] hover:brightness-110 active:scale-[0.97]"
          >
            <Plus size={15} strokeWidth={2.2} /> Add to backlog
          </button>
          <button
            onClick={() => add("wishlist")}
            className="inline-flex items-center gap-2 rounded-[12px] border border-[color:var(--gold)]/40 px-4.5 py-2.5 text-[13.5px] font-semibold text-[color:var(--gold)] transition-[background-color,border-color,scale] hover:border-[color:var(--gold)]/70 hover:bg-[color:var(--gold)]/[0.08] active:scale-[0.97]"
          >
            <Bookmark size={14} strokeWidth={2.2} /> Wishlist
          </button>
        </>
      )}
      <Toast text={toast.text} show={toast.show} />
    </div>
  );
}
