import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { CatalogCard } from "@/lib/types";
import {
  getGame,
  getScreenshots,
  getAdditions,
  getGameSeries,
  getStoreLinks,
  getRelated,
} from "@/lib/rawg";
import { CatalogGameCard } from "@/components/catalog/catalog-card";
import { CatalogActions } from "@/components/catalog/catalog-actions";
import { PriceBadge } from "@/components/catalog/price-badge";
import { ReadMore } from "@/components/catalog/read-more";

interface GamePageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: GamePageProps): Promise<Metadata> {
  const { slug } = await params;
  const res = await getGame(slug).catch(() => null);
  return { title: res?.detail.title ?? "Game" };
}

const compact = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 });

const releaseLabel = (released: string | null, year: number) => {
  if (!released) return year > 0 ? String(year) : "TBA";
  return new Date(released).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

export default async function GamePage({ params }: GamePageProps) {
  const { slug } = await params;
  const res = await getGame(slug);
  if (!res) notFound();
  const { detail, genreSlugs, tagSlugs } = res;

  const [screenshots, additions, series, storeLinks] = await Promise.all([
    getScreenshots(detail.rawgId).catch(() => [] as string[]),
    getAdditions(detail.rawgId).catch(() => ({ dlc: [], editions: [] })),
    getGameSeries(detail.rawgId).catch(() => [] as CatalogCard[]),
    getStoreLinks(detail.rawgId).catch(() => [] as { store: string; url: string }[]),
  ]);
  // Series games are excluded so "more like this" doesn't repeat the shelf above.
  const related = await getRelated(genreSlugs, tagSlugs, [
    detail.rawgId,
    ...series.map((s) => s.rawgId),
  ]).catch(() => [] as CatalogCard[]);

  const metaBits = [
    releaseLabel(detail.released, detail.year),
    detail.developers.slice(0, 2).join(", ") || null,
    detail.esrb,
  ].filter(Boolean);

  const shelfStats = [
    { label: "OWNED", value: detail.shelves.owned },
    { label: "BEATEN", value: detail.shelves.beaten },
    { label: "PLAYING", value: detail.shelves.playing },
    { label: "WANT", value: detail.shelves.toplay },
  ].filter((s) => s.value > 0);

  const onPlayStation = detail.platforms.includes("playstation");

  return (
    <article className="pt-7 max-[900px]:pt-4">
      {/* Backdrop banner */}
      <header className="relative flex min-h-[340px] items-end overflow-hidden rounded-[22px] border border-white/[0.09] bg-[color:var(--panel)]">
        {detail.backdrop && (
          // eslint-disable-next-line @next/next/no-img-element -- RAWG art, plain img app-wide
          <img
            src={detail.backdrop}
            alt=""
            className="absolute inset-0 h-full w-full object-cover"
          />
        )}
        <div
          aria-hidden
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(10,11,13,0.25) 0%, rgba(10,11,13,0.55) 55%, rgba(10,11,13,0.92) 100%)",
          }}
        />
        <div className="relative w-full px-[clamp(22px,4vw,44px)] pb-8 pt-28">
          <div className="font-mono text-[10px] tracking-[0.22em] text-[color:var(--ink-dim)]">
            THE CATALOG
          </div>
          <h1
            className="mt-2 max-w-[18ch] font-display font-bold leading-[0.98] tracking-[-0.03em]"
            style={{ fontSize: "clamp(34px, 5vw, 58px)" }}
          >
            {detail.title}
          </h1>
          <div className="mt-3.5 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[11.5px] tracking-[0.07em] text-[color:var(--ink-dim)]">
            {metaBits.map((bit, i) => (
              <span key={i} className="flex items-center gap-2">
                {i > 0 && <span className="opacity-30">/</span>}
                <span className="uppercase">{bit}</span>
              </span>
            ))}
          </div>
        </div>
      </header>

      <div className="mt-8 grid grid-cols-[256px_minmax(0,1fr)] gap-10 max-[900px]:grid-cols-1 max-[900px]:gap-7">
        {/* Left rail */}
        <aside className="flex flex-col gap-5">
          {detail.cover && (
            <div className="relative aspect-[3/4] overflow-hidden rounded-[14px] border border-white/[0.12] max-[900px]:hidden">
              {/* eslint-disable-next-line @next/next/no-img-element -- RAWG art, plain img app-wide */}
              <img src={detail.cover} alt={detail.title} className="h-full w-full object-cover" />
              <div
                className="pointer-events-none absolute"
                style={{
                  top: "-20%",
                  bottom: "-20%",
                  left: 0,
                  width: "36%",
                  background:
                    "linear-gradient(105deg,transparent,rgba(255,255,255,.1),transparent)",
                  animation: "vSweep 7s ease-in-out infinite",
                }}
              />
            </div>
          )}

          {onPlayStation && <PriceBadge title={detail.title} rawgId={detail.rawgId} variant="hero" />}

          {(detail.rating > 0 || detail.metacritic != null) && (
            <div className="flex flex-col gap-2.5 rounded-[14px] border border-white/[0.07] bg-white/[0.03] px-4 py-3.5">
              {detail.rating > 0 && (
                <div className="flex items-baseline justify-between">
                  <span className="font-mono text-[15px] font-bold text-[color:var(--gold)]">
                    ★ {detail.rating.toFixed(1)}
                  </span>
                  <span className="font-mono text-[10.5px] tabular-nums text-[color:var(--ink-faint)]">
                    {compact.format(detail.ratingsCount)} RATINGS
                  </span>
                </div>
              )}
              {detail.metacritic != null && (
                <div className="flex items-baseline justify-between">
                  <span className="font-mono text-[15px] font-bold text-[color:var(--ink)]">
                    {detail.metacritic}
                  </span>
                  <span className="font-mono text-[10.5px] text-[color:var(--ink-faint)]">
                    METACRITIC
                  </span>
                </div>
              )}
            </div>
          )}

          {storeLinks.length > 0 && (
            <div>
              <div className="mb-2.5 font-mono text-[10px] tracking-[0.22em] text-[color:var(--ink-dim)]">
                WHERE TO BUY
              </div>
              <div className="flex flex-wrap gap-2">
                {storeLinks.map((s) => (
                  <a
                    key={s.url}
                    href={s.url}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-full border border-white/[0.1] bg-white/[0.04] px-3 py-1.5 text-[12px] font-medium text-[color:var(--ink-dim)] transition-[border-color,color] hover:border-white/[0.2] hover:text-[color:var(--ink)]"
                  >
                    {s.store}
                  </a>
                ))}
              </div>
            </div>
          )}

          <a
            href="https://rawg.io"
            target="_blank"
            rel="noreferrer"
            className="font-mono text-[9.5px] tracking-[0.14em] text-[color:var(--ink-faint)] transition-colors hover:text-[color:var(--ink-dim)]"
          >
            CATALOG DATA BY RAWG
          </a>
        </aside>

        {/* Main column */}
        <div className="min-w-0">
          <CatalogActions card={detail} />

          {(detail.genres.length > 0 || detail.platforms.length > 0) && (
            <div className="mt-5 flex flex-wrap gap-2">
              {detail.genres.map((g) => (
                <span
                  key={g}
                  className="rounded-full border border-white/[0.09] px-3 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-[color:var(--ink-dim)]"
                >
                  {g}
                </span>
              ))}
              {detail.platforms.map((p) => (
                <span
                  key={p}
                  className="rounded-full border border-[color:var(--ac)]/25 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-[color:var(--ac)]"
                >
                  {p}
                </span>
              ))}
            </div>
          )}

          {detail.description && (
            <section className="mt-7">
              <SectionLabel>ABOUT</SectionLabel>
              <ReadMore text={detail.description} />
            </section>
          )}

          {shelfStats.length > 0 && (
            <section className="mt-7 flex flex-wrap gap-x-8 gap-y-3 rounded-[14px] border border-white/[0.07] bg-white/[0.03] px-5 py-4">
              {shelfStats.map((s) => (
                <div key={s.label} className="flex items-baseline gap-2 font-mono">
                  <span className="text-[16px] font-bold tabular-nums text-[color:var(--ink)]">
                    {compact.format(s.value)}
                  </span>
                  <span className="text-[9.5px] tracking-[0.18em] text-[color:var(--ink-faint)]">
                    {s.label}
                  </span>
                </div>
              ))}
              <div className="ml-auto self-center font-mono text-[9px] tracking-[0.14em] text-[color:var(--ink-faint)]">
                RAWG COMMUNITY
              </div>
            </section>
          )}

          {screenshots.length > 0 && (
            <section className="mt-9">
              <SectionLabel>SCREENSHOTS</SectionLabel>
              <div className="flex snap-x gap-3.5 overflow-x-auto pb-2">
                {screenshots.map((src, i) => (
                  // eslint-disable-next-line @next/next/no-img-element -- RAWG art, plain img app-wide
                  <img
                    key={src}
                    src={src}
                    alt={`${detail.title} screenshot ${i + 1}`}
                    loading="lazy"
                    className="h-[150px] shrink-0 snap-start rounded-[10px] border border-white/[0.08] object-cover"
                  />
                ))}
              </div>
            </section>
          )}

          <Shelf title="EDITIONS" cards={additions.editions} />
          <Shelf title="DLC & EXPANSIONS" cards={additions.dlc} />
          <Shelf title="MORE IN THIS SERIES" cards={series} />
          <Shelf title="MORE LIKE THIS" cards={related} />
        </div>
      </div>
    </article>
  );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="mb-3 font-mono text-[10px] tracking-[0.22em] text-[color:var(--ink-dim)]">
      {children}
    </h2>
  );
}

function Shelf({ title, cards }: { title: string; cards: CatalogCard[] }) {
  if (cards.length === 0) return null;
  return (
    <section className="mt-9">
      <SectionLabel>{title}</SectionLabel>
      <div className="flex snap-x gap-4 overflow-x-auto px-0.5 pb-4 pt-2">
        {cards.map((c) => (
          <div key={c.rawgId} className="w-[150px] shrink-0 snap-start">
            <CatalogGameCard card={c} plain />
          </div>
        ))}
      </div>
    </section>
  );
}
