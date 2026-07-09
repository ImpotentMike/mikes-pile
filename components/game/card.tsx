"use client";

import { useRef, useState } from "react";
import { motion } from "framer-motion";
import type { Game } from "@/lib/types";
import { generateCoverDataUri } from "@/lib/cover";

const STATUS_DOT: Record<string, string> = {
  playing: "#3DDC84",
  backlog: "#9A9AA3",
  completed: "var(--ac)",
  dropped: "#9A5B49",
};

const STATUS_LABEL: Record<string, string> = {
  playing: "PLAYING", backlog: "BACKLOG", completed: "COMPLETED", dropped: "DROPPED",
};

interface CardProps {
  game: Game;
  index: number;
  onOpen: (id: string) => void;
}

export function Card({ game, index, onOpen }: CardProps) {
  const [coverSrc, setCoverSrc] = useState(game.cover ?? generateCoverDataUri(game.key, game.title));
  const cardRef = useRef<HTMLDivElement>(null);

  const tint = game.tint ?? "#6B7C8E";
  const spot = (game.score ?? 0) >= 9; // 4.5★+ → spotlight tile
  const label = game.mood ?? STATUS_LABEL[game.status] ?? "";

  const onMove = (e: React.MouseEvent) => {
    const el = cardRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.transition = "none"; // track the cursor 1:1 while moving
    el.style.transform = `translateY(-8px) scale(1.025) rotateX(${(-y * 9).toFixed(2)}deg) rotateY(${(x * 11).toFixed(2)}deg)`;
    el.style.zIndex = "5";
  };
  const onLeave = () => {
    const el = cardRef.current;
    if (el) {
      el.style.transition = "transform .35s cubic-bezier(.2,.8,.2,1)"; // animate the reset only
      el.style.transform = "";
      el.style.zIndex = "";
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index * 0.03, 0.4), duration: 0.28, ease: [0.2, 0.8, 0.2, 1] }}
      className="group relative"
      style={{
        gridColumn: spot ? "span 2" : "span 1",
        gridRow: spot ? "span 2" : "span 1",
        aspectRatio: "3 / 4",
        perspective: "800px",
      }}
    >
      {/* Hover tint glow (outside the clipped card so it can bloom) */}
      <div
        aria-hidden
        className="pointer-events-none absolute -inset-2 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{ background: `radial-gradient(closest-side, ${tint}55, transparent)` }}
      />

      {/* Platinum breathing halo */}
      {game.platinum && (
        <div
          aria-hidden
          className="pointer-events-none absolute -inset-0.5 rounded-[17px]"
          style={{ boxShadow: "0 0 30px rgba(185,229,235,.3)", animation: "vBreathe 3.6s ease-in-out infinite" }}
        />
      )}

      {/* Tilt card */}
      <div
        ref={cardRef}
        role="button"
        tabIndex={0}
        aria-label={`Open ${game.title}`}
        onClick={() => onOpen(game.id)}
        onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onOpen(game.id); } }}
        onMouseMove={onMove}
        onMouseLeave={onLeave}
        className="relative h-full w-full cursor-pointer overflow-hidden rounded-[15px] will-change-transform group-hover:shadow-[0_26px_55px_rgba(0,0,0,0.55)]"
        style={{
          border: game.platinum ? "1px solid rgba(212,240,244,.38)" : "1px solid rgba(255,255,255,.08)",
        }}
      >
        {/* Tint underlay (shows through cover edges / while loading) */}
        <div
          className="absolute inset-0"
          style={{
            background: `radial-gradient(125% 85% at 24% 0%, ${tint}d9, ${tint}45 48%, transparent 80%), linear-gradient(160deg,#20252D,#0E1115 74%)`,
          }}
        />
        {/* Real cover art */}
        <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url("${coverSrc}")` }} />
        {/* eslint-disable-next-line @next/next/no-img-element -- sr-only probe for background-image load failure */}
        <img
          src={coverSrc}
          alt=""
          className="sr-only"
          onError={() => setCoverSrc(generateCoverDataUri(game.key, game.title))}
        />

        {/* Year */}
        <div className="absolute left-[13px] top-[11px] font-mono text-[10px] tracking-[0.14em] text-white/55">
          {game.year || ""}
        </div>

        {/* Badges */}
        <div className="absolute right-2.5 top-2.5 flex flex-col items-end gap-1.5">
          {game.targetPlat && !game.platinum && (
            <span className="grid h-[22px] w-[22px] place-items-center rounded-full border border-[color:var(--ac)] bg-black/50 text-[13px] text-[color:var(--ac)]">⌖</span>
          )}
          {game.youtube && (
            <span className="grid h-4 w-[22px] place-items-center rounded-[5px] bg-[rgba(255,60,60,0.85)] text-[8px] text-white">▶</span>
          )}
          {game.platinum && (
            <span className="bg-gradient-to-br from-[#F2FBFC] to-[#8FB6BD] bg-clip-text text-[12px] text-transparent drop-shadow-[0_0_6px_rgba(185,229,235,0.6)]">◈</span>
          )}
        </div>

        {/* Bottom scrim + meta */}
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[rgba(6,7,9,0.72)] to-transparent px-[13px] pb-3 pt-9">
          <div
            className="font-display font-semibold tracking-[-0.015em] text-[#F0F4F5]"
            style={{ fontSize: spot ? 27 : 16, lineHeight: 1.05 }}
          >
            {game.title}
          </div>
          <div className="mt-[7px] flex items-center gap-[7px]">
            <span className="h-1.5 w-1.5 rounded-full" style={{ background: STATUS_DOT[game.status] }} />
            <span className="font-mono text-[9.5px] tracking-[0.13em] text-[color:var(--ink-dim)]">{label}</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
