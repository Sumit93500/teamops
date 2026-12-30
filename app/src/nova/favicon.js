// nova/favicon.js (RT4a): the browser tab's icon is NovaMark's orb and N (nova/NovaMark.jsx), in the person's accent: drawn as a small SVG
// from the colours the page resolves (--ds-primary, --ds-on-primary), and drawn again when the theme or the accent changes. No file, no
// network: a data: URL on one <link rel="icon"> that this module owns (the pages' HTML is not touched).
import { DEFAULT_ACCENT, ON_ACCENT_FALLBACK } from "../design/accent.js";   // RD2: the fallback colours from the token file
import { N_PATH } from "./NovaMark.jsx";   // Round B: the orb and N again (RT4b's Pulse bars are gone)

const ID = "nova-favicon";
const hex = (c) => {
  const m = String(c).match(/color\(srgb ([\d.]+) ([\d.]+) ([\d.]+)/);
  const v = m ? [m[1], m[2], m[3]].map((x) => Math.round(Number(x) * 255)) : (String(c).match(/[\d.]+/g) ?? []).slice(0, 3).map(Number);
  return v.length === 3 && v.every(Number.isFinite) ? `#${v.map((x) => Math.max(0, Math.min(255, x)).toString(16).padStart(2, "0")).join("")}` : null;
};
function resolved(name, fallback) {
  const probe = document.createElement("i");
  probe.style.cssText = `position:absolute;visibility:hidden;color:var(${name}, ${fallback})`;
  document.body.appendChild(probe);
  const c = getComputedStyle(probe).color;
  probe.remove();
  return hex(c) ?? fallback;
}
export function faviconSvg(fill, ink) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><circle cx="24" cy="24" r="22" fill="${fill}"/>`
    + `<path d="${N_PATH}" fill="none" stroke="${ink}" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}
let last = "";
export function drawNovaFavicon() {
  if (typeof document === "undefined" || !document.body) return;
  const svg = faviconSvg(resolved("--ds-primary", DEFAULT_ACCENT.toLowerCase()), resolved("--ds-on-primary", ON_ACCENT_FALLBACK));   // RD2: the fallbacks from the token file
  if (svg === last) return;
  last = svg;
  let link = document.getElementById(ID);
  if (!link) { link = document.createElement("link"); link.id = ID; link.rel = "icon"; link.type = "image/svg+xml"; document.head.appendChild(link); }
  link.href = `data:image/svg+xml,${encodeURIComponent(svg)}`;
}
// once now, then whenever the root's theme, accent or style changes (data/prefs.js writes them there)
export function startNovaFavicon() {
  if (typeof window === "undefined" || typeof MutationObserver === "undefined") return;
  let queued = false;
  const draw = () => { try { drawNovaFavicon(); } catch { /* the tab keeps its icon */ } };
  // a timer, not an animation frame: a hidden or busy tab may never run a frame, and the icon must still be there
  const again = () => { if (queued) return; queued = true; window.setTimeout(() => { queued = false; draw(); }, 0); };
  draw();   // at once, with the colours prefs.js has just applied
  window.addEventListener("load", again, { once: true });
  new MutationObserver(again).observe(document.documentElement, { attributes: true, attributeFilter: ["style", "class", "data-theme", "data-accent", "data-role"] });
}