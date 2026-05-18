"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Crosshair } from "lucide-react";
import type { Game } from "@/lib/types";
import { DiamondIcon } from "@/components/ui/diamond-icon";
import { generateCoverDataUri } from "@/lib/cover";

const STATUS_DOT: Record<string, string> = {
  playing:   "bg-[#34C77B] shadow-[0_0_6px_rgba(52,199,123,0.5)]",
  backlog:   "bg-[#9A9AA3]",
  completed: "bg-[#38ADBE]",
  dropped:   "bg-[#E86A5C]/60",
};

const STATUS_LABEL: Record<string, string> = {
  playing: "Playing", backlog: "Backlog", completed: "Completed", dropped: "Dropped",
};

const MOOD_STYLE: Record<string, string> = {
  loved: "bg-[#34C77B]/12 text-[#5CD494]",
  liked: "bg-[#5AB8F5]/12 text-[#7BC6F6]",
  meh:   "bg-[#8A8A94]/14 text-[#9A9AA3]",
};

interface CardProps {
  game: Game;
  index: number;
  onOpen: (id: string) => void;
}

export function Card({ game, index, onOpen }: CardProps) {
  const [coverSrc, setCoverSrc] = useState(game.cover ?? generateCoverDataUri(game.key, game.title));

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index * 0.03, 0.4), duration: 0.28, ease: [0.2, 0.8, 0.2, 1] }}
      className="group cursor-pointer"
      onClick={() => onOpen(game.id)}
    >
      {/* Cover */}
      <div
        className={[
          "relative aspect-[3/4] overflow-hidden rounded-[10px] border bg-[#222226] bg-cover bg-center transition-all duration-300",
          "group-hover:border-white/[0.14] group-hover:shadow-[0_20px_40px_-16px_rgba(0,0,0,0.6)] group-hover:-translate-y-1",
          game.platinum
            ? "border-[#B9E5EB]/50 shadow-[0_0_0_1px_rgba(185,229,235,0.18),0_0_24px_-8px_rgba(185,229,235,0.35)] animate-[breathe_4.5s_ease-in-out_infinite]"
            : "border-white/[0.08]",
        ].join(" ")}
        style={{ backgroundImage: `url(${coverSrc})` }}
      >
        <img
          src={coverSrc}
          alt=""
          className="sr-only"
          onError={() => setCoverSrc(generateCoverDataUri(game.key, game.title))}
        />

        {/* Platinum trim */}
        {game.platinum && (
          <div className="absolute left-2 top-2 z-[2] grid h-[22px] w-[22px] place-items-center rounded-[6px] bg-gradient-to-br from-[#D4F0F4] to-[#6BC2D0] text-[#0B2528] shadow-[0_4px_12px_-2px_rgba(185,229,235,0.5)]">
            <DiamondIcon size={11} />
          </div>
        )}

        {/* Top-right badges */}
        <div className="absolute right-2.5 top-2.5 z-[2] flex flex-col gap-1.5">
          {game.targetPlat && !game.platinum && (
            <div className="grid h-7 w-7 place-items-center rounded-[7px] border border-[#B9E5EB]/35 bg-black/70 text-[#D4F0F4] backdrop-blur-[10px]">
              <Crosshair size={14} />
            </div>
          )}
          {game.youtube && (
            <div className="grid h-7 w-7 place-items-center rounded-[7px] bg-[#FF0033] text-white">
              <span className="text-[10px]">▶</span>
            </div>
          )}
        </div>

        {/* Hover overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
      </div>

      {/* Meta */}
      <div className="mt-3 flex flex-col gap-1.5 px-0.5">
        <div className="line-clamp-2 font-display text-[15px] font-semibold leading-[1.2] tracking-[-0.015em]">
          {game.title}
        </div>
        <div className="flex items-center gap-2 text-[12px] text-[#9A9AA3]">
          <span className={`h-[7px] w-[7px] shrink-0 rounded-full ${STATUS_DOT[game.status]}`} />
          <span>{STATUS_LABEL[game.status]}</span>
          {game.mood && (
            <span className={`ml-auto rounded-full px-2 py-px text-[11px] font-medium ${MOOD_STYLE[game.mood]}`}>
              {game.mood.charAt(0).toUpperCase() + game.mood.slice(1)}
            </span>
          )}
        </div>
      </div>
    </motion.div>
  );
}
