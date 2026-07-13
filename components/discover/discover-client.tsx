"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { AlertCircle, RefreshCw, Plus, Bookmark, X, ArrowRight, Check } from "lucide-react";
import type { BrowsePage, BrowseOrdering } from "@/lib/rawg";
import { BROWSE_ORDERINGS } from "@/lib/rawg";
import type { CatalogCard, Game } from "@/lib/types";
import { useGameStore, selectWishlist } from "@/store/game-store";
import { gameFromCatalog, findLibraryEntry } from "@/lib/game-factory";
import { generateCoverDataUri } from "@/lib/cover";
import { useToast } from "@/hooks/use-toast";
import { Toast } from "@/components/ui/toast";
import { CatalogGameCard } from "@/components/catalog/catalog-card";
import { PriceBadge } from "@/components/catalog/price-badge";

const GENRES = [
  { slug: "action", name: "Action" },
  { slug: "adventure", name: "Adventure" },
  { slug: "role-playing-games-rpg", name: "RPG" },
  { slug: "shooter", name: "Shooter" },
  { slug: "indie", name: "Indie" },
  { slug: "strategy", name: "Strategy" },
  { slug: "simulation", name: "Simulation" },
  { slug: "puzzle", name: "Puzzle" },
  { slug: "platformer", name: "Platformer" },
  { slug: "racing", name: "Racing" },
  { slug: "sports", name: "Sports" },
  { slug: "fighting", name: "Fighting" },
] as const;

const PLATFORMS = [
  { id: "1", name: "PC" },
  { id: "2", name: "PlayStation" },
  { id: "3", name: "Xbox" },
  { id: "7", name: "Nintendo" },
] as const;

interface DiscoverClientProps {
  trending: CatalogCard[];
  heroAbout: string | null;
}

export function DiscoverClient({ trending, heroAbout }: DiscoverClientProps) {
  const { toast, showToast } = useToast();
  const hero = trending[0] ?? null;
  const rest = trending.slice(1);

  return (
    <>
      <div className="pb-5 pt-7 text-[13px] tracking-[-0.005em] text-[color:var(--ink-dim)] max-[900px]:pt-4">
        The acquisitions floor. What&apos;s trending, your wishlist, and the whole catalog.
      </div>

      {hero && <TrendingHero card={hero} about={heroAbout} onAdded={showToast} />}

      {rest.length > 0 && (
        <section className="mt-9">
          <h2 className="mb-4 font-display text-[20px] font-bold tracking-[-0.02em]">
            Also trending
          </h2>
          <div className="flex snap-x gap-4 overflow-x-auto px-0.5 pb-4 pt-2">
            {rest.map((c) => (
              <div key={c.rawgId} className="w-[150px] shrink-0 snap-start">
                <CatalogGameCard card={c} onAdded={showToast} />
              </div>
            ))}
          </div>
        </section>
      )}

      <WishlistShelf onToast={showToast} />

      <CatalogBrowse onAdded={showToast} />

      <Toast text={toast.text} show={toast.show} />
    </>
  );
}

// ---------------------------------------------------------------------------
// Trending hero — the showcase plinth
// ---------------------------------------------------------------------------

function TrendingHero({
  card,
  about,
  onAdded,
}: {
  card: CatalogCard;
  about: string | null;
  onAdded: (msg: string) => void;
}) {
  const games = useGameStore((s) => s.games);
  const addGame = useGameStore((s) => s.addGame);
  const entry = useMemo(() => findLibraryEntry(games, card), [games, card]);

  const add = (status: "backlog" | "wishlist") => {
    if (entry) return;
    addGame(gameFromCatalog(card, status));
    onAdded(
      status === "wishlist" ? `"${card.title}" wishlisted` : `Added "${card.title}" to backlog`
    );
  };

  const metaBits = [
    card.year > 0 ? String(card.year) : null,
    ...card.genres.slice(0, 2),
    ...card.platforms.slice(0, 4),
  ].filter(Boolean) as string[];

  return (
    <motion.section
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.2, 0.8, 0.2, 1] }}
      className="relative flex min-h-[430px] items-end overflow-hidden rounded-[22px] border border-white/[0.09] bg-[color:var(--panel)]"
    >
      {card.cover && (
        // eslint-disable-next-line @next/next/no-img-element -- RAWG art, plain img app-wide
        <img src={card.cover} alt="" className="absolute inset-0 h-full w-full object-cover" />
      )}
      <div
        aria-hidden
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(76deg, rgba(10,11,13,0.94) 18%, rgba(10,11,13,0.55) 52%, rgba(10,11,13,0.12) 100%), linear-gradient(180deg, transparent 40%, rgba(10,11,13,0.72) 100%)",
        }}
      />

      <div className="relative max-w-[600px] px-[clamp(22px,4vw,44px)] pb-9 pt-24">
        <div className="flex items-center gap-2.5 font-mono text-[10px] tracking-[0.24em] text-[color:var(--ink-dim)]">
          <span
            className="h-[7px] w-[7px] rounded-full bg-[color:var(--ac)]"
            style={{ boxShadow: "0 0 10px color-mix(in srgb, var(--ac) 70%, transparent)" }}
          />
          TRENDING NOW
        </div>

        <h1
          className="mt-3 font-display font-bold leading-[0.98] tracking-[-0.03em]"
          style={{ fontSize: "clamp(34px, 4.5vw, 54px)" }}
        >
          {card.title}
        </h1>

        <div className="mt-3.5 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[11px] uppercase tracking-[0.08em] text-[color:var(--ink-dim)]">
          {metaBits.map((bit, i) => (
            <span key={`${bit}-${i}`} className="flex items-center gap-2">
              {i > 0 && <span className="opacity-30">/</span>}
              {bit}
            </span>
          ))}
        </div>

        {about && (
          <p className="mt-4 line-clamp-3 max-w-[54ch] text-[14px] leading-[1.65] text-[color:var(--ink-dim)]">
            {about}
          </p>
        )}

        <div className="mt-6 flex flex-wrap items-center gap-3">
          {entry ? (
            <span
              className={[
                "inline-flex items-center gap-2 rounded-full border px-3.5 py-2 font-mono text-[11px] tracking-[0.14em]",
                entry.status === "wishlist"
                  ? "border-[color:var(--gold)]/35 text-[color:var(--gold)]"
                  : "border-white/[0.14] text-[color:var(--ink-dim)]",
              ].join(" ")}
            >
              <Check size={12} strokeWidth={2.4} />
              {entry.status === "wishlist" ? "ON YOUR WISHLIST" : "IN YOUR PILE"}
            </span>
          ) : (
            <>
              <button
                onClick={() => add("backlog")}
                className="inline-flex items-center gap-2 rounded-[12px] border border-white/[0.14] bg-[color:var(--ac)] px-4.5 py-2.5 text-[13.5px] font-bold text-[color:var(--ac-ink)] transition-[filter,scale] hover:brightness-110 active:scale-[0.97]"
              >
                <Plus size={15} strokeWidth={2.2} /> Add to backlog
              </button>
              <button
                onClick={() => add("wishlist")}
                className="inline-flex items-center gap-2 rounded-[12px] border border-[color:var(--gold)]/40 px-4.5 py-2.5 text-[13.5px] font-semibold text-[color:var(--gold)] transition-[background-color,border-color,scale] hover:border-[color:var(--gold)]/70 hover:bg-[color:var(--gold)]/[0.08] active:scale-[0.97]"
              >
                <Bookmark size={14} strokeWidth={2.2} /> Wishlist
              </button>
            </>
          )}

          <Link
            href={`/game/${card.slug}`}
            className="inline-flex items-center gap-1.5 rounded-[12px] border border-white/[0.12] px-4 py-2.5 text-[13px] font-semibold text-[color:var(--ink-dim)] transition-[border-color,color,scale] hover:border-white/[0.2] hover:text-[color:var(--ink)] active:scale-[0.97]"
          >
            Details <ArrowRight size={14} strokeWidth={2.2} />
          </Link>

          {card.platforms.includes("playstation") && (
            <PriceBadge title={card.title} rawgId={card.rawgId} variant="hero" />
          )}
        </div>
      </div>
    </motion.section>
  );
}

// ---------------------------------------------------------------------------
// Wishlist shelf
// ---------------------------------------------------------------------------

function WishlistShelf({ onToast }: { onToast: (msg: string) => void }) {
  const games = useGameStore((s) => s.games);
  const updateGame = useGameStore((s) => s.updateGame);
  const deleteGame = useGameStore((s) => s.deleteGame);
  const wishlist = useMemo(() => selectWishlist(games), [games]);

  return (
    <section className="mt-10">
      <div className="mb-4 flex items-baseline justify-between">
        <h2 className="flex items-center gap-2.5 font-display text-[20px] font-bold tracking-[-0.02em]">
          <Bookmark size={16} strokeWidth={2.2} className="text-[color:var(--gold)]" />
          Your wishlist
        </h2>
        {wishlist.length > 0 && (
          <span className="font-mono text-[12px] tabular-nums text-[color:var(--ink-dim)]">
            {wishlist.length} {wishlist.length === 1 ? "title" : "titles"}
          </span>
        )}
      </div>

      {wishlist.length === 0 ? (
        <div className="rounded-[16px] border border-dashed border-[color:var(--gold)]/20 px-5 py-8 text-center">
          <p className="text-[13px] text-[color:var(--ink-dim)]">
            Nothing wishlisted yet. Use the bookmark on any game here and PS Store price drops
            show up with it.
          </p>
        </div>
      ) : (
        <div className="flex snap-x gap-4 overflow-x-auto px-0.5 pb-4 pt-2">
          {wishlist.map((g) => (
            <WishlistCard
              key={g.id}
              game={g}
              onMove={() => {
                updateGame({ ...g, status: "backlog" });
                onToast(`Moved "${g.title}" to backlog`);
              }}
              onRemove={() => {
                // A pure wishlist want is cheap to drop; one carrying play
                // history (e.g. bought + PSN-synced) gets a confirm first.
                const hasData =
                  g.playtime > 0 || g.platinum || g.score != null || !!g.note?.trim();
                if (hasData && !confirm(`Remove "${g.title}"? Its play data will be lost.`)) return;
                deleteGame(g.id);
                onToast(`Removed "${g.title}"`);
              }}
            />
          ))}
        </div>
      )}
    </section>
  );
}

function WishlistCard({
  game,
  onMove,
  onRemove,
}: {
  game: Game;
  onMove: () => void;
  onRemove: () => void;
}) {
  const [coverSrc, setCoverSrc] = useState(
    game.cover ?? generateCoverDataUri(game.key, game.title)
  );
  const coverInner = (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element -- sr-only probe for background-image load failure */}
      <img
        src={coverSrc}
        alt=""
        className="sr-only"
        onError={() => setCoverSrc(generateCoverDataUri(game.key, game.title))}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/35 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
    </>
  );

  const coverClass =
    "relative block aspect-[3/4] overflow-hidden rounded-[10px] border border-[color:var(--gold)]/20 bg-[color:var(--raised)] bg-cover bg-center transition-[translate,border-color,box-shadow] duration-250 ease-[cubic-bezier(.2,.8,.2,1)] group-hover:border-[color:var(--gold)]/45 group-hover:-translate-y-1 group-hover:shadow-[0_20px_40px_-16px_rgba(0,0,0,0.6)]";

  return (
    <div className="group flex w-[150px] shrink-0 snap-start flex-col">
      {/* Remove button is a sibling overlay, never nested inside the cover link. */}
      <div className="relative">
        {game.slug ? (
          <Link
            href={`/game/${game.slug}`}
            aria-label={game.title}
            className={coverClass}
            style={{ backgroundImage: `url("${coverSrc}")` }}
          >
            {coverInner}
          </Link>
        ) : (
          <div className={coverClass} style={{ backgroundImage: `url("${coverSrc}")` }}>
            {coverInner}
          </div>
        )}
        <button
          onClick={onRemove}
          aria-label={`Remove ${game.title} from wishlist`}
          title="Remove"
          className="absolute right-1.5 top-1.5 z-[1] grid h-[22px] w-[22px] place-items-center rounded-full bg-black/55 text-[color:var(--ink-dim)] opacity-0 transition-[opacity,color,scale] hover:text-[color:var(--danger)] focus-visible:opacity-100 active:scale-[0.9] group-hover:opacity-100 group-focus-within:opacity-100 pointer-coarse:opacity-100"
        >
          <X size={12} strokeWidth={2.4} />
        </button>
      </div>

      <div className="mt-2.5 flex flex-col gap-1.5 px-0.5">
        <div className="line-clamp-2 font-display text-[14px] font-semibold leading-[1.2] tracking-[-0.015em]">
          {game.title}
        </div>
        <PriceBadge title={game.title} />
        <button
          onClick={onMove}
          className="mt-0.5 inline-flex w-fit items-center gap-1.5 rounded-[8px] border border-white/[0.08] px-2 py-1 text-[10.5px] font-semibold text-[color:var(--ink-dim)] transition-[border-color,color,scale] hover:border-white/[0.16] hover:text-[color:var(--ink)] active:scale-[0.96]"
        >
          <Plus size={11} strokeWidth={2.4} /> To backlog
        </button>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Catalog browse — the whole RAWG catalog, filtered + infinite scroll
// ---------------------------------------------------------------------------

type BrowseState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; cards: CatalogCard[]; count: number; hasNext: boolean; loadingMore: boolean };

function CatalogBrowse({ onAdded }: { onAdded: (msg: string) => void }) {
  const search = useGameStore((s) => s.search);
  const [debounced, setDebounced] = useState(search);
  const [genre, setGenre] = useState<string | null>(null);
  const [platform, setPlatform] = useState<string | null>(null);
  const [ordering, setOrdering] = useState<BrowseOrdering>("-added");
  const [refreshKey, setRefreshKey] = useState(0);
  const [state, setState] = useState<BrowseState>({ status: "loading" });
  const pageRef = useRef(1);
  const reqRef = useRef(0);
  const sentinelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const t = setTimeout(() => setDebounced(search), 300);
    return () => clearTimeout(t);
  }, [search]);

  const buildUrl = useCallback(
    (page: number) => {
      const qs = new URLSearchParams({ page: String(page), ordering });
      if (debounced.trim()) qs.set("q", debounced.trim());
      if (genre) qs.set("genre", genre);
      if (platform) qs.set("platform", platform);
      return `/api/games/browse?${qs}`;
    },
    [debounced, genre, platform, ordering]
  );

  // First page — refetch whenever the query changes; drop stale responses.
  useEffect(() => {
    const req = ++reqRef.current;
    pageRef.current = 1;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- synchronizes with the catalog API
    setState({ status: "loading" });
    fetch(buildUrl(1))
      .then(async (res) => {
        const data = (await res.json()) as BrowsePage & { error?: string };
        if (req !== reqRef.current) return;
        if (!res.ok || data.error) {
          setState({ status: "error", message: data.error ?? "The catalog is unavailable. Try again." });
        } else {
          setState({
            status: "ready",
            cards: data.results,
            count: data.count,
            hasNext: data.hasNext,
            loadingMore: false,
          });
        }
      })
      .catch(() => {
        if (req === reqRef.current) {
          setState({ status: "error", message: "The catalog is unavailable. Check your connection." });
        }
      });
  }, [buildUrl, refreshKey]);

  const loadMore = useCallback(() => {
    setState((s) => {
      if (s.status !== "ready" || !s.hasNext || s.loadingMore) return s;
      const req = reqRef.current;
      const nextPage = pageRef.current + 1;
      fetch(buildUrl(nextPage))
        .then(async (res) => {
          const data = (await res.json()) as BrowsePage & { error?: string };
          if (req !== reqRef.current) return;
          setState((cur) => {
            if (cur.status !== "ready") return cur;
            if (!res.ok || data.error) return { ...cur, loadingMore: false, hasNext: false };
            pageRef.current = nextPage;
            const seen = new Set(cur.cards.map((c) => c.rawgId));
            return {
              ...cur,
              cards: [...cur.cards, ...data.results.filter((c) => !seen.has(c.rawgId))],
              hasNext: data.hasNext,
              loadingMore: false,
            };
          });
        })
        .catch(() => {
          if (req === reqRef.current) {
            setState((cur) => (cur.status === "ready" ? { ...cur, loadingMore: false } : cur));
          }
        });
      return { ...s, loadingMore: true };
    });
  }, [buildUrl]);

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) loadMore();
      },
      { rootMargin: "600px 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [loadMore]);

  const searching = !!debounced.trim();

  return (
    <section className="mt-10">
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 className="font-display text-[20px] font-bold tracking-[-0.02em]">
          {searching ? `Searching "${debounced.trim()}"` : "The catalog"}
        </h2>
        <div className="flex items-baseline gap-3">
          {state.status === "ready" && (
            <span className="font-mono text-[12px] tabular-nums text-[color:var(--ink-dim)]">
              {state.count.toLocaleString("en-US")} {state.count === 1 ? "title" : "titles"}
            </span>
          )}
          {/* ToS-required attribution — kept in the header so it's always visible
              above the infinite-scroll feed. */}
          <a
            href="https://rawg.io"
            target="_blank"
            rel="noreferrer"
            className="font-mono text-[9.5px] tracking-[0.14em] text-[color:var(--ink-faint)] transition-colors hover:text-[color:var(--ink-dim)]"
          >
            DATA BY RAWG
          </a>
        </div>
      </div>

      <div className="mb-5 flex flex-col gap-2.5">
        {!searching && (
          <ChipRow
            label="ORDER"
            options={Object.entries(BROWSE_ORDERINGS).map(([value, name]) => ({ value, name }))}
            value={ordering}
            onChange={(v) => setOrdering((v as BrowseOrdering) ?? "-added")}
            clearable={false}
          />
        )}
        <ChipRow
          label="PLATFORM"
          options={PLATFORMS.map((p) => ({ value: p.id, name: p.name }))}
          value={platform}
          onChange={setPlatform}
        />
        <ChipRow
          label="GENRE"
          options={GENRES.map((g) => ({ value: g.slug, name: g.name }))}
          value={genre}
          onChange={setGenre}
        />
      </div>

      {state.status === "loading" && <SkeletonGrid />}

      {state.status === "error" && (
        <div className="rounded-[20px] border border-dashed border-[color:var(--danger)]/30 bg-[color:var(--danger)]/[0.04] px-5 py-16 text-center">
          <AlertCircle size={28} className="mx-auto mb-3 text-[color:var(--danger)]" />
          <p className="mb-4 text-[13px] text-[color:var(--ink-dim)]">{state.message}</p>
          <button
            onClick={() => setRefreshKey((k) => k + 1)}
            className="inline-flex items-center gap-2 rounded-lg border border-white/[0.08] px-3 py-1.5 text-[12px] font-semibold text-[color:var(--ink-dim)] transition-[border-color,color,scale] hover:border-white/[0.14] hover:text-[color:var(--ink)] active:scale-[0.97]"
          >
            <RefreshCw size={12} /> Retry
          </button>
        </div>
      )}

      {state.status === "ready" && state.cards.length === 0 && (
        <div className="rounded-[20px] border border-dashed border-white/[0.08] px-5 py-20 text-center">
          <p className="text-[13px] text-[color:var(--ink-dim)]">
            {searching
              ? `No games found for "${debounced.trim()}". Try another spelling.`
              : "No games match these filters. Clear one and try again."}
          </p>
        </div>
      )}

      {state.status === "ready" && state.cards.length > 0 && (
        <>
          <div className="grid grid-cols-5 gap-6 max-[1200px]:grid-cols-4 max-[1200px]:gap-5 max-[900px]:grid-cols-3 max-[900px]:gap-4 max-[640px]:grid-cols-2 max-[640px]:gap-3.5">
            {state.cards.map((c) => (
              <CatalogGameCard key={c.rawgId} card={c} onAdded={onAdded} />
            ))}
          </div>
          <div ref={sentinelRef} aria-hidden className="h-px" />
          {state.loadingMore && (
            <div className="py-6 text-center font-mono text-[11px] tracking-[0.18em] text-[color:var(--ink-faint)]">
              LOADING MORE
            </div>
          )}
        </>
      )}
    </section>
  );
}

function ChipRow({
  label,
  options,
  value,
  onChange,
  clearable = true,
}: {
  label: string;
  options: { value: string; name: string }[];
  value: string | null;
  onChange: (v: string | null) => void;
  clearable?: boolean;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="w-[72px] shrink-0 font-mono text-[9.5px] tracking-[0.2em] text-[color:var(--ink-faint)]">
        {label}
      </span>
      {clearable && (
        <Chip active={value == null} onClick={() => onChange(null)}>
          All
        </Chip>
      )}
      {options.map((o) => (
        <Chip
          key={o.value}
          active={value === o.value}
          onClick={() => onChange(clearable && value === o.value ? null : o.value)}
        >
          {o.name}
        </Chip>
      ))}
    </div>
  );
}

function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      aria-pressed={active}
      className={[
        "inline-flex items-center rounded-full border px-3 py-[5px] text-[12px] transition-[background-color,border-color,color,scale] active:scale-[0.97]",
        active
          ? "border-transparent bg-[color:var(--ac)] font-bold text-[color:var(--ac-ink)]"
          : "border-white/[0.1] bg-white/[0.03] font-medium text-[color:var(--ink-dim)] hover:text-[color:var(--ink)]",
      ].join(" ")}
    >
      {children}
    </button>
  );
}

function SkeletonGrid() {
  return (
    <div className="grid grid-cols-5 gap-6 max-[1200px]:grid-cols-4 max-[1200px]:gap-5 max-[900px]:grid-cols-3 max-[900px]:gap-4 max-[640px]:grid-cols-2 max-[640px]:gap-3.5">
      {Array.from({ length: 10 }).map((_, i) => (
        <div key={i} className="flex flex-col">
          <div className="aspect-[3/4] animate-pulse rounded-[10px] bg-[color:var(--panel)]" />
          <div className="mt-3 h-3.5 w-3/4 animate-pulse rounded bg-[color:var(--panel)]" />
          <div className="mt-2 h-3 w-1/3 animate-pulse rounded bg-[color:var(--panel)]" />
        </div>
      ))}
    </div>
  );
}
