"use client";

import { Plus, Search, Archive } from "lucide-react";

interface EmptyLibraryProps {
  onAdd: () => void;
}

export function EmptyLibrary({ onAdd }: EmptyLibraryProps) {
  return (
    <div className="rounded-[20px] border border-dashed border-white/[0.08] bg-gradient-to-b from-white/[0.01] to-transparent px-5 py-20 text-center">
      <div className="mx-auto mb-6 grid h-24 w-24 place-items-center rounded-[24px] border border-white/[0.08] bg-[color:var(--panel)] text-[color:var(--ink-faint)]">
        <Archive size={40} strokeWidth={1.3} />
      </div>
      <h3 className="mb-2 font-display text-[22px] font-bold tracking-[-0.02em]">Nothing played yet.</h3>
      <p className="mx-auto mb-7 max-w-[340px] text-[14px] leading-relaxed text-[color:var(--ink-dim)]">
        Add a game, or start one from your backlog.
      </p>
      <button
        onClick={onAdd}
        className="inline-flex items-center gap-2 rounded-[12px] bg-[color:var(--ac)] px-4 py-2.5 text-[14px] font-bold text-[color:var(--ac-ink)] transition-[filter,scale] hover:brightness-110 active:scale-[0.98]"
      >
        <Plus size={15} strokeWidth={2.2} />
        Add game
      </button>
    </div>
  );
}

interface EmptyFilterProps {
  search: string;
  onClear?: () => void;
}

export function EmptyFilter({ search, onClear }: EmptyFilterProps) {
  return (
    <div className="rounded-[20px] border border-dashed border-white/[0.08] px-5 py-16 text-center">
      <div className="mx-auto mb-6 grid h-24 w-24 place-items-center rounded-[24px] border border-white/[0.08] bg-[color:var(--panel)] text-[color:var(--ink-faint)]">
        <Search size={36} strokeWidth={1.3} />
      </div>
      <h3 className="mb-2 font-display text-[22px] font-bold tracking-[-0.02em]">Nothing here.</h3>
      <p className="text-[14px] text-[color:var(--ink-dim)]">
        {search.trim()
          ? `No games match "${search}".`
          : "No games match these filters."}
      </p>
      {onClear && (
        <button
          onClick={onClear}
          className="mt-5 rounded-[12px] border border-white/[0.1] bg-white/[0.04] px-4 py-2 text-[13px] font-medium text-[color:var(--ink-dim)] transition-[background-color,color,scale] hover:bg-white/[0.08] hover:text-[color:var(--ink)] active:scale-[0.98]"
        >
          Clear filters
        </button>
      )}
    </div>
  );
}
