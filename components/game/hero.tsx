"use client";

import { useState, useRef } from "react";
import { motion } from "framer-motion";
import { Crosshair, Play } from "lucide-react";
import type { Game } from "@/lib/types";
import { formatDateShort, normaliseYouTube } from "@/lib/utils";
import { generateCoverDataUri } from "@/lib/cover";

interface HeroProps {
  game: Game;
  onOpen: (id: string) => void;
  onEditNote: (id: string, note: string) => void;
}

const Slash = () => <span className="opacity-30">/</span>;

export function Hero({ game, onOpen, onEditNote }: HeroProps) {
  const [prevId, setPrevId] = useState(game.id);
  const [localNote, setLocalNote] = useState(game.note ?? "");
  const [coverSrc, setCoverSrc] = useState(game.cover ?? generateCoverDataUri(game.key, game.title));
  const tiltRef = useRef<HTMLDivElement>(null);

  // Reset editable/local state when the featured game changes (during render, not an effect)
  if (prevId !== game.id) {
    setPrevId(game.id);
    setLocalNote(game.note ?? "");
    setCoverSrc(game.cover ?? generateCoverDataUri(game.key, game.title));
  }

  const tint = game.tint ?? "#6B7C8E";

  const commit = () => {
    if (localNote !== game.note) onEditNote(game.id, localNote);
  };

  const onMove = (e: React.MouseEvent) => {
    const w = tiltRef.current;
    if (!w) return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    w.style.transition = "none"; // track 1:1 while moving
    w.style.transform = `rotateY(${(x * 8).toFixed(2)}deg) rotateX(${(-y * 5).toFixed(2)}deg)`;
  };
  const onLeave = () => {
    if (tiltRef.current) {
      tiltRef.current.style.transition = "transform .35s cubic-bezier(.2,.8,.2,1)"; // animate reset only
      tiltRef.current.style.transform = "";
    }
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.2, 0.8, 0.2, 1] }}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      className="relative flex min-h-[530px] flex-wrap items-center overflow-hidden border-b border-white/[0.06]"
    >
      {/* Tint backdrops */}
      <div
        className="absolute"
        style={{
          inset: -70,
          background: `radial-gradient(85% 110% at 74% 10%, ${tint}4d, transparent 62%), radial-gradient(55% 75% at 10% 90%, ${tint}24, transparent 60%), linear-gradient(110deg,#0C0E12,#0A0B0D 60%)`,
        }}
      />
      <div
        className="pointer-events-none absolute"
        style={{ right: "4%", top: "-12%", width: 580, height: "132%", background: `radial-gradient(closest-side, ${tint}3a, transparent 70%)`, filter: "blur(70px)" }}
      />

      {/* Left — content */}
      <div className="relative z-[2] flex max-w-[660px] flex-col gap-[19px] px-[clamp(20px,5vw,64px)] py-[54px]">
        <div className="flex items-center gap-2.5">
          <span className="h-[7px] w-[7px] rounded-full bg-[color:var(--playing)] shadow-[0_0_10px_var(--playing)]" style={{ animation: "vPulse 2.2s ease-in-out infinite" }} />
          <span className="font-mono text-[11px] tracking-[0.22em] text-[color:var(--ink-dim)]">NOW PLAYING</span>
        </div>

        <div className="overflow-hidden pb-1">
          <h1
            className="font-display font-bold tracking-[-0.035em] text-balance"
            style={{ margin: 0, fontSize: "clamp(50px,6.5vw,98px)", lineHeight: 0.97, animation: "vUp .7s cubic-bezier(.2,.8,.2,1) .05s both" }}
          >
            {game.title}
          </h1>
        </div>

        <div className="flex flex-wrap gap-x-5 gap-y-2 font-mono text-[12.5px] tracking-[0.05em] text-[color:var(--ink-dim)]">
          <span>{game.playtime}H PLAYED</span>
          {game.started && (<><Slash /><span>STARTED {formatDateShort(game.started).toUpperCase()}</span></>)}
          {game.difficulty > 0 && (<><Slash /><span>DIFF {game.difficulty}/5</span></>)}
          {game.targetPlat && (
            <><Slash /><span className="inline-flex items-center gap-1.5 text-[color:var(--ac)]"><Crosshair size={12} strokeWidth={2.2} /> TARGETING PLATINUM</span></>
          )}
        </div>

        {/* Next up — editable */}
        <div className="flex max-w-[480px] items-center gap-3 rounded-[14px] border border-white/[0.08] bg-white/[0.04] px-[17px] py-[13px] backdrop-blur-[10px]">
          <span className="whitespace-nowrap font-mono text-[10.5px] tracking-[0.16em] text-[color:var(--ink-dim)]">NEXT UP</span>
          <input
            value={localNote}
            onChange={(e) => setLocalNote(e.target.value)}
            onBlur={commit}
            onKeyDown={(e) => { if (e.key === "Enter") e.currentTarget.blur(); }}
            placeholder="Where did you leave off?"
            className="min-w-0 flex-1 border-none bg-transparent text-[14px] text-[color:var(--ink)] outline-none placeholder:text-[color:var(--ink-faint)]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {!!normaliseYouTube(game.youtube ?? "") && (
            <span className="inline-flex items-center gap-[7px] rounded-full border border-white/[0.1] bg-white/[0.05] px-[13px] py-[7px] text-[12px] text-[color:var(--ink-dim)]">
              <Play size={10} className="text-[color:var(--danger)]" fill="currentColor" /> Clip saved
            </span>
          )}
          <button
            onClick={() => onOpen(game.id)}
            className="rounded-full border border-white/[0.12] bg-transparent px-[15px] py-2 text-[12.5px] text-[color:var(--ink-dim)] transition-[background-color,color,scale] hover:bg-white/[0.07] hover:text-[color:var(--ink)] active:scale-[0.98]"
          >
            Open details
          </button>
        </div>
      </div>

      {/* Right — 3D floating cover */}
      <div className="relative z-[2] ml-auto mr-[6%] max-[900px]:mx-auto" style={{ perspective: "1100px", padding: "36px 12px 52px" }}>
        <div ref={tiltRef} data-h3d style={{ transformStyle: "preserve-3d", transition: "transform .35s cubic-bezier(.2,.8,.2,1)" }}>
          <div style={{ transformStyle: "preserve-3d", animation: "vDrift 7.5s ease-in-out infinite" }}>
            <div
              onClick={() => onOpen(game.id)}
              className="relative cursor-pointer"
              style={{ width: 296, height: 396, borderRadius: 14, transformStyle: "preserve-3d", boxShadow: "0 44px 90px rgba(0,0,0,.62)" }}
            >
              {/* Spine */}
              <div style={{ position: "absolute", left: 1, top: 6, bottom: 6, width: 26, background: `linear-gradient(90deg,#04060A,${tint}40)`, transformOrigin: "left center", transform: "rotateY(80deg)", borderRadius: 3 }} />
              {/* Face — real cover */}
              <div
                className="absolute inset-0 overflow-hidden bg-cover bg-center"
                style={{ borderRadius: 14, border: "1px solid rgba(255,255,255,.13)", backgroundImage: `url("${coverSrc}")` }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- sr-only probe for background-image load failure */}
                <img src={coverSrc} alt="" className="sr-only" onError={() => setCoverSrc(generateCoverDataUri(game.key, game.title))} />
                <div className="pointer-events-none absolute" style={{ top: "-20%", bottom: "-20%", left: 0, width: "36%", background: "linear-gradient(105deg,transparent,rgba(255,255,255,.15),transparent)", animation: "vSweep 6s ease-in-out infinite" }} />
              </div>
            </div>
          </div>
        </div>
        <div className="absolute" style={{ left: "10%", right: "10%", bottom: 14, height: 30, background: "radial-gradient(closest-side,rgba(0,0,0,.68),transparent)", filter: "blur(10px)" }} />
      </div>
    </motion.section>
  );
}
