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
  { href: "/vault", label: "Vault" },
];

export function TopBar({
  platCount,
  searchValue,
  onSearch,
  onAdd,
  onSync,
  isSyncing,
  searchRef,
  searchPlaceholder = "Search…",
}: TopBarProps) {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-[60] flex flex-wrap items-center gap-[18px] border-b border-white/[0.07] bg-[rgba(10,11,13,0.62)] px-[clamp(18px,4vw,36px)] py-[13px] backdrop-blur-[20px] backdrop-saturate-[1.4]">
      {/* Brand */}
      <Link href="/" className="flex shrink-0 items-center gap-2">
        <span className="font-display text-[21px] font-semibold tracking-[-0.02em]">Mi Pile</span>
        <DiamondIcon size={12} className="text-[color:var(--plat-3)]" />
      </Link>

      {/* Nav */}
      <nav className="flex gap-0.5">
        {NAV.map((n) => {
          const active = n.href === "/" ? pathname === "/" : pathname.startsWith(n.href);
          return (
            <Link
              key={n.href}
              href={n.href}
              className={[
                "rounded-[10px] border px-[14px] py-2 text-[13.5px] font-medium transition-colors max-[900px]:px-2.5 max-[900px]:text-[12px]",
                active
                  ? "border-white/[0.09] bg-white/[0.07] text-[color:var(--ink)]"
                  : "border-transparent text-[color:var(--ink-dim)] hover:text-[color:var(--ink)]",
              ].join(" ")}
            >
              {n.label}
            </Link>
          );
        })}
      </nav>

      <div className="flex-1" />

      {/* Platinum counter — brushed metal */}
      <div className="surface-platinum inline-flex shrink-0 items-center gap-1.5 rounded-full px-[14px] py-[7px] font-mono text-[12px] font-bold tracking-[0.03em] max-[900px]:px-3">
        <DiamondIcon size={11} />
        <span className="tabular-nums">{platCount}</span>
        <span className="max-[900px]:hidden">plats</span>
      </div>

      {/* Search */}
      <div className="relative max-[720px]:hidden">
        <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[color:var(--ink-faint)]" />
        <input
          ref={searchRef}
          aria-label="Search"
          className="w-[220px] rounded-[12px] border border-white/[0.09] bg-white/[0.04] py-[9px] pl-[36px] pr-3.5 text-[13.5px] text-[color:var(--ink)] outline-none transition-colors placeholder:text-[color:var(--ink-faint)] focus:border-[color:var(--ac)]"
          placeholder={searchPlaceholder}
          value={searchValue}
          onChange={(e) => onSearch(e.target.value)}
        />
      </div>

      {/* Sync */}
      <button
        onClick={onSync}
        disabled={isSyncing}
        title="Sync trophies and playtime from PSN"
        aria-label="Sync PSN"
        className="inline-flex shrink-0 items-center gap-2 rounded-[12px] border border-white/[0.11] bg-white/[0.05] px-4 py-[9px] text-[13.5px] font-medium text-[color:var(--ink)] transition-[background-color,scale] hover:bg-white/[0.09] active:scale-[0.98] disabled:cursor-wait disabled:opacity-70 max-[900px]:px-2.5"
      >
        <RefreshCw size={14} strokeWidth={2.2} className={isSyncing ? "animate-spin" : ""} />
        <span className="max-[900px]:hidden">{isSyncing ? "Syncing…" : "Sync PSN"}</span>
      </button>

      {/* Add */}
      <button
        onClick={onAdd}
        aria-label="Add game"
        className="inline-flex shrink-0 items-center gap-1.5 rounded-[12px] border border-white/[0.14] bg-[color:var(--ac)] px-4 py-[9px] text-[13.5px] font-bold text-[color:var(--ac-ink)] transition-[filter,scale] hover:brightness-110 active:scale-[0.98] max-[900px]:px-3"
      >
        <Plus size={15} strokeWidth={2.2} />
        <span className="max-[900px]:hidden">Add game</span>
      </button>
    </header>
  );
}
