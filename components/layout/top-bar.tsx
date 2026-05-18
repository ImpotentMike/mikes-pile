"use client";

import { Search, Plus, RefreshCw } from "lucide-react";
import { DiamondIcon } from "@/components/ui/diamond-icon";

interface TopBarProps {
  platCount: number;
  searchValue: string;
  onSearch: (v: string) => void;
  onAdd: () => void;
  onSync: () => void;
  isSyncing: boolean;
  searchRef?: React.RefObject<HTMLInputElement | null>;
}

export function TopBar({ platCount, searchValue, onSearch, onAdd, onSync, isSyncing, searchRef }: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-white/[0.08] bg-[#0F0F10]/82 backdrop-blur-[18px] backdrop-saturate-140">
      <div className="mx-auto grid max-w-[1440px] grid-cols-[1fr_auto_1fr] items-center gap-6 px-10 py-[18px] max-[900px]:grid-cols-[auto_1fr_auto] max-[900px]:gap-3 max-[900px]:px-5 max-[900px]:py-3.5">

        {/* Brand */}
        <div className="flex items-center gap-2.5 font-display text-[18px] font-bold tracking-[-0.02em]">
          <span className="grid h-[22px] w-[22px] place-items-center rounded-md border border-white/[0.14] bg-gradient-to-br from-[#2a2a2e] to-[#0a0a0c] text-[#D4AF37]">
            <DiamondIcon size={12} />
          </span>
          <span>Mike&apos;s Pile</span>
        </div>

        {/* Platinum counter */}
        <div className="inline-flex items-center gap-2.5 rounded-full border border-[#D4AF37]/22 bg-[#D4AF37]/[0.06] px-4 py-2 font-mono text-[13px] font-medium tracking-[-0.01em] text-[#E8C662] max-[900px]:justify-self-center max-[900px]:px-3 max-[900px]:py-1.5 max-[900px]:text-[12px]">
          <DiamondIcon size={14} className="text-[#D4AF37] drop-shadow-[0_0_6px_rgba(212,175,55,0.5)]" />
          <span><span className="font-mono">{platCount}</span> platinums</span>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-2">
          <div className="relative max-[900px]:hidden">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#6A6A73] pointer-events-none" />
            <input
              ref={searchRef}
              className="w-[280px] rounded-[10px] border border-white/[0.08] bg-[#1A1A1D] py-2.5 pl-[38px] pr-3.5 text-[13.5px] text-[#EDEDEF] placeholder:text-[#6A6A73] outline-none transition-all focus:border-[#2B5CE6] focus:w-[340px]"
              placeholder="Search your pile…"
              value={searchValue}
              onChange={(e) => onSearch(e.target.value)}
            />
          </div>
          <button
            onClick={onSync}
            disabled={isSyncing}
            title="Sync trophies and playtime from PSN"
            className="inline-flex items-center gap-2 rounded-[10px] border border-[#D4AF37]/22 bg-[#D4AF37]/[0.06] px-3.5 py-2.5 text-[13px] font-semibold tracking-[-0.01em] text-[#E8C662] transition-all hover:border-[#D4AF37]/40 hover:bg-[#D4AF37]/[0.10] disabled:cursor-wait disabled:opacity-70 max-[900px]:px-2.5 max-[900px]:py-2 max-[900px]:text-[12px]"
          >
            <RefreshCw size={14} strokeWidth={2.2} className={isSyncing ? "animate-spin" : ""} />
            <span className="max-[900px]:hidden">{isSyncing ? "Syncing…" : "Sync PSN"}</span>
          </button>
          <button
            onClick={onAdd}
            className="inline-flex items-center gap-2 rounded-[10px] bg-[#2B5CE6] px-4 py-2.5 text-[14px] font-semibold tracking-[-0.01em] text-white transition-all hover:bg-[#4F7AEC] hover:-translate-y-px hover:shadow-[0_8px_24px_-8px_rgba(43,92,230,0.6)] max-[900px]:px-3 max-[900px]:py-2 max-[900px]:text-[13px]"
          >
            <Plus size={15} strokeWidth={2.2} />
            Add game
          </button>
        </div>
      </div>
    </header>
  );
}
