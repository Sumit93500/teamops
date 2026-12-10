// Nova's voice choices (FX1), per signed-in person, in this browser: "officeos:nova-voice:<employee id>"
//   { lang: "en-IN" | "hi-IN" | "en-GB" | "en-US", readAloud: boolean, sendOnStop: boolean }
// The defaults are what a person with nothing saved gets: English (India), read replies aloud OFF, send when I stop speaking OFF.
// Same pattern as data/prefs.js (a key per person, a try/catch around storage with an in-memory stand-in when the browser refuses,
// other tabs follow through the storage event) but a store of its own, so the appearance record is untouched. Also here: whether the
// person has seen the one-time voice notice ("officeos:nova-voice-notice:<id>"). The Admin's switch is not here: it is shared
// (assets/js/data/nova-settings.js). Nothing about voice is audited and no audio is ever kept.
import { useSyncExternalStore } from "react";

export const LANGS = [["en-IN", "English (India)"], ["hi-IN", "Hindi"], ["en-GB", "English (UK)"], ["en-US", "English (US)"]];
export const DEFAULTS = Object.freeze({ lang: "en-IN", readAloud: false, sendOnStop: false });
const P = "officeos:";
const key = (id) => `${P}nova-voice:${id}`;
const noticeKey = (id) => `${P}nova-voice-notice:${id}`;

const memory = new Map();
const getRaw = (k) => { if (memory.has(k)) return memory.get(k); try { return localStorage.getItem(k); } catch { return null; } };
const setRaw = (k, v) => { try { localStorage.setItem(k, v); memory.delete(k); } catch { memory.set(k, v); } };
const parse = (s) => { try { return s === null || s === undefined ? null : JSON.parse(s); } catch { return null; } };
function clean(box) {
  const out = { ...DEFAULTS };
  if (box && LANGS.some(([v]) => v === box.lang)) out.lang = box.lang;
  if (box && typeof box.readAloud === "boolean") out.readAloud = box.readAloud;
  if (box && typeof box.sendOnStop === "boolean") out.sendOnStop = box.sendOnStop;
  return out;
}

const cache = new Map();
const listeners = new Set();
const emit = () => listeners.forEach((f) => f());
const read = (id) => { if (!id) return DEFAULTS; if (!cache.has(id)) cache.set(id, clean(parse(getRaw(key(id))))); return cache.get(id); };
export const voicePrefs = (id) => read(id);
export function setVoicePrefs(id, patch) {
  if (!id) return;
  const next = clean({ ...read(id), ...patch });
  cache.set(id, next);
  setRaw(key(id), JSON.stringify(next));
  emit();
}
if (typeof window !== "undefined") {
  window.addEventListener("storage", (e) => { if (e.key === null || e.key.startsWith(`${P}nova-voice:`)) { cache.clear(); emit(); } });
}
const subscribe = (f) => { listeners.add(f); return () => listeners.delete(f); };
export const useVoicePrefs = (id) => useSyncExternalStore(subscribe, () => read(id));

// the one-time notice
export const noticeSeen = (id) => !id || getRaw(noticeKey(id)) === "1";
export const markNoticeSeen = (id) => { if (id) setRaw(noticeKey(id), "1"); };