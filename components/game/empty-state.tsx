"use client";

import { Plus, Search } from "lucide-react";

interface EmptyLibraryProps {
  onAdd: () => void;
}

export function EmptyLibrary({ onAdd }: EmptyLibraryProps) {
  return (
    <div className="rounded-[20px] border border-dashed border-white/[0.08] bg-gradient-to-b from-white/[0.01] to-transparent px-5 py-20 text-center">
      <div className="mx-auto mb-6 grid h-24 w-24 place-items-center rounded-[24px] border border-white/[0.08] bg-[#111318] text-[#6A6A73]">
        <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 7h16v12a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z"/>
          <path d="M4 7V5a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v2"/>
          <path d="M9 11h6M9 15h4"/>
        </svg>
      </div>
      <h3 className="mb-2 font-display text-[22px] font-bold tracking-[-0.02em]">Your pile is empty.</h3>
      <p className="mx-auto mb-7 max-w-[340px] text-[14px] leading-relaxed text-[#9A9AA3]">
        Go add something you&apos;ve been avoiding. Or something new. Or an old favourite — no judgement here.
      </p>
      <button
        onClick={onAdd}
        className="inline-flex items-center gap-2 rounded-[10px] bg-[color:var(--ac)] px-4 py-2.5 text-[14px] font-semibold text-[color:var(--ac-ink)] transition-all hover:-translate-y-px hover:brightness-110"
      >
        <Plus size={15} strokeWidth={2.2} />
        Add your first game
      </button>
    </div>
  );
}

interface EmptyFilterProps {
  filter: string;
  search: string;
}

export function EmptyFilter({ filter, search }: EmptyFilterProps) {
  return (
    <div className="rounded-[20px] border border-dashed border-white/[0.08] px-5 py-16 text-center">
      <div className="mx-auto mb-6 grid h-24 w-24 place-items-center rounded-[24px] border border-white/[0.08] bg-[#111318] text-[#6A6A73]">
        <Search size={36} strokeWidth={1.3} />
      </div>
      <h3 className="mb-2 font-display text-[22px] font-bold tracking-[-0.02em]">Nothing here.</h3>
      <p className="text-[14px] text-[#9A9AA3]">
        {search.trim()
          ? `No games match "${search}"`
          : `No games in ${filter} yet.`}
      </p>
    </div>
  );
}
