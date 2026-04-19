/**
 * One-time script: fetches real cover URLs from RAWG for all 21 seed games
 * and writes them to seed/games.json.
 *
 * Run with:  npx tsx scripts/fetch-seed-covers.ts
 *
 * Reads RAWG_API_KEY from .env.local via dotenv.
 */

import * as fs from "fs";
import * as path from "path";
import * as dotenv from "dotenv";

dotenv.config({ path: path.resolve(process.cwd(), ".env.local") });

const API_KEY = process.env.RAWG_API_KEY;
if (!API_KEY) {
  console.error("RAWG_API_KEY not found in .env.local");
  process.exit(1);
}

interface RawgGame {
  id: number;
  background_image: string | null;
}

async function searchRawg(title: string): Promise<RawgGame | null> {
  const url = `https://api.rawg.io/api/games?key=${API_KEY}&search=${encodeURIComponent(title)}&page_size=1&search_precise=true`;
  const res = await fetch(url);
  if (!res.ok) {
    console.warn(`  RAWG ${res.status} for "${title}"`);
    return null;
  }
  const data = (await res.json()) as { results: RawgGame[] };
  return data.results?.[0] ?? null;
}

const seedTitles: Array<{
  key: string;
  title: string;
  year: number;
  status: string;
  platinum: boolean;
  targetPlat: boolean;
  mood: string | null;
  playtime: number;
  score: number | null;
  difficulty: string;
  started: string | null;
  completed: string | null;
  note: string;
  youtube: string;
  clipTitle?: string;
}> = [
  { key: "eldenring", title: "Elden Ring", year: 2022, status: "playing", platinum: false, targetPlat: true, mood: null, playtime: 64, score: null, difficulty: "Hard", started: "2026-03-14", completed: null, note: "Finally cracked Malenia. Exploring Consecrated Snowfield — need to find Haligtree medallion halves.", youtube: "https://www.youtube.com/embed/E3Huy2cdih0", clipTitle: "Malenia first-kill — no summons" },
  { key: "godofwar", title: "God of War Ragnarök", year: 2022, status: "completed", platinum: true, targetPlat: false, mood: "loved", playtime: 58, score: 10, difficulty: "Normal", started: "2025-11-02", completed: "2025-12-18", note: "Platinum #7. Valhalla DLC is peak.", youtube: "https://www.youtube.com/embed/EE-4GvjKcfs" },
  { key: "re4", title: "Resident Evil 4", year: 2023, status: "completed", platinum: true, targetPlat: false, mood: "loved", playtime: 32, score: 10, difficulty: "Professional", started: "2025-08-10", completed: "2025-09-04", note: "S+ rank run on Pro. One of the best remakes ever made.", youtube: "https://www.youtube.com/embed/IkS1Jj1VkyU" },
  { key: "tsushima", title: "Ghost of Tsushima", year: 2020, status: "completed", platinum: true, targetPlat: false, mood: "loved", playtime: 71, score: 9, difficulty: "Hard", started: "2025-05-20", completed: "2025-07-03", note: "Iki Island is the best DLC of the generation.", youtube: "https://www.youtube.com/embed/n6lyiDLkRWE" },
  { key: "spiderman", title: "Marvel's Spider-Man 2", year: 2023, status: "completed", platinum: true, targetPlat: false, mood: "liked", playtime: 38, score: 8, difficulty: "Amazing", started: "2025-02-14", completed: "2025-03-28", note: "Web-swinging is still unmatched. Story felt rushed in act 3.", youtube: "https://www.youtube.com/embed/Pn8asQgRRuo" },
  { key: "hades", title: "Hades", year: 2020, status: "completed", platinum: true, targetPlat: false, mood: "loved", playtime: 94, score: 10, difficulty: "Normal", started: "2024-11-01", completed: "2025-01-12", note: "Beat the final boss 20+ times. Hit 32 heat before calling it.", youtube: "https://www.youtube.com/embed/Djl2N9OnYMQ" },
  { key: "disco", title: "Disco Elysium", year: 2019, status: "completed", platinum: true, targetPlat: false, mood: "loved", playtime: 46, score: 10, difficulty: "N/A", started: "2024-08-04", completed: "2024-09-22", note: "Communism ending. Kim is the best RPG companion ever written.", youtube: "https://www.youtube.com/embed/n1noXaNpTwc" },
  { key: "cyberpunk", title: "Cyberpunk 2077", year: 2023, status: "completed", platinum: false, targetPlat: false, mood: "liked", playtime: 44, score: 9, difficulty: "Very Hard", started: "2024-06-10", completed: "2024-07-18", note: "Songbird ending. Didn't go for plat — too much old content grind.", youtube: "" },
  { key: "rdr2", title: "Red Dead Redemption 2", year: 2018, status: "backlog", platinum: false, targetPlat: true, mood: null, playtime: 0, score: null, difficulty: "", started: null, completed: null, note: "The big one. Waiting for a proper 2-week holiday block.", youtube: "" },
  { key: "tlou2", title: "The Last of Us Part II", year: 2020, status: "backlog", platinum: false, targetPlat: false, mood: null, playtime: 3, score: null, difficulty: "", started: "2026-01-08", completed: null, note: "Started, got distracted by EAFC. Need to restart from the beginning.", youtube: "" },
  { key: "witcher", title: "The Witcher 3: Wild Hunt", year: 2015, status: "backlog", platinum: false, targetPlat: false, mood: null, playtime: 0, score: null, difficulty: "", started: null, completed: null, note: "Bought on sale. Everyone says it gets good after 20h.", youtube: "" },
  { key: "deathstr", title: "Death Stranding Director's Cut", year: 2021, status: "dropped", platinum: false, targetPlat: false, mood: "meh", playtime: 8, score: 6, difficulty: "Normal", started: "2024-03-02", completed: null, note: "Respect it. Not for me. Dropped around chapter 3.", youtube: "" },
  { key: "bloodborne", title: "Bloodborne", year: 2015, status: "completed", platinum: false, targetPlat: false, mood: "loved", playtime: 52, score: 10, difficulty: "Hard", started: "2023-11-20", completed: "2024-01-14", note: "Chalice dungeons for plat are brutal. Maybe one day.", youtube: "" },
  { key: "returnal", title: "Returnal", year: 2021, status: "backlog", platinum: false, targetPlat: false, mood: null, playtime: 0, score: null, difficulty: "", started: null, completed: null, note: "Heard the DualSense integration is incredible.", youtube: "" },
  { key: "ratchet", title: "Ratchet & Clank: Rift Apart", year: 2021, status: "completed", platinum: false, targetPlat: false, mood: "liked", playtime: 22, score: 8, difficulty: "Normal", started: "2024-05-01", completed: "2024-05-18", note: "Short, sweet, looks unreal.", youtube: "" },
  { key: "eafc", title: "EA Sports FC 25", year: 2024, status: "playing", platinum: false, targetPlat: false, mood: "liked", playtime: 128, score: 7, difficulty: "World Class", started: "2025-09-27", completed: null, note: "Division 3 grind. Ultimate Team weekend league every Friday.", youtube: "" },
  { key: "horizon", title: "Horizon Forbidden West", year: 2022, status: "backlog", platinum: false, targetPlat: true, mood: null, playtime: 0, score: null, difficulty: "", started: null, completed: null, note: "Loved Zero Dawn. Plat should be easy pickings.", youtube: "" },
  { key: "persona5", title: "Persona 5 Royal", year: 2022, status: "backlog", platinum: false, targetPlat: false, mood: null, playtime: 0, score: null, difficulty: "", started: null, completed: null, note: "100+ hours. Need to set aside a winter for this.", youtube: "" },
  { key: "celeste", title: "Celeste", year: 2018, status: "completed", platinum: false, targetPlat: false, mood: "loved", playtime: 18, score: 10, difficulty: "Hard", started: "2023-04-01", completed: "2023-04-28", note: "All red strawberries. Didn't go for golden — I want to stay sane.", youtube: "" },
  { key: "stray", title: "Stray", year: 2022, status: "completed", platinum: false, targetPlat: false, mood: "liked", playtime: 7, score: 8, difficulty: "N/A", started: "2024-02-15", completed: "2024-02-19", note: "A cat game. Exactly what it says on the tin.", youtube: "" },
  { key: "alanwake2", title: "Alan Wake 2", year: 2023, status: "dropped", platinum: false, targetPlat: false, mood: "meh", playtime: 4, score: 6, difficulty: "Normal", started: "2024-12-01", completed: null, note: "Couldn't get into it. Maybe another time.", youtube: "" },
];

async function main() {
  console.log(`Fetching covers for ${seedTitles.length} games...\n`);

  const results = [];
  for (const game of seedTitles) {
    process.stdout.write(`  Searching: ${game.title} ... `);
    const rawg = await searchRawg(game.title);
    const cover = rawg?.background_image ?? null;
    const rawgId = rawg?.id ?? null;
    console.log(cover ? `✓  (rawgId: ${rawgId})` : "✗ no cover");

    results.push({
      id: crypto.randomUUID(),
      rawgId,
      key: game.key,
      title: game.title,
      year: game.year,
      cover,
      status: game.status,
      platinum: game.platinum,
      targetPlat: game.targetPlat,
      mood: game.mood,
      playtime: game.playtime,
      score: game.score,
      difficulty: game.difficulty,
      started: game.started,
      completed: game.completed,
      note: game.note,
      youtube: game.youtube,
      clipTitle: game.clipTitle ?? null,
      addedAt: new Date().toISOString(),
    });

    // Respect RAWG rate limit (5 req/s on free tier)
    await new Promise((r) => setTimeout(r, 250));
  }

  const outPath = path.resolve(process.cwd(), "seed/games.json");
  fs.writeFileSync(outPath, JSON.stringify(results, null, 2));
  console.log(`\nWrote ${results.length} games to seed/games.json`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
