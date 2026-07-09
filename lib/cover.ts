/**
 * Generates an SVG placeholder cover image as a data URI.
 * Used as onError fallback when a real RAWG cover fails to load.
 */

const palette: Record<string, [string, string, string]> = {
  eldenring:  ["#3d2a16", "#c99a4b", "ER"],
  godofwar:   ["#1a2636", "#d94a3a", "GoW"],
  re4:        ["#2a0d0d", "#a33030", "RE4"],
  tsushima:   ["#e8c46a", "#a9351d", "GoT"],
  spiderman:  ["#0a1530", "#e32636", "SM2"],
  hades:      ["#2a1332", "#e86a2a", "HD"],
  disco:      ["#1d2430", "#d4a94a", "DE"],
  cyberpunk:  ["#1a1a0d", "#f7e04a", "CP"],
  rdr2:       ["#3a2411", "#a63a1a", "RDR"],
  tlou2:      ["#1d2216", "#6ba24a", "TLoU"],
  witcher:    ["#1a1a1a", "#a33030", "W3"],
  deathstr:   ["#2a2a2a", "#d4d4d4", "DS"],
  bloodborne: ["#0d0d12", "#8a2a2a", "BB"],
  returnal:   ["#0d1a2a", "#a94ae8", "RT"],
  ratchet:    ["#2a1a2a", "#e8a94a", "RC"],
  eafc:       ["#0a1a2a", "#00a94a", "FC"],
  horizon:    ["#2a1a0d", "#e8a94a", "HFW"],
  persona5:   ["#1a0a0a", "#e83a3a", "P5"],
  celeste:    ["#1a1a3a", "#f09ad4", "CE"],
  stray:      ["#1a2a2a", "#e8a94a", "STR"],
  alanwake2:  ["#0d0d1a", "#3a6ac0", "AW2"],
};

function hslToHex(h: number, s: number, l: number): string {
  const a = (s / 100) * Math.min(l / 100, 1 - l / 100);
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    const c = l / 100 - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
    return Math.round(255 * c)
      .toString(16)
      .padStart(2, "0");
  };
  return `#${f(0)}${f(8)}${f(4)}`;
}

/**
 * Deterministic muted tint (#RRGGBB) derived from a seed string.
 * Used as the per-game glow/backdrop color in The Vault when a real
 * dominant-color hasn't been extracted. Mid-dark and desaturated so it
 * reads as "the room takes the game's color" rather than neon.
 */
export function tintFrom(seed: string): string {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (Math.imul(h, 31) + seed.charCodeAt(i)) >>> 0;
  const hue = h % 360;
  const sat = 34 + ((h >>> 8) % 22); // 34–56%
  const light = 40 + ((h >>> 16) % 12); // 40–52%
  return hslToHex(hue, sat, light);
}

export function generateCoverDataUri(key: string, title: string): string {
  const [bg, fg, glyph] = palette[key] ?? ["#1a1a1d", "#5a5a64", title.slice(0, 2).toUpperCase()];
  const fontSize = glyph.length > 3 ? 88 : 130;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="533" viewBox="0 0 400 533">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${bg}"/>
      <stop offset="1" stop-color="#000"/>
    </linearGradient>
    <radialGradient id="r" cx="0.5" cy="0.35" r="0.7">
      <stop offset="0" stop-color="${fg}" stop-opacity="0.55"/>
      <stop offset="1" stop-color="${fg}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="400" height="533" fill="url(#g)"/>
  <rect width="400" height="533" fill="url(#r)"/>
  <text x="50%" y="55%" text-anchor="middle" font-family="Inter,sans-serif" font-weight="800" font-size="${fontSize}" fill="${fg}" letter-spacing="-4">${glyph}</text>
  <text x="50%" y="88%" text-anchor="middle" font-family="Inter,sans-serif" font-weight="600" font-size="14" fill="rgba(255,255,255,0.7)" letter-spacing="2">${title.toUpperCase().slice(0, 24)}</text>
</svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}
