"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Plus, Check, Bookmark } from "lucide-react";
import type { CatalogCard } from "@/lib/types";
import { useGameStore } from "@/store/game-store";
import { gameFromCatalog, findLibraryEntry } from "@/lib/game-factory";
import { generateCoverDataUri } from "@/lib/cover";

interface CatalogGameCardProps {
  card: CatalogCard;
  /** Link-only card for detail-page shelves; hides the action row. */
  plain?: boolean;
  onAdded?: (message: string) => void;
}

export function CatalogGameCard({ card, plain = false, onAdded }: CatalogGameCardProps) {
  const games = useGameStore((s) => s.games);
  const addGame = useGameStore((s) => s.addGame);
  const [coverSrc, setCoverSrc] = useState(
    card.cover ?? generateCoverDataUri(card.slug, card.title)
  );

  const inLibrary = useMemo(() => findLibraryEntry(games, card), [games, card]);
  const wishlisted = inLibrary?.status === "wishlist";

  const add = (status: "backlog" | "wishlist") => {
    if (inLibrary) return;
    addGame(gameFromCatalog(card, status));
    onAdded?.(
      status === "wishlist" ? `"${card.title}" wishlisted` : `Added "${card.title}" to backlog`
    );
  };

  return (
    <div className="group flex flex-col">
      <Link
        href={`/game/${card.slug}`}
        className="relative block aspect-[3/4] overflow-hidden rounded-[10px] border border-white/[0.08] bg-[color:var(--raised)] bg-cover bg-center transition-[translate,border-color,box-shadow] duration-250 ease-[cubic-bezier(.2,.8,.2,1)] group-hover:border-white/[0.16] group-hover:shadow-[0_20px_40px_-16px_rgba(0,0,0,0.6)] group-hover:-translate-y-1"
        style={{ backgroundImage: `url("${coverSrc}")` }}
        aria-label={card.title}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- sr-only probe for background-image load failure */}
        <img
          src={coverSrc}
          alt=""
          className="sr-only"
          onError={() => setCoverSrc(generateCoverDataUri(card.slug, card.title))}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
        {wishlisted && (
          <span className="absolute right-2 top-2 grid h-[22px] w-[22px] place-items-center rounded-full bg-black/55 text-[color:var(--gold)]">
            <Bookmark size={11} strokeWidth={2.4} fill="currentColor" />
          </span>
        )}
      </Link>

      <div className="mt-2.5 flex flex-col gap-1.5 px-0.5">
        <Link
          href={`/game/${card.slug}`}
          className="line-clamp-2 font-display text-[14.5px] font-semibold leading-[1.2] tracking-[-0.015em] transition-colors hover:text-[color:var(--ac)]"
        >
          {card.title}
        </Link>
        <div className="flex items-center justify-between gap-2 font-mono text-[11px] text-[color:var(--ink-dim)]">
          <span className="flex items-center gap-2 tabular-nums">
            {card.year > 0 && <span>{card.year}</span>}
            {card.rating > 0 && (
              <span className="text-[color:var(--gold)]">★ {card.rating.toFixed(1)}</span>
            )}
          </span>

          {!plain &&
            (inLibrary ? (
              <span
                className={[
                  "inline-flex items-center gap-1 text-[10px] tracking-[0.08em]",
                  wishlisted ? "text-[color:var(--gold)]" : "text-[color:var(--playing)]",
                ].join(" ")}
              >
                <Check size={11} strokeWidth={2.4} />
                {wishlisted ? "WISHLISTED" : "IN PILE"}
              </span>
            ) : (
              <span className="flex items-center gap-1.5">
                <button
                  onClick={() => add("backlog")}
                  aria-label={`Add ${card.title} to backlog`}
                  title="Add to backlog"
                  className="grid h-[24px] w-[24px] place-items-center rounded-[7px] border border-white/[0.08] bg-[color:var(--raised)] text-[color:var(--ink-dim)] transition-[background-color,border-color,color,scale] hover:border-[var(--ac)] hover:bg-[var(--ac)] hover:text-[color:var(--ac-ink)] active:scale-[0.94]"
                >
                  <Plus size={13} strokeWidth={2.2} />
                </button>
                <button
                  onClick={() => add("wishlist")}
                  aria-label={`Wishlist ${card.title}`}
                  title="Wishlist"
                  className="grid h-[24px] w-[24px] place-items-center rounded-[7px] border border-white/[0.08] bg-[color:var(--raised)] text-[color:var(--ink-dim)] transition-[background-color,border-color,color,scale] hover:border-[color:var(--gold)] hover:bg-[color:var(--gold)]/15 hover:text-[color:var(--gold)] active:scale-[0.94]"
                >
                  <Bookmark size={12} strokeWidth={2.2} />
                </button>
              </span>
            ))}
        </div>
      </div>
    </div>
  );
}
