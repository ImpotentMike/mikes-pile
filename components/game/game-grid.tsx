"use client";

import { AnimatePresence, motion } from "framer-motion";
import type { Game } from "@/lib/types";
import { Card } from "./card";

interface GameGridProps {
  games: Game[];
  filterKey: string;
  onOpen: (id: string) => void;
}

export function GameGrid({ games, filterKey, onOpen }: GameGridProps) {
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={filterKey}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.15 }}
        className="grid grid-cols-[repeat(auto-fill,minmax(158px,1fr))] gap-[18px] [grid-auto-flow:dense] max-[640px]:grid-cols-[repeat(auto-fill,minmax(140px,1fr))] max-[640px]:gap-3.5"
      >
        {games.map((g, i) => (
          <Card key={g.id} game={g} index={i} onOpen={onOpen} />
        ))}
      </motion.div>
    </AnimatePresence>
  );
}
