"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { AlertCircle, RefreshCw, Plus, Check } from "lucide-react";
import { useGameStore } from "@/store/game-store";
import { useToast } from "@/hooks/use-toast";
import { Toast } from "@/components/ui/toast";
import { generateCoverDataUri, tintFrom } from "@/lib/cover";
import type { Game, RawgSearchResult } from "@/lib/types";

type RawgState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "success"; results: RawgSearchResult[] }
  | { status: "error"; message: string };

export function GeneralClient() {
  const games = useGameStore((s) => s.games);
  const search = useGameStore((s) => s.search);
  const addGame = useGameStore((s) => s.addGame);
  const { toast, showToast } = useToast();

  const [debounced, setDebounced] = useState(search);
  const [state, setState] = useState<RawgState>({ status: "idle" });

  const existingRawgIds = useMemo(
    () => new Set(games.map((g) => g.rawgId).filter((id): id is number => id != null)),
    [games]
  );

  useEffect(() => {
    const t = setTimeout(() => setDebounced(search), 300);
    return () => clearTimeout(t);
  }, [search]);

  const fetchRawg = useCallback(async (q: string) => {
    if (!q.trim()) { setState({ status: "idle" }); return; }
    setState({ status: "loading" });
    try {
      const res = await fetch(`/api/games/search?q=${encodeURIComponent(q)}`);
      const data = await res.json() as { results?: RawgSearchResult[]; error?: string };
      if (!res.ok || data.error) {
        setState({ status: "error", message: data.error ?? "Search unavailable. Try again." });
      } else {
        setState({ status: "success", results: data.results ?? [] });
      }
    } catch {
      setState({ status: "error", message: "Search unavailable. Check your connection." });
    }
  }, []);

  // eslint-disable-next-line react-hooks/set-state-in-effect -- debounced RAWG fetch synchronizes with an external API
  useEffect(() => { fetchRawg(debounced); }, [debounced, fetchRawg]);

  const handleAdd = (r: RawgSearchResult) => {
    if (existingRawgIds.has(r.rawgId)) return;
    const game: Game = {
      id: crypto.randomUUID(),
      rawgId: r.rawgId,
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

  return (
    <>
      <div className="pb-2 pt-7 text-[13px] tracking-[-0.005em] text-[color:var(--ink-dim)] max-[900px]:pt-4">
        Search RAWG. Games you add go to your{" "}
        <span className="text-[color:var(--ink)]">backlog</span>.
      </div>

      <div className="mb-4 mt-4 flex items-baseline justify-between">
        <h2 className="font-display text-[20px] font-bold tracking-[-0.02em]">
          {search.trim() ? `Searching "${search}"` : "General"}
        </h2>
        {state.status === "success" && (
          <span className="font-mono text-[12px] text-[color:var(--ink-dim)]">
            {state.results.length} {state.results.length === 1 ? "result" : "results"}
          </span>
        )}
      </div>

      {state.status === "idle" && (
        <div className="rounded-[20px] border border-dashed border-white/[0.08] px-5 py-24 text-center">
          <p className="mx-auto max-w-[420px] text-[14px] leading-relaxed text-[color:var(--ink-dim)]">
            Type a game name in the search bar above.
          </p>
        </div>
      )}

      {state.status === "loading" && <SkeletonGrid />}

      {state.status === "error" && (
        <div className="rounded-[20px] border border-dashed border-[color:var(--danger)]/30 bg-[color:var(--danger)]/[0.04] px-5 py-16 text-center">
          <AlertCircle size={28} className="mx-auto mb-3 text-[color:var(--danger)]" />
          <p className="mb-4 text-[13px] text-[color:var(--ink-dim)]">{state.message}</p>
          <button
            onClick={() => fetchRawg(debounced)}
            className="inline-flex items-center gap-2 rounded-lg border border-white/[0.08] px-3 py-1.5 text-[12px] font-semibold text-[color:var(--ink-dim)] hover:border-white/[0.14] hover:text-[color:var(--ink)] transition-colors active:scale-[0.97]"
          >
            <RefreshCw size={12} /> Retry
          </button>
        </div>
      )}

      {state.status === "success" && state.results.length === 0 && (
        <div className="rounded-[20px] border border-dashed border-white/[0.08] px-5 py-20 text-center">
          <p className="text-[13px] text-[color:var(--ink-dim)]">
            No games found for &quot;{debounced}&quot;. Try another spelling.
          </p>
        </div>
      )}

      {state.status === "success" && state.results.length > 0 && (
        <div className="grid grid-cols-5 gap-6 max-[1200px]:grid-cols-4 max-[1200px]:gap-5 max-[900px]:grid-cols-3 max-[900px]:gap-4 max-[640px]:grid-cols-2 max-[640px]:gap-3.5">
          {state.results.map((r) => (
            <BrowseCard
              key={r.rawgId}
              result={r}
              added={existingRawgIds.has(r.rawgId)}
              onAdd={() => handleAdd(r)}
            />
          ))}
        </div>
      )}

      <Toast text={toast.text} show={toast.show} />
    </>
  );
}

function BrowseCard({
  result,
  added,
  onAdd,
}: {
  result: RawgSearchResult;
  added: boolean;
  onAdd: () => void;
}) {
  const [coverSrc, setCoverSrc] = useState(
    result.cover ?? generateCoverDataUri(result.title.toLowerCase(), result.title)
  );

  return (
    <div className="group flex flex-col">
      <div
        className="relative aspect-[3/4] overflow-hidden rounded-[10px] border border-white/[0.08] bg-[color:var(--raised)] bg-cover bg-center transition-[translate,border-color,box-shadow] duration-250 ease-out group-hover:border-white/[0.14] group-hover:shadow-[0_20px_40px_-16px_rgba(0,0,0,0.6)] group-hover:-translate-y-1"
        style={{ backgroundImage: `url("${coverSrc}")` }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- sr-only probe for background-image load failure */}
        <img
          src={coverSrc}
          alt=""
          className="sr-only"
          onError={() => setCoverSrc(generateCoverDataUri(result.title.toLowerCase(), result.title))}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
      </div>
      <div className="mt-3 flex flex-col gap-1.5 px-0.5">
        <div className="line-clamp-2 font-display text-[15px] font-semibold leading-[1.2] tracking-[-0.015em]">
          {result.title}
        </div>
        <div className="flex items-center justify-between gap-2 text-[12px] text-[color:var(--ink-dim)]">
          <span className="font-mono">{result.year || ""}</span>
          <button
            onClick={onAdd}
            disabled={added}
            className={[
              "inline-flex items-center gap-1.5 rounded-[8px] border px-2.5 py-1 text-[11.5px] font-semibold transition-[background-color,border-color,color,scale]",
              added
                ? "border-[color:var(--playing)]/30 bg-[color:var(--playing)]/15 text-[color:var(--playing)] cursor-default"
                : "border-white/[0.08] bg-[color:var(--raised)] text-[color:var(--ink-dim)] hover:border-[var(--ac)] hover:bg-[var(--ac)] hover:text-[color:var(--ac-ink)] active:scale-[0.97]",
            ].join(" ")}
          >
            {added ? (
              <><Check size={12} strokeWidth={2.2} /> Added</>
            ) : (
              <><Plus size={12} strokeWidth={2.2} /> Add</>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

function SkeletonGrid() {
  return (
    <div className="grid grid-cols-5 gap-6 max-[1200px]:grid-cols-4 max-[1200px]:gap-5 max-[900px]:grid-cols-3 max-[900px]:gap-4 max-[640px]:grid-cols-2 max-[640px]:gap-3.5">
      {Array.from({ length: 10 }).map((_, i) => (
        <div key={i} className="flex flex-col">
          <div className="aspect-[3/4] animate-pulse rounded-[10px] bg-[color:var(--panel)]" />
          <div className="mt-3 h-3.5 w-3/4 animate-pulse rounded bg-[color:var(--panel)]" />
          <div className="mt-2 h-3 w-1/3 animate-pulse rounded bg-[color:var(--panel)]" />
        </div>
      ))}
    </div>
  );
}
