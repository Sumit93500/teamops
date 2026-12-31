// S1: the desktop sidebar's two widths. Collapsed is the icon rail (64 px, flyouts, labels as chips on hover and focus);
// expanded (240 px) lists every item with its icon and label under its group's heading. <html data-nav-wide> marks
// expanded; the CSS reads it only above 820 px (the phone's drawer is unchanged). The person's choice is kept in
// "officeos:sidebar" ("expanded" | "collapsed"); with no choice it opens as the rail (POLISH-1; before, 1280 px and wider opened
// expanded), any other stored value is ignored. index.html's head script applies the same rule before the first paint, so nothing flashes.
// A1: the person's "Sidebar on a computer" preference (data/prefs.js) comes first: expanded or collapsed opens it so on
// every page; "remember" (the default) is the rule above.
import { useEffect, useSyncExternalStore } from "react";
import { load, save } from "../../../assets/js/core/storage.js";
import { readPrefs, subscribePrefs } from "../data/prefs.js";
import { getCurrentUserId } from "../../../assets/js/core/auth.js";   // RD1: the choice is kept per person

export const NAV_KEY = "sidebar";
// RD1: per person, "officeos:sidebar:<employeeId>"; the older browser-wide "officeos:sidebar" is read when the person has none (index.html's head script does the same)
const personKey = () => { const id = getCurrentUserId(); return id ? `${NAV_KEY}:${id}` : NAV_KEY; };
export const WIDE_QUERY = "(min-width: 1280px)";
const listeners = new Set();
// RT3: the expanded sidebar's labels fade in (motion.css) only while <html data-nav-fade> is set: once a session, on the first paint, and when the
// person widens it; never again on a load or a page change (design/rt3.css stops the fade otherwise)
const FADE_KEY = "officeos:nav-faded";
function fadeOnce() {
  const d = document.documentElement;
  d.setAttribute("data-nav-fade", "");
  window.setTimeout(() => d.removeAttribute("data-nav-fade"), 700);
}
try { if (typeof window !== "undefined" && !window.sessionStorage.getItem(FADE_KEY)) { window.sessionStorage.setItem(FADE_KEY, "1"); fadeOnce(); } } catch { /* storage blocked: no fade */ }

export function storedChoice() {
  let v = null;
  try { v = load(personKey()) ?? load(NAV_KEY); } catch { v = null; }
  return v === "expanded" || v === "collapsed" ? v : null;
}
export function wideNow() {
  const pref = readPrefs().sidebar;
  if (pref === "expanded" || pref === "collapsed") return pref === "expanded";
  const choice = storedChoice();
  return choice === "expanded";   // POLISH-1 (D6): with no choice the desktop opens on the slim rail (was: expanded from 1280 px)
}
function apply() {
  document.documentElement.toggleAttribute("data-nav-wide", wideNow());
  listeners.forEach((cb) => cb());
}
// The person's choice: kept (a browser that can't store it still switches for this page).
export function setWide(wide) {
  try { save(personKey(), wide ? "expanded" : "collapsed"); } catch { /* storage blocked: this page only */ }
  if (wide && !document.documentElement.hasAttribute("data-nav-wide")) fadeOnce();   // RT3: the person widened it
  document.documentElement.toggleAttribute("data-nav-wide", wide);
  listeners.forEach((cb) => cb());
}
const read = () => document.documentElement.hasAttribute("data-nav-wide");
const subscribe = (cb) => { listeners.add(cb); return () => listeners.delete(cb); };

// The current width as React state; with no stored choice it follows the 1280 px line as the window is resized.
export function useNavWide() {
  useEffect(() => {
    const m = window.matchMedia(WIDE_QUERY);
    const onChange = () => { if (!storedChoice() && readPrefs().sidebar === "remember") apply(); };
    m.addEventListener("change", onChange);
    const off = subscribePrefs(apply);
    apply();
    return () => { m.removeEventListener("change", onChange); off(); };
  }, []);
  return useSyncExternalStore(subscribe, read);
}