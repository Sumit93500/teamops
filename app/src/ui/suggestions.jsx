// EN1: the suggestion box (data/suggestions.js): send one (anonymous or not), the receipt code once, your own with HR's reply, "You said, we
// did" for everyone, and HR's triage.
import { useState } from "react";
import { Link } from "react-router-dom";
import { sendSuggestion, mySuggestions, allSuggestions, answerSuggestion, sharedSuggestions, suggestionFile, CATEGORIES, SUGGESTION_STATUS, TEXT_MAX, REPLY_MAX } from "../../../assets/js/data/suggestions.js";
import { mayManageEngagement } from "../../../assets/js/data/engagement-common.js";
import { Card, Pill } from "../components/Layout.jsx";
import { EmptyState } from "../components/Basics.jsx";
import { Field, Select, TextArea, Switch } from "../components/Form.jsx";
import Modal from "../components/Modal.jsx";
import { useData, useSession } from "../data/hooks.js";
import { bump } from "../data/bus.js";
import { useToast } from "./Toast.jsx";
import { day } from "./performance.jsx";
import { pageUrl } from "../routes.js";
import "../design/en1.css";

const TONE = { open: "warning", planned: "info", done: "success", declined: "danger" };
const DOM = { open: "leave", planned: "approvals", done: "money", declined: "neutral" };
const sentWords = (s) => (s.anonymous ? `Sent in week ${s.sent.slice(6)} of ${s.sent.slice(0, 4)}` : `Sent ${day(s.sent)}`);
const openFile = (userId, id) => {
  const f = suggestionFile(userId, id);
  if (!f) return;
  const a = document.createElement("a");
  a.href = f.data; a.download = f.name; a.click();
};

export function SendBox() {
  const { userId } = useSession();
  const toast = useToast();
  const [v, setV] = useState({ category: "idea", text: "", anonymous: true, file: null }), [error, setError] = useState(null), [receipt, setReceipt] = useState(null);
  const err = (k) => (error?.field === k ? error.error : null);
  const pick = async (e) => { const f = e.target.files?.[0]; setV((s) => ({ ...s, file: null })); if (f) { const bytes = new Uint8Array(await f.arrayBuffer()); setV((s) => ({ ...s, file: { name: f.name, bytes } })); } setError(null); };
  const send = (e) => {
    e.preventDefault();
    const r = sendSuggestion(userId, v);
    if (!r.ok) { setError(r); document.getElementById(`sg-${r.field}`)?.focus(); return; }
    bump(); e.target.reset(); setV((s) => ({ ...s, text: "", file: null }));
    if (r.code) setReceipt(r.code); else toast("Sent to HR.", "success");
  };
  return (
    <Card id="suggestion-send" title="Send a suggestion or concern" meta="It goes to HR">
      <form className="ds-stack" noValidate onSubmit={send}>
        <p className="ds-note ds-note--danger" id="sg-grievance">A safety or harassment concern that needs an investigation belongs in the helpdesk as a Grievance: an anonymous box can't be followed up with you. <Link to={`${pageUrl("requests/my-requests.html")}?tab=helpdesk`}>Open the helpdesk</Link></p>
        {error && !error.field && <p className="ds-note ds-note--danger" role="alert">{error.error}</p>}
        <Field id="sg-category" label="About" error={err("category")}><Select id="sg-category" value={v.category} options={Object.entries(CATEGORIES)} onChange={(e) => setV((s) => ({ ...s, category: e.target.value }))} /></Field>
        <Field id="sg-text" label="What would you like to say?" required error={err("text")}><TextArea id="sg-text" rows={4} maxLength={TEXT_MAX} value={v.text} onChange={(e) => { const x = e.target.value; setV((s) => ({ ...s, text: x })); setError(null); }} error={err("text")} /></Field>
        <Field id="sg-file" label="Attachment (PDF, JPG or PNG, up to 1 MB)" error={err("file")}><div className="ds-control"><input id="sg-file" type="file" accept=".pdf,.jpg,.jpeg,.png" onChange={pick} /></div></Field>
        <Switch id="sg-anonymous" label="Send anonymously" checked={v.anonymous} onChange={(x) => setV((s) => ({ ...s, anonymous: x }))} />
        <p className="ds-hint">{v.anonymous ? "Your name is not stored. You get a code to see HR's reply; a file's name is changed." : "HR sees your name."}</p>
        <button type="submit" className="ds-btn ds-btn--primary perf-left">Send</button>
      </form>
      {receipt && <Modal open onClose={() => setReceipt(null)} id="receipt-modal" title="Sent. Keep this code" desc="It is shown only now. It is also kept in your own list below, so only you can see the reply."
        footer={<button type="button" className="ds-btn ds-btn--primary" id="receipt-done" onClick={() => setReceipt(null)}>I've kept it</button>}>
        <span className="en-receipt" id="receipt-code">{receipt}</span></Modal>}
    </Card>
  );
}
function Item({ s, i, children }) {
  const { userId } = useSession();
  return (
    <li className="en-item" data-suggestion={s.id} data-dom={DOM[s.status]} style={{ "--i": i }}>
      <p><strong>{CATEGORIES[s.category]}</strong></p>
      {s.from !== undefined && <p className="en-meta" data-from={s.id}>{s.from ? `From ${s.from}` : "Anonymous"}</p>}
      {s.sent && <p className="en-meta">{sentWords(s)}</p>}
      <p>{s.text}</p>
      {s.status && <Pill tone={TONE[s.status]}>{SUGGESTION_STATUS[s.status]}</Pill>}
      {s.file && <button type="button" className="ds-btn ds-btn--sm" onClick={() => openFile(userId, s.id)}>{s.file.name}</button>}
      {s.reply && <div className="en-protect" data-reply={s.id}><strong>HR's reply</strong><span>{s.reply}</span></div>}
      {children}
    </li>
  );
}
export function MySuggestions() {
  const { userId } = useSession();
  const d = useData(() => ({ mine: mySuggestions(userId), shared: sharedSuggestions(userId) }), [userId]);
  return (
    <>
      <Card id="my-suggestions" title="Yours">
        {!d.mine.length ? <EmptyState title="You haven't sent one." text="What would make work better?" /> : <ul className="en-grid">{d.mine.map((s, i) => <Item key={s.id} s={s} i={i}>{s.receipt && <p className="en-meta">{`Receipt ${s.receipt}`}</p>}</Item>)}</ul>}
      </Card>
      <Card id="you-said" title="You said, we did">
        {!d.shared.length ? <EmptyState title="Nothing shared yet." text="Answers HR shares with everyone show here, without names." /> : <ul className="en-grid">{d.shared.map((s, i) => <Item key={s.id} s={s} i={i} />)}</ul>}
      </Card>
    </>
  );
}
function Answer({ s }) {
  const { userId } = useSession();
  const toast = useToast();
  const [v, setV] = useState({ status: s.status, reply: s.reply, shared: s.shared }), [error, setError] = useState(null);
  const send = (e) => { e.preventDefault(); const r = answerSuggestion(userId, s.id, v); if (!r.ok) { setError(r); return; } setError(null); bump(); toast("Saved.", "success"); };
  return (
    <form className="ds-stack" data-answerform={s.id} noValidate onSubmit={send} style={{ width: "100%" }}>
      <Field id={`hr-${s.id}-status`} label="Where it stands"><Select id={`hr-${s.id}-status`} value={v.status} options={Object.entries(SUGGESTION_STATUS)} onChange={(e) => setV((x) => ({ ...x, status: e.target.value }))} /></Field>
      <Field id={`hr-${s.id}-reply`} label="Reply" error={error?.error}><TextArea id={`hr-${s.id}-reply`} rows={2} maxLength={REPLY_MAX} value={v.reply} onChange={(e) => { const x = e.target.value; setV((y) => ({ ...y, reply: x })); }} /></Field>
      <Switch id={`hr-${s.id}-shared`} label="Share with everyone (words only, no name)" checked={v.shared} onChange={(x) => setV((y) => ({ ...y, shared: x }))} />
      <button type="submit" className="ds-btn ds-btn--sm ds-btn--primary perf-left">Save reply</button>
    </form>
  );
}
export function Triage() {
  const { userId } = useSession();
  const list = useData(() => allSuggestions(userId) ?? [], [userId]);
  const [status, setStatus] = useState("");
  if (!mayManageEngagement(userId)) return null;
  const shown = list.filter((s) => !status || s.status === status);
  return (
    <Card id="triage" title="Everyone's suggestions" meta={`${list.filter((s) => s.status === "open").length} open`}>
      <div className="en-filters"><Field id="triage-status" label="Status"><Select id="triage-status" value={status} placeholder="All" options={Object.entries(SUGGESTION_STATUS)} onChange={(e) => setStatus(e.target.value)} /></Field></div>
      {!shown.length ? <EmptyState title="Nothing here." text="Suggestions arrive here, with or without a name." /> : <ul className="en-grid">{shown.map((s, i) => <Item key={s.id} s={s} i={i}><Answer s={s} /></Item>)}</ul>}
    </Card>
  );
}