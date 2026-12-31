// Round B (RT4c), RD1 (F9): the workspace tabs' store, per person, for this browser tab's session: sessionStorage "officeos:tabs:<employeeId>"
//   { version: 1, tabs: [{ key, page, to, title, used }] }   key: the page and its record (shell/tabList.js tabKey); page: the page's id
//   ("leave/my-leave.html"); to: its last address with the query (the path the router shows); title: the page's title; used: a counter,
//   larger = used more recently. RD1: sessionStorage (was localStorage), so tabs last across a refresh and go with sign-out (signOutNow
//   clears them, idle sign-out included); the rules are tabList.js's.
// Home (the role's landing page) is tab one: always there, pinned, never closed or moved. At most MAX_TABS, Home included; the 9th closes the
// least recently used tab that is not Home, not the one shown and has no unsaved changes. A tab for a page the person can no longer open is
// dropped when read (silently). Scroll positions live in memory only. Tabs are navigation only: switching goes through the router, so the
// page opens fresh and the unsaved-changes guard and RT2's Back and history are as before.
//   MAX_TABS  tabsKey(id)  readTabs(id, home)  touchTab(id, home, { page, to, title, key })  closeTab(id, home, key) -> { tabs, next }
//   closeAllTabs(id, home)  closeOtherTabs(id, home, key) (Round C)  clearTabs(id)  useTabs(id, home)  rememberScroll(key, y)  scrollOf(key)
import { useSyncExternalStore } from "react";
import { canOpenPage } from "../../../assets/js/core/guard.js";
import { pageUrl } from "../routes.js";
import { MAX_TABS, tabKey, openTab, closeTab as closeOne, restoreTabs } from "./tabList.js";
import { isDirty } from "./dirtyState.js";

export { MAX_TABS, tabKey };
export const tabsKey = (id) => `officeos:tabs:${id}`;
const listeners = new Set();
const emit = () => listeners.forEach((f) => f());
const cache = new Map();   // key -> { raw, value }: the same array while nothing changed (useSyncExternalStore needs a stable snapshot)

const readRaw = (id) => { try { return window.sessionStorage.getItem(tabsKey(id)); } catch { return null; } };
const write = (id, tabs) => { try { window.sessionStorage.setItem(tabsKey(id), JSON.stringify({ version: 1, tabs })); } catch { /* storage full or blocked: this page still switches */ } emit(); };
export const homeTab = (home) => ({ key: home, page: home, to: pageUrl(home), title: "Home", used: 0, pinned: true });

function parse(raw) {
  try {
    const b = JSON.parse(raw);
    return b && b.version === 1 && Array.isArray(b.tabs) ? b.tabs.filter((t) => t && typeof t.page === "string" && typeof t.to === "string").map((t) => ({ ...t, key: typeof t.key === "string" ? t.key : t.page })) : [];
  } catch { return []; }
}
// the person's tabs: Home first, then the others in their order; pages they can no longer open are left out
export function readTabs(id, home) {
  if (!id || !home) return [];
  const raw = readRaw(id), ck = `${id}|${home}`;
  const hit = cache.get(ck);
  if (hit && hit.raw === raw) return hit.value;
  const value = restoreTabs(parse(raw), home, (page) => page === home || canOpenPage(page), { homeTab: homeTab(home) })
    .map((t) => (t.key === home ? t : { key: t.key, page: t.page, to: t.to, title: String(t.title ?? ""), used: Number(t.used) || 0 }));
  cache.set(ck, { raw, value });
  return value;
}
const strip = (tabs) => tabs.map(({ key, page, to, title, used }) => ({ key, page, to, title, used }));

// a page was opened: its tab is made (at the end) or brought up to date
export function touchTab(id, home, { page, to, title, key }) {
  if (!id || !home || !page) return;
  if (page !== home && !canOpenPage(page)) return;   // a page the person may not open never gets a tab
  const k = page === home ? home : key ?? tabKey(page, to?.split("?")[1] ?? "");
  const tabs = readTabs(id, home);
  const t = tabs.find((x) => x.key === k);
  if (t && t.to === to && (k === home || t.title === title) && t.used === Math.max(0, ...tabs.map((x) => x.used))) return;   // already the latest
  const active = k;
  write(id, strip(openTab(tabs, { key: k, page, to, title }, { home, active, dirty: isDirty() ? new Set([active]) : new Set() })));
}
// closes one tab (never Home); next: the tab to show when the closed one was being shown (its left neighbour)
export function closeTab(id, home, key) {
  const tabs = readTabs(id, home);
  const { list, next } = closeOne(tabs, key, home);
  if (list !== tabs) write(id, strip(list));
  return { tabs: list, next };
}
export function closeAllTabs(id, home) {
  const dash = readTabs(id, home)[0];
  write(id, dash ? strip([dash]) : []);
  return dash ?? null;
}
// Round C: closes every tab but Home and `key` (the tab's menu: Close other tabs)
export function closeOtherTabs(id, home, key) {
  const tabs = readTabs(id, home);
  const keep = tabs.filter((t, i) => i === 0 || t.key === key);
  if (keep.length !== tabs.length) write(id, strip(keep));
  return keep;
}
// POLISH-1 (D21): closes the tabs to the right of `key` (Home is first, so never)
export function closeRightTabs(id, home, key) {
  const tabs = readTabs(id, home);
  const at = tabs.findIndex((t) => t.key === key);
  if (at < 0 || at === tabs.length - 1) return tabs;
  const keep = tabs.slice(0, at + 1);
  write(id, strip(keep));
  return keep;
}
// POLISH-1 (D21): moves a tab to another place (drag, or Alt+Left / Right); Home stays first
export function moveTab(id, home, key, to) {
  const tabs = readTabs(id, home);
  const from = tabs.findIndex((t) => t.key === key);
  if (from < 1) return tabs;
  const at = Math.max(1, Math.min(tabs.length - 1, to));
  if (at === from) return tabs;
  const list = tabs.slice();
  const [t] = list.splice(from, 1);
  list.splice(at, 0, t);
  write(id, strip(list));
  return list;
}

// RD1: sign-out (and idle sign-out) clears the person's tabs
export function clearTabs(id) {
  if (!id) return;
  try { window.sessionStorage.removeItem(tabsKey(id)); } catch { /* blocked */ }
  emit();
}

function subscribe(f) {
  listeners.add(f);
  return () => { listeners.delete(f); };
}
export function useTabs(id, home) {
  return useSyncExternalStore(subscribe, () => readTabs(id, home), () => []);
}

// where each tab was scrolled to, for this session's tab switches (not stored)
const scrolls = new Map();
export const rememberScroll = (key, y) => { if (key) scrolls.set(key, Math.max(0, Math.round(y))); };
export const scrollOf = (key) => scrolls.get(key) ?? null;