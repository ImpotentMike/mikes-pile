"use client";

import type { StatusFilter, RatingFilter } from "@/store/game-store";

const STATUS_FILTERS: { key: StatusFilter; label: string }[] = [
  { key: "all", label: "All" },
  { key: "playing", label: "Playing" },
  { key: "completed", label: "Completed" },
  { key: "dropped", label: "Dropped" },
];

const RATING_FILTERS: { key: RatingFilter; label: string }[] = [
  { key: "all", label: "Any" },
  { key: "5", label: "5★" },
  { key: "4", label: "4★" },
  { key: "3", label: "3★" },
  { key: "2", label: "2★" },
  { key: "1", label: "1★" },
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

function Chip({
  label,
  count,
  active,
  onClick,
}: {
  label: string;
  count: number;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      aria-pressed={active}
      className={[
        "inline-flex shrink-0 items-center gap-[7px] rounded-full border px-[13px] py-[7px] text-[12.5px] transition-[background-color,border-color,color,scale] duration-200 active:scale-[0.97]",
        active
          ? "border-transparent bg-[color:var(--ac)] font-bold text-[color:var(--ac-ink)]"
          : "border-white/[0.1] bg-white/[0.04] font-medium text-[color:var(--ink-dim)] hover:border-white/[0.18] hover:text-[color:var(--ink)]",
      ].join(" ")}
    >
      {label}
      <span className="font-mono text-[10.5px] tabular-nums opacity-70">{count}</span>
    </button>
  );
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
    <div className="flex flex-wrap items-center gap-[9px] pb-6 pt-1.5">
      {STATUS_FILTERS.map((f) => (
        <Chip
          key={f.key}
          label={f.label}
          count={statusCounts[f.key] ?? 0}
          active={status === f.key}
          onClick={() => onStatusChange(f.key)}
        />
      ))}
      <div className="mx-1.5 h-[22px] w-px bg-white/10" />
      {RATING_FILTERS.map((f) => (
        <Chip
          key={f.key}
          label={f.label}
          count={ratingCounts[f.key] ?? 0}
          active={rating === f.key}
          onClick={() => onRatingChange(f.key)}
        />
      ))}
    </div>
  );
}
