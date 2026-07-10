"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Crosshair, LayoutGrid, Layers } from "lucide-react";
import { useGameStore } from "@/store/game-store";
import type { Game } from "@/lib/types";

// jitter [marginX, rotateDeg] per stacked case
const J: [number, number][] = [
  [-8, -2.4], [6, 1.8], [-14, 3.1], [10, -1.2], [-3, 2.2], [12, -2.8],
  [-10, 1.4], [4, -3.4], [-6, 2.8], [8, -1.6], [-12, 2], [9, -2.2],
];

export function BacklogClient() {
  const games = useGameStore((s) => s.games);
  const search = useGameStore((s) => s.search);
  const setOpenId = useGameStore((s) => s.setOpenId);
  const updateGame = useGameStore((s) => s.updateGame);

  const [mode, setMode] = useState<"pile" | "shelf">("pile");
  const [hov, setHov] = useState(-1);

  const backlog = useMemo(() => {
    const q = search.trim().toLowerCase();
    return games
      .filter((g) => g.status === "backlog")
      .filter((g) => !q || g.title.toLowerCase().includes(q));
  }, [games, search]);

  const targeted = useMemo(() => backlog.filter((g) => g.targetPlat).length, [backlog]);
  const isPile = mode === "pile";
  const nB = backlog.length;
  const pileH = nB * 44 + 90;

  const moveToPlaying = (e: React.MouseEvent, g: Game) => {
    e.stopPropagation();
    updateGame({ ...g, status: "playing" });
    setHov(-1);
  };

  // shared keyboard handler for a case (open on Enter/Space)
  const caseKeys = (g: Game) => (e: React.KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setOpenId(g.id); }
  };

  return (
    <>
      <div className="flex flex-wrap items-end gap-[22px] pt-[46px]">
        <div>
          <div className="font-mono text-[11px] tracking-[0.22em] text-[color:var(--ink-dim)]">BACKLOG</div>
          <h2 className="mt-2 font-display text-[clamp(40px,5vw,60px)] font-bold leading-none tracking-[-0.03em]">The Pile</h2>
        </div>
        <div className="pb-[9px] font-mono text-[12px] tracking-[0.05em] text-[color:var(--ink-dim)]">
          {nB} in the pile · {targeted} targeted for platinum
        </div>
        <div className="flex-1" />
        {nB > 0 && (
          <button
            onClick={() => { setMode(isPile ? "shelf" : "pile"); setHov(-1); }}
            className="inline-flex items-center gap-2 rounded-[12px] border border-white/[0.12] bg-white/[0.05] px-[17px] py-2.5 text-[13px] font-medium text-[color:var(--ink)] transition-[background-color,scale] hover:bg-white/[0.09] active:scale-[0.98]"
          >
            {isPile
              ? <><LayoutGrid size={13} strokeWidth={2.2} /> Fan out to shelf</>
              : <><Layers size={13} strokeWidth={2.2} /> Back to the pile</>}
          </button>
        )}
      </div>

      {nB === 0 ? (
        <EmptyPile hasSearch={!!search.trim()} />
      ) : isPile ? (
        /* ---- Pile: absolute physical stack ---- */
        <>
          <div className="relative mx-auto max-w-[900px] overflow-x-clip" style={{ height: pileH, transition: "height .65s cubic-bezier(.2,.8,.2,1)", marginTop: 34 }}>
            <div className="absolute bottom-[-6px] left-1/2 -translate-x-1/2" style={{ width: 640, maxWidth: "90%", height: 50, background: "radial-gradient(closest-side,rgba(185,229,235,.09),transparent)", filter: "blur(6px)" }} />

            {backlog.map((g, i) => {
              const h = hov === i;
              const j = J[i % J.length];
              const tint = g.tint ?? "#6B7C8E";
              return (
                <div
                  key={g.id}
                  role="button"
                  tabIndex={0}
                  aria-label={`Open ${g.title}`}
                  onMouseEnter={() => setHov(i)}
                  onMouseLeave={() => setHov(-1)}
                  onFocus={() => setHov(i)}
                  onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setHov(-1); }}
                  onClick={() => setOpenId(g.id)}
                  onKeyDown={caseKeys(g)}
                  className="absolute left-1/2 cursor-pointer overflow-visible"
                  style={{
                    width: 340, height: 40,
                    marginLeft: -170 + j[0],
                    top: pileH - 74 - i * 44,
                    transform: `translate(${h ? 30 : 0}px, ${h ? -4 : 0}px) rotate(${j[1]}deg)${h ? " scale(1.05)" : ""}`,
                    zIndex: h ? 40 : i + 1,
                    borderRadius: 8,
                    background: "linear-gradient(160deg,#191D24,#0F1216)",
                    border: h ? "1px solid rgba(255,255,255,.18)" : "1px solid rgba(255,255,255,.09)",
                    boxShadow: h ? "0 24px 50px rgba(0,0,0,.6)" : "0 14px 34px rgba(0,0,0,.45)",
                    transition: "transform .3s cubic-bezier(.2,.8,.2,1), top .5s cubic-bezier(.2,.8,.2,1), margin-left .5s cubic-bezier(.2,.8,.2,1), border-color .2s ease-out, box-shadow .3s ease-out",
                  }}
                >
                  <div className="absolute inset-0 flex items-center gap-[11px] px-[15px]">
                    <div className="h-[62%] w-[6px] rounded-[3px]" style={{ background: tint, boxShadow: `0 0 8px ${tint}66` }} />
                    <span className="truncate text-[13.5px] font-bold">{g.title}</span>
                    <span className="font-mono text-[10.5px] text-[color:var(--ink-faint)]">{g.year || ""}</span>
                    {g.targetPlat && <Crosshair size={13} strokeWidth={2.2} className="shrink-0 text-[color:var(--ac)]" />}
                  </div>
                  {h && (
                    <button
                      onClick={(e) => moveToPlaying(e, g)}
                      className="absolute right-[9px] top-1/2 z-[6] -translate-y-1/2 whitespace-nowrap rounded-full border border-white/[0.16] bg-[color:var(--ac)] px-3 py-1.5 text-[11.5px] font-bold text-[color:var(--ac-ink)] shadow-[0_6px_18px_rgba(0,0,0,0.45)] active:scale-[0.97]"
                      style={{ animation: "vTip .15s ease-out both" }}
                    >
                      Move to Playing
                    </button>
                  )}
                </div>
              );
            })}
          </div>
          <p className="mt-5 font-mono text-[11px] tracking-[0.08em] text-[color:var(--ink-dim)]">
            HOVER A CASE TO PULL IT OUT
          </p>
        </>
      ) : (
        /* ---- Shelf: responsive grid ---- */
        <>
          <div className="mt-8 grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-4 max-[640px]:grid-cols-[repeat(auto-fill,minmax(130px,1fr))]">
            {backlog.map((g, i) => {
              const h = hov === i;
              const tint = g.tint ?? "#6B7C8E";
              return (
                <div
                  key={g.id}
                  role="button"
                  tabIndex={0}
                  aria-label={`Open ${g.title}`}
                  onMouseEnter={() => setHov(i)}
                  onMouseLeave={() => setHov(-1)}
                  onFocus={() => setHov(i)}
                  onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setHov(-1); }}
                  onClick={() => setOpenId(g.id)}
                  onKeyDown={caseKeys(g)}
                  className="relative flex aspect-[3/4] cursor-pointer flex-col justify-end overflow-hidden rounded-[13px] border p-[13px]"
                  style={{
                    transform: h ? "translateY(-6px)" : "none",
                    border: h ? "1px solid rgba(255,255,255,.18)" : "1px solid rgba(255,255,255,.09)",
                    boxShadow: h ? "0 22px 46px rgba(0,0,0,.55)" : "0 12px 28px rgba(0,0,0,.4)",
                    background: `radial-gradient(120% 80% at 25% 0%, ${tint}c9, ${tint}3d 50%, transparent 82%), repeating-linear-gradient(135deg,rgba(255,255,255,.04) 0 2px,transparent 2px 9px), linear-gradient(160deg,#20252D,#0E1115 75%)`,
                    transition: "transform .3s cubic-bezier(.2,.8,.2,1), border-color .2s ease-out, box-shadow .3s ease-out",
                  }}
                >
                  {g.targetPlat && (
                    <span className="absolute right-[9px] top-[9px] grid h-[21px] w-[21px] place-items-center rounded-full border border-[color:var(--ac)] bg-[rgba(10,11,13,0.5)] text-[color:var(--ac)]">
                      <Crosshair size={12} strokeWidth={2.2} />
                    </span>
                  )}
                  <div className="font-mono text-[9.5px] tracking-[0.14em] text-white/50">{g.year || ""}</div>
                  <div className="mt-1 font-display text-[16.5px] font-semibold leading-[1.1] tracking-[-0.01em] text-[color:var(--ink)]">{g.title}</div>
                  {h && (
                    <button
                      onClick={(e) => moveToPlaying(e, g)}
                      className="absolute left-[13px] right-[13px] top-[13px] rounded-full border border-white/[0.16] bg-[color:var(--ac)] px-3 py-1.5 text-[11px] font-bold text-[color:var(--ac-ink)] shadow-[0_6px_18px_rgba(0,0,0,0.45)] active:scale-[0.97]"
                      style={{ animation: "vTip .15s ease-out both" }}
                    >
                      Move to Playing
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </>
      )}
    </>
  );
}

function EmptyPile({ hasSearch }: { hasSearch: boolean }) {
  return (
    <div className="mt-8 rounded-[20px] border border-dashed border-white/[0.08] bg-gradient-to-b from-white/[0.01] to-transparent px-5 py-20 text-center">
      <h3 className="mb-2 font-display text-[22px] font-bold tracking-[-0.02em]">
        {hasSearch ? "Nothing matches." : "The pile is empty."}
      </h3>
      <p className="mx-auto mb-7 max-w-[360px] text-[14px] leading-relaxed text-[color:var(--ink-dim)]">
        {hasSearch
          ? "Try a shorter search."
          : "Browse games and queue up what's next."}
      </p>
      {!hasSearch && (
        <Link
          href="/general"
          className="inline-flex items-center gap-2 rounded-[12px] bg-[color:var(--ac)] px-4 py-2.5 text-[14px] font-bold text-[color:var(--ac-ink)] transition-[filter,translate,scale] hover:-translate-y-px hover:brightness-110 active:translate-y-0 active:scale-[0.98]"
        >
          Browse games
        </Link>
      )}
    </div>
  );
}
