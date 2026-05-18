"use client";

import { useRef, useMemo } from "react";
import { AnimatePresence } from "framer-motion";
import { useGameStore, selectCounts, type FilterKey } from "@/store/game-store";
import { useToast } from "@/hooks/use-toast";
import { useKeyboard } from "@/hooks/use-keyboard";
import type { Game, RawgSearchResult, PsnTitle } from "@/lib/types";
import { generateCoverDataUri } from "@/lib/cover";

import { TopBar } from "@/components/layout/top-bar";
import { FilterChips } from "@/components/layout/filter-chips";
import { Hero } from "@/components/game/hero";
import { GameGrid } from "@/components/game/game-grid";
import { EmptyLibrary, EmptyFilter } from "@/components/game/empty-state";
import { Toast } from "@/components/ui/toast";
import { AddGameModal } from "@/components/modals/add-game-modal";
import { DetailModal } from "@/components/modals/detail-modal";

export function PileClient() {
  const searchRef = useRef<HTMLInputElement>(null);

  const games = useGameStore((s) => s.games);
  const filter = useGameStore((s) => s.filter);
  const search = useGameStore((s) => s.search);
  const openId = useGameStore((s) => s.openId);
  const addGame = useGameStore((s) => s.addGame);
  const updateGame = useGameStore((s) => s.updateGame);
  const deleteGame = useGameStore((s) => s.deleteGame);
  const setFilter = useGameStore((s) => s.setFilter);
  const setSearch = useGameStore((s) => s.setSearch);
  const setOpenId = useGameStore((s) => s.setOpenId);

  const { toast, showToast } = useToast();

  // Modals
  const isAddOpen = openId === "__add__";
  const openGame = games.find((g) => g.id === openId) ?? null;

  useKeyboard({
    "cmd+k": () => searchRef.current?.focus(),
    "esc": () => {
      if (isAddOpen || openGame) setOpenId(null);
    },
  });

  // Derived state
  const counts = useMemo(() => selectCounts(games), [games]);
  const platCount = useMemo(() => games.filter((g) => g.platinum).length, [games]);
  const nowPlaying = useMemo(() => games.find((g) => g.status === "playing"), [games]);

  const visible = useMemo(() => {
    return games.filter((g) => {
      if (filter !== "all" && g.status !== filter) return false;
      if (search.trim() && !g.title.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    });
  }, [games, filter, search]);

  // Exclude now-playing from the grid only on "All" with no search
  const gridGames = useMemo(() => {
    return filter === "all" && nowPlaying && !search.trim()
      ? visible.filter((g) => g.id !== nowPlaying.id)
      : visible;
  }, [visible, filter, nowPlaying, search]);

  const statusLabel: Record<FilterKey, string> = {
    all: "All games",
    playing: "Playing",
    backlog: "Backlog",
    completed: "Completed",
    dropped: "Dropped",
  };

  // Actions
  const handleAdd = (r: RawgSearchResult) => {
    const game: Game = {
      id: crypto.randomUUID(),
      rawgId: r.rawgId,
      key: r.title.toLowerCase().replace(/\s+/g, ""),
      title: r.title,
      year: r.year,
      cover: r.cover ?? generateCoverDataUri(r.title.toLowerCase(), r.title),
      status: "backlog",
      platinum: false,
      targetPlat: false,
      mood: null,
      playtime: 0,
      score: null,
      difficulty: "",
      started: null,
      completed: null,
      note: "",
      youtube: "",
      clipTitle: null,
      addedAt: new Date().toISOString(),
    };
    addGame(game);
    showToast(`Added "${r.title}" to backlog`);
  };

  const handleAddPsn = (t: PsnTitle) => {
    const game: Game = {
      id: crypto.randomUUID(),
      rawgId: null,
      psnConceptId: t.conceptId,
      key: t.title.toLowerCase().replace(/\s+/g, ""),
      title: t.title,
      year: t.year,
      cover: t.cover ?? generateCoverDataUri(t.title.toLowerCase(), t.title),
      status: t.playMinutes > 0 ? "playing" : "backlog",
      platinum: false,
      targetPlat: false,
      mood: null,
      playtime: Math.round(t.playMinutes / 60),
      score: null,
      difficulty: "",
      started: null,
      completed: null,
      note: "",
      youtube: "",
      clipTitle: null,
      addedAt: new Date().toISOString(),
    };
    addGame(game);
    showToast(`Imported "${t.title}" from PSN`);
  };

  const handleUpdate = (game: Game) => {
    updateGame(game);
  };

  const handleDelete = (id: string) => {
    const g = games.find((x) => x.id === id);
    deleteGame(id);
    if (g) showToast(`Removed "${g.title}"`);
  };

  const handleEditNote = (id: string, note: string) => {
    const g = games.find((x) => x.id === id);
    if (g) updateGame({ ...g, note });
    showToast("Saved your note");
  };

  const existingRawgIds = useMemo(
    () => new Set(games.map((g) => g.rawgId).filter((id): id is number => id != null)),
    [games]
  );

  const existingPsnConceptIds = useMemo(
    () => new Set(games.map((g) => g.psnConceptId).filter((id): id is number => id != null)),
    [games]
  );

  return (
    <>
      <TopBar
        platCount={platCount}
        searchValue={search}
        onSearch={setSearch}
        onAdd={() => setOpenId("__add__")}
        searchRef={searchRef}
      />

      <main className="mx-auto max-w-[1440px] px-10 pb-[120px] max-[900px]:px-5">
        {/* Stats sub-header */}
        <div className="pb-2 pt-7 text-[13px] tracking-[-0.005em] text-[#9A9AA3] max-[900px]:pt-4">
          <span className="font-mono">{games.length}</span> games ·{" "}
          <span className="font-mono">{platCount}</span> platinums ·{" "}
          <span className="font-mono">{games.filter((g) => g.targetPlat && !g.platinum).length}</span> targeted
        </div>

        <FilterChips active={filter} counts={counts} onChange={setFilter} />

        {/* Hero */}
        {nowPlaying && (filter === "all" || filter === "playing") && !search.trim() && (
          <Hero game={nowPlaying} onOpen={setOpenId} onEditNote={handleEditNote} />
        )}

        {/* Grid */}
        {gridGames.length > 0 ? (
          <>
            <div className="mb-4 mt-2 flex items-baseline justify-between">
              <h2 className="font-display text-[20px] font-bold tracking-[-0.02em]">
                {statusLabel[filter]}
                {search.trim() && ` matching "${search}"`}
              </h2>
              <span className="text-[13px] text-[#9A9AA3]">
                {gridGames.length} {gridGames.length === 1 ? "title" : "titles"}
              </span>
            </div>
            <GameGrid games={gridGames} filterKey={`${filter}-${search}`} onOpen={setOpenId} />
          </>
        ) : games.length === 0 ? (
          <EmptyLibrary onAdd={() => setOpenId("__add__")} />
        ) : (
          <EmptyFilter filter={statusLabel[filter]} search={search} />
        )}
      </main>

      {/* Modals */}
      <AnimatePresence>
        {isAddOpen && (
          <AddGameModal
            existingRawgIds={existingRawgIds}
            existingPsnConceptIds={existingPsnConceptIds}
            onClose={() => setOpenId(null)}
            onAdd={handleAdd}
            onAddPsn={handleAddPsn}
          />
        )}
      </AnimatePresence>
      <AnimatePresence>
        {openGame && (
          <DetailModal
            game={openGame}
            onClose={() => setOpenId(null)}
            onUpdate={handleUpdate}
            onDelete={handleDelete}
          />
        )}
      </AnimatePresence>

      <Toast text={toast.text} show={toast.show} />
    </>
  );
}
