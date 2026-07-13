"use client";

import { useMemo } from "react";
import { Grid2x2, Grid3x3 } from "lucide-react";
import {
  useGameStore,
  selectStatusCounts,
  selectRatingCounts,
  ratingBucket,
  CARD_SIZE_MIN,
  CARD_SIZE_MAX,
  CARD_SIZE_STEP,
  type StatusFilter,
} from "@/store/game-store";
import { MOODS } from "@/lib/types";
import { isPlayed } from "@/lib/status";

import { FilterChips } from "@/components/layout/filter-chips";
import { SelectorChips } from "@/components/ui/selector-chips";
import { Hero } from "@/components/game/hero";
import { GameGrid } from "@/components/game/game-grid";
import { EmptyLibrary, EmptyFilter } from "@/components/game/empty-state";

const STATUS_LABEL: Record<StatusFilter, string> = {
  all: "All played",
  playing: "Playing",
  completed: "Completed",
  dropped: "Dropped",
};

export function LibraryClient() {
  const games = useGameStore((s) => s.games);
  const statusFilter = useGameStore((s) => s.statusFilter);
  const ratingFilter = useGameStore((s) => s.ratingFilter);
  const moodFilter = useGameStore((s) => s.moodFilter);
  const search = useGameStore((s) => s.search);
  const setStatusFilter = useGameStore((s) => s.setStatusFilter);
  const setRatingFilter = useGameStore((s) => s.setRatingFilter);
  const setMoodFilter = useGameStore((s) => s.setMoodFilter);
  const setSearch = useGameStore((s) => s.setSearch);
  const setOpenId = useGameStore((s) => s.setOpenId);
  const updateGame = useGameStore((s) => s.updateGame);
  const cardSize = useGameStore((s) => s.cardSize);
  const setCardSize = useGameStore((s) => s.setCardSize);

  const played = useMemo(() => games.filter(isPlayed), [games]);

  const statusCounts = useMemo(() => selectStatusCounts(games), [games]);
  const ratingCounts = useMemo(() => selectRatingCounts(games), [games]);

  const nowPlaying = useMemo(() => played.find((g) => g.status === "playing"), [played]);

  // Moods actually present in the played library, in canonical order — powers the mood chips.
  const availableMoods = useMemo(() => {
    const present = new Set(played.map((g) => g.mood).filter(Boolean) as string[]);
    return MOODS.filter((m) => present.has(m));
  }, [played]);

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return played.filter((g) => {
      if (statusFilter !== "all" && g.status !== statusFilter) return false;
      if (ratingFilter !== "all" && ratingBucket(g.score) !== ratingFilter) return false;
      if (moodFilter.length > 0 && !(g.mood && moodFilter.includes(g.mood))) return false;
      if (q && !g.title.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [played, statusFilter, ratingFilter, moodFilter, search]);

  const showHero = nowPlaying && (statusFilter === "all" || statusFilter === "playing")
    && ratingFilter === "all" && moodFilter.length === 0 && !search.trim();

  const gridGames = useMemo(() => {
    return showHero ? visible.filter((g) => g.id !== nowPlaying!.id) : visible;
  }, [visible, showHero, nowPlaying]);

  const platCount = useMemo(() => played.filter((g) => g.platinum).length, [played]);
  const targeted = useMemo(
    () => played.filter((g) => g.targetPlat && !g.platinum).length,
    [played]
  );

  const ratingLabel = ratingFilter === "all"
    ? ""
    : ratingFilter === "unrated"
      ? " · Unrated"
      : ` · ${ratingFilter}★`;

  return (
    <>
      <div className="pb-2 pt-7 font-mono text-[12px] tracking-[0.05em] text-[color:var(--ink-dim)] max-[900px]:pt-4">
        <span className="tabular-nums text-[color:var(--ink)]">{played.length}</span> PLAYED
        <span className="mx-2 opacity-30">/</span>
        <span className="tabular-nums text-[color:var(--ink)]">{platCount}</span> PLATINUMS
        <span className="mx-2 opacity-30">/</span>
        <span className="tabular-nums text-[color:var(--ink)]">{targeted}</span> TARGETED
      </div>

      <FilterChips
        status={statusFilter}
        rating={ratingFilter}
        statusCounts={statusCounts}
        ratingCounts={ratingCounts}
        onStatusChange={setStatusFilter}
        onRatingChange={setRatingFilter}
      />

      {availableMoods.length > 0 && (
        <div className="pb-6">
          <div className="mb-2.5 flex items-center gap-3 font-mono text-[11px] tracking-[0.22em] text-[color:var(--ink-dim)]">
            FILTER BY MOOD
            {moodFilter.length > 0 && (
              <button
                onClick={() => setMoodFilter([])}
                className="tracking-[0.08em] text-[color:var(--ink-faint)] transition-colors hover:text-[color:var(--ink)]"
              >
                CLEAR
              </button>
            )}
          </div>
          <SelectorChips
            options={availableMoods}
            value={moodFilter}
            onChange={setMoodFilter}
          />
        </div>
      )}

      {showHero && nowPlaying && (
        <Hero
          game={nowPlaying}
          onOpen={setOpenId}
          onEditNote={(id, note) => {
            const g = games.find((x) => x.id === id);
            if (g) updateGame({ ...g, note });
          }}
        />
      )}

      {gridGames.length > 0 ? (
        <>
          <div className="mb-4 mt-2 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
            <h2 className="font-display text-[20px] font-bold tracking-[-0.02em]">
              {STATUS_LABEL[statusFilter]}{ratingLabel}
              {search.trim() && ` matching "${search}"`}
            </h2>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2" title="Card size">
                <Grid3x3 size={14} strokeWidth={1.75} className="text-[color:var(--ink-faint)]" aria-hidden />
                <input
                  type="range"
                  min={CARD_SIZE_MIN}
                  max={CARD_SIZE_MAX}
                  step={CARD_SIZE_STEP}
                  value={cardSize}
                  onChange={(e) => setCardSize(Number(e.target.value))}
                  aria-label="Card size"
                  className="grid-size-slider w-[96px] max-[520px]:w-[68px]"
                />
                <Grid2x2 size={16} strokeWidth={1.75} className="text-[color:var(--ink-faint)]" aria-hidden />
              </div>
              <span className="font-mono text-[12px] tabular-nums text-[color:var(--ink-dim)]">
                {gridGames.length} {gridGames.length === 1 ? "title" : "titles"}
              </span>
            </div>
          </div>
          <GameGrid
            games={gridGames}
            filterKey={`${statusFilter}-${ratingFilter}-${moodFilter.join(",")}-${search}`}
            cardMin={cardSize}
            onOpen={setOpenId}
          />
        </>
      ) : played.length === 0 ? (
        <EmptyLibrary onAdd={() => setOpenId("__add__")} />
      ) : (
        <EmptyFilter
          search={search}
          onClear={() => {
            setStatusFilter("all");
            setRatingFilter("all");
            setMoodFilter([]);
            setSearch("");
          }}
        />
      )}
    </>
  );
}
