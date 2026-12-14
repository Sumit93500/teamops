// PM1: continuous feedback on the Performance page and the dashboards' Recognition card (data/feedback.js decides who reads what).
// Who reads a piece is written on it, for the giver and the receiver. Public praise is drawn in one place, the Recognition card; the bell only counts.
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { feedbackFor, feedbackGivenBy, teamFeedback, requestsFor, recognition, giveFeedback, markFeedbackRead, setPraiseHidden, askForFeedback, declineRequest, colleagues, feedbackTags, visibilityWords, unreadFeedback,
  FEEDBACK_KINDS, VISIBILITIES, TEXT_MAX, ABOUT_MAX } from "../../../assets/js/data/feedback.js";
import { managerOf } from "../../../assets/js/data/reporting.js";
import { companyValues } from "../../../assets/js/data/company-values.js";   // EN1
import { Card, Pill } from "../components/Layout.jsx";
import { EmptyState } from "../components/Basics.jsx";
import { Field, Select, TextArea, Input } from "../components/Form.jsx";
import { Segmented } from "../components/Controls.jsx";
import Modal from "../components/Modal.jsx";
import { useData, useSession } from "../data/hooks.js";
import { bump } from "../data/bus.js";
import { useToast } from "./Toast.jsx";
import { nameOf, dayOf, plural } from "./performance.jsx";
import { PERFORMANCE, pageUrl } from "../routes.js";
import "../design/perf.css";

const KIND_DOM = { praise: "money", constructive: "leave" };
const VIEWS = [{ value: "received", label: "For me" }, { value: "given", label: "From me" }, { value: "asked", label: "Requests" }];

// request: answering someone's question (the colleague is fixed)
function GiveDialog({ request, onClose }) {
  const { userId } = useSession();
  const toast = useToast();
  const [v, setV] = useState({ to: request?.from ?? "", kind: "praise", tag: "", text: "", visibility: "person" }), [error, setError] = useState(null);
  const people = useData(() => colleagues(userId), [userId]), tags = useData(() => feedbackTags(v.to || userId), [v.to, userId]);
  const set = (k) => (e) => { const x = e.target.value; setV((s) => ({ ...s, [k]: x, ...(k === "kind" && x === "constructive" && s.visibility === "public" ? { visibility: "person" } : {}) })); setError(null); };
  const err = (k) => (error?.field === k ? error.error : null);
  const choices = VISIBILITIES.filter((x) => (x !== "public" || v.kind === "praise") && (x !== "manager" || !v.to || managerOf(v.to)));
  const words = (x) => (v.to ? visibilityWords(x, v.to) : { person: "Only them", manager: "Them and their manager", public: "Public praise, for everyone" }[x]);
  const send = (e) => {
    e.preventDefault();
    const r = giveFeedback(userId, { ...v, requestId: request?.id });
    if (!r.ok) { setError(r); document.getElementById(`feedback-${r.field}`)?.focus(); return; }
    bump(); toast(v.visibility === "public" ? "Thank you. Your praise is on the dashboard." : `Sent to ${nameOf(v.to)}.`, "success"); onClose();
  };
  return (
    <Modal open onClose={onClose} id="feedback-modal" title={request ? `Feedback for ${request.fromName}` : "Give feedback"} desc={request ? `They ask about: ${request.about}` : "Your name is on it: the person always sees who wrote to them."}
      footer={<><button type="button" className="ds-btn" onClick={onClose}>Cancel</button><button type="submit" form="feedback-form" className="ds-btn ds-btn--primary">Send</button></>}>
      <form id="feedback-form" className="ds-stack" noValidate onSubmit={send}>
        {error && !error.field && <p className="ds-note ds-note--danger" role="alert">{error.error}</p>}
        <div className="ds-form-grid">
          {!request && <Field id="feedback-to" label="To" required error={err("to")}><Select id="feedback-to" value={v.to} onChange={set("to")} placeholder="Choose a colleague" options={people} error={err("to")} /></Field>}
          <Field id="feedback-kind" label="Kind" required error={err("kind")}><Select id="feedback-kind" value={v.kind} onChange={set("kind")} options={Object.entries(FEEDBACK_KINDS)} /></Field>
          <Field id="feedback-tag" label="About" required error={err("tag")}><Select id="feedback-tag" value={v.tag} onChange={set("tag")} placeholder="Choose" options={[...tags.map((t) => [t, t]), ...(v.kind === "praise" ? companyValues().map((x) => [x.name, `${x.name} (company value)`]) : [])]} error={err("tag")} /></Field>
        </div>
        <Field id="feedback-text" label={v.kind === "praise" ? "What did they do well?" : "What could be better, and how?"} required error={err("text")}><TextArea id="feedback-text" rows={4} maxLength={TEXT_MAX} value={v.text} onChange={set("text")} error={err("text")} /></Field>
        <fieldset className="perf-who" id="feedback-visibility" tabIndex={-1}><legend>Who can read it</legend>
          {choices.map((x) => <label key={x} className="perf-check"><input type="radio" name="feedback-visibility" value={x} checked={v.visibility === x} onChange={set("visibility")} /><span>{words(x)}</span></label>)}
          {err("visibility") && <p className="ds-hint perf-error" role="alert">{err("visibility")}</p>}
        </fieldset>
      </form>
    </Modal>
  );
}
function AskDialog({ onClose }) {
  const { userId } = useSession();
  const toast = useToast();
  const [v, setV] = useState({ to: "", about: "" }), [error, setError] = useState(null);
  const people = useData(() => colleagues(userId), [userId]);
  const set = (k) => (e) => { const x = e.target.value; setV((s) => ({ ...s, [k]: x })); setError(null); };
  const err = (k) => (error?.field === k ? error.error : null);
  const send = (e) => { e.preventDefault(); const r = askForFeedback(userId, v); if (!r.ok) { setError(r); document.getElementById(`ask-${r.field}`)?.focus(); return; } bump(); toast(`Asked ${nameOf(v.to)}.`, "success"); onClose(); };
  return (
    <Modal open onClose={onClose} id="ask-modal" title="Ask for feedback" desc="They can answer or decline."
      footer={<><button type="button" className="ds-btn" onClick={onClose}>Cancel</button><button type="submit" form="ask-form" className="ds-btn ds-btn--primary">Ask</button></>}>
      <form id="ask-form" className="ds-stack" noValidate onSubmit={send}>
        <Field id="ask-to" label="Colleague" required error={err("to")}><Select id="ask-to" value={v.to} onChange={set("to")} placeholder="Choose a colleague" options={people} error={err("to")} /></Field>
        <Field id="ask-about" label="What would you like feedback on?" required error={err("about")}><Input id="ask-about" maxLength={ABOUT_MAX} value={v.about} onChange={set("about")} error={err("about")} /></Field>
      </form>
    </Modal>
  );
}

// side: "to" (shows who it is from), "from" (shows who it is for), "team" (both)
function Piece({ f, side, children }) {
  const who = side === "from" ? `To ${f.toName}` : side === "team" ? `${f.fromName} to ${f.toName}` : `From ${f.fromName}`;
  return (
    <li className="perf-piece" data-feedback={f.id} data-dom={KIND_DOM[f.kind]}>
      <div className="perf-piece__head"><strong>{who}</strong><span>{`${FEEDBACK_KINDS[f.kind]}, ${f.tag}, ${dayOf(f.at)}`}</span>{side === "to" && !f.readAt && <Pill tone="info">New</Pill>}</div>
      <p className="perf-body">{f.text}</p>
      <div className="perf-piece__foot"><span>{f.visibility === "public" && f.hidden ? "Public praise, hidden" : visibilityWords(f.visibility, f.to).replace(nameOf(f.to), side === "to" ? "you" : nameOf(f.to)).replace("you and their", "You and your")}</span>{children}</div>
    </li>
  );
}

export default function FeedbackSection() {
  const { userId } = useSession();
  const toast = useToast();
  const [view, setView] = useState("received"), [giving, setGiving] = useState(null), [asking, setAsking] = useState(false);
  const d = useData(() => ({ received: feedbackFor(userId), given: feedbackGivenBy(userId), ...requestsFor(userId) }), [userId]);
  const [fresh] = useState(() => new Set(feedbackFor(userId).filter((f) => !f.readAt).map((f) => f.id)));   // still marked New while this view is open
  const unread = useData(() => unreadFeedback(userId), [userId]);
  useEffect(() => { if (view === "received" && unread && markFeedbackRead(userId)) bump(); }, [view, unread, userId]);
  const act = (r, words) => { if (!r.ok) { toast(r.error, "danger"); return; } bump(); toast(words, "success"); };
  const received = d.received.map((f) => (fresh.has(f.id) ? { ...f, readAt: null } : f));
  return (
    <div className="ds-stack" id="feedback">
      <div className="perf-bar"><Segmented label="Feedback" options={VIEWS} value={view} onChange={setView} />
        <span className="perf-actions"><button type="button" className="ds-btn ds-btn--sm" id="feedback-ask" onClick={() => setAsking(true)}>Ask for feedback</button><button type="button" className="ds-btn ds-btn--primary ds-btn--sm" id="feedback-give" onClick={() => setGiving({})}>Give feedback</button></span></div>
      {d.waiting.length > 0 && <section aria-labelledby="feedback-waiting-title"><h3 className="perf-h3" id="feedback-waiting-title">They ask you</h3><ul className="perf-rows" id="feedback-waiting">{d.waiting.map((r) => (
        <li className="perf-row" key={r.id} data-request={r.id} data-dom="approvals"><div className="perf-goal__main"><strong>{r.fromName}</strong><span className="perf-goal__meta">{r.about}</span></div>
          <span className="perf-actions"><button type="button" className="ds-btn ds-btn--sm" aria-label={`Decline ${r.fromName}'s request`} onClick={() => act(declineRequest(userId, r.id), "Declined.")}>Decline</button><button type="button" className="ds-btn ds-btn--primary ds-btn--sm" aria-label={`Answer ${r.fromName}`} onClick={() => setGiving({ request: r })}>Answer</button></span></li>
      ))}</ul></section>}
      {view === "received" && (!received.length ? <EmptyState title="No feedback yet." text="Ask a colleague how something went." /> : <ul className="perf-pieces" id="feedback-received">{received.map((f) => (
        <Piece key={f.id} f={f} side="to">{f.visibility === "public" && <button type="button" className="ds-btn ds-btn--sm" data-hide={f.id} onClick={() => act(setPraiseHidden(userId, f.id, !f.hidden), f.hidden ? "It's on the dashboard again." : "Hidden from the dashboard.")}>{f.hidden ? "Show it again" : "Hide from everyone"}</button>}</Piece>
      ))}</ul>)}
      {view === "given" && (!d.given.length ? <EmptyState title="You haven't given feedback yet." text="A few kind, exact words go a long way." /> : <ul className="perf-pieces" id="feedback-given">{d.given.map((f) => <Piece key={f.id} f={f} side="from" />)}</ul>)}
      {view === "asked" && (!d.asked.length ? <EmptyState title="You haven't asked anyone." text="Pick a colleague and say what you'd like to hear about." /> : <ul className="perf-rows" id="feedback-asked">{d.asked.map((r) => (
        <li className="perf-row" key={r.id} data-request={r.id} data-dom={r.status === "answered" ? "money" : r.status === "open" ? "approvals" : "neutral"}><div className="perf-goal__main"><strong>{r.toName}</strong><span className="perf-goal__meta">{`${r.about}, asked ${dayOf(r.at)}`}</span></div><Pill tone={r.status === "answered" ? "success" : r.status === "open" ? "info" : ""}>{r.status === "open" ? "Waiting" : r.status === "answered" ? "Answered" : "Declined"}</Pill></li>
      ))}</ul>)}
      {giving && <GiveDialog request={giving.request} onClose={() => setGiving(null)} />}
      {asking && <AskDialog onClose={() => setAsking(false)} />}
    </div>
  );
}

// My team: what people chose to share with this manager about their direct reports
export function TeamFeedback({ only }) {
  const { userId } = useSession();
  const list = useData(() => teamFeedback(userId).filter((f) => !only || f.to === only), [userId, only]);
  if (!list.length) return null;
  return <Card id="team-feedback" title="Feedback shared with you" meta={plural(list.length, "note")}><ul className="perf-pieces">{list.map((f) => <Piece key={f.id} f={f} side="team" />)}</ul></Card>;
}

// The dashboards' card: the latest three, drawn only when there is praise
export function RecognitionCard() {
  const { userId } = useSession();
  const list = useData(() => recognition(userId), [userId]);
  if (!list.length) return null;
  return (
    <section className="dh-panel perf-praise" id="dash-recognition" aria-labelledby="dash-recognition-title">
      <header className="dh-panel__head"><h2 className="dh-h2" id="dash-recognition-title">Recognition</h2><Link className="dh-panel__link" to={`${pageUrl(PERFORMANCE)}?section=feedback`}>Give praise</Link></header>
      <ul className="perf-praise__list">{list.map((r) => (
        <li key={r.id} data-praise={r.id}><span className="perf-praise__mark" aria-hidden="true"><svg className="icon" viewBox="0 0 24 24"><path d="M12 2l3 6 6 1-4.5 4.4 1 6.6L12 17l-5.5 3 1-6.6L3 9l6-1z" /></svg></span>
          <div><p className="perf-praise__who"><strong>{r.toName}</strong><span>{r.tag}</span></p><p className="perf-praise__text">{r.text}</p><p className="perf-praise__from">{`From ${r.fromName}`}</p></div></li>
      ))}</ul>
    </section>
  );
}