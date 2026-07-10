"use client";

import { useMemo } from "react";
import {
  useGameStore,
  selectStatusCounts,
  selectRatingCounts,
  ratingBucket,
  type StatusFilter,
} from "@/store/game-store";

import { FilterChips } from "@/components/layout/filter-chips";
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
  const search = useGameStore((s) => s.search);
  const setStatusFilter = useGameStore((s) => s.setStatusFilter);
  const setRatingFilter = useGameStore((s) => s.setRatingFilter);
  const setSearch = useGameStore((s) => s.setSearch);
  const setOpenId = useGameStore((s) => s.setOpenId);
  const updateGame = useGameStore((s) => s.updateGame);

  const played = useMemo(() => games.filter((g) => g.status !== "backlog"), [games]);

  const statusCounts = useMemo(() => selectStatusCounts(games), [games]);
  const ratingCounts = useMemo(() => selectRatingCounts(games), [games]);

  const nowPlaying = useMemo(() => played.find((g) => g.status === "playing"), [played]);

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return played.filter((g) => {
      if (statusFilter !== "all" && g.status !== statusFilter) return false;
      if (ratingFilter !== "all" && ratingBucket(g.score) !== ratingFilter) return false;
      if (q && !g.title.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [played, statusFilter, ratingFilter, search]);

  const showHero = nowPlaying && (statusFilter === "all" || statusFilter === "playing")
    && ratingFilter === "all" && !search.trim();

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
          <div className="mb-4 mt-2 flex items-baseline justify-between">
            <h2 className="font-display text-[20px] font-bold tracking-[-0.02em]">
              {STATUS_LABEL[statusFilter]}{ratingLabel}
              {search.trim() && ` matching "${search}"`}
            </h2>
            <span className="font-mono text-[12px] text-[color:var(--ink-dim)]">
              {gridGames.length} {gridGames.length === 1 ? "title" : "titles"}
            </span>
          </div>
          <GameGrid
            games={gridGames}
            filterKey={`${statusFilter}-${ratingFilter}-${search}`}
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
            setSearch("");
          }}
        />
      )}
    </>
  );
}
