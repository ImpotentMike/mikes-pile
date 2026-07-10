"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Crosshair } from "lucide-react";
import { useGameStore, selectPlatinums, selectVaultStats } from "@/store/game-store";
import { Trophy } from "@/components/ui/trophy";
import { DiamondIcon } from "@/components/ui/diamond-icon";
import { formatDateShort } from "@/lib/utils";

const RING_C = 314.16; // 2πr, r=50

export function VaultClient() {
  const games = useGameStore((s) => s.games);
  const setOpenId = useGameStore((s) => s.setOpenId);

  const plats = useMemo(() => selectPlatinums(games), [games]);
  const stats = useMemo(() => selectVaultStats(games), [games]);

  const featured = plats[0] ?? null;
  const others = plats.slice(1);

  const [hovGem, setHovGem] = useState(-1);
  const [burst, setBurst] = useState(false);
  const [va, setVa] = useState(0); // count-up 0→1
  const raf = useRef<number | null>(null);
  const burstTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const burstStart = useRef<ReturnType<typeof setTimeout> | null>(null);

  // count-up on mount (respects reduced motion). setState lives in the rAF
  // callback — never synchronously in the effect body.
  useEffect(() => {
    const reduce = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const t0 = performance.now();
    const step = (t: number) => {
      const p = reduce ? 1 : Math.min(1, (t - t0) / 1100);
      setVa(1 - Math.pow(1 - p, 3));
      if (p < 1) raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
    return () => { if (raf.current) cancelAnimationFrame(raf.current); };
  }, []);

  useEffect(() => () => {
    if (burstTimer.current) clearTimeout(burstTimer.current);
    if (burstStart.current) clearTimeout(burstStart.current);
  }, []);

  const replayBurst = () => {
    setBurst(false);
    if (burstTimer.current) clearTimeout(burstTimer.current);
    if (burstStart.current) clearTimeout(burstStart.current);
    burstStart.current = setTimeout(() => setBurst(true), 30);
    burstTimer.current = setTimeout(() => setBurst(false), 1600);
  };

  const sparks = Array.from({ length: 10 }, (_, i) => {
    const a = (i / 10) * Math.PI * 2;
    const r = 70 + (i % 3) * 26;
    return { dx: Math.round(Math.cos(a) * r), dy: Math.round(Math.sin(a) * r) };
  });

  return (
    <>
      {/* ---- Trophy case ---- */}
      <section
        className="relative overflow-hidden px-[clamp(20px,5vw,64px)] py-[46px]"
        style={{ background: "radial-gradient(58% 42% at 50% 0%,rgba(212,240,244,.075),transparent 72%),linear-gradient(180deg,#0B0D10,#0A0B0D)" }}
      >
        {/* light beam */}
        <div
          className="pointer-events-none absolute left-1/2 top-0 -translate-x-1/2"
          style={{ width: 520, height: "64%", background: "linear-gradient(180deg,rgba(212,240,244,.09),transparent 85%)", clipPath: "polygon(43% 0,57% 0,100% 100%,0 100%)", filter: "blur(22px)" }}
        />

        <div className="relative z-[2] flex flex-wrap items-end gap-5">
          <div>
            <div className="font-mono text-[11px] tracking-[0.22em] text-[color:var(--ink-dim)]">TROPHY CASE</div>
            <h2 className="mt-2 font-display text-[clamp(40px,5vw,58px)] font-bold leading-none tracking-[-0.03em]">The Vault</h2>
          </div>
          <div className="flex-1" />
          {featured && (
            <button
              onClick={replayBurst}
              className="rounded-[12px] border border-white/[0.12] bg-white/[0.05] px-[17px] py-2.5 text-[13px] text-[color:var(--ink-dim)] transition-[background-color,scale] hover:bg-white/[0.09] active:scale-[0.98]"
            >
              Replay celebration
            </button>
          )}
        </div>

        {featured ? (
          <>
            {/* featured */}
            <div className="relative z-[2] mt-2.5 flex flex-col items-center">
              <div className="relative flex h-[250px] items-end justify-center">
                <div className="absolute bottom-0 left-1/2 -translate-x-1/2" style={{ width: 340, height: 120, background: "radial-gradient(closest-side,rgba(185,229,235,.22),transparent)", filter: "blur(12px)" }} />
                {burst && (
                  <div className="pointer-events-none absolute left-1/2 top-[46%] z-[8]">
                    <div style={{ position: "absolute", left: 0, top: 0, width: 110, height: 110, borderRadius: "50%", border: "2px solid rgba(226,247,249,.85)", boxShadow: "0 0 40px rgba(185,229,235,.8)", animation: "vBurst 1.3s cubic-bezier(.2,.8,.2,1) both" }} />
                    {sparks.map((s, i) => (
                      <div key={i} style={{ position: "absolute", left: 52, top: 52, width: 5, height: 5, borderRadius: "50%", background: "#EAF7F9", boxShadow: "0 0 10px #B9E5EB", ["--dx" as string]: `${s.dx}px`, ["--dy" as string]: `${s.dy}px`, animation: "vSpark 1.25s cubic-bezier(.2,.8,.2,1) both" }} />
                    ))}
                  </div>
                )}
                <Trophy scale={1.85} spin={13} />
              </div>
              {/* shelf */}
              <div style={{ width: 250, height: 11, borderRadius: 6, background: "linear-gradient(180deg,#E9F6F8,#9FC3CA 60%,#C7E4E9)", boxShadow: "0 12px 34px rgba(185,229,235,.18),inset 0 1px 0 rgba(255,255,255,.9)" }} />
              <div className="mt-[18px] text-center">
                <div className="font-mono text-[10px] tracking-[0.2em] text-[color:var(--ac)]">MOST RECENT PLATINUM</div>
                <div className="mt-[7px] font-display text-[27px] font-bold tracking-[-0.02em]">{featured.title}</div>
                <div className="mt-1.5 inline-flex items-center gap-1.5 font-mono text-[11.5px] tracking-[0.08em] text-[color:var(--ink-dim)]">
                  <DiamondIcon size={9} className="text-[color:var(--plat-3)]" />
                  {[formatDateShort(featured.platinumDate ?? featured.completed).toUpperCase(), `${featured.playtime}H TO PLATINUM`]
                    .filter(Boolean).join(" / ")}
                </div>
              </div>
            </div>

            {/* other trophies on a shelf */}
            {others.length > 0 && (
              <div className="relative z-[2] mt-9">
                <div className="flex flex-wrap items-end justify-center gap-[clamp(20px,4vw,48px)]">
                  {others.map((g, i) => (
                    <div
                      key={g.id}
                      role="button"
                      tabIndex={0}
                      aria-label={`Open ${g.title}`}
                      onMouseEnter={() => setHovGem(i)}
                      onMouseLeave={() => setHovGem(-1)}
                      onFocus={() => setHovGem(i)}
                      onBlur={() => setHovGem(-1)}
                      onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setOpenId(g.id); } }}
                      className="relative flex cursor-pointer flex-col items-center px-0.5 py-1.5 transition-transform duration-300 ease-[cubic-bezier(.2,.8,.2,1)] hover:-translate-y-[11px] focus-visible:-translate-y-[11px]"
                      onClick={() => setOpenId(g.id)}
                    >
                      <div className="absolute bottom-[-2px] left-1/2 -translate-x-1/2" style={{ width: 120, height: 44, background: "radial-gradient(closest-side,rgba(185,229,235,.13),transparent)", filter: "blur(7px)" }} />
                      <Trophy scale={0.95} spin={8 + (i % 4)} />
                      {hovGem === i && (
                        <div
                          className="absolute top-full z-20 mt-2.5 whitespace-nowrap rounded-[12px] border border-white/[0.11] bg-[rgba(17,19,24,0.92)] px-[15px] py-[11px] text-center backdrop-blur-[12px] shadow-[0_18px_40px_rgba(0,0,0,0.55)]"
                          style={{ animation: "vTip .15s ease-out both" }}
                        >
                          <div className="text-[13.5px] font-bold">{g.title}</div>
                          <div className="mt-1 font-mono text-[10.5px] tracking-[0.08em] text-[color:var(--ink-dim)]">
                            {[formatDateShort(g.platinumDate ?? g.completed).toUpperCase(), `${g.playtime}H`]
                              .filter(Boolean).join(" / ")}
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
                <div className="mx-auto mt-4 max-w-[880px]" style={{ height: 10, borderRadius: 6, background: "linear-gradient(180deg,rgba(212,240,244,.4),rgba(140,170,178,.1))", boxShadow: "0 12px 34px rgba(185,229,235,.12),inset 0 1px 0 rgba(255,255,255,.55)" }} />
                <div className="mx-auto max-w-[880px]" style={{ height: 66, background: "linear-gradient(180deg,rgba(185,229,235,.06),transparent)" }} />
              </div>
            )}
          </>
        ) : (
          <div className="relative z-[2] flex flex-col items-center gap-6 py-16 text-center">
            <Trophy scale={1.4} spin={16} />
            <div>
              <h3 className="font-display text-[24px] font-bold tracking-[-0.02em]">No platinums yet.</h3>
              <p className="mx-auto mt-2 max-w-[380px] text-[14px] leading-relaxed text-[color:var(--ink-dim)]">
                Earn a platinum and it shows up here. Sync PSN, or mark one in a game&apos;s details.
              </p>
            </div>
          </div>
        )}
      </section>

      {/* ---- Instruments ---- */}
      <section className="border-t border-white/[0.06] px-[clamp(20px,5vw,64px)] pb-24 pt-9">
        <div className="mb-[18px] font-mono text-[11px] tracking-[0.22em] text-[color:var(--ink-dim)]">STATS</div>

        <div className="grid grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-4">
          {/* platinums */}
          <Panel>
            <PanelLabel>PLATINUMS</PanelLabel>
            <div className="mt-2.5 bg-gradient-to-b from-[#F2FBFC] to-[#9FC3CA] bg-clip-text font-mono text-[62px] font-bold leading-none text-transparent" style={{ filter: "drop-shadow(0 0 22px rgba(185,229,235,.35))" }}>
              {Math.round(stats.platCount * va)}
            </div>
            <div className="mt-2 text-[12.5px] text-[color:var(--ink-dim)]">earned and displayed</div>
          </Panel>

          {/* completion ring */}
          <Panel>
            <PanelLabel>COMPLETION RATE</PanelLabel>
            <div className="relative mx-auto mt-3 h-[116px] w-[116px]">
              <svg width="116" height="116" viewBox="0 0 116 116">
                <circle cx="58" cy="58" r="50" fill="none" stroke="rgba(255,255,255,.07)" strokeWidth="8" />
                <circle
                  cx="58" cy="58" r="50" fill="none" stroke="var(--ac)" strokeWidth="8" strokeLinecap="round"
                  strokeDasharray={RING_C} strokeDashoffset={(RING_C * (1 - (stats.completionPct / 100) * va)).toFixed(1)}
                  transform="rotate(-90 58 58)" style={{ filter: "drop-shadow(0 0 8px color-mix(in srgb,var(--ac) 50%,transparent))" }}
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center font-mono text-[22px] font-bold">{Math.round(stats.completionPct * va)}%</div>
            </div>
            <div className="mt-2.5 text-center text-[12.5px] text-[color:var(--ink-dim)]">of started games finished</div>
          </Panel>

          {/* playtime */}
          <Panel>
            <PanelLabel>TOTAL PLAYTIME</PanelLabel>
            <div className="mt-2.5 font-mono text-[48px] font-bold leading-none text-[color:var(--ink)]" style={{ textShadow: "0 0 26px color-mix(in srgb,var(--ac) 25%,transparent)" }}>
              {Math.round(stats.totalHours * va).toLocaleString("en-US")}<span className="text-[22px] text-[color:var(--ink-dim)]">h</span>
            </div>
            <div className="mt-2 text-[12.5px] text-[color:var(--ink-dim)]">across {stats.playedCount} played {stats.playedCount === 1 ? "game" : "games"}</div>
          </Panel>

          {/* ratings */}
          <Panel>
            <PanelLabel>RATINGS</PanelLabel>
            <div className="mt-3.5 flex flex-col gap-[9px]">
              {stats.ratingBars.map((b) => (
                <div key={b.label} className="flex items-center gap-2.5">
                  <span className="w-6 font-mono text-[11px] text-[color:var(--ink-dim)]">{b.label}</span>
                  <div className="h-[7px] flex-1 overflow-hidden rounded-[4px] bg-white/[0.06]">
                    <div className="h-full rounded-[4px]" style={{ width: `${b.pct * va}%`, background: "var(--ac)" }} />
                  </div>
                  <span className="w-4 text-right font-mono text-[11px] text-[color:var(--ink-dim)]">{b.count}</span>
                </div>
              ))}
            </div>
          </Panel>
        </div>

        <div className="mt-4 grid grid-cols-[repeat(auto-fit,minmax(300px,1fr))] gap-4">
          {/* hunt */}
          <Panel>
            <PanelLabel>PLATINUM HUNT</PanelLabel>
            <div className="mt-3.5 flex flex-col gap-3">
              {stats.hunts.length === 0 && (
                <div className="py-4 text-[13px] text-[color:var(--ink-dim)]">No active hunts. Turn on “Targeting platinum” in a game&apos;s details.</div>
              )}
              {stats.hunts.map((g) => {
                const pct = Math.round((g.platProgress ?? 0) * va);
                return (
                  <button key={g.id} onClick={() => setOpenId(g.id)} className="flex items-center gap-[13px] rounded-[12px] px-[11px] py-[9px] text-left transition-[background-color,scale] hover:bg-white/[0.045] active:scale-[0.99]">
                    <div className="h-[45px] w-[34px] flex-none rounded-[6px] border border-white/[0.09]" style={{ background: `radial-gradient(120% 80% at 30% 0%, ${g.tint ?? "#6B7C8E"}d9, ${g.tint ?? "#6B7C8E"}40 55%, transparent), linear-gradient(160deg,#232830,#0F1216)` }} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline gap-2.5">
                        <span className="truncate text-[13.5px] font-bold">{g.title}</span>
                        <span className="ml-auto font-mono text-[11.5px] text-[color:var(--ac)]">{pct}%</span>
                      </div>
                      <div className="mt-[7px] h-[5px] overflow-hidden rounded-[3px] bg-white/[0.07]">
                        <div className="h-full rounded-[3px]" style={{ width: `${pct}%`, background: "var(--ac)", boxShadow: "0 0 10px color-mix(in srgb,var(--ac) 40%,transparent)" }} />
                      </div>
                    </div>
                    <Crosshair size={14} strokeWidth={2.2} className="shrink-0 text-[color:var(--ac)]" />
                  </button>
                );
              })}
            </div>
          </Panel>

          {/* activity + year */}
          <div className="flex flex-col gap-4">
            <Panel>
              <PanelLabel>ACTIVITY · LAST 12 MONTHS</PanelLabel>
              <div className="mt-4 grid grid-cols-12 items-end gap-[7px]">
                {stats.heat.map((m, i) => (
                  <div key={i} className="flex flex-col items-center gap-[7px]">
                    <div className="h-[46px] w-full rounded-[5px]" style={{ background: "linear-gradient(180deg,var(--ac),color-mix(in srgb,var(--ac) 15%,transparent))", opacity: (0.08 + m.intensity * 0.92 * va).toFixed(2) }} />
                    <span className="font-mono text-[8.5px] tracking-[0.06em] text-[color:var(--ink-faint)]">{m.label}</span>
                  </div>
                ))}
              </div>
            </Panel>

            <div className="relative overflow-hidden rounded-[18px] border border-white/[0.08] p-[22px]" style={{ background: "linear-gradient(140deg,#14181F,#101318 65%)" }}>
              <div className="pointer-events-none absolute -right-8 -top-8" style={{ width: 170, height: 170, background: "radial-gradient(closest-side,rgba(231,184,92,.14),transparent)" }} />
              <div className="font-mono text-[10px] tracking-[0.18em] text-[color:var(--gold)]">YEAR IN GAMES</div>
              <div className="mt-2 flex flex-wrap items-baseline gap-3.5">
                <span className="font-display text-[44px] font-bold leading-none tracking-[-0.02em]">{stats.yearBig}</span>
                <span className="font-mono text-[12px] text-[color:var(--ink-dim)]">{stats.yearFinished} FINISHED · {stats.yearPlats} PLATINUMS</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

function Panel({ children }: { children: React.ReactNode }) {
  return <div className="rounded-[18px] border border-white/[0.07] bg-[color:var(--panel)] p-[22px]">{children}</div>;
}

function PanelLabel({ children }: { children: React.ReactNode }) {
  return <div className="font-mono text-[10px] tracking-[0.18em] text-[color:var(--ink-dim)]">{children}</div>;
}
