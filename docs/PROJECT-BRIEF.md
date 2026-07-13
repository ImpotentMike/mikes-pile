# Mi Pile — Project Brief

A personal game library / backlog tracker (in the spirit of Backloggd). Log games, set play status, rate them, track platinum trophies, and attach notes or YouTube links. Game data comes from **RAWG** (catalog search) and **PSN** (trophy/playtime sync via the `psn-api` package). Everything is stored client-side in localStorage — no database.

## Stack

- **Next.js 16 (App Router, Turbopack)** + React 19 + TypeScript
- **Tailwind v4**, shadcn/ui + Radix/base-ui primitives, Framer Motion, lucide-react
- **Zustand** with `persist` — localStorage key `mikes-pile-store` (currently version 3)
- Fonts: Clash Display (display), Satoshi (UI), JetBrains Mono (numbers)
- Design language: "The Vault" — dark collector aesthetic; palette lives as CSS vars in `app/globals.css`

## Running it

```bash
npm run dev
```

`.env.local` needs `RAWG_API_KEY` and `NPSSO` (PSN auth cookie — expires periodically, grab a fresh one from a logged-in playstation.com session when sync starts failing).

## Architecture

**Shell + thin routes.** `app/layout.tsx` wraps everything in `components/layout/app-shell.tsx`, a client component that owns the top bar (nav / search / Add / Sync PSN), all modals (add, detail, PSN review), toasts, keyboard shortcuts, and every add/update/delete/sync handler. Each route is a thin server page that renders one client component:

| Route | Client component | What it shows |
|---|---|---|
| `/` | `components/library-client.tsx` | Played games ("library"), status + rating filters, now-playing hero |
| `/backlog` | `components/backlog-client.tsx` | Backlog ("The Pile") |
| `/vault` | `components/vault-client.tsx` | Platinum trophies ("The Vault") |
| `/general` | `components/discover/discover-client.tsx` | Discovery: trending hero, wishlist shelf, full catalog browse |
| `/game/[slug]` | server page + `components/catalog/*` islands | Backloggd-style game detail: description, DLC/editions, series, related, store links, PS price |

`/general` and `/game/[slug]` are server components (RAWG fetches cached per-surface: trending 6h, details 24h) with client islands for anything that reads the Zustand library (ownership, add/wishlist actions, PS prices).

**State.** `store/game-store.ts` is the single source of truth: one `games: Game[]` array plus UI state (filters, search, open modal id). ⚠️ The `migrate` function **wipes all games on any version bump** — bump `STORE_VERSION` only for breaking shape changes, knowing data is lost.

**API routes** (server-side proxies, keep keys off the client):

- `app/api/games/search` — RAWG search proxy (add-game modal)
- `app/api/games/browse` — RAWG catalog browse: search/genre/platform/ordering + pagination
- `app/api/ps-store/price` — PS Store price + discount by title (unofficial GraphQL, locale `PS_STORE_LOCALE`, default `en-MY`; degrades to null)
- `app/api/psn/library` — PSN library search
- `app/api/sync/psn` — reconcile trophies/playtime + discover played-but-unlogged games

**Supporting code:** `lib/types.ts` (shared types), `lib/rawg.ts` / `lib/psn.ts` / `lib/ps-store.ts` (API clients — all external calls live in these adapters so a backbone swap, e.g. RAWG → IGDB, stays contained), `lib/status.ts` (status labels + dot colors + `isPlayed`, single source), `lib/game-factory.ts` (catalog card → new `Game`), `lib/cover.ts` (SVG placeholder covers), `hooks/use-keyboard.ts` / `use-toast.ts`. `seed/games.json` + `scripts/fetch-seed-covers.ts` provide seed data.

**Wishlist:** a fifth `Game.status` value (`"wishlist"`), not a separate list. Added without a `STORE_VERSION` bump (additive change, no wipe). Wishlist entries are excluded from "played" selectors via `isPlayed` and live on `/general` with live PS Store discount badges. RAWG attribution links are ToS-required on pages showing catalog data.

## Conventions worth remembering

- Copy style: terse, sentence case, no em-dashes; meta rows join with " / ". Naming: collection = "library", backlog = "The Pile", trophies = "The Vault".
- Named transitions only (never `transition-all`); press feedback via `active:scale-[0.97–0.99]`; ease `cubic-bezier(.2,.8,.2,1)`.
- Tailwind v4 gotcha: `-translate-*` / `scale-*` emit the CSS `translate`/`scale` properties, not `transform` — custom `transition-[…]` lists must name them explicitly.
- Z-scale is documented in `globals.css` (header 60, modals 100, toast 110, vignette/grain 120+).
