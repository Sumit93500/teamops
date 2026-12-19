// RT2: the sidebar's Pinned list, per person ("officeos:pins:<employee id>", as navFolds.js keeps the folds). Nothing saved: the role's
// first 4 Do next pages (ui/dashConfig.js defaultPins) that are in their sidebar. A page the person can no longer see is skipped, never
// removed from what they saved. Blocked storage: kept for this visit.
import { useSyncExternalStore } from "react";

const memory = new Map(), subs = new Set();
let version = 0;
const key = (userId) => `officeos:pins:${userId}`;
export function savedPins(userId) {
  if (!userId) return null;
  if (memory.has(userId)) return memory.get(userId);
  try { const v = JSON.parse(localStorage.getItem(key(userId)) ?? "null"); return Array.isArray(v) ? v.filter((x) => typeof x === "string") : null; } catch { return null; }
}
export function setPins(userId, list) {
  const v = [...new Set(list)].slice(0, 12);
  try { localStorage.setItem(key(userId), JSON.stringify(v)); memory.delete(userId); } catch { memory.set(userId, v); }
  version++; subs.forEach((f) => f());
}
export function togglePin(userId, href, current) {
  setPins(userId, current.includes(href) ? current.filter((h) => h !== href) : [...current, href]);
}
export function usePinsVersion() {
  return useSyncExternalStore((f) => { subs.add(f); const on = (e) => { if (e.key?.startsWith("officeos:pins:")) { version++; f(); } }; window.addEventListener("storage", on); return () => { subs.delete(f); window.removeEventListener("storage", on); }; }, () => version);
}