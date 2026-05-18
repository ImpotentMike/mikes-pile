import {
  exchangeNpssoForCode,
  exchangeCodeForAccessToken,
  getProfileFromUserName,
  getUserPlayedGames,
} from "psn-api";
import type { PsnTitle } from "./types";

interface CachedAuth {
  accessToken: string;
  expiresAt: number;
  accountId: string;
}

let cache: CachedAuth | null = null;

async function getAuth(): Promise<CachedAuth> {
  const npsso = process.env.NPSSO;
  if (!npsso) throw new Error("NPSSO is not set");

  if (cache && Date.now() < cache.expiresAt - 60_000) return cache;

  const code = await exchangeNpssoForCode(npsso);
  const tokens = await exchangeCodeForAccessToken(code);
  const profile = await getProfileFromUserName(
    { accessToken: tokens.accessToken },
    "me",
  );

  cache = {
    accessToken: tokens.accessToken,
    expiresAt: Date.now() + tokens.expiresIn * 1000,
    accountId: profile.profile.accountId,
  };
  return cache;
}

function isoDurationToMinutes(d?: string): number {
  if (!d) return 0;
  const m = /^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/.exec(d);
  if (!m) return 0;
  const [, h, mins, s] = m;
  return Number(h ?? 0) * 60 + Number(mins ?? 0) + Math.round(Number(s ?? 0) / 60);
}

export async function getPsnLibrary(): Promise<PsnTitle[]> {
  const auth = await getAuth();
  const out: PsnTitle[] = [];
  const limit = 200;
  let offset = 0;

  while (offset < 1000) {
    const res = await getUserPlayedGames(
      { accessToken: auth.accessToken },
      auth.accountId,
      { limit, offset },
    );
    const titles = res.titles ?? [];
    if (!titles.length) break;

    for (const t of titles) {
      out.push({
        conceptId: t.concept.id,
        titleId: t.titleId,
        title: t.name,
        year: t.firstPlayedDateTime ? new Date(t.firstPlayedDateTime).getFullYear() : 0,
        cover: t.imageUrl ?? null,
        playMinutes: isoDurationToMinutes(t.playDuration),
        lastPlayed: t.lastPlayedDateTime ?? null,
        category: t.category,
      });
    }

    if (titles.length < limit) break;
    offset += limit;
  }

  return out;
}
