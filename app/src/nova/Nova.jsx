// Nova (NOVA; SD2 redesigned): the assistant's launcher and panel.
//   launcher   a 72 px orb (an original four-point "nova" mark on an indigo-to-cyan sphere with a warm glint), a soft breathing glow
//              and a green online dot (the two ambient loops of design/motion.css; they rest while the tab is hidden); "Ask Nova"
//              beside it until the person first opens it (remembered per person, in a try/catch)
//   panel      about 440 x 720 (88vh at most); Expand makes it a full-height side panel (about 520 px); the whole screen on a phone.
//              Esc closes it and focus goes back to the orb; opening it puts focus in the question box; new answers are announced
//              (role="log", aria-live); Enter sends, Shift+Enter starts a new line; a "Latest" button when scrolled up.
//   messages   bubbles with a small avatar and the office time; a typing row before each answer; result cards (leave bars, a task
//              list); a Confirm card for anything that changes data, which does nothing until Confirm; a friendly error if an
//              answer fails. The first message offers the role's suggestions as cards (emoji decorative, the words kept).
// RT4a: the mark is NovaMark (nova/NovaMark.jsx: the accent's orb with a flowing N; idle, listening, thinking, unread); on a phone the
//   button floats at the bottom right above the safe area (design/rt3.css); "Test microphone" under the box when voice is on, and the
//   reason in words whenever voice can't work (nova/voice.js VOICE_MESSAGES)
// Answers come through nova/provider.js from the signed-in person's own records. The chat lives in memory (nova/chat.js) and goes on
// sign out.
// NV2 (Round C): the Confirm card in the accent, with what it will do (its kind's mark and its lines); a punch reads the location ONCE, on
//   the Confirm press, as the dashboard's button does; a confirmed "open" goes to its page; replies and their follow-ups in the asker's
//   language (Hindi, Hinglish); chips by the page the person is on; a chart card from the chart layer (components/charts); the Help
//   page's Ask Nova box (window event "nova:ask") opens the panel and asks; the microphone says "Stop" while it listens and, on a page
//   that isn't secure, says why it can't; on a phone the panel is a bottom sheet (design/nv2.css)
import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useSession, useData } from "../data/hooks.js";
import { bump } from "../data/bus.js";
import { waitingFor } from "../data/waiting.js";
import { findablePages } from "../shell/Sidebar.jsx";
import { helpFor, guideAnswers } from "../pages/Help.jsx";
import { readLocationOnce } from "../ui/readLocation.js";   // NV2: a punch confirmed in Nova reads the location once, on the press
import { DonutList, FlowArea } from "../components/charts/Charts.jsx";   // NV2: charts by asking
import "../design/nv2.css";
import { openable } from "../shell/appNav.js";
import { can } from "../../../assets/js/core/rbac.js";
import { officeNow } from "../../../assets/js/data/shift-engine.js";
import { pageUrl } from "../routes.js";
import { askNova, confirmNova, chipsFor, greetingFor, providerNote, sayIn } from "./provider.js";
import { useChat, addMessage, updateMessage, setOpen } from "./chat.js";
import { motionMs } from "../ui/motion.js";
import { novaVoiceEnabled } from "../../../assets/js/data/nova-settings.js";   // FX1: the Admin's switch
import { useVoiceInput, useSpeaking, speak, stopSpeaking, replyWords, synth, pickVoice, voicesReady, noVoiceMessage, testMicrophone, VOICE_MESSAGES } from "./voice.js";   // FX1; RT4a: testMicrophone
import NovaMark from "./NovaMark.jsx";   // RT4a
import { useVoicePrefs, setVoicePrefs, LANGS, noticeSeen, markNoticeSeen } from "./voicePrefs.js";   // FX1
import "../design/nova.css";
import { Select } from "../components/Kit.jsx";   // RD2 (addendum 3): the one field select

const CLOSE = "M6 6l12 12M18 6L6 18";
const SEND = "M5 12h13M12 5l7 7-7 7";
const EXPAND = "M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7";
const SHRINK = "M10 4v6H4M14 20v-6h6M4 10l6-6M20 14l-6 6";
const CHECK = "M5 12.5l4.5 4.5L19 7.5";
const DOWN = "M12 5v14M5 12l7 7 7-7";
const MIC = "M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21";
const SLIDERS = "M4 7h9M17 7h3M4 17h3M11 17h9M15 4v6M9 14v6";
const SPEAKER = "M5 9.5v5h3l4.5 3.5v-12L8 9.5H5zM16 9.5a3.5 3.5 0 0 1 0 5M18.5 7a7 7 0 0 1 0 10";
const STOPSQ = "M7.5 7.5h9v9h-9z";
const Icon = ({ d, cls = "icon" }) => <svg className={cls} viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>;
// RT4a: the orb is NovaMark at Nova's three sizes; a message's small one is still
const ORB_PX = { lg: 72, md: 36, sm: 26 };
export function Orb({ size = "lg", state = "idle", unread = false }) {
  return <NovaMark size={ORB_PX[size] ?? 40} state={state} unread={unread} still={size === "sm"} className={`nova-orb nova-orb--${size}`} />;
}
// a suggestion's decorative emoji, by what it is about
const EMOJI = [[/leave|holiday/i, "🏖️"], [/attendance/i, "🕘"], [/task|to-do/i, "✅"], [/payslip|payroll|expense/i, "💸"], [/team|approval|users|manager/i, "👥"], [/announcement/i, "📣"], [/it /i, "💻"], [/settings/i, "⚙️"]];
const emojiFor = (label) => EMOJI.find(([re]) => re.test(`${label} `))?.[1] ?? "✨";
const nowWords = () => { const m = officeNow().minutes, h = Math.floor(m / 60); return `${((h + 11) % 12) + 1}:${String(m % 60).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`; };
// RT4b: on a phone the closed button steps aside while the page scrolls down and while a text field has focus, and comes back on
//   scroll up or blur (a fade in design/rt4b.css; none under reduced motion). A field inside Nova itself doesn't count.
const FIELD = "input:not([type=checkbox]):not([type=radio]):not([type=button]):not([type=submit]):not([type=range]), textarea, select, [contenteditable=''], [contenteditable='true']";
function usePhoneTuck(open) {
  const [tucked, setTucked] = useState(false);
  useEffect(() => {
    if (open) { setTucked(false); return undefined; }
    const mq = window.matchMedia("(max-width: 560px)");
    let lastY = window.scrollY, typing = false, down = false;
    const sync = () => setTucked(mq.matches && (typing || down));
    const onScroll = () => {
      const y = window.scrollY, d = y - lastY;
      if (Math.abs(d) < 6) return;
      down = d > 0 && y > 24;
      lastY = y;
      sync();
    };
    const isField = (el) => el instanceof Element && el.matches(FIELD) && !el.closest(".nova-launch, .nova-panel");
    const onIn = (e) => { typing = isField(e.target); sync(); };
    const onOut = () => { window.setTimeout(() => { typing = isField(document.activeElement); sync(); }, 0); };
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("focusin", onIn);
    document.addEventListener("focusout", onOut);
    mq.addEventListener?.("change", sync);
    typing = isField(document.activeElement); sync();
    return () => {
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("focusin", onIn);
      document.removeEventListener("focusout", onOut);
      mq.removeEventListener?.("change", sync);
    };
  }, [open]);
  return tucked;
}
// POLISH-1 (D5): the closed button never covers the page. Where it would sit over a control or text (a Save bar, "Nudge all", a filter's
// "Clear All", a status line), it docks: a slim tab in the page's right-hand gutter (design/polish1.css), still a button that opens Nova.
// Checked on scroll, resize, a navigation and DOM changes, by the page's elements under the button's box.
const COVERABLE = "a[href], button, input, select, textarea, label, summary, [role=button], [role=tab], [role=link], [tabindex]:not([tabindex='-1'])";
function useClearance(open, fab, path) {
  const [docked, setDocked] = useState(false);
  useEffect(() => {
    if (open) { setDocked(false); return undefined; }
    let raf = 0;
    const covers = () => {
      const btn = fab.current; if (!btn) return false;
      const launch = btn.closest(".nova-launch");
      const was = launch?.classList.contains("is-docked");
      if (was) launch.classList.remove("is-docked");   // measure the full button's place
      const r = btn.getBoundingClientRect();
      if (was) launch.classList.add("is-docked");
      if (!r.width) return false;
      const pts = [];
      for (const fx of [0.15, 0.5, 0.85]) for (const fy of [0.15, 0.5, 0.85]) pts.push([r.left + r.width * fx, r.top + r.height * fy]);
      return pts.some(([x, y]) => document.elementsFromPoint(x, y).some((el) => {
        if (el.closest(".nova-launch, .nova-panel, #bottom-bar, .bbar")) return false;
        if (el.matches(COVERABLE) || el.closest(COVERABLE)) return true;
        return [...el.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim() !== "");
      }));
    };
    const check = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => setDocked(covers())); };
    const mo = new MutationObserver(check);
    const main = document.getElementById("main");
    if (main) mo.observe(main, { childList: true, subtree: true, characterData: true });
    window.addEventListener("scroll", check, { passive: true });
    window.addEventListener("resize", check);
    main?.addEventListener("animationend", check); main?.addEventListener("transitionend", check);   // rows that slide or fade in settle late, with no change to the DOM
    const t = window.setTimeout(check, 400);
    check();
    return () => { cancelAnimationFrame(raf); window.clearTimeout(t); mo.disconnect(); window.removeEventListener("scroll", check); window.removeEventListener("resize", check); main?.removeEventListener("animationend", check); main?.removeEventListener("transitionend", check); };
  }, [open, fab, path]);
  return docked;
}
const hintKey = (id) => `officeos:nova-hinted:${id}`;
const hinted = (id) => { try { return localStorage.getItem(hintKey(id)) === "1"; } catch { return true; } };
const markHinted = (id) => { try { localStorage.setItem(hintKey(id), "1"); } catch { /* the label just shows again next visit */ } };

// What only the app knows, for the person signed in: the pages they may open, the Help answers they may follow, what waits for them
// NV2: + page (the path, for the page's chips) and the Help guides (their steps) before the short answers
function contextFor(userId, role, page = "") {
  const pages = findablePages(userId, role);
  const help = [...guideAnswers(openable, can), ...helpFor(openable, can).flatMap(([, items]) => items)];
  const w = waitingFor(userId, role?.key);
  const waiting = Object.fromEntries(Object.entries(w).map(([k, list]) => [k, list.length]));
  return { userId, now: Date.now(), pages, help, waiting, page };
}
// NV2: what each kind of action is, for the Confirm card's mark
const ACTION_MARK = { "open-page": "↗️", "check-in": "🕘", "check-out": "🏁", "apply-leave": "🏖️", "add-task": "📝", "raise-ticket": "🎫", "decide-leave": "✅", "mark-read": "📣" };

function ResultCard({ card, id }) {
  if (card?.kind === "bars") return (
    <ul className="nova-card nova-card--bars" aria-hidden="true">
      {card.rows.map((r) => (
        <li key={r.label}><span className="nova-bar__label">{r.label.replace(/ leave$/, "")}</span>
          <span className="nova-bar"><span className="nova-bar__fill" style={{ "--w": `${r.max ? Math.round((r.value / r.max) * 100) : 0}%` }} /></span>
          <span className="nova-bar__value">{r.value}</span></li>
      ))}
    </ul>
  );
  if (card?.kind === "tasks") return (
    <ul className="nova-card nova-card--tasks" aria-hidden="true">
      {card.rows.map((r, i) => <li key={i} data-dom={r.tone}><span className="nova-task__dot" /><span className="nova-task__title">{r.title}</span><span className="nova-task__note">{r.note}</span></li>)}
    </ul>
  );
  // NV2: a chart of the person's own data, drawn by the shared chart layer (its name, its table and its keyboard reading come with it)
  if (card?.kind === "chart") return (
    <div className="nova-card nova-card--chart" data-chart-type={card.type}>
      {card.type === "area"
        ? <FlowArea chart={card.chart} id={`nova-chart-${id}`} height={170} labelHeader="Day" />
        : <DonutList chart={card.chart} id={`nova-chart-${id}`} labelHeader="Kind" caption={card.chart.unit ?? ""} />}   {/* Round C, block 3: parts of a whole */}
    </div>
  );
  return null;
}

function Message({ m, first, onChip, onConfirm, onLink, canListen = false, speakingId = null, onListen = null }) {
  const nova = m.from === "nova";
  return (
    <div className={`nova-msg nova-msg--${m.from}`} data-from={m.from} data-intent={m.intent ?? undefined} data-lang={m.lang ?? undefined}>
      {nova && <Orb size="sm" />}
      <div className="nova-msg__body">
        <div className="nova-bubble">
          <p className="nova-msg__text">{m.text}</p>
          {m.items?.length > 0 && <ul className={`nova-msg__items${m.card ? " visually-hidden" : ""}`}>{m.items.map((x, i) => <li key={i}>{x}</li>)}</ul>}
          {m.card && <ResultCard card={m.card} id={m.id} />}
          {m.links?.length > 0 && (
            <div className="nova-msg__links">{m.links.map((l) => <Link key={l.href} className="nova-link" to={pageUrl(l.href)} onClick={onLink}>{l.label}<span aria-hidden="true"> →</span></Link>)}</div>
          )}
        </div>
        {m.action && m.state === "asked" && (
          <div className="nova-confirm" role="group" aria-label="Confirm or cancel" data-kind={m.action.kind}>
            <p className="nova-confirm__what"><span className="nova-confirm__mark" aria-hidden="true">{ACTION_MARK[m.action.kind] ?? "📝"}</span>{m.action.title}</p>
            <p className="nova-confirm__note">Nothing changes until you confirm.</p>
            <div className="nova-confirm__buttons">
              <button type="button" className="nova-btn nova-btn--confirm m-press" id="nova-confirm" onClick={() => onConfirm(m, true)}><Icon d={CHECK} />{m.action.confirm}</button>
              <button type="button" className="nova-btn m-press" id="nova-cancel" onClick={() => onConfirm(m, false)}><Icon d={CLOSE} />{m.action.cancel}</button>
            </div>
          </div>
        )}
        {m.chips?.length > 0 && m.last && (first
          ? <div className="nova-suggest">{m.chips.map((c) => <button key={c} type="button" className="nova-suggest__card m-lift m-ring" data-chip={c} onClick={() => onChip(c)}><span className="nova-suggest__emoji" aria-hidden="true">{emojiFor(c)}</span><span>{c}</span></button>)}</div>
          : <div className="nova-chips">{m.chips.map((c) => <button key={c} type="button" className="nova-chip m-press" data-chip={c} onClick={() => onChip(c)}>{c}</button>)}</div>)}
        {canListen && nova && m.text ? (
          <div className="nova-msg__meta">
            {m.time && <span className="nova-msg__time">{m.time}</span>}
            <button type="button" className={`nova-listen m-press${speakingId === m.id ? " is-speaking" : ""}`} data-listen={m.id} aria-label={speakingId === m.id ? "Stop reading this reply" : "Listen to this reply"} onClick={() => onListen(m)}>
              <Icon d={speakingId === m.id ? STOPSQ : SPEAKER} />{speakingId === m.id ? "Stop" : "Listen"}
            </button>
          </div>
        ) : (m.time && <span className="nova-msg__time">{m.time}</span>)}
      </div>
    </div>
  );
}

export default function Nova() {
  const { userId, role, user } = useSession();
  const chat = useChat(userId);
  const navigate = useNavigate();
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [side, setSide] = useState(false);
  const [away, setAway] = useState(false);   // scrolled up from the latest
  const [hint, setHint] = useState(() => (userId ? !hinted(userId) : false));
  const [seenCount, setSeenCount] = useState(0);   // RT4a: replies read so far (a reply that came while closed is unread)
  const [micTest, setMicTest] = useState(null);    // RT4a: { busy } | { ok, code, message }
  const fab = useRef(null), input = useRef(null), logRef = useRef(null);
  const open = chat.open;
  const tucked = usePhoneTuck(open);   // RT4b
  // FX1: voice. voiceOn is the Admin's switch ("Voice for Nova"); prefs are this person's own (language, read aloud, send when I stop speaking).
  const voiceOn = useData(() => novaVoiceEnabled(), []);
  const prefs = useVoicePrefs(userId);
  const speakingId = useSpeaking();
  const loc = useLocation();
  const docked = useClearance(open, fab, loc.pathname);   // POLISH-1 (D5)
  const [vSet, setVSet] = useState(false);       // the voice settings section is open
  const [seen, setSeen] = useState(() => noticeSeen(userId));   // the one-time notice
  const [voiceNote, setVoiceNote] = useState("");   // "This device has no Hindi voice, ..." under the box
  const [langNote, setLangNote] = useState("");     // the same, in the settings, for the chosen language
  const textRef = useRef(text), askRef = useRef(null);
  textRef.current = text;
  const voice = useVoiceInput({ lang: prefs.lang, sendOnStop: prefs.sendOnStop, getText: () => textRef.current, setText: (t) => setText(t.slice(0, 500)), send: (q) => askRef.current?.(q) });
  const micShown = voiceOn && voice.supported, canListen = voiceOn && Boolean(synth());
  useEffect(() => { setSeen(noticeSeen(userId)); }, [userId]);
  useEffect(() => { voice.stop("cancel"); stopSpeaking(); }, [loc.pathname]);   // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => { stopSpeaking(); }, []);
  useEffect(() => { if (!micShown) voice.stop("cancel"); if (!canListen) stopSpeaking(); }, [micShown, canListen]);   // eslint-disable-line react-hooks/exhaustive-deps
  const showNotice = (micShown || canListen) && !seen;
  useEffect(() => {   // the notice is shown once: seeing it (the panel opened with it there) is enough
    if (!open || !showNotice) return undefined;
    return () => { markNoticeSeen(userId); setSeen(true); };
  }, [open, showNotice, userId]);
  useEffect(() => {
    if (!open || !vSet || !synth()) { setLangNote(""); return undefined; }
    let live = true;
    voicesReady().then((v) => { if (live) setLangNote(pickVoice(v, prefs.lang) ? "" : noVoiceMessage(prefs.lang)); });
    return () => { live = false; };
  }, [open, vSet, prefs.lang]);

  useEffect(() => { setHint(userId ? !hinted(userId) : false); }, [userId]);
  useEffect(() => { if (open) setSeenCount(chat.messages.length); }, [open, chat.messages.length]);   // RT4a
  const close = () => { voice.stop("cancel"); setOpen(false); window.requestAnimationFrame(() => fab.current?.focus()); };
  const opened = () => {
    setOpen(true);
    if (hint) { markHinted(userId); setHint(false); }
    if (!chat.messages.length) addMessage(userId, { from: "nova", intent: "hello", time: nowWords(), ...greetingFor(contextFor(userId, role, loc.pathname)), chips: chipsFor(contextFor(userId, role, loc.pathname)).chips });
  };
  const toLatest = () => { if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight; setAway(false); };
  useEffect(() => { if (open) window.requestAnimationFrame(() => input.current?.focus()); }, [open]);
  // NV2: the Help page's Ask Nova box: open the panel and ask, as if typed here (a change still waits for Confirm)
  useEffect(() => {
    if (!userId) return undefined;
    const onAsk = (e) => { const q = String(e.detail ?? "").trim(); if (!q) return; if (!chat.open) opened(); window.setTimeout(() => askRef.current?.(q), 0); };
    window.addEventListener("nova:ask", onAsk);
    return () => window.removeEventListener("nova:ask", onAsk);
  });
  useEffect(() => { toLatest(); }, [chat.messages.length, open, busy]);   // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key !== "Escape" || document.querySelector(".modal.is-open")) return;
      e.preventDefault();
      if (voice.stop("cancel")) return;   // FX1: Esc stops the microphone first; a second Esc closes the panel
      close();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);   // eslint-disable-line react-hooks/exhaustive-deps

  if (!userId || !user) return null;

  const ask = async (q) => {
    const question = String(q ?? "").trim();   // FX1: a question from the microphone arrives here like a typed one: a change still waits for Confirm
    if (!question || busy) return;
    setBusy(true);
    setText("");
    addMessage(userId, { from: "you", text: question, time: nowWords() });
    const ctx = contextFor(userId, role, loc.pathname);
    let a;
    try {
      // the typing row shows first, however quick the answer (a moment with motion, a frame without)
      await new Promise((r) => window.setTimeout(r, motionMs("--dur-slow")));
      a = await askNova(question, ctx);
    } catch {
      a = { intent: "error", text: "Sorry, something went wrong on my side. Try again, or open the page from the menu.", items: [], links: [], chips: [] };
    } finally {
      setBusy(false);
    }
    stopSpeaking();   // FX1: a new reply starts, so the last one stops
    const replyId = addMessage(userId, { from: "nova", time: nowWords(), ...a, state: a.action ? "asked" : undefined });
    if (canListen && prefs.readAloud) listen({ id: replyId, text: a.text, items: a.items });   // FX1: "Read replies aloud" (off by default)
    // one page asked for by name: go there (the link stays in the chat); NV2: a.go says so for a Hindi "kholo" too
    if (a.intent === "navigate" && a.links.length === 1 && (a.go || /^(take me to|go to|open|navigate to)\b/i.test(question))) navigate(pageUrl(a.links[0].href));
  };
  const onConfirm = async (m, yes) => {
    updateMessage(userId, m.id, { state: yes ? "confirmed" : "cancelled" });
    if (!yes) { addMessage(userId, { from: "nova", intent: "cancelled", time: nowWords(), text: sayIn("All right, nothing was changed.", m.lang) }); return; }
    // NV2: a punch reads the location once, now, on this press (as the dashboard's button does); nothing else reads it
    const punch = m.action.kind === "check-in" || m.action.kind === "check-out";
    const reading = punch ? await readLocationOnce() : null;
    const r = await confirmNova(m.action, { ...contextFor(userId, role, loc.pathname), reading }, m.lang ?? "en");
    bump();
    addMessage(userId, { from: "nova", intent: r.ok ? "done" : "refused", time: nowWords(), text: r.ok ? `${r.text} ✓` : r.text, links: r.links ?? [] });
    if (r.ok && r.navigate) navigate(pageUrl(r.navigate));
  };
  askRef.current = ask;
  // FX1: a reply's words aloud (Listen), or Stop; one utterance at a time; no voice for the language: said in one line, text only
  const listen = async (m) => {
    if (speakingId === m.id) { stopSpeaking(); return; }
    markNoticeSeen(userId); setSeen(true);
    const r = await speak(m.id, replyWords(m), prefs.lang);
    setVoiceNote(r.ok ? "" : r.message);
  };
  // NV2: on a page that isn't secure the browser won't give the microphone: said, not tried
  const insecure = typeof window !== "undefined" && window.isSecureContext === false;
  const micPress = () => { markNoticeSeen(userId); setSeen(true); if (insecure && !voice.listening) { setVoiceNote(VOICE_MESSAGES.insecure); return; } setVoiceNote(""); voice.toggle(); };
  // RT4a: the microphone asked for once, closed at once; the answer in words
  const runMicTest = async () => { if (micTest?.busy) return; markNoticeSeen(userId); setSeen(true); setMicTest({ busy: true }); setMicTest(await testMicrophone()); };
  const markState = busy ? "thinking" : voice.listening ? "listening" : "idle";
  const unread = !open && chat.messages.slice(seenCount).some((m) => m.from === "nova");
  const phone = () => window.matchMedia("(max-width: 560px)").matches;
  const last = chat.messages.length - 1;

  return (
    <>
      <div className={`nova-launch${open ? " is-open" : ""}${tucked ? " is-tucked" : ""}${docked ? " is-docked" : ""}`} data-tucked={tucked ? "true" : undefined} data-docked={docked ? "true" : undefined}>
        {hint && !open && <span className="nova-launch__label" aria-hidden="true" data-label="Ask Nova" />}
        <button type="button" className="nova-fab m-press" id="nova-open" ref={fab} aria-label={open ? "Close Nova" : "Ask Nova"} aria-expanded={String(open)} aria-controls="nova-panel"
          onClick={() => (open ? close() : opened())}>
          {open ? <span className="nova-fab__close"><Icon d={CLOSE} /></span> : <Orb state={markState} unread={unread} />}{/* RT4a: NovaMark; its badge says a reply is unread */}
        </button>
      </div>
      {open && (
        <section className={`nova-panel${side ? " nova-panel--side" : ""}`} id="nova-panel" role="dialog" aria-modal="false" aria-labelledby="nova-title">
          <header className="nova-head">
            <Orb size="md" state={markState} />
            <div className="nova-head__text">
              <h2 id="nova-title">Nova</h2>
              <p className="nova-head__status"><span className="nova-head__dot m-live-dot" aria-hidden="true" />Online · answers from your office data</p>
            </div>
            {voiceOn && <button type="button" className="nova-icon-btn" id="nova-voice-btn" aria-expanded={String(vSet)} aria-controls="nova-voice-settings" aria-label="Voice settings" onClick={() => setVSet((s) => !s)}><Icon d={SLIDERS} /></button>}
            <button type="button" className="nova-icon-btn" id="nova-expand" aria-pressed={String(side)} aria-label={side ? "Make Nova smaller" : "Expand Nova to a side panel"} onClick={() => setSide((s) => !s)}><Icon d={side ? SHRINK : EXPAND} /></button>
            <button type="button" className="nova-icon-btn" id="nova-close" aria-label="Close Nova" onClick={close}><Icon d={CLOSE} /></button>
          </header>
          <div className="nova-log" id="nova-log" ref={logRef} role="log" aria-live="polite" aria-relevant="additions" aria-label="Conversation with Nova"
            onScroll={(e) => { const el = e.currentTarget; setAway(el.scrollHeight - el.scrollTop - el.clientHeight > 80); }}>
            {chat.messages.map((m, i) => <Message key={m.id} m={{ ...m, last: i === last }} first={i === 0} onChip={ask} onConfirm={onConfirm} onLink={() => { if (phone()) close(); }} canListen={canListen} speakingId={speakingId} onListen={listen} />)}
            {busy && (
              <div className="nova-msg nova-msg--nova nova-typing" id="nova-typing">
                <Orb size="sm" />
                <div className="nova-bubble nova-typing__bubble"><span className="visually-hidden">Nova is looking</span><span className="nova-typing__dots" aria-hidden="true"><i /><i /><i /></span></div>
              </div>
            )}
          </div>
          {away && <button type="button" className="nova-latest m-press" id="nova-latest" onClick={toLatest}><Icon d={DOWN} />Latest</button>}
          {voiceOn && vSet && (
            <section className="nova-vset" id="nova-voice-settings" aria-label="Voice settings">
              <h3 className="nova-vset__title">Voice settings</h3>
              {canListen && <label className="nova-vset__row"><input type="checkbox" id="nova-read-aloud" checked={prefs.readAloud} onChange={(e) => setVoicePrefs(userId, { readAloud: e.target.checked })} />Read replies aloud</label>}
              {micShown && <label className="nova-vset__row"><input type="checkbox" id="nova-send-on-stop" checked={prefs.sendOnStop} onChange={(e) => setVoicePrefs(userId, { sendOnStop: e.target.checked })} />Send when I stop speaking</label>}
              {(micShown || canListen) && (
                <label className="nova-vset__row nova-vset__row--field" htmlFor="nova-voice-lang">Voice language
                  <Select id="nova-voice-lang" className="nova-select" value={prefs.lang} onChange={(e) => setVoicePrefs(userId, { lang: e.target.value })}>{LANGS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</Select>
                </label>
              )}
              {!voice.supported && <p className="nova-vset__note" id="nova-voice-no-mic">This browser can't turn speech into text, so the microphone is hidden.{synth() ? " Listen still works here." : ""}</p>}
              {!synth() && <p className="nova-vset__note" id="nova-voice-no-speak">This browser can't read replies aloud, so Listen is hidden.</p>}
              {langNote && <p className="nova-vset__note" id="nova-voice-no-voice">{langNote}</p>}
              <p className="nova-vset__note">The language is used for the microphone and for reading replies. Your choices are kept in this browser, for you only.</p>
            </section>
          )}
          {micShown && <div className="nova-listening" id="nova-listening" role="status" aria-live="polite">{voice.listening && <><span className="nova-listening__bars" aria-hidden="true"><i /><i /><i /><i /></span><span>Listening… tap the microphone to stop</span></>}</div>}
          {showNotice && (
            <div className="nova-vnotice" id="nova-voice-notice" role="note">
              <p>Your browser may send your voice to its own speech service to turn it into text. The app does not record or store audio.</p>
              <button type="button" className="nova-btn" id="nova-voice-notice-ok" onClick={() => { markNoticeSeen(userId); setSeen(true); }}>Got it</button>
            </div>
          )}
          <form className="nova-form" onSubmit={(e) => { e.preventDefault(); ask(text); }}>
            <label className="visually-hidden" htmlFor="nova-input">Ask Nova</label>
            <textarea id="nova-input" ref={input} className="nova-input" rows={1} value={text} maxLength={500} autoComplete="off" placeholder="Ask about your leave, tasks, pay…"
              onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); ask(text); } }} />
            {micShown && <button type="button" className={`nova-mic m-press${voice.listening ? " is-listening" : ""}`} id="nova-mic" aria-pressed={String(voice.listening)} aria-label={voice.listening ? "Stop listening" : "Speak to Nova"} onClick={micPress}>
              <Icon d={voice.listening ? STOPSQ : MIC} />{voice.listening && <span className="nova-mic__stop" aria-hidden="true">Stop</span>}</button>}{/* NV2: an obvious Stop while it listens */}
            <button type="submit" className="nova-send m-press" id="nova-send" aria-label="Send" disabled={!text.trim() || busy}><Icon d={SEND} /></button>
          </form>
          {(voiceNote || voice.message) && <p className="nova-voice-msg" id="nova-voice-msg" role="status">{voiceNote || voice.message}</p>}
          {voiceOn && micShown && insecure && <p className="nova-voice-msg" id="nova-voice-insecure" role="note">{VOICE_MESSAGES.insecure}</p>}
          {voiceOn && (
            <p className="nova-mictest" id="nova-mic-test">{/* RT4a: never silent: no speech-to-text says so; otherwise a test of the microphone */}
              {!voice.supported ? <span id="nova-mic-test-result" role="status">{voice.unsupportedMessage}</span> : (
                <>
                  <button type="button" className="nova-mictest__btn" id="nova-mic-test-btn" onClick={runMicTest} disabled={micTest?.busy || voice.listening}>{micTest?.busy ? "Testing…" : "Test microphone"}</button>
                  <span id="nova-mic-test-result" role="status" data-ok={micTest && !micTest.busy ? String(micTest.ok) : undefined}>{micTest && !micTest.busy ? micTest.message : ""}</span>
                </>
              )}
            </p>
          )}
          <p className="nova-note" id="nova-note">{providerNote}</p>
        </section>
      )}
    </>
  );
}