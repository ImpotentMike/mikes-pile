"use client";

import { useEffect, useState } from "react";
import type { PsPrice } from "@/lib/types";
import { useGameStore } from "@/store/game-store";
import { titleKey } from "@/lib/game-factory";

// Session-level dedupe so remounts (row → detail → back) don't refetch.
const cache = new Map<string, Promise<PsPrice | null>>();

function fetchPrice(title: string): Promise<PsPrice | null> {
  let p = cache.get(title);
  if (!p) {
    p = fetch(`/api/ps-store/price?title=${encodeURIComponent(title)}`)
      .then((r) => (r.ok ? (r.json() as Promise<{ price: PsPrice | null }>) : { price: null }))
      .then((d) => d.price ?? null)
      .catch(() => null);
    cache.set(title, p);
  }
  return p;
}

interface PriceBadgeProps {
  title: string;
  /** hero = full tag with store link; row = compact inline price */
  variant?: "hero" | "row";
  /** When set, the badge hides for games already in the pile (wishlist still shows). */
  rawgId?: number;
}

/**
 * Live PS Store price for a title (configured locale). Renders nothing while
 * loading, when the game isn't on the PS Store, when it's already owned, or
 * when the lookup fails — price is garnish, never load-bearing.
 */
export function PriceBadge({ title, variant = "row", rawgId }: PriceBadgeProps) {
  const [price, setPrice] = useState<PsPrice | null>(null);
  // "Owned" = tracked in the pile as anything but a wishlist want. Match on
  // rawgId or normalized title so PSN imports (no rawgId) count too.
  const key = titleKey(title);
  const owned = useGameStore((s) =>
    s.games.some(
      (g) =>
        g.status !== "wishlist" &&
        ((rawgId != null && g.rawgId === rawgId) || titleKey(g.title) === key)
    )
  );

  useEffect(() => {
    if (owned) return;
    let alive = true;
    fetchPrice(title).then((p) => {
      if (alive) setPrice(p);
    });
    return () => {
      alive = false;
    };
  }, [title, owned]);

  if (owned || !price) return null;
  const discounted = !!price.discountText && price.discountedPrice !== price.basePrice;

  if (variant === "row") {
    return (
      <span className="inline-flex items-baseline gap-1.5 font-mono text-[11px] tabular-nums">
        {discounted && (
          <del className="text-[color:var(--ink-faint)]">{price.basePrice}</del>
        )}
        <span className={discounted ? "font-bold text-[color:var(--gold)]" : "text-[color:var(--ink-dim)]"}>
          {price.discountedPrice}
        </span>
        {discounted && (
          <span className="rounded-[5px] bg-[color:var(--gold)]/15 px-1 py-px text-[9.5px] font-bold tracking-[0.06em] text-[color:var(--gold)]">
            {price.discountText}
          </span>
        )}
      </span>
    );
  }

  return (
    <a
      href={price.url}
      target="_blank"
      rel="noreferrer"
      className="group/tag inline-flex items-center gap-3 rounded-[12px] border border-white/[0.1] bg-white/[0.04] py-2 pl-3.5 pr-4 transition-[border-color,background-color] hover:border-[color:var(--gold)]/50 hover:bg-[color:var(--gold)]/[0.06]"
      aria-label={`${price.discountedPrice} on the PlayStation Store`}
    >
      <span className="font-mono text-[9.5px] tracking-[0.18em] text-[color:var(--ink-dim)]">
        PS STORE
      </span>
      <span className="flex items-baseline gap-2 font-mono tabular-nums">
        {discounted && (
          <del className="text-[12px] text-[color:var(--ink-faint)]">{price.basePrice}</del>
        )}
        <span className={`text-[15px] font-bold ${discounted ? "text-[color:var(--gold)]" : "text-[color:var(--ink)]"}`}>
          {price.discountedPrice}
        </span>
      </span>
      {discounted && (
        <span className="rounded-[7px] bg-[color:var(--gold)] px-1.5 py-0.5 font-mono text-[10.5px] font-bold text-[#241A05]">
          {price.discountText}
        </span>
      )}
      {price.plus && (
        <span className="rounded-[7px] border border-[#E5B924]/40 px-1.5 py-0.5 font-mono text-[9px] font-bold tracking-[0.1em] text-[#E5B924]">
          PS PLUS
        </span>
      )}
    </a>
  );
}
