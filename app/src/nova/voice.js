// Nova's voice (FX1): the browser's OWN speech tools and nothing else. No package, no backend, no network call made by the app: the
// browser may send speech to its own service to turn it into text (the first-use notice says so), and the app never records or stores
// audio. At the backend stage this file is replaced by a server speech provider (docs/nova.md), as nova/provider.js is for answers.
//   Talk to Nova   useVoiceInput: push to talk with SpeechRecognition (webkit-prefixed too). It listens only while on, fills the text box
//                  with the words and NEVER sends on its own; "Send when I stop speaking" (off by default) may send them. Voice alone
//                  never confirms or performs anything: a reply that would change data still waits for the normal Confirm click.
//                  It stops on a second tap, on Esc, on leaving the page, and when the tab loses focus or is hidden.
//   Nova talks     speak / stopSpeaking / useSpeaking: speechSynthesis, one utterance at a time; a new one cancels the last.
// RT4a: it never fails silently. Each case has its words (VOICE_MESSAGES): no speech-to-text in this browser (Firefox), the microphone
//   blocked for this site (the padlock, Site settings, Microphone), no microphone, the microphone busy, nothing heard (an error, or a session
//   that ended with no words), no network (checked before starting too), a microphone that never started (no sound within
//   START_WAIT_MS), a page that isn't secure. testMicrophone() asks for the microphone once, closes it at once and keeps nothing.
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
// RT4a: every way it can go wrong, in plain words
export const VOICE_MESSAGES = {
  unsupported: "This browser can't turn speech into text (Firefox, for example). Use Chrome, Edge or Safari, or type your question.",
  blocked: "The microphone is blocked for this site. Click the padlock in the address bar, open Site settings, set Microphone to Allow, then try again.",
  noMic: "No microphone was found. Plug one in or switch it on, then try again.",
  busy: "The microphone is in use by another app. Close that app, then try again.",
  nothing: "I didn't hear anything. Tap the microphone and speak, or use Test microphone below.",
  network: "The browser's speech service couldn't be reached. Check your connection, or type instead.",
  notStarted: "The microphone didn't start. Use Test microphone below, or type instead.",
  insecure: "The microphone works only on a secure (https) page.",
  language: "This browser can't listen in that language. Choose another in Voice settings.",
  works: "The microphone works. Tap the microphone button and speak.",
  worksOffline: "The microphone works, but you're offline: the browser's speech service needs the internet.",
};
export const MIC_BLOCKED = VOICE_MESSAGES.blocked;
export const START_WAIT_MS = 8000;
const ERROR_WORDS = {
  "not-allowed": MIC_BLOCKED, "service-not-allowed": MIC_BLOCKED,
  "no-speech": VOICE_MESSAGES.nothing,
  "audio-capture": VOICE_MESSAGES.noMic,
  network: VOICE_MESSAGES.network,
  "language-not-supported": VOICE_MESSAGES.language,
};
const offline = () => typeof navigator !== "undefined" && navigator.onLine === false;
// RT4a: "Test microphone": the microphone asked for once and closed at once (nothing is recorded or kept) -> { ok, code, message }
export async function testMicrophone() {
  if (!recognitionCtor()) return { ok: false, code: "unsupported", message: VOICE_MESSAGES.unsupported };
  if (typeof window !== "undefined" && window.isSecureContext === false) return { ok: false, code: "insecure", message: VOICE_MESSAGES.insecure };
  const md = typeof navigator !== "undefined" ? navigator.mediaDevices : null;
  if (!md?.getUserMedia) return { ok: false, code: "noMic", message: VOICE_MESSAGES.noMic };
  try {
    const stream = await md.getUserMedia({ audio: true });
    stream.getTracks().forEach((t) => t.stop());
  } catch (e) {
    const name = e?.name ?? "";
    if (name === "NotAllowedError" || name === "SecurityError" || name === "PermissionDeniedError") return { ok: false, code: "blocked", message: VOICE_MESSAGES.blocked };
    if (name === "NotFoundError" || name === "DevicesNotFoundError" || name === "OverconstrainedError") return { ok: false, code: "noMic", message: VOICE_MESSAGES.noMic };
    if (name === "NotReadableError" || name === "TrackStartError" || name === "AbortError") return { ok: false, code: "busy", message: VOICE_MESSAGES.busy };
    return { ok: false, code: "notStarted", message: VOICE_MESSAGES.notStarted };
  }
  if (offline()) return { ok: false, code: "network", message: VOICE_MESSAGES.worksOffline };
  return { ok: true, code: "works", message: VOICE_MESSAGES.works };
}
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
    if (!R) { setMessage(VOICE_MESSAGES.unsupported); return; }   // RT4a: never silent
    if (session.current) return;
    if (offline()) { setMessage(VOICE_MESSAGES.network); return; }   // RT4a: the speech service needs the network
    setMessage("");
    const s = { rec: null, reason: null, base: o.current.getText().trim(), sound: false, failed: false, timer: 0 };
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
    rec.onaudiostart = () => { s.sound = true; };   // RT4a: the microphone really started
    rec.onerror = (e) => {
      const code = e?.error ?? "error";
      window.clearTimeout(s.timer);
      if (code === "aborted") return;
      s.failed = true;
      if (session.current === s) { session.current = null; setListening(false); }
      s.reason = s.reason ?? "error";
      setMessage(ERROR_WORDS[code] ?? "Voice input stopped. You can type instead.");
    };
    rec.onend = () => {
      const natural = session.current === s;
      window.clearTimeout(s.timer);
      if (natural) { session.current = null; setListening(false); }
      if (natural && !heard && !s.failed) setMessage(VOICE_MESSAGES.nothing);   // RT4a: it ended on its own with no words and no error
      // "Send when I stop speaking" (off by default): only after the person stopped, by pausing or by tapping, never after Esc, leaving, losing focus or an error
      if ((natural || s.reason === "tap") && heard && o.current.sendOnStop) o.current.send(s.base ? `${s.base} ${heard}` : heard);
    };
    session.current = s;
    try { rec.start(); setListening(true); } catch { session.current = null; setListening(false); setMessage(VOICE_MESSAGES.notStarted); return; }
    // RT4a: no sound at all within START_WAIT_MS: the microphone never started (some desktops say nothing)
    s.timer = window.setTimeout(() => { if (session.current === s && !s.sound && !heard) { s.failed = true; stop("cancel"); setMessage(VOICE_MESSAGES.notStarted); } }, START_WAIT_MS);
  };
  const toggle = () => { if (session.current) stop("tap"); else start(); };

  // leaving the page and losing focus end it; so does the component going away (a page change builds a new Shell)
  useEffect(() => {
    const off = () => { stop("cancel"); };
    const hidden = () => { if (document.hidden) off(); };
    window.addEventListener("blur", off); window.addEventListener("pagehide", off); document.addEventListener("visibilitychange", hidden);
    return () => { window.removeEventListener("blur", off); window.removeEventListener("pagehide", off); document.removeEventListener("visibilitychange", hidden); stop("cancel"); };
  }, []);   // eslint-disable-line react-hooks/exhaustive-deps
  return { supported, listening, message, setMessage, toggle, stop, isOn: () => session.current !== null, unsupportedMessage: supported ? "" : VOICE_MESSAGES.unsupported };
}