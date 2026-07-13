import type { CatalogCard } from "@/lib/types";
import { getTrending, getGame } from "@/lib/rawg";
import { DiscoverClient } from "@/components/discover/discover-client";

export const metadata = {
  title: "General",
};

/** First paragraph of the hero's description, kept small for the payload. */
const blurb = (text: string): string => {
  const para = text.split(/\n\s*\n/)[0] ?? text;
  return para.length > 480 ? `${para.slice(0, 480).trimEnd()}…` : para;
};

export default async function GeneralPage() {
  // Trending is garnish on top of browse: if RAWG is down, the page still
  // renders and the client-side catalog section reports its own error.
  let trending: CatalogCard[] = [];
  try {
    trending = await getTrending(13);
  } catch {
    trending = [];
  }

  const hero = trending[0] ?? null;
  let heroAbout: string | null = null;
  if (hero) {
    const res = await getGame(hero.slug).catch(() => null);
    heroAbout = res?.detail.description ? blurb(res.detail.description) : null;
  }

  return <DiscoverClient trending={trending} heroAbout={heroAbout} />;
}
