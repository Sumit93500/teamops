// Round B (RT4c): the open-page tabs' store, per person: "officeos:tabs:<employeeId>"
//   { version: 1, tabs: [{ page, to, title, used }] }   page: the page's id ("leave/my-leave.html"); to: its last address with the query
//   (the path the router shows); title: the page's title; used: a counter, larger = used more recently (the 9th tab closes the least used).
// The Dashboard (the role's landing page) is tab one: always there, pinned, never closed or moved. At most MAX_TABS, the Dashboard
// included. A tab for a page the person can no longer open is dropped when read (silently). Scroll positions live in memory only.
// Tabs are navigation only: switching goes through the router, so the unsaved-changes guard and RT2's Back and history are as before.
//   MAX_TABS  tabsKey(id)  readTabs(id, home)  touchTab(id, home, { page, to, title })  closeTab(id, home, page) -> { tabs, next }
//   closeAllTabs(id, home)  closeOtherTabs(id, home, page) (Round C)  useTabs(id, home)  rememberScroll(page, y)  scrollOf(page)
import { useSyncExternalStore } from "react";
import { canOpenPage } from "../../../assets/js/core/guard.js";
import { pageUrl } from "../routes.js";

export const MAX_TABS = 8;
export const tabsKey = (id) => `officeos:tabs:${id}`;
const listeners = new Set();
const emit = () => listeners.forEach((f) => f());
const cache = new Map();   // key -> { raw, value }: the same array while nothing changed (useSyncExternalStore needs a stable snapshot)

const readRaw = (id) => { try { return window.localStorage.getItem(tabsKey(id)); } catch { return null; } };
const write = (id, tabs) => { try { window.localStorage.setItem(tabsKey(id), JSON.stringify({ version: 1, tabs })); } catch { /* storage full or blocked: this page still switches */ } emit(); };
const homeTab = (home) => ({ page: home, to: pageUrl(home), title: "Dashboard", used: 0, pinned: true });

function parse(raw) {
  try { const b = JSON.parse(raw); return b && b.version === 1 && Array.isArray(b.tabs) ? b.tabs.filter((t) => t && typeof t.page === "string" && typeof t.to === "string") : []; } catch { return []; }
}
// the person's tabs: the Dashboard first, then the others in their order; pages they can no longer open are left out
export function readTabs(id, home) {
  if (!id || !home) return [];
  const raw = readRaw(id), key = `${id}|${home}`;
  const hit = cache.get(key);
  if (hit && hit.raw === raw) return hit.value;
  const stored = parse(raw);
  const dash = stored.find((t) => t.page === home);
  const rest = stored.filter((t) => t.page !== home && canOpenPage(t.page)).slice(0, MAX_TABS - 1);
  const value = [{ ...homeTab(home), used: dash?.used ?? 0 }, ...rest.map((t) => ({ page: t.page, to: t.to, title: String(t.title ?? ""), used: Number(t.used) || 0 }))];
  cache.set(key, { raw, value });
  return value;
}
const nextUse = (tabs) => Math.max(0, ...tabs.map((t) => t.used)) + 1;
const strip = (tabs) => tabs.map(({ page, to, title, used }) => ({ page, to, title, used }));

// a page was opened: its tab is made (at the end) or brought up to date; the 9th closes the least recently used tab that isn't the Dashboard
export function touchTab(id, home, { page, to, title }) {
  if (!id || !home || !page) return;
  if (page !== home && !canOpenPage(page)) return;   // a page the person may not open never gets a tab
  const tabs = readTabs(id, home).map((t) => ({ ...t }));
  const used = nextUse(tabs);
  const at = tabs.findIndex((t) => t.page === page);
  if (at >= 0) {
    const t = tabs[at];
    if (t.to === to && (page === home || t.title === title) && t.used === used - 1) return;   // already the latest: nothing to write
    Object.assign(t, { to, used, ...(page === home ? {} : { title: title || t.title }) });
  } else {
    tabs.push({ page, to, title: title || page, used });
    while (tabs.length > MAX_TABS) {
      const lru = tabs.filter((t) => t.page !== home && t.page !== page).sort((a, b) => a.used - b.used)[0];
      if (!lru) break;
      tabs.splice(tabs.indexOf(lru), 1);
    }
  }
  write(id, strip(tabs));
}
// closes one tab (never the Dashboard); next: the tab to show when the closed one was being shown (its left neighbour)
export function closeTab(id, home, page) {
  const tabs = readTabs(id, home);
  const at = tabs.findIndex((t) => t.page === page);
  if (at <= 0 || page === home) return { tabs, next: null };
  const left = tabs[at - 1];
  const rest = tabs.filter((t) => t.page !== page);
  write(id, strip(rest));
  return { tabs: rest, next: left };
}
export function closeAllTabs(id, home) {
  const dash = readTabs(id, home)[0];
  write(id, dash ? strip([dash]) : []);
  return dash ?? null;
}
// Round C: closes every tab but the Dashboard and `page` (the tab's menu: Close other tabs); the same key and shape, nothing new stored
export function closeOtherTabs(id, home, page) {
  const tabs = readTabs(id, home);
  const keep = tabs.filter((t, i) => i === 0 || t.page === page);
  if (keep.length !== tabs.length) write(id, strip(keep));
  return keep;
}

function subscribe(f) {
  listeners.add(f);
  const onStorage = (e) => { if (e.key && e.key.startsWith("officeos:tabs:")) f(); };
  window.addEventListener("storage", onStorage);
  return () => { listeners.delete(f); window.removeEventListener("storage", onStorage); };
}
export function useTabs(id, home) {
  return useSyncExternalStore(subscribe, () => readTabs(id, home), () => []);
}

// where each page was scrolled to, for this session's tab switches (not stored)
const scrolls = new Map();
export const rememberScroll = (page, y) => { if (page) scrolls.set(page, Math.max(0, Math.round(y))); };
export const scrollOf = (page) => scrolls.get(page) ?? null;