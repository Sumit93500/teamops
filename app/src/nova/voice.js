// Nova's voice (FX1): the browser's OWN speech tools and nothing else. No package, no backend, no network call made by the app: the
// browser may send speech to its own service to turn it into text (the first-use notice says so), and the app never records or stores
// audio. At the backend stage this file is replaced by a server speech provider (docs/nova.md), as nova/provider.js is for answers.
//   Talk to Nova   useVoiceInput: push to talk with SpeechRecognition (webkit-prefixed too). It listens only while on, fills the text box
//                  with the words and NEVER sends on its own; "Send when I stop speaking" (off by default) may send them. Voice alone
//                  never confirms or performs anything: a reply that would change data still waits for the normal Confirm click.
//                  It stops on a second tap, on Esc, on leaving the page, and when the tab loses focus or is hidden.
//   Nova talks     speak / stopSpeaking / useSpeaking: speechSynthesis, one utterance at a time; a new one cancels the last.
import { useEffect, useRef, useState, useSyncExternalStore } from "react";

export const recognitionCtor = () => (typeof window === "undefined" ? null : window.SpeechRecognition || window.webkitSpeechRecognition || null);
export const synth = () => (typeof window !== "undefined" && window.speechSynthesis && typeof window.SpeechSynthesisUtterance === "function" ? window.speechSynthesis : null);

// ---------- the voice that matches a language ----------
const LANG_WORD = { "en-IN": "English", "en-GB": "English", "en-US": "English", "hi-IN": "Hindi" };
const norm = (v) => String(v?.lang ?? "").replace("_", "-").toLowerCase();
export function pickVoice(voices, lang) {
  const list = voices ?? [], want = String(lang).toLowerCase(), base = want.slice(0, 2);
  return list.find((v) => norm(v) === want) ?? list.find((v) => norm(v) === base || norm(v).startsWith(`${base}-`)) ?? null;
}
export const noVoiceMessage = (lang) => `This device has no ${LANG_WORD[lang] ?? "matching"} voice, so replies stay as text.`;
// voices load late in some browsers: wait for them once, briefly
export function voicesReady(s = synth()) {
  return new Promise((resolve) => {
    if (!s) { resolve([]); return; }
    const now = s.getVoices?.() ?? [];
    if (now.length) { resolve(now); return; }
    let done = false;
    const finish = () => { if (done) return; done = true; try { s.removeEventListener?.("voiceschanged", finish); } catch { /* none */ } resolve(s.getVoices?.() ?? []); };
    try { s.addEventListener?.("voiceschanged", finish); } catch { /* none */ }
    window.setTimeout(finish, 600);
  });
}

// ---------- Nova talks ----------
let speakingId = null, ticket = 0;
const subs = new Set();
const setSpeaking = (id) => { speakingId = id; subs.forEach((f) => f()); };
export const useSpeaking = () => useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, () => speakingId);
export function stopSpeaking() {
  ticket += 1;
  const s = synth();
  if (s) { try { s.cancel(); } catch { /* nothing was speaking */ } }
  if (speakingId !== null) setSpeaking(null);
}
const plain = (t) => String(t ?? "").replace(/[✓→←️‍\u{1F300}-\u{1FAFF}☀-➿]/gu, "").replace(/\s+/g, " ").trim();
export const replyWords = (m) => [m.text, ...(m.items ?? [])].map(plain).filter(Boolean).join(". ");
// -> { ok: true } | { ok: false, message }
export async function speak(id, text, lang) {
  const s = synth();
  if (!s) return { ok: false, message: "This browser can't read replies aloud." };
  stopSpeaking();
  const mine = ticket;
  const voice = pickVoice(await voicesReady(s), lang);
  if (mine !== ticket) return { ok: true };   // a newer request (or a Stop) took over while the voices loaded
  if (!voice) return { ok: false, message: noVoiceMessage(lang) };
  const words = plain(text);
  if (!words) return { ok: true };
  const u = new window.SpeechSynthesisUtterance(words);
  u.lang = lang; u.voice = voice;
  const done = () => { if (speakingId === id && mine === ticket) setSpeaking(null); };
  u.onend = done; u.onerror = done;
  setSpeaking(id);
  try { s.speak(u); } catch { setSpeaking(null); return { ok: false, message: "This device couldn't read that aloud." }; }
  return { ok: true };
}

// ---------- Talk to Nova ----------
export const MIC_BLOCKED = "The microphone is blocked. Allow it in the browser's site settings.";
const ERROR_WORDS = {
  "not-allowed": MIC_BLOCKED, "service-not-allowed": MIC_BLOCKED,
  "no-speech": "I didn't hear anything. Tap the microphone and try again.",
  "audio-capture": "No microphone was found on this device.",
  network: "The browser's speech service couldn't be reached. You can type instead.",
};
// opts: { lang, sendOnStop, getText(), setText(string), send(string) } read fresh on every use (kept in a ref)
export function useVoiceInput(opts) {
  const [listening, setListening] = useState(false);
  const [message, setMessage] = useState("");
  const o = useRef(opts); o.current = opts;
  const session = useRef(null);   // { rec, reason, base }
  const supported = Boolean(recognitionCtor());

  const stop = (reason = "cancel") => {   // "tap" ends the way a pause does (the words so far are kept, and may be sent); anything else cancels
    const s = session.current;
    if (!s) return false;
    s.reason = reason;
    session.current = null;
    setListening(false);
    try { reason === "tap" ? s.rec.stop() : s.rec.abort(); } catch { /* it had already ended */ }
    return true;
  };
  const start = () => {
    const R = recognitionCtor();
    if (!R || session.current) return;
    setMessage("");
    const s = { rec: null, reason: null, base: o.current.getText().trim() };
    let rec;
    try { rec = new R(); } catch { setMessage(ERROR_WORDS.network); return; }
    s.rec = rec;
    rec.lang = o.current.lang; rec.continuous = false; rec.interimResults = true; rec.maxAlternatives = 1;
    let heard = "";
    rec.onresult = (e) => {
      if (session.current !== s) return;
      heard = Array.from(e.results ?? []).map((r) => r?.[0]?.transcript ?? "").join(" ").replace(/\s+/g, " ").trim();
      o.current.setText(s.base ? `${s.base} ${heard}` : heard);   // the words fill the box; nothing is sent here
    };
    rec.onerror = (e) => {
      const code = e?.error ?? "error";
      if (code === "aborted") return;
      if (session.current === s) { session.current = null; setListening(false); }
      s.reason = s.reason ?? "error";
      setMessage(ERROR_WORDS[code] ?? "Voice input stopped. You can type instead.");
    };
    rec.onend = () => {
      const natural = session.current === s;
      if (natural) { session.current = null; setListening(false); }
      // "Send when I stop speaking" (off by default): only after the person stopped, by pausing or by tapping, never after Esc, leaving, losing focus or an error
      if ((natural || s.reason === "tap") && heard && o.current.sendOnStop) o.current.send(s.base ? `${s.base} ${heard}` : heard);
    };
    session.current = s;
    try { rec.start(); setListening(true); } catch { session.current = null; setListening(false); setMessage("Voice input couldn't start. You can type instead."); }
  };
  const toggle = () => { if (session.current) stop("tap"); else start(); };

  // leaving the page and losing focus end it; so does the component going away (a page change builds a new Shell)
  useEffect(() => {
    const off = () => { stop("cancel"); };
    const hidden = () => { if (document.hidden) off(); };
    window.addEventListener("blur", off); window.addEventListener("pagehide", off); document.addEventListener("visibilitychange", hidden);
    return () => { window.removeEventListener("blur", off); window.removeEventListener("pagehide", off); document.removeEventListener("visibilitychange", hidden); stop("cancel"); };
  }, []);   // eslint-disable-line react-hooks/exhaustive-deps
  return { supported, listening, message, setMessage, toggle, stop, isOn: () => session.current !== null };
}