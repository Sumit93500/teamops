// HD1: the helpdesk's shared pieces (data/helpdesk.js, knowledge.js decide everything): status colours, the raise-a-ticket dialog with its
// "Is this your answer?" suggestions, and the person's own tickets (My requests' Helpdesk tab).
import PolicyLink from "./PolicyLink.jsx";   // PL1: the policy link
import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { createTicket, ticketsFor, toRate, helpdeskSettings, HELPDESK_CATEGORIES, TICKET_PRIORITIES, TICKET_STATUS, GRIEVANCE, SUBJECT_MAX, TEXT_MAX } from "../../../assets/js/data/helpdesk.js";
import { ticketLabel, ownPayslipMonths, SALARY_CATEGORY, SALARY_REASONS } from "../../../assets/js/data/helpdesk.js";   // FT1
import { monthWords } from "../../../assets/js/data/pay-inputs-store.js";
import { suggestArticles, recordDeflection } from "../../../assets/js/data/knowledge.js";
import { formatDay } from "../../../assets/js/ui/leave-view.js";
import { Pill } from "../components/Layout.jsx";
import { EmptyState } from "../components/Basics.jsx";
import { ListCats } from "./requestCats.jsx";   // FIN 6
import { Field, Input, Select, TextArea } from "../components/Form.jsx";
import Modal from "../components/Modal.jsx";
import { FilePicker } from "./files.jsx";
import { useData, useSession } from "../data/hooks.js";
import { bump } from "../data/bus.js";
import { useToast } from "./Toast.jsx";
import { HELPDESK_TICKET, pageUrl } from "../routes.js";
import "../design/hd1.css";

export const STATUS_TONE = { open: "info", "in-progress": "warning", waiting: "danger", resolved: "success", closed: "", withdrawn: "" };
export const PRIORITY_TONE = { low: "", normal: "info", urgent: "danger" };
export const capital = (s) => String(s).charAt(0).toUpperCase() + String(s).slice(1);
export const ticketUrl = (id) => `${pageUrl(HELPDESK_TICKET)}?id=${id}`;
export const Words = ({ text }) => String(text).split(/(https?:\/\/[^\s<>]+[^\s<>.,;:!?)\]])/).map((s, i) => (i % 2 ? <a key={i} href={s} target="_blank" rel="noopener noreferrer">{s}</a> : s));

// Up to three articles that match the subject being typed; "This solved it" counts it and closes without a ticket.
function Suggestions({ subject, onSolved }) {
  const list = useData(() => suggestArticles(subject), [subject]);
  if (!list.length) return null;
  return (
    <section className="hd-suggest" id="ticket-suggest" aria-labelledby="ticket-suggest-title">
      <h3 className="hd-suggest__title" id="ticket-suggest-title">Is this your answer?</h3>
      <ul>{list.map((a) => (
        <li key={a.id} data-article={a.id}>
          <details><summary>{a.title}</summary><p className="hd-body"><Words text={a.body} /></p>
            <button type="button" className="ds-btn ds-btn--primary ds-btn--sm" data-solved={a.id} onClick={() => onSolved(a)}>This solved it</button></details>
        </li>
      ))}</ul>
    </section>
  );
}

// NV2: initial (optional): { category, subject, description } filled in, from the Help page's "No, this didn't help" (nothing is sent until Send)
export function NewTicketDialog({ onClose, initial = null }) {
  const { userId } = useSession();
  const toast = useToast();
  const [v, setV] = useState({ category: HELPDESK_CATEGORIES.includes(initial?.category) ? initial.category : "", subject: String(initial?.subject ?? "").slice(0, SUBJECT_MAX),
    priority: "normal", description: String(initial?.description ?? "").slice(0, TEXT_MAX), anonymous: false, salaryReason: "", salaryMonth: "" });
  const months = useData(() => ownPayslipMonths(userId), [userId]);   // FT1: the person's own payslips
  const [file, setFile] = useState(null);
  const [error, setError] = useState(null);
  const set = (k) => (e) => { setV((s) => ({ ...s, [k]: k === "anonymous" ? e.target.checked : e.target.value })); setError(null); };
  const err = (k) => (error?.field === k ? error.error : null);
  const submit = (e) => {
    e.preventDefault();
    const { salaryReason, salaryMonth, ...rest } = v;   // FT1: only a Payslip and pay ticket says which payslip
    const r = createTicket(userId, { ...rest, ...(v.category === SALARY_CATEGORY && (salaryReason || salaryMonth) ? { salary: { reason: salaryReason, month: salaryMonth } } : {}) }, file);
    if (!r.ok) { setError(r); document.getElementById(`ticket-${r.field === "file" ? "file-choose" : r.field}`)?.focus(); return; }
    bump();
    toast(`Sent to HR as ${ticketLabel(r.id)}.`, "success");
    onClose();
  };
  const solved = (a) => { recordDeflection(userId, a.id, v.subject); bump(); toast("Glad that helped. No ticket was raised.", "success"); onClose(); };
  return (
    <Modal open onClose={onClose} id="ticket-modal" title="Raise a ticket" desc="HR reads it and replies here. Nothing is emailed."
      footer={<><button type="button" className="ds-btn" onClick={onClose}>Cancel</button><button type="submit" form="ticket-form" className="ds-btn ds-btn--primary">Send to HR</button></>}>
      <form id="ticket-form" className="ds-stack" noValidate onSubmit={submit}>
        <PolicyLink policyKey="helpdesk" />
        {error && !error.field && <p className="ds-note ds-note--danger" role="alert">{error.error}</p>}
        <div className="ds-form-grid">
          <Field id="ticket-category" label="Category" required error={err("category")}><Select id="ticket-category" value={v.category} onChange={set("category")} options={HELPDESK_CATEGORIES.map((c) => [c, c])} placeholder="Choose" error={err("category")} /></Field>
          <Field id="ticket-priority" label="Priority"><Select id="ticket-priority" value={v.priority} onChange={set("priority")} options={TICKET_PRIORITIES.map((p) => [p, capital(p)])} /></Field>
          <Field id="ticket-subject" label="Subject" required full error={err("subject")}><Input id="ticket-subject" value={v.subject} maxLength={SUBJECT_MAX} onChange={set("subject")} error={err("subject")} /></Field>
        </div>
        {v.category === SALARY_CATEGORY && (
          <div className="ds-form-grid" id="ticket-salary-fields">
            <Field id="ticket-salaryReason" label="What is wrong" hint="Optional." error={err("salaryReason")}><Select id="ticket-salaryReason" value={v.salaryReason} onChange={set("salaryReason")} options={SALARY_REASONS.map((x) => [x, x])} placeholder="Choose" error={err("salaryReason")} /></Field>
            <Field id="ticket-salaryMonth" label="Which payslip" hint={months.length ? "Optional. One of your own." : "You have no payslips yet."} error={err("salaryMonth")}><Select id="ticket-salaryMonth" value={v.salaryMonth} onChange={set("salaryMonth")} options={months.map((m) => [m, monthWords(m)])} placeholder="Choose" error={err("salaryMonth")} disabled={!months.length} /></Field>
          </div>
        )}
        <Suggestions subject={v.subject} onSolved={solved} />
        <Field id="ticket-description" label="Description" required full error={err("description")}><TextArea id="ticket-description" rows={4} maxLength={TEXT_MAX} value={v.description} onChange={set("description")} error={err("description")} /></Field>
        <FilePicker id="ticket-file" kind="helpdesk-attachment" label="Attachment (optional)" value={file} onChange={(f) => { setFile(f); setError(null); }} error={err("file")} />
        <label className="hd-check"><input type="checkbox" id="ticket-anonymous" checked={v.anonymous} onChange={set("anonymous")} /><span>Raise anonymously to HR</span></label>
        {v.anonymous && <p className="ds-hint" id="ticket-anonymous-note">HR won't see your name on this ticket. It is still kept in the record, so it can be traced if it ever has to be.</p>}
        {v.category === GRIEVANCE && <p className="ds-hint" id="ticket-grievance-note">A grievance is seen only by you and the people HR allows to handle grievances.</p>}
      </form>
    </Modal>
  );
}

// NV2: ?raise=1&category=&subject=&description= opens the dialog filled in (the Help page's "No, this didn't help"); the URL keeps the tab only
function askedTicket(params) {
  if (params.get("raise") !== "1") return null;
  return { category: params.get("category") ?? "", subject: params.get("subject") ?? "", description: params.get("description") ?? "" };
}
export function MyTickets() {
  const { userId } = useSession();
  const [params, setParams] = useSearchParams();
  const [initial] = useState(() => askedTicket(params));
  const [adding, setAdding] = useState(Boolean(initial));
  useEffect(() => { if (params.get("raise")) setParams({ tab: "helpdesk" }, { replace: true }); }, []);   // eslint-disable-line react-hooks/exhaustive-deps
  const list = useData(() => ticketsFor(userId), [userId]);
  const due = useData(() => helpdeskSettings().dueDays, []);
  const [cat, setCat] = useState("");   // FIN 6: by category, nothing remembered
  return (
    <div className="ds-stack" id="my-tickets">
      <div className="hd-bar">
        <p className="ds-hint">Questions for HR. Answers are usually due within {Math.min(...Object.values(due))} to {Math.max(...Object.values(due))} working days.</p>
        <button type="button" className="ds-btn ds-btn--primary ds-btn--sm" id="ticket-new" onClick={() => setAdding(true)}>Raise a ticket</button>
      </div>
      {!list.length ? <EmptyState title="You haven't raised a ticket." text="Ask HR about pay, letters, leave, benefits or anything else." /> : (
        <>
        <ListCats id="my-tickets" rows={list} catOf={(t) => t.category} value={cat} onChange={setCat} />
        <ul className="hd-list">
          {list.filter((t) => !cat || t.category === cat).map((t) => (
            <li className="hd-row" key={t.id} data-ticket={t.id} data-status={t.status}>
              <div className="hd-row__main">
                <Link className="hd-link" to={ticketUrl(t.id)}>{t.subject}</Link>
                <span className="hd-row__meta">{`${ticketLabel(t.id)}, ${t.category}, ${formatDay(t.createdOn)}${t.anonymous ? ", anonymous" : ""}`}</span>
                {["open", "in-progress", "waiting"].includes(t.status) && <span className="hd-row__meta" data-waiting="">{t.status === "waiting" ? "Waiting for you" : `Waiting for ${t.assigneeName || "HR"}`}</span>}
              </div>
              <span className="hd-row__pills">
                {toRate(t) && <Pill tone="info">Rate it</Pill>}
                {t.overdue && <Pill tone="danger">Overdue</Pill>}
                <Pill tone={STATUS_TONE[t.status]}>{TICKET_STATUS[t.status]}</Pill>
              </span>
            </li>
          ))}
        </ul>
        </>
      )}
      {adding && <NewTicketDialog initial={initial} onClose={() => setAdding(false)} />}
    </div>
  );
}