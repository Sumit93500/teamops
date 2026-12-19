// A helpdesk ticket (HD1): /pages/helpdesk/ticket.html?id=HD-1. The person who raised it and HR who may see it (data/helpdesk.js decides);
// anyone else is told it isn't theirs. HR gets the internal notes and the controls; the requester replies, reopens, withdraws and rates.
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { getTicket, addComment, addNote, assignTicket, setTicketStatus, setTicketFields, resolveTicket, reopenTicket, withdrawTicket, rateTicket, markTicketRead, ticketFile, agentsFor, helpdeskSettings, maySeeGrievances,
  HELPDESK_CATEGORIES, TICKET_PRIORITIES, TICKET_STATUS, GRIEVANCE, TEXT_MAX } from "../../../assets/js/data/helpdesk.js";
import { formatDay, localDateOf } from "../../../assets/js/ui/leave-view.js";
import { formatSize } from "../../../assets/js/data/file-rules.js";
import OwnPage from "../ui/OwnPage.jsx";
import { PageHeader, Card, Pill } from "../components/Layout.jsx";
import { EmptyState } from "../components/Basics.jsx";
import { Field, Select, TextArea, Kv } from "../components/Form.jsx";
import Modal from "../components/Modal.jsx";
import { useConfirm } from "../components/Confirm.jsx";
import { useData, useSession } from "../data/hooks.js";
import { bump } from "../data/bus.js";
import { useToast } from "../ui/Toast.jsx";
import { downloadFile } from "../ui/impex.jsx";
import { STATUS_TONE, PRIORITY_TONE, capital, Words } from "../ui/helpdesk.jsx";
import { HELPDESK_TICKET, pageUrl } from "../routes.js";
import { ticketLabel, ticketIdFrom, SALARY_CATEGORY } from "../../../assets/js/data/helpdesk.js";   // FT1
import { monthWords } from "../../../assets/js/data/pay-inputs-store.js";
import { can } from "../../../assets/js/core/rbac.js";
import "../design/ft1.css";

// FT1: the id as people see it (HD-0042), with a button that copies it
function TicketId({ id }) {
  const toast = useToast();
  const copy = async () => {
    try { await navigator.clipboard.writeText(ticketLabel(id)); toast(`Copied ${ticketLabel(id)}.`, "success"); } catch { toast("Couldn't copy. Select the id and copy it.", "danger"); }
  };
  return <span className="ft1-id" id="ticket-id"><span data-field="ticket-id">{ticketLabel(id)}</span><button type="button" className="ft1-copy" id="ticket-copy" aria-label={`Copy the ticket id ${ticketLabel(id)}`} onClick={copy}>Copy id</button></span>;
}
// FT1: what is wrong with pay and which payslip; the payslip opens read only when the viewer may already see it (their own, or payslips:view)
function SalaryLine({ t }) {
  if (t.category !== SALARY_CATEGORY || !t.salary) return null;
  const may = t.salary.month && t.userId && (t.own ? can("payslip:view-own") : can("payslips:view"));
  return (
    <p className="ft1-salary" id="ticket-salary">
      {t.salary.reason && <span data-field="salary-reason"><strong>What is wrong: </strong>{t.salary.reason}</span>}
      {t.salary.month && <span data-field="salary-month"><strong>Payslip: </strong>{monthWords(t.salary.month)}</span>}
      {may && <a className="ds-btn ds-btn--sm" id="ticket-payslip" href={`${pageUrl("payroll/payslip-view.html")}?employee=${encodeURIComponent(t.userId)}&month=${t.salary.month}`}>Open the payslip</a>}
    </p>
  );
}

const bytesOf = (data) => Uint8Array.from(atob(String(data).split(",")[1] ?? ""), (c) => c.charCodeAt(0));
const when = (at) => `${formatDay(localDateOf(at), true)}, ${new Date(at).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}`;

function ResolveDialog({ id, onClose }) {
  const { userId } = useSession();
  const toast = useToast();
  const [text, setText] = useState("");
  const [error, setError] = useState(null);
  const save = (e) => {
    e.preventDefault();
    const r = resolveTicket(userId, id, text);
    if (!r.ok) { setError(r.error); document.getElementById("resolve-text")?.focus(); return; }
    bump(); toast("Resolved. The requester is told.", "success"); onClose();
  };
  return (
    <Modal open onClose={onClose} id="resolve-modal" title="Resolve the ticket" desc="The requester sees this. It closes by itself after 7 days unless they reopen it."
      footer={<><button type="button" className="ds-btn" onClick={onClose}>Cancel</button><button type="submit" form="resolve-form" className="ds-btn ds-btn--primary">Resolve</button></>}>
      <form id="resolve-form" noValidate onSubmit={save}>
        <Field id="resolve-text" label="How was it resolved?" required error={error}><TextArea id="resolve-text" rows={4} maxLength={1000} value={text} onChange={(e) => { setText(e.target.value); setError(null); }} error={error} /></Field>
      </form>
    </Modal>
  );
}

function Rating({ t }) {
  const { userId } = useSession();
  const toast = useToast();
  const [score, setScore] = useState(0), [comment, setComment] = useState(""), [error, setError] = useState(null);
  const send = (e) => {
    e.preventDefault();
    const r = rateTicket(userId, t.id, score, comment);
    if (!r.ok) { setError(r); return; }
    bump(); toast("Thank you.", "success");
  };
  return (
    <Card id="ticket-rating" title="How did we do?">
      {t.rating ? <p className="hd-body">{`You rated it ${t.rating.score} of 5.`}{t.rating.comment && ` "${t.rating.comment}"`}</p> : (
        <form className="ds-stack" noValidate onSubmit={send}>
          <fieldset className="ox-rating"><legend>Rate from 1 to 5</legend>
            <div className="ox-rating__row">{[1, 2, 3, 4, 5].map((n) => (
              <label className="ox-rating__opt" key={n}><input type="radio" name="score" value={n} checked={score === n} onChange={() => { setScore(n); setError(null); }} /><span>{n}</span></label>
            ))}</div>
          </fieldset>
          {error && <p className="ds-note ds-note--danger" role="alert">{error.error}</p>}
          <Field id="rating-comment" label="Comment (optional)"><TextArea id="rating-comment" rows={2} maxLength={500} value={comment} onChange={(e) => setComment(e.target.value)} /></Field>
          <div><button type="submit" className="ds-btn ds-btn--primary ds-btn--sm" id="rating-send">Send rating</button></div>
        </form>
      )}
    </Card>
  );
}

function Controls({ t }) {
  const { userId } = useSession();
  const toast = useToast();
  const [resolving, setResolving] = useState(false);
  const done = ["resolved", "closed", "withdrawn"].includes(t.status);
  const agents = useData(() => agentsFor(t.category), [t.category]);
  const run = (r, words) => { if (!r.ok) { toast(r.error, "danger"); return; } bump(); toast(words, "success"); };
  if (done) return null;
  const cats = HELPDESK_CATEGORIES.filter((c) => c !== GRIEVANCE || t.category === GRIEVANCE || maySeeGrievances(userId));
  return (
    <Card id="ticket-controls" title="Handle it">
      <div className="ds-stack">
        <Field id="t-assignee" label="Assigned to"><Select id="t-assignee" value={t.assigneeId ?? ""} options={[["", "Nobody yet"], ...agents.filter((a) => a.id !== t.userId).map((a) => [a.id, a.name])]} onChange={(e) => run(assignTicket(userId, t.id, e.target.value), "Assignment saved.")} /></Field>
        {t.assigneeId !== userId && <div><button type="button" className="ds-btn ds-btn--sm" id="ticket-take" onClick={() => run(assignTicket(userId, t.id, userId), "It's yours.")}>Take it</button></div>}
        <Field id="t-status" label="Status"><Select id="t-status" value={t.status === "open" ? "" : t.status} options={[["", "Open"], ["in-progress", TICKET_STATUS["in-progress"]], ["waiting", TICKET_STATUS.waiting]]} onChange={(e) => e.target.value && run(setTicketStatus(userId, t.id, e.target.value), "Status saved.")} /></Field>
        <Field id="t-category" label="Category"><Select id="t-category" value={t.category} options={cats.map((c) => [c, c])} onChange={(e) => run(setTicketFields(userId, t.id, { category: e.target.value }), "Category saved.")} /></Field>
        <Field id="t-priority" label="Priority"><Select id="t-priority" value={t.priority} options={TICKET_PRIORITIES.map((p) => [p, capital(p)])} onChange={(e) => run(setTicketFields(userId, t.id, { priority: e.target.value }), "Priority saved.")} /></Field>
        <div><button type="button" className="ds-btn ds-btn--primary" id="ticket-resolve" onClick={() => setResolving(true)}>Resolve</button></div>
      </div>
      {resolving && <ResolveDialog id={t.id} onClose={() => setResolving(false)} />}
    </Card>
  );
}

function Reply({ t }) {
  const { userId } = useSession();
  const toast = useToast();
  const [text, setText] = useState(""), [wait, setWait] = useState(false), [error, setError] = useState(null);
  const canned = useData(() => (t.agent ? helpdeskSettings().canned : []), [t.agent]);
  const send = (e) => {
    e.preventDefault();
    const r = addComment(userId, t.id, text, { waitForRequester: t.agent && wait });
    if (!r.ok) { setError(r.error); document.getElementById("reply-text")?.focus(); return; }
    setText(""); setWait(false); setError(null); bump(); toast("Sent.", "success");
  };
  return (
    <form className="ds-stack hd-reply" id="ticket-reply" noValidate onSubmit={send}>
      {t.agent && canned.length > 0 && <Field id="canned" label="Canned reply"><Select id="canned" value="" options={[["", "Insert a canned reply"], ...canned.map((c) => [c.id, c.title])]} onChange={(e) => { const c = canned.find((x) => x.id === e.target.value); if (c) setText((s) => (s ? `${s}\n${c.text}` : c.text)); }} /></Field>}
      <Field id="reply-text" label={t.agent ? "Reply to the requester" : "Add a comment"} error={error}><TextArea id="reply-text" rows={3} maxLength={TEXT_MAX} value={text} onChange={(e) => { setText(e.target.value); setError(null); }} error={error} /></Field>
      {t.agent && <label className="hd-check"><input type="checkbox" id="reply-wait" checked={wait} onChange={(e) => setWait(e.target.checked)} /><span>Wait for their answer</span></label>}
      <div><button type="submit" className="ds-btn ds-btn--primary ds-btn--sm" id="reply-send">Send</button></div>
    </form>
  );
}

function Notes({ t }) {
  const { userId } = useSession();
  const toast = useToast();
  const [text, setText] = useState(""), [error, setError] = useState(null);
  const add = (e) => {
    e.preventDefault();
    const r = addNote(userId, t.id, text);
    if (!r.ok) { setError(r.error); return; }
    setText(""); setError(null); bump(); toast("Note added.", "success");
  };
  return (
    <Card id="ticket-notes" title="Internal notes" meta="Only HR sees these" className="hd-notes">
      <ul className="hd-thread">{t.notes.map((n) => (
        <li className="hd-msg hd-msg--note" key={n.id} data-note={n.id}><p className="hd-msg__head"><strong>{n.byName}</strong> <span>{when(n.at)}</span></p><p className="hd-body">{n.text}</p></li>
      ))}</ul>
      <form className="ds-stack" noValidate onSubmit={add}>
        <Field id="note-text" label="New internal note" error={error}><TextArea id="note-text" rows={2} maxLength={TEXT_MAX} value={text} onChange={(e) => { setText(e.target.value); setError(null); }} error={error} /></Field>
        <div><button type="submit" className="ds-btn ds-btn--sm" id="note-add">Add note</button></div>
      </form>
    </Card>
  );
}

function Content({ id }) {
  const { userId } = useSession();
  const toast = useToast();
  const confirm = useConfirm();
  const t = useData(() => getTicket(userId, id), [userId, id]);
  useEffect(() => { if (t && markTicketRead(userId, id)) bump(); }, [userId, id, t?.comments.length, t?.status]);
  if (!t) return <><PageHeader title="Ticket" /><EmptyState title="That ticket isn't yours to see." text="It may belong to someone else, or the link is wrong." /></>;
  const finished = ["closed", "withdrawn"].includes(t.status);
  const withdraw = async () => {
    if (!(await confirm({ message: "Withdraw this ticket?", confirmLabel: "Withdraw", cancelLabel: "Keep it", danger: true }))) return;
    const r = withdrawTicket(userId, t.id);
    if (!r.ok) { toast(r.error, "danger"); return; }
    bump(); toast("Ticket withdrawn.", "success");
  };
  const reopen = () => { const r = reopenTicket(userId, t.id); if (!r.ok) { toast(r.error, "danger"); return; } bump(); toast("Reopened.", "success"); };
  const download = () => { const r = ticketFile(userId, t.id); if (!r.ok) { toast(r.error, "danger"); return; } downloadFile({ name: r.file.name, mime: r.file.mime, bytes: bytesOf(r.file.data) }); };
  return (
    <>
      <PageHeader title={t.subject} subtitle={<><TicketId id={t.id} />{` · ${t.category}`}</>} />
      <div className="hd-pills" id="ticket-pills">
        <Pill tone={STATUS_TONE[t.status]} id="ticket-status">{TICKET_STATUS[t.status]}</Pill>
        <Pill tone={PRIORITY_TONE[t.priority]}>{`${capital(t.priority)} priority`}</Pill>
        {t.overdue && <Pill tone="danger" id="ticket-overdue">Overdue</Pill>}
      </div>
      <div className="hd-split">
        <div className="ds-stack">
          <Card id="ticket-about" title="The question">
            <p className="hd-body"><Words text={t.description} /></p>
            <SalaryLine t={t} />
            <Kv rows={[["From", t.own ? "You" : t.requesterName], ["Raised", formatDay(t.createdOn, true)], ["Answer due", formatDay(t.dueOn, true)], ["With", t.assigneeName || "Not assigned yet"], t.anonymous && t.own && ["Name", "Hidden from HR"]]} />
            {t.attachment && <div><button type="button" className="ds-btn ds-btn--sm" id="ticket-attachment" onClick={download}>{`Download ${t.attachment.name} (${formatSize(t.attachment.size)})`}</button></div>}
          </Card>
          {t.resolution && <Card id="ticket-resolution" title="Resolution" className="hd-resolved"><p className="hd-body"><Words text={t.resolution} /></p></Card>}
          <Card id="ticket-thread" title="Conversation" meta={t.comments.length ? String(t.comments.length) : "No replies yet"}>
            <ul className="hd-thread">{t.comments.map((c) => (
              <li className={`hd-msg${c.by === userId ? " hd-msg--me" : ""}`} key={c.id}><p className="hd-msg__head"><strong>{c.by === userId ? "You" : c.byName}</strong> <span>{when(c.at)}</span></p><p className="hd-body"><Words text={c.text} /></p></li>
            ))}</ul>
            {!finished && t.status !== "resolved" && <Reply t={t} />}
          </Card>
          {t.own && ["resolved", "closed"].includes(t.status) && <Rating t={t} />}
          <div className="hd-actions">
            {t.own && t.status === "resolved" && <button type="button" className="ds-btn" id="ticket-reopen" onClick={reopen}>Reopen</button>}
            {t.own && t.status === "open" && <button type="button" className="ds-btn" id="ticket-withdraw" onClick={withdraw}>Withdraw</button>}
          </div>
        </div>
        {t.agent && (
          <div className="ds-stack">
            <Controls t={t} />
            <Notes t={t} />
            {t.rating && <Card id="ticket-rated" title="Satisfaction" meta={`${t.rating.score} of 5`}>{t.rating.comment && <p className="hd-body">{t.rating.comment}</p>}</Card>}
          </div>
        )}
      </div>
    </>
  );
}

export default function Ticket() {
  const [params] = useSearchParams();
  const raw = params.get("id") ?? "", id = ticketIdFrom(raw) ?? raw;   // FT1: ?id=HD-0042 opens HD-42
  return <OwnPage page={HELPDESK_TICKET} title="Ticket" allowed><Content key={id} id={id} /></OwnPage>;
}