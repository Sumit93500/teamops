// CI-FIX 2: waiting for a page to come to rest before it is measured. A fixed wait is enough on a laptop and too short on GitHub's slower
// runner; these wait for the state itself. They never decide a check: after the longest wait the caller reads the page as it is, and the
// check says what is wrong.
//   await settled(page)              the web fonts are ready, the app has started (no loading shape, no chart still loading, the home cards
//                                    shown), then two frames, then nothing on the page has moved for 300 ms
//   await until(page, fn, arg)       fn(arg), run in the page, is true (after a click that opens another page, say)
const pause = (ms) => new Promise((r) => setTimeout(r, ms));

// the page's shape: its address, its height, how much is in it, and where its cards, tables, headings and menu groups stand
const shape = () => {
  const on = (s) => [...document.querySelectorAll(s)].some((e) => e.checkVisibility());
  const busy = document.fonts.status === "loading" || on("#boot") || on(".ds-chart__loading") || on(".hl:not([data-shown])");
  const boxes = [...document.querySelectorAll(".hl-item, .card, .ds-card, main table, main h1, main h2, #sidebar__nav .nav__section")].slice(0, 300).map((e) => { const b = e.getBoundingClientRect(); return [b.left, b.top + scrollY, b.width, b.height].map(Math.round).join(); });
  return { busy, is: [location.href, document.documentElement.scrollHeight, document.querySelectorAll("body *").length, ...boxes].join(";") };
};

export async function settled(t, { still = 300, most = 20000 } = {}) {
  const end = Date.now() + most;
  let last = null, since = Date.now();
  await t.evaluate(() => document.fonts.ready.then(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r()))))).catch(() => {});   // the page may be going to another one
  while (Date.now() < end) {
    const now = await t.evaluate(shape).catch(() => null);
    if (!now || now.busy || now.is !== last) { last = now && !now.busy ? now.is : null; since = Date.now(); }
    else if (Date.now() - since >= still) return true;
    await pause(60);
  }
  return false;
}

export const until = (t, fn, arg = null, most = 25000) => t.waitForFunction(fn, arg, { timeout: most }).then(() => true, () => false);
