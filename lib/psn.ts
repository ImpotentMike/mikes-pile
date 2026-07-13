import {
  exchangeNpssoForCode,
  exchangeCodeForAccessToken,
  exchangeNpssoForAccessCode,
  exchangeAccessCodeForAuthTokens,
  getProfileFromUserName,
  getUserPlayedGames,
  getUserTitles,
} from "psn-api";
import type {
  Game,
  PsnTitle,
  PsnSyncPatch,
  PsnDiscoveredTitle,
  PsnSyncResponse,
} from "./types";

// ---------- Shared helpers ----------

function isoDurationToMinutes(d?: string): number {
  if (!d) return 0;
  const m = /^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/.exec(d);
  if (!m) return 0;
  const [, h, mins, s] = m;
  return Number(h ?? 0) * 60 + Number(mins ?? 0) + Math.round(Number(s ?? 0) / 60);
}

function parsePlayDurationHours(iso: string | undefined): number {
  if (!iso) return 0;
  const m = /^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/.exec(iso);
  if (!m) return 0;
  return parseInt(m[1] ?? "0", 10);
}

function normalizeForMatch(title: string): string {
  return title
    .toLowerCase()
    .replace(/[®™©]/g, "")
    .replace(/[^a-z0-9]+/g, "");
}

// ---------- Library search (cached auth + accountId) ----------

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

// ---------- Sync / reconciliation ----------

async function authenticate() {
  const npsso = process.env.NPSSO;
  if (!npsso) throw new Error("NPSSO is not set");
  const accessCode = await exchangeNpssoForAccessCode(npsso);
  return exchangeAccessCodeForAuthTokens(accessCode);
}

export async function runPsnSync(games: Game[]): Promise<PsnSyncResponse> {
  const auth = await authenticate();

  const [played, trophies] = await Promise.all([
    getUserPlayedGames(auth, "me", { limit: 200, offset: 0 }),
    getUserTitles(auth, "me", { limit: 800, offset: 0 }),
  ]);

  // Wishlist entries are wants, not owned copies — don't match PSN titles onto
  // them (that would patch playtime/platinum onto a still-"wishlist" game and
  // hide the real played title from discovery). Let them surface as discovered.
  const pileByKey = new Map<string, Game>();
  for (const g of games) {
    if (g.status === "wishlist") continue;
    pileByKey.set(normalizeForMatch(g.title), g);
  }

  type Merged = {
    title: string;
    iconUrl: string | null;
    playtime: number;
    firstPlayed: string | null;
    lastPlayed: string | null;
    platinum: boolean;
    progress: number;
    progressUpdatedAt: string | null;
    npCommunicationId: string | null;
  };
  const psnByKey = new Map<string, Merged>();

  for (const t of played.titles ?? []) {
    const key = normalizeForMatch(t.name);
    psnByKey.set(key, {
      title: t.name,
      iconUrl: t.imageUrl ?? null,
      playtime: parsePlayDurationHours(t.playDuration),
      firstPlayed: t.firstPlayedDateTime ?? null,
      lastPlayed: t.lastPlayedDateTime ?? null,
      platinum: false,
      progress: 0,
      progressUpdatedAt: null,
      npCommunicationId: null,
    });
  }

  for (const tt of trophies.trophyTitles ?? []) {
    const key = normalizeForMatch(tt.trophyTitleName);
    const existing = psnByKey.get(key);
    const hasPlat = (tt.earnedTrophies?.platinum ?? 0) >= 1;
    if (existing) {
      existing.platinum = hasPlat;
      existing.progress = tt.progress ?? 0;
      existing.progressUpdatedAt = tt.lastUpdatedDateTime ?? null;
      existing.npCommunicationId = tt.npCommunicationId;
    } else {
      psnByKey.set(key, {
        title: tt.trophyTitleName,
        iconUrl: tt.trophyTitleIconUrl ?? null,
        playtime: 0,
        firstPlayed: null,
        lastPlayed: tt.lastUpdatedDateTime ?? null,
        platinum: hasPlat,
        progress: tt.progress ?? 0,
        progressUpdatedAt: tt.lastUpdatedDateTime ?? null,
        npCommunicationId: tt.npCommunicationId,
      });
    }
  }

  const updates: PsnSyncPatch[] = [];
  const discovered: PsnDiscoveredTitle[] = [];

  for (const [key, psn] of psnByKey) {
    const game = pileByKey.get(key);
    if (!game) {
      discovered.push({
        npCommunicationId: psn.npCommunicationId,
        title: psn.title,
        iconUrl: psn.iconUrl,
        platinum: psn.platinum,
        playtime: psn.playtime,
        firstPlayed: psn.firstPlayed,
        lastPlayed: psn.lastPlayed,
        progress: psn.progress,
      });
      continue;
    }

    const changes: PsnSyncPatch["changes"] = {};
    if (psn.platinum !== game.platinum) changes.platinum = psn.platinum;
    // Backfill the platinum date whenever it's earned but missing (covers both
    // newly-earned plats and older ones from before platinumDate existed).
    if (psn.platinum && !game.platinumDate && psn.progressUpdatedAt) {
      changes.platinumDate = psn.progressUpdatedAt.slice(0, 10);
    }
    if (psn.progress !== (game.platProgress ?? 0)) changes.platProgress = psn.progress;
    if (psn.playtime > game.playtime) changes.playtime = psn.playtime;
    if (psn.firstPlayed && !game.started) {
      changes.started = psn.firstPlayed.slice(0, 10);
    }
    if (psn.progress === 100 && !game.completed && psn.progressUpdatedAt) {
      changes.completed = psn.progressUpdatedAt.slice(0, 10);
    }
    if (Object.keys(changes).length > 0) {
      updates.push({ id: game.id, changes });
    }
  }

  discovered.sort((a, b) => (b.lastPlayed ?? "").localeCompare(a.lastPlayed ?? ""));

  return { updates, discovered, syncedAt: new Date().toISOString() };
}
