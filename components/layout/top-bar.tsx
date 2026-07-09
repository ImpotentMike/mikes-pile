"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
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
  searchPlaceholder?: string;
}

const NAV: { href: string; label: string }[] = [
  { href: "/", label: "Library" },
  { href: "/backlog", label: "Backlog" },
  { href: "/general", label: "General" },
];

export function TopBar({
  platCount,
  searchValue,
  onSearch,
  onAdd,
  onSync,
  isSyncing,
  searchRef,
  searchPlaceholder = "Search your pile…",
}: TopBarProps) {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-30 border-b border-white/[0.08] bg-[#0F0F10]/82 backdrop-blur-[18px] backdrop-saturate-140">
      <div className="mx-auto flex max-w-[1440px] items-center gap-6 px-10 py-[18px] max-[900px]:gap-3 max-[900px]:px-5 max-[900px]:py-3.5">

        {/* Brand */}
        <Link href="/" className="flex shrink-0 items-center gap-2.5 font-display text-[18px] font-bold tracking-[-0.02em]">
          <span className="grid h-[22px] w-[22px] place-items-center rounded-md border border-white/[0.14] bg-gradient-to-br from-[#2a2a2e] to-[#0a0a0c] text-[#B9E5EB]">
            <DiamondIcon size={12} />
          </span>
          <span>Mi Pile</span>
        </Link>

        {/* Nav */}
        <nav className="flex items-center gap-1 max-[900px]:gap-0">
          {NAV.map((n) => {
            const active = n.href === "/" ? pathname === "/" : pathname.startsWith(n.href);
            return (
              <Link
                key={n.href}
                href={n.href}
                className={[
                  "rounded-[8px] px-3 py-1.5 text-[13px] font-semibold tracking-[-0.01em] transition-colors max-[900px]:px-2 max-[900px]:text-[12px]",
                  active
                    ? "bg-white/[0.08] text-[#EDEDEF]"
                    : "text-[#9A9AA3] hover:text-[#EDEDEF]",
                ].join(" ")}
              >
                {n.label}
              </Link>
            );
          })}
        </nav>

        {/* Platinum counter */}
        <div className="ml-auto inline-flex items-center gap-2.5 rounded-full border border-[#B9E5EB]/22 bg-[#B9E5EB]/[0.06] px-4 py-2 font-mono text-[13px] font-medium tracking-[-0.01em] text-[#D4F0F4] max-[900px]:px-3 max-[900px]:py-1.5 max-[900px]:text-[12px]">
          <DiamondIcon size={14} className="text-[#B9E5EB] drop-shadow-[0_0_6px_rgba(185,229,235,0.5)]" />
          <span><span className="font-mono">{platCount}</span> plats</span>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <div className="relative max-[900px]:hidden">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#6A6A73] pointer-events-none" />
            <input
              ref={searchRef}
              className="w-[240px] rounded-[10px] border border-white/[0.08] bg-[#1A1A1D] py-2.5 pl-[38px] pr-3.5 text-[13.5px] text-[#EDEDEF] placeholder:text-[#6A6A73] outline-none transition-all focus:border-[#38ADBE] focus:w-[300px]"
              placeholder={searchPlaceholder}
              value={searchValue}
              onChange={(e) => onSearch(e.target.value)}
            />
          </div>
          <button
            onClick={onSync}
            disabled={isSyncing}
            title="Sync trophies and playtime from PSN"
            className="inline-flex items-center gap-2 rounded-[10px] border border-[#B9E5EB]/22 bg-[#B9E5EB]/[0.06] px-3.5 py-2.5 text-[13px] font-semibold tracking-[-0.01em] text-[#D4F0F4] transition-all hover:border-[#B9E5EB]/40 hover:bg-[#B9E5EB]/[0.10] disabled:cursor-wait disabled:opacity-70 max-[900px]:px-2.5 max-[900px]:py-2 max-[900px]:text-[12px]"
          >
            <RefreshCw size={14} strokeWidth={2.2} className={isSyncing ? "animate-spin" : ""} />
            <span className="max-[900px]:hidden">{isSyncing ? "Syncing…" : "Sync PSN"}</span>
          </button>
          <button
            onClick={onAdd}
            className="inline-flex items-center gap-2 rounded-[10px] bg-[#38ADBE] px-4 py-2.5 text-[14px] font-semibold tracking-[-0.01em] text-white transition-all hover:bg-[#5BC5D4] hover:-translate-y-px hover:shadow-[0_8px_24px_-8px_rgba(56,173,190,0.6)] max-[900px]:px-3 max-[900px]:py-2 max-[900px]:text-[13px]"
          >
            <Plus size={15} strokeWidth={2.2} />
            <span className="max-[900px]:hidden">Add game</span>
          </button>
        </div>
      </div>
    </header>
  );
}
