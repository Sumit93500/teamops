// RT2: the accent colour, safe by design. From ANY colour the person picks, derive() gives every accent token, light and dark, each
// readable: it darkens the colour in small steps (light) or lightens it (dark) until every pair passes WCAG AA. Pure: no DOM, no
// storage (unit-tested by tests/live/react/rt2.mjs U with 300 random colours and the extremes). index.html's head script repeats
// baseLight() and baseDark() in a few minified lines so a stored colour paints before the app's js; the test proves they agree.
export const DEFAULT_ACCENT = "#0B6B6B";   // Deep teal: the default for everyone
export const SWATCHES = [["deep-teal", "Deep teal", "#0B6B6B"], ["terracotta", "Terracotta", "#B4400A"], ["forest", "Forest", "#166534"],
  ["violet", "Violet", "#6D28D9"], ["rose", "Rose", "#BE185D"], ["ocean", "Ocean blue", "#2457F5"]];
// the older Appearance accents (A1), still honoured for stored choices; their colours are assets/css/base/tokens.css's
export const LEGACY = { indigo: "#4F46E5", blue: "#245FE2", teal: "#0F766E", violet: "#6D28D9", slate: "#475569", pink: "#BE185D" };
// the surfaces text sits on (design/tokens.css): page, card, well, raised; light (cream) and dark
export const LIGHT = ["#F6F0E4", "#FFFAF0", "#FBF4E6", "#F1E8D5"];
export const DARK = ["#0B1020", "#131A33", "#0F1529", "#1B2445"];
export const ON_ACCENT_FALLBACK = "#ffffff";   // RD2: the favicon's ink when --ds-on-primary can't be read (nova/favicon.js)
export const ON_DARK_PRIMARY = "#0B1020";   // text on a dark-theme primary button (--ds-on-primary)
const STEP = 0.04;   // each step mixes 4% black (light) or white (dark) in

// "#abc", "abc", "#AABBCC" -> "#AABBCC"; anything else -> null
export function parseHex(s) {
  const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(String(s ?? "").trim());
  if (!m) return null;
  const h = m[1].length === 3 ? m[1].split("").map((c) => c + c).join("") : m[1];
  return `#${h.toUpperCase()}`;
}
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const toHex = (c) => `#${c.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, "0")).join("").toUpperCase()}`;
// a mixed toward b by t (0..1), in sRGB as color-mix(in srgb) does
export const mix = (a, b, t) => { const x = rgb(a), y = rgb(b); return toHex(x.map((v, i) => v + (y[i] - v) * t)); };
export function luminance(hex) {
  const [r, g, b] = rgb(hex).map((v) => { const c = v / 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
export function contrast(a, b) {
  const x = luminance(a), y = luminance(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}
// the first of hex, hex+1 step, ... toward `to` that passes ok()
function stepUntil(hex, to, ok) {
  for (let k = 0; k <= 25; k++) { const c = mix(hex, to, Math.min(1, k * STEP)); if (ok(c)) return c; }
  return to;
}
// light: white text on it and it on every cream surface, 4.5:1 or more
export const baseLight = (hex) => stepUntil(hex, "#000000", (c) => contrast(c, "#FFFFFF") >= 4.5 && LIGHT.every((s) => contrast(c, s) >= 4.5));
// dark: it on every dark surface and the dark text on it, 4.5:1 or more
export const baseDark = (hex) => stepUntil(hex, "#FFFFFF", (c) => contrast(c, ON_DARK_PRIMARY) >= 4.5 && DARK.every((s) => contrast(c, s) >= 4.5));

// The chart theme's series 2-6 (F1): the fixed order without the hue nearest series 1
const HUES = [["orange", 31], ["blue", 225], ["green", 164], ["red", 6], ["violet", 262], ["cyan", 193]];
export function hueOf(hex) {
  const [r, g, b] = rgb(hex).map((v) => v / 255), max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
  if (!d) return null;
  const h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return (h * 60 + 360) % 360;
}
export function chartOrder(hex) {
  const h = hueOf(hex);
  const dist = (a) => Math.min(Math.abs(a - h), 360 - Math.abs(a - h));
  const drop = h === null ? "blue" : HUES.reduce((best, x) => (dist(x[1]) < dist(best[1]) ? x : best))[0];
  return HUES.map(([n]) => n).filter((n) => n !== drop);
}

// the soft fill: the accent mixed toward the card, further until the accent itself reads 4.5:1 on it (RT2: dark violet)
const softFor = (c, card, t) => { for (let k = t; k < 1; k += 0.01) { const s = mix(c, card, k); if (contrast(c, s) >= 4.5) return s; } return card; };
// -> { hex, adjusted, light: { tokens }, dark: { tokens } }; null for a value that isn't a colour
export function derive(input) {
  const hex = parseHex(input);
  if (!hex) return null;
  const base = baseLight(hex), strong = mix(base, "#000000", 0.18);
  const tint = mix(base, LIGHT[1], 0.86), soft = softFor(base, LIGHT[1], 0.91);
  const ink = stepUntil(base, "#000000", (c) => contrast(c, tint) >= 4.5 && contrast(c, soft) >= 4.5);
  const dp = baseDark(hex), dtint = mix(dp, DARK[1], 0.78), dsoft = softFor(dp, DARK[1], 0.84);
  const dink = stepUntil(dp, "#FFFFFF", (c) => contrast(c, dtint) >= 4.5 && contrast(c, dsoft) >= 4.5);
  const dstrong = mix(dp, "#FFFFFF", 0.12);
  return {
    hex, adjusted: base !== hex, series: chartOrder(base),
    light: { base, primary: base, strong, tint, soft, ink, focus: base, chart1: base, onPrimary: "#FFFFFF" },
    dark: { base, primary: dp, strong: dstrong, tint: dtint, soft: dsoft, ink: dink, focus: dp, chart1: dp, onPrimary: ON_DARK_PRIMARY },
  };
}

// the CSS variables for one theme, as set on <html>
export function accentVars(d, theme) {
  const t = theme === "dark" ? d.dark : d.light;
  const vars = {
    "--primary-base": d.light.base, "--ds-primary": t.primary, "--ds-primary-hover": t.strong, "--ds-primary-tint": t.tint, "--ds-primary-soft": t.soft,
    "--ds-primary-ink": t.ink, "--ds-focus-color": t.focus, "--ds-chart-1": t.chart1, "--color-primary": t.primary,
  };
  d.series.forEach((n, i) => { vars[`--ds-chart-${i + 2}`] = `var(--ds-hue-${n})`; });
  return vars;
}
// HSL <-> hex, for the hue slider
export function hexToHsl(hex) {
  const [r, g, b] = rgb(hex).map((v) => v / 255), max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2, d = max - min;
  const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
  return [Math.round(hueOf(hex) ?? 0), Math.round(s * 100), Math.round(l * 100)];
}
export function hslToHex(h, s, l) {
  const S = s / 100, L = l / 100, c = (1 - Math.abs(2 * L - 1)) * S, x = c * (1 - Math.abs(((h / 60) % 2) - 1)), m = L - c / 2;
  const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
  return toHex([r, g, b].map((v) => (v + m) * 255));
}