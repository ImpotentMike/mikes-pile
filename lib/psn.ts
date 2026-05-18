import {
  exchangeNpssoForAccessCode,
  exchangeAccessCodeForAuthTokens,
  getUserTitles,
  getUserPlayedGames,
} from "psn-api";
import type { Game, PsnSyncPatch, PsnDiscoveredTitle, PsnSyncResponse } from "./types";

// ISO 8601 duration → integer hours. "PT228H56M33S" → 228. "PT5M" → 0.
function parsePlayDurationHours(iso: string | undefined): number {
  if (!iso) return 0;
  const m = /^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/.exec(iso);
  if (!m) return 0;
  return parseInt(m[1] ?? "0", 10);
}

// Strict normalizer for matching PSN titles to pile titles.
// Strips trademark symbols, punctuation, whitespace; lowercases.
function normalizeForMatch(title: string): string {
  return title
    .toLowerCase()
    .replace(/[®™©]/g, "")
    .replace(/[^a-z0-9]+/g, "");
}

async function authenticate() {
  const npsso = process.env.NPSSO;
  if (!npsso) throw new Error("NPSSO is not set");
  const accessCode = await exchangeNpssoForAccessCode(npsso);
  return exchangeAccessCodeForAuthTokens(accessCode);
}

export async function runPsnSync(games: Game[]): Promise<PsnSyncResponse> {
  const auth = await authenticate();

  // Pull both lists in parallel — playedGames has playtime/dates, trophyTitles has platinum/progress.
  const [played, trophies] = await Promise.all([
    getUserPlayedGames(auth, "me", { limit: 200, offset: 0 }),
    getUserTitles(auth, "me", { limit: 800, offset: 0 }),
  ]);

  const pileByKey = new Map<string, Game>();
  for (const g of games) pileByKey.set(normalizeForMatch(g.title), g);

  // Build a merged PSN map keyed by normalized title.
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

  // Diff against the pile.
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

  // Sort discovered by recency so the review list leads with what the user actually played.
  discovered.sort((a, b) => (b.lastPlayed ?? "").localeCompare(a.lastPlayed ?? ""));

  return { updates, discovered, syncedAt: new Date().toISOString() };
}
