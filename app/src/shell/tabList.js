// RD1 (F9): the workspace tabs' list rules, pure (no storage, no router): shell/openTabs.js stores the list, tests/live/react/rd1.mjs U
// checks every rule in node.
//   tab   { key, page, to, title, used }   key: the page and its record (tabKey); used: larger = used more recently
//   tabKey(page, search)                  "users/user-profile.html?id=E004": a record's own page is its own tab; filters and tabs don't count
//   openTab(list, entry, { home, max, active, dirty })  -> the new list. A key already there is updated (its address, title, use); a new one
//                                         goes at the end. Over max: the least recently used tab goes that is not Home, not the one opened,
//                                         not the active one and has no unsaved changes (dirty: a Set of keys); none such, the list stays longer
//   closeTab(list, key, home)            -> { list, next }  Home never closes; next: the left neighbour (Home when the last other tab closes)
//   restoreTabs(list, home, mayOpen)     -> Home first, then the tabs whose page the person may still open, deduplicated, at most max
export const MAX_TABS = 8;
const RECORD_PARAMS = ["id", "list"];   // a record (?id=) or a master list (?list=) is its own tab

export function tabKey(page, search = "") {
  const q = new URLSearchParams(String(search ?? "").replace(/^\?/, ""));
  const rec = RECORD_PARAMS.filter((k) => q.get(k)).map((k) => `${k}=${q.get(k)}`);
  return rec.length ? `${page}?${rec.join("&")}` : page;
}
const homeKey = (home) => home;
const nextUse = (list) => Math.max(0, ...list.map((t) => Number(t.used) || 0)) + 1;

export function openTab(list, entry, { home, max = MAX_TABS, active = null, dirty = new Set() } = {}) {
  const tabs = list.map((t) => ({ ...t }));
  const key = entry.key ?? tabKey(entry.page, "");
  const used = nextUse(tabs);
  const at = tabs.findIndex((t) => t.key === key);
  if (at >= 0) {
    Object.assign(tabs[at], { to: entry.to ?? tabs[at].to, used, ...(key === homeKey(home) ? {} : { title: entry.title || tabs[at].title }) });
    return tabs;
  }
  tabs.push({ key, page: entry.page, to: entry.to, title: entry.title || entry.page, used });
  while (tabs.length > max) {
    const out = tabs.filter((t) => t.key !== homeKey(home) && t.key !== key && t.key !== active && !dirty.has(t.key)).sort((a, b) => a.used - b.used)[0];
    if (!out) break;
    tabs.splice(tabs.indexOf(out), 1);
  }
  return tabs;
}

export function closeTab(list, key, home) {
  const at = list.findIndex((t) => t.key === key);
  if (at < 0 || key === homeKey(home)) return { list, next: null };
  const rest = list.filter((t) => t.key !== key);
  return { list: rest, next: list[at - 1] ?? rest[0] ?? null };
}

export function restoreTabs(list, home, mayOpen, { max = MAX_TABS, homeTab } = {}) {
  const seen = new Set([homeKey(home)]);
  const stored = list.find((t) => t?.key === homeKey(home));   // a damaged stored list (a null, a missing key) is skipped, never a crash
  const rest = [];
  for (const t of list) {
    if (!t || typeof t.key !== "string" || seen.has(t.key) || !mayOpen(t.page)) continue;
    seen.add(t.key);
    rest.push(t);
  }
  return [{ ...homeTab, used: stored?.used ?? 0 }, ...rest.slice(0, max - 1)];
}