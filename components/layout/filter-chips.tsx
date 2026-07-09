"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Star } from "lucide-react";
import type { StatusFilter, RatingFilter } from "@/store/game-store";

const STATUS_FILTERS: { key: StatusFilter; label: string }[] = [
  { key: "all", label: "All" },
  { key: "playing", label: "Playing" },
  { key: "completed", label: "Completed" },
  { key: "dropped", label: "Dropped" },
];

const RATING_FILTERS: { key: RatingFilter; label: string }[] = [
  { key: "all", label: "Any" },
  { key: "5", label: "5" },
  { key: "4", label: "4" },
  { key: "3", label: "3" },
  { key: "2", label: "2" },
  { key: "1", label: "1" },
  { key: "unrated", label: "Unrated" },
];

interface FilterChipsProps {
  status: StatusFilter;
  rating: RatingFilter;
  statusCounts: Record<StatusFilter, number>;
  ratingCounts: Record<RatingFilter, number>;
  onStatusChange: (f: StatusFilter) => void;
  onRatingChange: (f: RatingFilter) => void;
}

export function FilterChips({
  status,
  rating,
  statusCounts,
  ratingCounts,
  onStatusChange,
  onRatingChange,
}: FilterChipsProps) {
  return (
    <div className="flex flex-col gap-2.5 pb-6 pt-1.5">
      <ChipRow
        label="Status"
        items={STATUS_FILTERS}
        active={status}
        counts={statusCounts}
        onChange={(k) => onStatusChange(k as StatusFilter)}
      />
      <ChipRow
        label="Rating"
        items={RATING_FILTERS}
        active={rating}
        counts={ratingCounts}
        onChange={(k) => onRatingChange(k as RatingFilter)}
        starIconAfterFirst
      />
    </div>
  );
}

interface ChipRowProps<K extends string> {
  label: string;
  items: { key: K; label: string }[];
  active: K;
  counts: Record<K, number>;
  onChange: (key: K) => void;
  starIconAfterFirst?: boolean;
}

function ChipRow<K extends string>({
  label,
  items,
  active,
  counts,
  onChange,
  starIconAfterFirst,
}: ChipRowProps<K>) {
  return (
    <div
      className="flex items-center gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      role="tablist"
      aria-label={label}
    >
      <span className="shrink-0 pr-1 text-[11px] font-semibold uppercase tracking-[0.1em] text-[#6A6A73]">
        {label}
      </span>
      {items.map((f, i) => {
        const isActive = active === f.key;
        const showStar = starIconAfterFirst && i > 0 && f.key !== "unrated";
        return (
          <motion.button
            key={f.key}
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(f.key)}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.03, duration: 0.18 }}
            className={[
              "inline-flex shrink-0 items-center gap-2 rounded-full border px-3.5 py-1.5 text-[13px] font-medium tracking-[-0.005em] transition-all duration-200",
              isActive
                ? "border-[#38ADBE] bg-[#38ADBE] text-white"
                : "border-white/[0.08] bg-transparent text-[#9A9AA3] hover:border-white/[0.14] hover:text-[#EDEDEF]",
            ].join(" ")}
          >
            <span className="inline-flex items-center gap-1">
              {f.label}
              {showStar && <Star size={11} strokeWidth={2.4} className={isActive ? "fill-white" : "fill-current"} />}
            </span>
            <AnimatePresence mode="wait">
              <motion.span
                key={`${f.key}-${counts[f.key] ?? 0}`}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={{ duration: 0.15 }}
                className={[
                  "rounded-full px-[7px] py-px text-[11px] font-semibold tabular-nums",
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
