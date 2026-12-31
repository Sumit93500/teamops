// RT3 (2026-12-20): every tab strip that scrolls sideways (a phone's, mostly) shows an edge fade where more tabs wait, and keeps its picked tab in
// view. data-more-start / data-more-end on the strip (design/rt3.css draws the fade); the picked tab ([aria-selected="true"], .is-active or a link's aria-current) is
// scrolled into the strip by its own scrollLeft only, so the page never jumps up or down. A strip that doesn't scroll gets neither attribute.
// Started once by main.jsx; it watches the page for strips drawn later.
const SEL = ".tabs, [role=\"tablist\"]:not(.otabs__list)";   // POLISH-1: the workspace tabs (shell/OpenTabs.jsx, a tablist since D21) scroll in their own strip with their own fade; a mask here clipped the tabs past the list's box, so they could not be clicked
const wired = new WeakSet();

function edges(strip) {
  const max = strip.scrollWidth - strip.clientWidth, more = max > 1;
  strip.toggleAttribute("data-more-start", more && strip.scrollLeft > 1);
  strip.toggleAttribute("data-more-end", more && strip.scrollLeft < max - 1);
}
export function revealPicked(strip) {
  if (strip.scrollWidth - strip.clientWidth <= 1) return;
  const tab = strip.querySelector("[aria-selected=\"true\"], .is-active, [aria-current=\"page\"]");
  if (!tab) return;
  const s = strip.getBoundingClientRect(), r = tab.getBoundingClientRect(), pad = 40;
  if (r.left < s.left + pad) strip.scrollLeft -= s.left + pad - r.left;
  else if (r.right > s.right - pad) strip.scrollLeft += r.right - (s.right - pad);
}
function wire(strip) {
  if (wired.has(strip)) { edges(strip); return; }
  wired.add(strip);
  strip.addEventListener("scroll", () => edges(strip), { passive: true });
  new MutationObserver(() => { revealPicked(strip); edges(strip); }).observe(strip, { subtree: true, attributes: true, attributeFilter: ["class", "aria-selected"] });
  // the tabs' widths settle late (the web fonts): measure again whenever the strip or a tab changes size
  if (typeof ResizeObserver !== "undefined") { const ro = new ResizeObserver(() => { revealPicked(strip); edges(strip); }); ro.observe(strip); [...strip.children].forEach((c) => ro.observe(c)); }
  revealPicked(strip); edges(strip);
}
let queued = false;
const scan = () => { queued = false; document.querySelectorAll(SEL).forEach(wire); };
export function startTabStrips() {
  if (typeof document === "undefined" || typeof MutationObserver === "undefined") return;
  const later = () => { if (!queued) { queued = true; window.requestAnimationFrame(scan); } };
  new MutationObserver(later).observe(document.body, { childList: true, subtree: true });
  window.addEventListener("resize", () => document.querySelectorAll(SEL).forEach((s) => { revealPicked(s); edges(s); }));
  scan();
}