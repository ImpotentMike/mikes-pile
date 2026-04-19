"use client";

import { motion, AnimatePresence } from "framer-motion";
import type { FilterKey } from "@/store/game-store";

const FILTERS: { key: FilterKey; label: string }[] = [
  { key: "all", label: "All" },
  { key: "playing", label: "Playing" },
  { key: "backlog", label: "Backlog" },
  { key: "completed", label: "Completed" },
  { key: "dropped", label: "Dropped" },
];

interface FilterChipsProps {
  active: FilterKey;
  counts: Record<string, number>;
  onChange: (f: FilterKey) => void;
}

export function FilterChips({ active, counts, onChange }: FilterChipsProps) {
  return (
    <div
      className="flex gap-2 overflow-x-auto pb-6 pt-1.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      role="tablist"
    >
      {FILTERS.map((f, i) => {
        const isActive = active === f.key;
        return (
          <motion.button
            key={f.key}
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(f.key)}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.04, duration: 0.2 }}
            className={[
              "inline-flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-[13px] font-medium tracking-[-0.005em] transition-all duration-200",
              isActive
                ? "border-[#2B5CE6] bg-[#2B5CE6] text-white"
                : "border-white/[0.08] bg-transparent text-[#9A9AA3] hover:border-white/[0.14] hover:text-[#EDEDEF]",
            ].join(" ")}
          >
            <span>{f.label}</span>
            <AnimatePresence mode="wait">
              <motion.span
                key={`${f.key}-${counts[f.key] ?? 0}`}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={{ duration: 0.15 }}
                className={[
                  "rounded-full px-[7px] py-px text-[11px] font-semibold",
                  isActive ? "bg-white/22 text-white" : "bg-white/[0.08] text-inherit",
                ].join(" ")}
              >
                {counts[f.key] ?? 0}
              </motion.span>
            </AnimatePresence>
          </motion.button>
        );
      })}
    </div>
  );
}
