"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Crosshair } from "lucide-react";
import type { Game } from "@/lib/types";
import { formatDateShort } from "@/lib/utils";
import { generateCoverDataUri } from "@/lib/cover";

interface HeroProps {
  game: Game;
  onOpen: (id: string) => void;
  onEditNote: (id: string, note: string) => void;
}

export function Hero({ game, onOpen, onEditNote }: HeroProps) {
  const [editing, setEditing] = useState(false);
  const [localNote, setLocalNote] = useState(game.note ?? "");
  const [coverSrc, setCoverSrc] = useState(game.cover ?? generateCoverDataUri(game.key, game.title));

  useEffect(() => {
    setLocalNote(game.note ?? "");
  }, [game.id, game.note]);

  const save = () => {
    onEditNote(game.id, localNote);
    setEditing(false);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="relative mb-14 mt-2 min-h-[540px] cursor-pointer overflow-hidden rounded-[20px] border border-white/[0.08] transition-[transform,box-shadow] duration-300 hover:-translate-y-0.5 hover:shadow-[0_24px_60px_-20px_rgba(0,0,0,0.6)]"
      style={{ height: "min(640px, 72vh)" }}
      onClick={(e) => {
        if ((e.target as HTMLElement).closest(".hero-note-zone")) return;
        onOpen(game.id);
      }}
    >
      {/* Background */}
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url(${coverSrc})` }}
        onError={() => setCoverSrc(generateCoverDataUri(game.key, game.title))}
      >
        <div className="absolute inset-0 bg-gradient-to-r from-[#0F0F10]/92 via-[#0F0F10]/60 to-[#0F0F10]/10 max-[900px]:bg-gradient-to-t max-[900px]:from-[#0F0F10]/95 max-[900px]:via-[#0F0F10]/50 max-[900px]:to-[#0F0F10]/0" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0F0F10]/60 via-transparent to-transparent max-[900px]:hidden" />
      </div>

      {/* Cover tile (right side, desktop) */}
      <div
        className="absolute right-14 top-1/2 z-[1] hidden aspect-[3/4] w-[300px] -translate-y-1/2 overflow-hidden rounded-[14px] border border-white/[0.14] bg-cover bg-center shadow-[0_32px_80px_-24px_rgba(0,0,0,0.75)] min-[901px]:block"
        style={{ backgroundImage: `url(${coverSrc})` }}
      />

      {/* Content */}
      <div className="absolute inset-0 z-[2] flex flex-col justify-between p-11 max-[900px]:p-6">
        <div>
          {/* Eyebrow */}
          <div className="mb-3.5 inline-flex items-center gap-2.5 text-[12px] font-semibold uppercase tracking-[0.12em] text-[#9A9AA3]">
            <span className="h-2 w-2 animate-[pulse_2.2s_ease_infinite] rounded-full bg-[#34C77B] shadow-[0_0_0_0_rgba(52,199,123,0.6)]" />
            Now Playing
          </div>

          {/* Title */}
          <h1 className="max-w-[720px] font-display text-[80px] font-extrabold leading-[0.94] tracking-[-0.045em] text-balance max-[900px]:text-[40px]">
            {game.title}
          </h1>

          {/* Meta */}
          <div className="mt-3.5 flex flex-wrap gap-7 text-[14px] text-[#9A9AA3] max-[900px]:gap-3 max-[900px]:text-[12px]">
            <span><b className="font-mono font-medium tracking-[-0.02em] text-[#EDEDEF]">{game.playtime}h</b> played</span>
            <span>Started <b className="font-mono font-medium tracking-[-0.02em] text-[#EDEDEF]">{formatDateShort(game.started)}</b></span>
            {game.difficulty && <span>Difficulty <b className="font-semibold text-[#EDEDEF]">{game.difficulty}</b></span>}
            {game.targetPlat && (
              <span className="text-[#E8C662]">
                <Crosshair size={13} className="mr-1 inline -mt-0.5" />
                <b>Targeting plat</b>
              </span>
            )}
          </div>

          {/* Note */}
          <div className="hero-note-zone mt-[22px] max-w-[520px] max-[900px]:max-w-full">
            {!editing ? (
              <div
                className="flex gap-3 rounded-[12px] border border-white/[0.08] bg-black/45 px-4 py-3.5 text-[13.5px] leading-relaxed text-[#9A9AA3] backdrop-blur-[8px]"
                onClick={(e) => e.stopPropagation()}
              >
                <span className="shrink-0 font-semibold tracking-[-0.005em] text-[#E8C662]">Next up —</span>
                <span className="flex-1">{game.note || "Add a note about where you left off…"}</span>
                <button
                  className="ml-2 text-[12px] text-[#9A9AA3] hover:text-[#EDEDEF] transition-colors"
                  onClick={(e) => { e.stopPropagation(); setEditing(true); }}
                >
                  Edit
                </button>
              </div>
            ) : (
              <div
                className="flex gap-3 rounded-[12px] border border-white/[0.08] bg-black/45 p-3.5 backdrop-blur-[8px]"
                onClick={(e) => e.stopPropagation()}
              >
                <textarea
                  className="min-h-[70px] flex-1 resize-y bg-transparent text-[13.5px] leading-relaxed text-[#EDEDEF] placeholder:text-[#6A6A73] outline-none"
                  value={localNote}
                  onChange={(e) => setLocalNote(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) save(); }}
                  autoFocus
                  placeholder="Where did you leave off?"
                />
                <div className="flex flex-col gap-1.5">
                  <button
                    className="rounded-lg bg-[#2B5CE6] px-3 py-1.5 text-[12px] font-semibold text-white hover:bg-[#4F7AEC] transition-colors"
                    onClick={save}
                  >
                    Save
                  </button>
                  <button
                    className="rounded-lg border border-white/[0.08] px-3 py-1.5 text-[12px] font-semibold text-[#9A9AA3] hover:border-white/[0.14] hover:text-[#EDEDEF] transition-colors"
                    onClick={() => { setEditing(false); setLocalNote(game.note ?? ""); }}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Bottom row */}
        <div className="flex items-end justify-between gap-6">
          <div className="flex items-center gap-2.5">
            <span className="h-[7px] w-[7px] rounded-full bg-[#34C77B] shadow-[0_0_6px_rgba(52,199,123,0.5)]" />
            <span className="text-[13px] text-[#9A9AA3]">
              Status: <b className="font-semibold text-white">Playing</b>
            </span>
          </div>
          {game.youtube && (
            <span className="inline-flex items-center gap-2 rounded-full border border-white/[0.14] bg-black/55 px-3.5 py-2 text-[12.5px] font-medium text-[#EDEDEF] backdrop-blur-[8px]">
              <span className="grid h-[18px] w-[18px] place-items-center rounded-[4px] bg-[#FF0033] text-white text-[10px]">▶</span>
              Clip saved{game.clipTitle ? ` — ${game.clipTitle}` : ""}
            </span>
          )}
        </div>
      </div>
    </motion.div>
  );
}
