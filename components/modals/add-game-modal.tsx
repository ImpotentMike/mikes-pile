"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { motion } from "framer-motion";
import { Search, X, AlertCircle, RefreshCw } from "lucide-react";
import type { RawgSearchResult, PsnTitle } from "@/lib/types";

interface AddGameModalProps {
  existingRawgIds: Set<number>;
  existingPsnConceptIds: Set<number>;
  onClose: () => void;
  onAdd: (result: RawgSearchResult) => void;
  onAddPsn: (title: PsnTitle) => void;
}

type Tab = "rawg" | "psn";

type RawgState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "success"; results: RawgSearchResult[] }
  | { status: "error"; message: string };

type PsnState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "success"; titles: PsnTitle[] }
  | { status: "error"; message: string };

function SkeletonRow() {
  return (
    <div className="flex gap-3.5 px-3 py-2.5">
      <div className="h-[74px] w-14 shrink-0 animate-pulse rounded-[6px] bg-[#222226]" />
      <div className="flex flex-1 flex-col justify-center gap-2">
        <div className="h-3.5 w-36 animate-pulse rounded bg-[#222226]" />
        <div className="h-3 w-24 animate-pulse rounded bg-[#222226]" />
      </div>
    </div>
  );
}

export function AddGameModal({
  existingRawgIds,
  existingPsnConceptIds,
  onClose,
  onAdd,
  onAddPsn,
}: AddGameModalProps) {
  const [tab, setTab] = useState<Tab>("rawg");

  // RAWG search state
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [rawgState, setRawgState] = useState<RawgState>({ status: "idle" });
  const [addedRawg, setAddedRawg] = useState<Set<number>>(new Set());
  const inputRef = useRef<HTMLInputElement>(null);

  // PSN state
  const [psnState, setPsnState] = useState<PsnState>({ status: "idle" });
  const [psnQuery, setPsnQuery] = useState("");
  const [addedPsn, setAddedPsn] = useState<Set<number>>(new Set());

  // 300ms debounce
  useEffect(() => {
    const t = setTimeout(() => setDebouncedQuery(query), 300);
    return () => clearTimeout(t);
  }, [query]);

  const fetchRawg = useCallback(async (q: string) => {
    if (!q.trim()) { setRawgState({ status: "idle" }); return; }
    setRawgState({ status: "loading" });
    try {
      const res = await fetch(`/api/games/search?q=${encodeURIComponent(q)}`);
      const data = await res.json() as { results?: RawgSearchResult[]; error?: string };
      if (!res.ok || data.error) {
        setRawgState({ status: "error", message: data.error ?? "Search unavailable — try again." });
      } else {
        setRawgState({ status: "success", results: data.results ?? [] });
      }
    } catch {
      setRawgState({ status: "error", message: "Search unavailable — check your connection." });
    }
  }, []);

  const fetchPsn = useCallback(async () => {
    setPsnState({ status: "loading" });
    try {
      const res = await fetch("/api/psn/library");
      const data = await res.json() as { titles?: PsnTitle[]; error?: string };
      if (!res.ok || data.error) {
        setPsnState({ status: "error", message: data.error ?? "PSN unavailable — try again." });
      } else {
        setPsnState({ status: "success", titles: data.titles ?? [] });
      }
    } catch {
      setPsnState({ status: "error", message: "PSN unavailable — check your connection." });
    }
  }, []);

  // eslint-disable-next-line react-hooks/set-state-in-effect -- debounced RAWG fetch synchronizes with an external API
  useEffect(() => { fetchRawg(debouncedQuery); }, [debouncedQuery, fetchRawg]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- lazy PSN fetch on tab switch synchronizes with an external API
    if (tab === "psn" && psnState.status === "idle") fetchPsn();
    if (tab === "rawg") inputRef.current?.focus();
  }, [tab, psnState.status, fetchPsn]);

  useEffect(() => { inputRef.current?.focus(); }, []);

  const handleAddRawg = (r: RawgSearchResult) => {
    if (addedRawg.has(r.rawgId)) return;
    setAddedRawg((s) => new Set(s).add(r.rawgId));
    onAdd(r);
  };

  const handleAddPsn = (t: PsnTitle) => {
    if (addedPsn.has(t.conceptId)) return;
    setAddedPsn((s) => new Set(s).add(t.conceptId));
    onAddPsn(t);
  };

  const filteredPsnTitles = psnState.status === "success"
    ? psnState.titles.filter((t) =>
        !psnQuery.trim() || t.title.toLowerCase().includes(psnQuery.toLowerCase()))
    : [];

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/72 px-5 py-10 backdrop-blur-[14px]"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, y: 12, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 12, scale: 0.98 }}
        transition={{ duration: 0.28, ease: [0.2, 0.8, 0.2, 1] }}
        className="relative my-auto w-full max-w-[560px] overflow-hidden rounded-[20px] border border-white/[0.08] bg-[#111318]"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          className="absolute right-5 top-5 z-[3] grid h-9 w-9 place-items-center rounded-[10px] border border-white/[0.14] bg-black/60 text-white backdrop-blur-[10px] hover:bg-black/90"
          onClick={onClose}
        >
          <X size={16} />
        </button>

        {/* Header */}
        <div className="px-6 pb-4 pt-6">
          <h3 className="font-display text-[20px] font-bold tracking-[-0.02em]">Add a game</h3>
          <p className="mt-1 text-[13px] text-[#9A9AA3]">
            {tab === "rawg" ? "Search RAWG. Tap to add to your backlog." : "Import from your PlayStation library."}
          </p>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 px-6 pb-3">
          {(["rawg", "psn"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={[
                "rounded-[8px] px-3 py-1.5 text-[12px] font-semibold transition-colors",
                tab === t
                  ? "bg-[var(--ac)] text-[color:var(--ac-ink)]"
                  : "border border-white/[0.08] bg-[#222226] text-[#9A9AA3] hover:text-[#EDEDEF]",
              ].join(" ")}
            >
              {t === "rawg" ? "Search RAWG" : "PlayStation"}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative px-6 pb-4">
          <Search size={16} className="absolute left-10 top-1/2 -translate-y-1/2 text-[#6A6A73] pointer-events-none" />
          {tab === "rawg" ? (
            <input
              ref={inputRef}
              className="w-full rounded-[10px] border border-white/[0.08] bg-[#101013] py-3 pl-11 pr-4 text-[15px] text-[#EDEDEF] placeholder:text-[#6A6A73] outline-none transition-colors focus:border-[color:var(--ac)]"
              placeholder="Search for a game…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          ) : (
            <input
              className="w-full rounded-[10px] border border-white/[0.08] bg-[#101013] py-3 pl-11 pr-4 text-[15px] text-[#EDEDEF] placeholder:text-[#6A6A73] outline-none transition-colors focus:border-[color:var(--ac)]"
              placeholder="Filter your PSN library…"
              value={psnQuery}
              onChange={(e) => setPsnQuery(e.target.value)}
            />
          )}
        </div>

        {/* Results */}
        <div className="max-h-[420px] overflow-y-auto border-t border-white/[0.08] pb-4 pt-1">
          {tab === "rawg" && (
            <>
              {rawgState.status === "loading" && (
                Array.from({ length: 5 }).map((_, i) => <SkeletonRow key={i} />)
              )}

              {rawgState.status === "error" && (
                <div className="flex flex-col items-center gap-3 px-6 py-10 text-center">
                  <AlertCircle size={28} className="text-[#E86A5C]" />
                  <p className="text-[13px] text-[#9A9AA3]">{rawgState.message}</p>
                  <button
                    onClick={() => fetchRawg(debouncedQuery)}
                    className="inline-flex items-center gap-2 rounded-lg border border-white/[0.08] px-3 py-1.5 text-[12px] font-semibold text-[#9A9AA3] hover:border-white/[0.14] hover:text-[#EDEDEF] transition-colors"
                  >
                    <RefreshCw size={12} /> Retry
                  </button>
                </div>
              )}

              {rawgState.status === "success" && rawgState.results.length === 0 && (
                <div className="px-6 py-10 text-center">
                  <p className="text-[13px] text-[#9A9AA3]">
                    No games found for &quot;{debouncedQuery}&quot;. Check the spelling?
                  </p>
                </div>
              )}

              {rawgState.status === "success" && rawgState.results.map((r) => {
                const isAdded = addedRawg.has(r.rawgId) || existingRawgIds.has(r.rawgId);
                return (
                  <div
                    key={r.rawgId}
                    className="group flex cursor-pointer gap-3.5 px-3 py-2.5 mx-3 rounded-[10px] transition-colors hover:bg-[#222226]"
                    onClick={() => handleAddRawg(r)}
                  >
                    <div
                      className="h-[74px] w-14 shrink-0 rounded-[6px] border border-white/[0.08] bg-[#222226] bg-cover bg-center"
                      style={{ backgroundImage: r.cover ? `url(${r.cover})` : undefined }}
                    />
                    <div className="flex min-w-0 flex-1 flex-col justify-center">
                      <div className="truncate text-[14px] font-semibold tracking-[-0.01em]">{r.title}</div>
                      <div className="mt-1 text-[12px] text-[#9A9AA3]">{r.year} · RAWG</div>
                    </div>
                    <div className={[
                      "self-center rounded-[8px] border px-3 py-1.5 text-[12px] font-semibold transition-all",
                      isAdded
                        ? "border-[#34C77B]/30 bg-[#34C77B]/15 text-[#34C77B]"
                        : "border-white/[0.08] bg-[#222226] text-[#9A9AA3] group-hover:border-[var(--ac)] group-hover:bg-[var(--ac)] group-hover:text-[color:var(--ac-ink)]",
                    ].join(" ")}>
                      {isAdded ? "Added ✓" : "+ Add"}
                    </div>
                  </div>
                );
              })}

              {rawgState.status === "idle" && (
                <p className="px-6 py-6 text-center text-[13px] text-[#6A6A73]">
                  Type to search the RAWG database…
                </p>
              )}
            </>
          )}

          {tab === "psn" && (
            <>
              {psnState.status === "loading" && (
                Array.from({ length: 5 }).map((_, i) => <SkeletonRow key={i} />)
              )}

              {psnState.status === "error" && (
                <div className="flex flex-col items-center gap-3 px-6 py-10 text-center">
                  <AlertCircle size={28} className="text-[#E86A5C]" />
                  <p className="text-[13px] text-[#9A9AA3]">{psnState.message}</p>
                  <p className="text-[11px] text-[#6A6A73]">
                    Set <span className="font-mono">NPSSO</span> in <span className="font-mono">.env.local</span> and restart the dev server.
                  </p>
                  <button
                    onClick={() => fetchPsn()}
                    className="inline-flex items-center gap-2 rounded-lg border border-white/[0.08] px-3 py-1.5 text-[12px] font-semibold text-[#9A9AA3] hover:border-white/[0.14] hover:text-[#EDEDEF] transition-colors"
                  >
                    <RefreshCw size={12} /> Retry
                  </button>
                </div>
              )}

              {psnState.status === "success" && filteredPsnTitles.length === 0 && (
                <div className="px-6 py-10 text-center">
                  <p className="text-[13px] text-[#9A9AA3]">
                    {psnQuery.trim()
                      ? `No games matching "${psnQuery}".`
                      : "No PSN titles returned for this account."}
                  </p>
                </div>
              )}

              {psnState.status === "success" && filteredPsnTitles.map((t) => {
                const isAdded = addedPsn.has(t.conceptId) || existingPsnConceptIds.has(t.conceptId);
                const hours = Math.round(t.playMinutes / 60);
                return (
                  <div
                    key={t.titleId}
                    className="group flex cursor-pointer gap-3.5 px-3 py-2.5 mx-3 rounded-[10px] transition-colors hover:bg-[#222226]"
                    onClick={() => handleAddPsn(t)}
                  >
                    <div
                      className="h-[74px] w-14 shrink-0 rounded-[6px] border border-white/[0.08] bg-[#222226] bg-cover bg-center"
                      style={{ backgroundImage: t.cover ? `url(${t.cover})` : undefined }}
                    />
                    <div className="flex min-w-0 flex-1 flex-col justify-center">
                      <div className="truncate text-[14px] font-semibold tracking-[-0.01em]">{t.title}</div>
                      <div className="mt-1 text-[12px] text-[#9A9AA3]">
                        {hours > 0 ? `${hours}h played` : "PSN"} · {t.category.replace(/_/g, " ")}
                      </div>
                    </div>
                    <div className={[
                      "self-center rounded-[8px] border px-3 py-1.5 text-[12px] font-semibold transition-all",
                      isAdded
                        ? "border-[#34C77B]/30 bg-[#34C77B]/15 text-[#34C77B]"
                        : "border-white/[0.08] bg-[#222226] text-[#9A9AA3] group-hover:border-[var(--ac)] group-hover:bg-[var(--ac)] group-hover:text-[color:var(--ac-ink)]",
                    ].join(" ")}>
                      {isAdded ? "Added ✓" : "+ Add"}
                    </div>
                  </div>
                );
              })}
            </>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-white/[0.08] px-6 py-3 text-[12px] text-[#6A6A73]">
          <span>Added games start as <b className="text-[#9A9AA3]">Backlog</b>.</span>
          <span><kbd className="rounded border border-white/[0.08] bg-[#222226] px-1.5 py-px font-mono text-[11px]">Esc</kbd> to close</span>
        </div>
      </motion.div>
    </div>
  );
}
