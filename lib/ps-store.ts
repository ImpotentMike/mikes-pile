import type { PsPrice } from "./types";

// Unofficial PS Store GraphQL (the same API store.playstation.com runs on).
// No auth, but the persisted-query hash is registered by Sony's own client and
// can rotate without notice — overridable via env so a rotation is a config
// change. Refresh source: DevTools on store.playstation.com, or
// github.com/mrt1m/playstation-store-api (OperationSha256Enum).
const ENDPOINT = "https://web.np.playstation.com/api/graphql/v1/op";
const SEARCH_HASH =
  process.env.PS_STORE_SEARCH_HASH ??
  "d77d9a513595db8d75fc26019f01066d54c8d0de035a77a559bd687fa1010418";
const LOCALE = process.env.PS_STORE_LOCALE ?? "en-MY";

const PRICE_TTL = 14400; // 4h; PSN sale waves flip a couple of times a week

interface SkuPrice {
  basePrice: string;
  discountedPrice: string;
  discountText: string | null;
  serviceBranding?: string[];
  upsellServiceBranding?: string[];
}

interface SearchResult {
  __typename: "Product" | "Concept";
  id: string;
  name?: string;
  storeDisplayClassification?: string;
  platforms?: string[];
  price?: SkuPrice | null;
}

/** Strip trademark glyphs, language-list parentheticals, and punctuation. */
const normalize = (s: string) =>
  s
    .toLowerCase()
    .replace(/\(.*?\)/g, " ")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .replace(/\s+/g, " ")
    .trim();

/** PSN price strings use non-breaking spaces ("RM 299.00"). */
const cleanMoney = (s: string) => s.replace(/ /g, " ");

/**
 * Search the PS Store by title and return the best-matching full game's
 * price. Null when nothing matches confidently — callers must treat price as
 * a progressive enhancement and render nothing.
 */
export async function findPsPrice(title: string): Promise<PsPrice | null> {
  const [languageCode, countryCode] = LOCALE.split("-");
  const qs = new URLSearchParams({
    operationName: "getSearchResults",
    variables: JSON.stringify({
      searchTerm: title,
      pageSize: 20,
      pageOffset: 0,
      countryCode,
      languageCode,
    }),
    extensions: JSON.stringify({
      persistedQuery: { version: 1, sha256Hash: SEARCH_HASH },
    }),
  });

  const res = await fetch(`${ENDPOINT}?${qs}`, {
    headers: {
      "content-type": "application/json",
      "x-psn-store-locale-override": LOCALE,
      origin: "https://store.playstation.com",
      "user-agent":
        "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36",
    },
    next: { revalidate: PRICE_TTL },
  });
  if (!res.ok) throw new Error(`PS Store responded with ${res.status}`);

  const data = (await res.json()) as {
    data?: { universalSearch?: { results?: SearchResult[] } };
    errors?: unknown[];
  };
  if (data.errors?.length) throw new Error("PS Store query rejected");

  const products = (data.data?.universalSearch?.results ?? []).filter(
    (r): r is SearchResult & { name: string; price: SkuPrice } =>
      r.__typename === "Product" &&
      r.storeDisplayClassification === "FULL_GAME" &&
      !!r.name &&
      !!r.price
  );

  const want = normalize(title);
  if (!want) return null;

  const score = (p: { name: string }) => {
    const got = normalize(p.name);
    if (got === want) return 3;
    if (got.startsWith(want) || want.startsWith(got)) return 2;
    if (got.includes(want)) return 1;
    return 0;
  };

  // Results arrive relevance-ordered; keep that order among equal scores.
  let best: (SearchResult & { name: string; price: SkuPrice }) | null = null;
  let bestScore = 0;
  for (const p of products) {
    const s = score(p);
    if (s > bestScore) {
      best = p;
      bestScore = s;
    }
  }
  if (!best) return null;

  const branding = [
    ...(best.price.serviceBranding ?? []),
    ...(best.price.upsellServiceBranding ?? []),
  ];

  return {
    productId: best.id,
    name: cleanMoney(best.name),
    basePrice: cleanMoney(best.price.basePrice),
    discountedPrice: cleanMoney(best.price.discountedPrice),
    discountText: best.price.discountText ?? null,
    plus: branding.includes("PS_PLUS"),
    url: `https://store.playstation.com/${LOCALE.toLowerCase()}/product/${best.id}`,
  };
}
