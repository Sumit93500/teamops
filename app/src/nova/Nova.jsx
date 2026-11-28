// Nova (NOVA): the assistant's round button (bottom right, on every page after sign-in) and its panel (about 380 px; the whole screen on
// a phone). Esc closes it and puts focus back on the button; opening it puts focus in the question box; new answers are announced
// (role="log", aria-live). Answers come through nova/provider.js from the signed-in person's own records; quick replies follow their
// role; anything that changes data waits for a Confirm. The chat lives in memory (nova/chat.js) and goes on sign out.
import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useSession } from "../data/hooks.js";
import { bump } from "../data/bus.js";
import { waitingFor } from "../data/waiting.js";
import { findablePages } from "../shell/Sidebar.jsx";
import { helpFor } from "../pages/Help.jsx";
import { openable } from "../shell/appNav.js";
import { can } from "../../../assets/js/core/rbac.js";
import { pageUrl } from "../routes.js";
import { askNova, confirmNova, chipsFor, greetingFor, providerNote } from "./provider.js";
import { useChat, addMessage, updateMessage, setOpen } from "./chat.js";
import "../design/nova.css";

const MARK = "M12 3l1.6 4.4L18 9l-4.4 1.6L12 15l-1.6-4.4L6 9l4.4-1.6zM18.5 14l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8zM5 15l.6 1.6 1.6.6-1.6.6L5 19.4l-.6-1.6L2.8 17.2l1.6-.6z";
const CLOSE = "M6 6l12 12M18 6L6 18";
const SEND = "M4 12l16-8-6 16-2.5-6.5z";
const Icon = ({ d }) => <svg className="icon" viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>;

// What only the app knows, for the person signed in: the pages they may open, the Help answers they may follow, what waits for them
function contextFor(userId, role) {
  const pages = findablePages(userId, role);
  const help = helpFor(openable, can).flatMap(([, items]) => items);
  const w = waitingFor(userId, role?.key);
  const waiting = Object.fromEntries(Object.entries(w).map(([k, list]) => [k, list.length]));
  return { userId, now: Date.now(), pages, help, waiting };
}

function Answer({ m, onChip, onConfirm, onLink }) {
  return (
    <div className={`nova-msg nova-msg--${m.from}`} data-from={m.from} data-intent={m.intent ?? undefined}>
      <p className="nova-msg__text">{m.text}</p>
      {m.items?.length > 0 && <ul className="nova-msg__items">{m.items.map((x, i) => <li key={i}>{x}</li>)}</ul>}
      {m.links?.length > 0 && (
        <div className="nova-msg__links">{m.links.map((l) => <Link key={l.href} className="nova-link" to={pageUrl(l.href)} onClick={onLink}>{l.label}</Link>)}</div>
      )}
      {m.action && m.state === "asked" && (
        <div className="nova-msg__confirm" role="group" aria-label="Confirm or cancel">
          <button type="button" className="ds-btn ds-btn--primary ds-btn--sm" id="nova-confirm" onClick={() => onConfirm(m, true)}>{m.action.confirm}</button>
          <button type="button" className="ds-btn ds-btn--sm" id="nova-cancel" onClick={() => onConfirm(m, false)}>{m.action.cancel}</button>
        </div>
      )}
      {m.chips?.length > 0 && m.last && (
        <div className="nova-chips">{m.chips.map((c) => <button key={c} type="button" className="nova-chip" data-chip={c} onClick={() => onChip(c)}>{c}</button>)}</div>
      )}
    </div>
  );
}

export default function Nova() {
  const { userId, role, user } = useSession();
  const chat = useChat(userId);
  const navigate = useNavigate();
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const fab = useRef(null), input = useRef(null), panel = useRef(null), logRef = useRef(null);
  const open = chat.open;

  const close = () => { setOpen(false); window.requestAnimationFrame(() => fab.current?.focus()); };
  const opened = () => {
    setOpen(true);
    if (!chat.messages.length) addMessage(userId, { from: "nova", intent: "hello", ...greetingFor(contextFor(userId, role)), chips: chipsFor(contextFor(userId, role)).chips });
  };
  useEffect(() => { if (open) window.requestAnimationFrame(() => input.current?.focus()); }, [open]);
  useEffect(() => { if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight; }, [chat.messages.length, open, busy]);   // busy too: the "looking" line going moves the newest answer
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key !== "Escape" || document.querySelector(".modal.is-open")) return;
      e.preventDefault(); close();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);   // eslint-disable-line react-hooks/exhaustive-deps

  if (!userId || !user) return null;

  const ask = async (q) => {
    const question = String(q ?? "").trim();
    if (!question || busy) return;
    setBusy(true);
    addMessage(userId, { from: "you", text: question });
    const ctx = contextFor(userId, role);
    const a = await askNova(question, ctx);
    addMessage(userId, { from: "nova", ...a, state: a.action ? "asked" : undefined });
    setBusy(false);
    setText("");
    // one page asked for by name: go there (the link stays in the chat)
    if (a.intent === "navigate" && a.links.length === 1 && /^(take me to|go to|open|navigate to)\b/i.test(question)) navigate(pageUrl(a.links[0].href));
  };
  const onConfirm = async (m, yes) => {
    updateMessage(userId, m.id, { state: yes ? "confirmed" : "cancelled" });
    if (!yes) { addMessage(userId, { from: "nova", intent: "cancelled", text: "All right, nothing was changed." }); return; }
    const r = await confirmNova(m.action, contextFor(userId, role));
    bump();
    addMessage(userId, { from: "nova", intent: r.ok ? "done" : "refused", text: r.text, links: r.links ?? [] });
  };
  const phone = () => window.matchMedia("(max-width: 560px)").matches;
  const last = chat.messages.length - 1;

  return (
    <>
      <button type="button" className={`nova-fab${open ? " is-open" : ""}`} id="nova-open" ref={fab} aria-label={open ? "Close Nova" : "Ask Nova"} aria-expanded={String(open)} aria-controls="nova-panel"
        onClick={() => (open ? close() : opened())}>
        <Icon d={open ? CLOSE : MARK} />
      </button>
      {open && (
        <section className="nova-panel" id="nova-panel" ref={panel} role="dialog" aria-modal="false" aria-labelledby="nova-title">
          <header className="nova-head">
            <span className="nova-head__mark" aria-hidden="true"><Icon d={MARK} /></span>
            <div className="nova-head__text">
              <h2 id="nova-title">Nova</h2>
              <p className="nova-head__note" id="nova-note">{providerNote}</p>
            </div>
            <button type="button" className="nova-close" id="nova-close" aria-label="Close Nova" onClick={close}><Icon d={CLOSE} /></button>
          </header>
          <div className="nova-log" id="nova-log" ref={logRef} role="log" aria-live="polite" aria-relevant="additions" aria-label="Conversation with Nova">
            {chat.messages.map((m, i) => <Answer key={m.id} m={{ ...m, last: i === last }} onChip={ask} onConfirm={onConfirm} onLink={() => { if (phone()) close(); }} />)}
            {busy && <p className="nova-typing">Nova is looking…</p>}
          </div>
          <form className="nova-form" onSubmit={(e) => { e.preventDefault(); ask(text); }}>
            <label className="visually-hidden" htmlFor="nova-input">Ask Nova</label>
            <input id="nova-input" ref={input} className="ds-input" value={text} maxLength={500} autoComplete="off" placeholder="Ask about your leave, tasks, pay…" onChange={(e) => setText(e.target.value)} />
            <button type="submit" className="nova-send" id="nova-send" aria-label="Send" disabled={!text.trim() || busy}><Icon d={SEND} /></button>
          </form>
        </section>
      )}
    </>
  );
}