"use client";

import Link from "next/link";
import { useMemo } from "react";
import { Search } from "lucide-react";
import { useGameStore } from "@/store/game-store";
import { GameGrid } from "@/components/game/game-grid";

export function BacklogClient() {
  const games = useGameStore((s) => s.games);
  const search = useGameStore((s) => s.search);
  const setOpenId = useGameStore((s) => s.setOpenId);

  const backlog = useMemo(() => {
    const q = search.trim().toLowerCase();
    return games
      .filter((g) => g.status === "backlog")
      .filter((g) => !q || g.title.toLowerCase().includes(q));
  }, [games, search]);

  const targeted = useMemo(() => backlog.filter((g) => g.targetPlat).length, [backlog]);

  return (
    <>
      <div className="pb-2 pt-7 text-[13px] tracking-[-0.005em] text-[#9A9AA3] max-[900px]:pt-4">
        <span className="font-mono">{backlog.length}</span> in the pile ·{" "}
        <span className="font-mono">{targeted}</span> targeted for platinum
      </div>

      <div className="mb-4 mt-4 flex items-baseline justify-between">
        <h2 className="font-display text-[20px] font-bold tracking-[-0.02em]">
          Backlog
          {search.trim() && ` matching "${search}"`}
        </h2>
        <span className="text-[13px] text-[#9A9AA3]">
          {backlog.length} {backlog.length === 1 ? "title" : "titles"}
        </span>
      </div>

      {backlog.length > 0 ? (
        <GameGrid
          games={backlog}
          filterKey={`backlog-${search}`}
          onOpen={setOpenId}
        />
      ) : (
        <EmptyBacklog hasSearch={!!search.trim()} />
      )}
    </>
  );
}

function EmptyBacklog({ hasSearch }: { hasSearch: boolean }) {
  return (
    <div className="rounded-[20px] border border-dashed border-white/[0.08] bg-gradient-to-b from-white/[0.01] to-transparent px-5 py-20 text-center">
      <div className="mx-auto mb-6 grid h-24 w-24 place-items-center rounded-[24px] border border-white/[0.08] bg-[#1A1A1D] text-[#6A6A73]">
        <Search size={36} strokeWidth={1.3} />
      </div>
      <h3 className="mb-2 font-display text-[22px] font-bold tracking-[-0.02em]">
        {hasSearch ? "Nothing matches." : "Nothing in the backlog yet."}
      </h3>
      <p className="mx-auto mb-7 max-w-[360px] text-[14px] leading-relaxed text-[#9A9AA3]">
        {hasSearch
          ? "Try a shorter query — backlog is what you've added but haven't started."
          : "Browse the General page to find games and queue them up for later."}
      </p>
      {!hasSearch && (
        <Link
          href="/general"
          className="inline-flex items-center gap-2 rounded-[10px] bg-[#38ADBE] px-4 py-2.5 text-[14px] font-semibold text-white transition-all hover:bg-[#5BC5D4] hover:-translate-y-px"
        >
          Browse General →
        </Link>
      )}
    </div>
  );
}
