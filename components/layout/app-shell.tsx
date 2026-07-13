"use client";

import { useRef, useMemo, useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, MotionConfig } from "framer-motion";
import { useGameStore } from "@/store/game-store";
import { useToast } from "@/hooks/use-toast";
import { useKeyboard } from "@/hooks/use-keyboard";
import type {
  Game,
  RawgSearchResult,
  PsnTitle,
  PsnDiscoveredTitle,
  PsnSyncResponse,
} from "@/lib/types";
import { generateCoverDataUri, tintFrom } from "@/lib/cover";

import { Navbar } from "@/components/layout/navbar";
import { Onboarding } from "@/components/onboarding";
import { Toast } from "@/components/ui/toast";
import { AddGameModal } from "@/components/modals/add-game-modal";
import { DetailModal } from "@/components/modals/detail-modal";
import { PsnReviewModal } from "@/components/modals/psn-review-modal";

const SEARCH_PLACEHOLDER: Record<string, string> = {
  "/": "Search your library…",
  "/backlog": "Search your backlog…",
  "/general": "Search the catalog…",
};

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const searchRef = useRef<HTMLInputElement>(null);

  const games = useGameStore((s) => s.games);
  const search = useGameStore((s) => s.search);
  const openId = useGameStore((s) => s.openId);
  const addGame = useGameStore((s) => s.addGame);
  const addGames = useGameStore((s) => s.addGames);
  const updateGame = useGameStore((s) => s.updateGame);
  const deleteGame = useGameStore((s) => s.deleteGame);
  const setSearch = useGameStore((s) => s.setSearch);
  const setOpenId = useGameStore((s) => s.setOpenId);
  const applyPsnPatches = useGameStore((s) => s.applyPsnPatches);
  const accent = useGameStore((s) => s.accent);
  const grain = useGameStore((s) => s.grain);

  // Reflect theme settings onto <body> so the accent (--ac) + grain overlay apply globally.
  useEffect(() => {
    document.body.dataset.accent = accent;
    document.body.dataset.grain = grain ? "on" : "off";
  }, [accent, grain]);

  const { toast, showToast } = useToast();
  const [isSyncing, setIsSyncing] = useState(false);
  const [discovered, setDiscovered] = useState<PsnDiscoveredTitle[]>([]);

  const isAddOpen = openId === "__add__";
  const openGame = games.find((g) => g.id === openId) ?? null;

  useKeyboard({
    "cmd+k": () => searchRef.current?.focus(),
    "esc": () => {
      if (isAddOpen || openGame) setOpenId(null);
    },
  });

  const platCount = useMemo(
    () => games.filter((g) => g.platinum && g.status !== "wishlist").length,
    [games]
  );

  const existingRawgIds = useMemo(
    () => new Set(games.map((g) => g.rawgId).filter((id): id is number => id != null)),
    [games]
  );
  const existingPsnConceptIds = useMemo(
    () => new Set(games.map((g) => g.psnConceptId).filter((id): id is number => id != null)),
    [games]
  );

  const handleAddRawg = (r: RawgSearchResult) => {
    const game: Game = {
      id: crypto.randomUUID(),
      rawgId: r.rawgId,
      slug: r.slug ?? null,
      key: r.title.toLowerCase().replace(/\s+/g, ""),
      title: r.title,
      year: r.year,
      cover: r.cover ?? generateCoverDataUri(r.title.toLowerCase(), r.title),
      tint: tintFrom(r.title.toLowerCase()),
      status: "backlog",
      platinum: false,
      platinumDate: null,
      platProgress: null,
      targetPlat: false,
      mood: null,
      playtime: 0,
      score: null,
      difficulty: 0,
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
      tint: tintFrom(t.title.toLowerCase()),
      status: t.playMinutes > 0 ? "playing" : "backlog",
      platinum: false,
      platinumDate: null,
      platProgress: null,
      targetPlat: false,
      mood: null,
      playtime: Math.round(t.playMinutes / 60),
      score: null,
      difficulty: 0,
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

  const handleDelete = (id: string) => {
    const g = games.find((x) => x.id === id);
    deleteGame(id);
    if (g) showToast(`Removed "${g.title}"`);
  };

  const handleSync = async () => {
    if (isSyncing) return;
    setIsSyncing(true);
    try {
      const res = await fetch("/api/sync/psn", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ games }),
      });
      const data = (await res.json()) as PsnSyncResponse & { error?: string; expired?: boolean };
      if (!res.ok || data.error) {
        showToast(data.expired ? "PSN session expired. Refresh your NPSSO token." : data.error ?? "Sync failed");
        return;
      }
      applyPsnPatches(data.updates, data.syncedAt);
      if (data.discovered.length > 0) {
        setDiscovered(data.discovered);
        const n = data.discovered.length;
        showToast(`${data.updates.length ? `Updated ${data.updates.length} · ` : ""}${n} new ${n === 1 ? "title" : "titles"}`);
      } else if (data.updates.length > 0) {
        showToast(`Updated ${data.updates.length} ${data.updates.length === 1 ? "title" : "titles"}`);
      } else {
        showToast("Already up to date");
      }
    } catch {
      showToast("Sync failed. Check your connection.");
    } finally {
      setIsSyncing(false);
    }
  };

  const handleConfirmDiscovered = (selected: PsnDiscoveredTitle[]) => {
    const now = new Date().toISOString();
    const newGames: Game[] = selected.map((t) => ({
      id: crypto.randomUUID(),
      rawgId: null,
      key: t.title.toLowerCase().replace(/\s+/g, ""),
      title: t.title,
      year: 0,
      cover: t.iconUrl ?? generateCoverDataUri(t.title.toLowerCase(), t.title),
      tint: tintFrom(t.title.toLowerCase()),
      status: t.progress === 100 ? "completed" : t.playtime > 0 ? "playing" : "backlog",
      platinum: t.platinum,
      platinumDate: t.platinum && t.lastPlayed ? t.lastPlayed.slice(0, 10) : null,
      platProgress: t.progress,
      targetPlat: false,
      mood: null,
      playtime: t.playtime,
      score: null,
      difficulty: 0,
      started: t.firstPlayed ? t.firstPlayed.slice(0, 10) : null,
      completed: t.progress === 100 && t.lastPlayed ? t.lastPlayed.slice(0, 10) : null,
      note: "",
      youtube: "",
      clipTitle: null,
      addedAt: now,
    }));
    addGames(newGames);
    setDiscovered([]);
    showToast(`Added ${newGames.length} from PSN`);
  };

  const isEmpty = games.length === 0;

  return (
    <MotionConfig reducedMotion="user">
      {isEmpty ? (
        <Onboarding
          onAdd={() => setOpenId("__add__")}
          onSync={handleSync}
          isSyncing={isSyncing}
        />
      ) : (
        <>
          <Navbar
            platCount={platCount}
            searchValue={search}
            onSearch={setSearch}
            onAdd={() => setOpenId("__add__")}
            onSync={handleSync}
            isSyncing={isSyncing}
            searchRef={searchRef}
            searchPlaceholder={SEARCH_PLACEHOLDER[pathname] ?? "Search…"}
          />

          <main className="mx-auto max-w-[1440px] px-10 pb-[120px] max-[900px]:px-5">
            {children}
          </main>
        </>
      )}

      <AnimatePresence>
        {isAddOpen && (
          <AddGameModal
            existingRawgIds={existingRawgIds}
            existingPsnConceptIds={existingPsnConceptIds}
            onClose={() => setOpenId(null)}
            onAdd={handleAddRawg}
            onAddPsn={handleAddPsn}
          />
        )}
      </AnimatePresence>
      <AnimatePresence>
        {openGame && (
          <DetailModal
            game={openGame}
            onClose={() => setOpenId(null)}
            onUpdate={updateGame}
            onDelete={handleDelete}
          />
        )}
      </AnimatePresence>
      <AnimatePresence>
        {discovered.length > 0 && (
          <PsnReviewModal
            discovered={discovered}
            onClose={() => setDiscovered([])}
            onConfirm={handleConfirmDiscovered}
          />
        )}
      </AnimatePresence>

      <Toast text={toast.text} show={toast.show} />
    </MotionConfig>
  );
}
