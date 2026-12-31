// CH1: core HR's shared pieces (docs/core-hr.md). The data layer decides everything (data/employment-history.js, data/letters.js,
// data/reminders.js); these only draw it.
//   JobHistoryCard     a profile's Job history: a timeline (the date, what changed from and to, who, why); a change that waits reads
//                      "Takes effect on <date>". The person, their manager, HR and the Admin see it; HR and the Admin (users:edit)
//                      record a change (one dialog) and cancel one that waits
//   MyLettersCard      My profile's Letters: the person's own issued letters, read only, View and Print
//   LetterPaper        an issued letter as text (never HTML): the company and the number at the top
//   usePrintLetter     prints one letter alone through the browser (Print, or Save as PDF): corehr.css's print rules
//   RemindersCard      the dashboard's Reminders (HR, the Admin; a manager only when their team has some): Dismiss each
//   BellReminders      the bell's Reminders section (the same list)
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import { getUser } from "../../../assets/js/data/store.js";
import { jobHistoryFor, mayRecordJobChange, mayCancelJobChange, recordJobChange, cancelJobChange, jobChoices, currentValue, valueWords, backDays, dayWords,
  JOB_FIELDS, jobFieldLabel, todayLocal } from "../../../assets/js/data/employment-history.js";
import { lettersFor, LETTER_KINDS } from "../../../assets/js/data/letters.js";
import { remindersFor, dismissReminder, mayManageReminders, DOC_RULE, ONE_RULE, REVIEW_RULE } from "../../../assets/js/data/reminders.js";
import { companyName } from "../../../assets/js/data/company-store.js";
import { addDays } from "../../../assets/js/data/holidays.js";
import { nameOf } from "../../../assets/js/ui/leave-view.js";
import { useData, useSession } from "../data/hooks.js";
import { bump } from "../data/bus.js";
import { pageUrl, LETTERS, DOCUMENTS, PERFORMANCE } from "../routes.js";
import { mayOpenPeoplePage } from "../shell/peopleAccess.js";
import { Card, Pill } from "../components/Layout.jsx";
import { Field, Input, Select, TextArea } from "../components/Form.jsx";
import Modal from "../components/Modal.jsx";
import { useConfirm } from "../components/Confirm.jsx";
import { useToast } from "./Toast.jsx";
import "../design/corehr.css";
import { EmptyLine } from "../components/EmptyState.jsx";   // POLISH-2 (H3)

const issuedOn = (iso) => new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
const ICONS = { designation: "M12 2l3 6 6 1-4.5 4.4 1 6.6L12 17l-5.5 3 1-6.6L3 9l6-1z", department: "M3 21V8l9-5 9 5v13M9 21v-6h6v6", reportingManager: "M16 11a4 4 0 1 0-8 0 4 4 0 0 0 8 0M4 21a8 8 0 0 1 16 0",
  office: "M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12zM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5", employmentType: "M4 7h16v13H4zM9 7V4h6v3" };
const Icon = ({ d }) => <svg className="icon" viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>;

// ---------- job history ----------
function RecordChangeDialog({ user, onClose }) {
  const { userId: me } = useSession();
  const toast = useToast();
  const today = todayLocal();
  const [f, setF] = useState({ field: "designation", to: "", effective: today, reason: "" });
  const [error, setError] = useState(null);
  const set = (k) => (e) => { setF({ ...f, [k]: e.target.value, ...(k === "field" ? { to: "" } : {}) }); setError(null); };
  const err = (k) => (error?.field === k ? error.error : null);
  const now = currentValue(user, f.field);
  const choices = jobChoices(f.field, me).filter(([v]) => String(v) !== String(now ?? ""));
  const later = f.effective > today;
  const save = (e) => {
    e.preventDefault();
    const r = recordJobChange(me, user.id, f, today);
    if (!r.ok) { setError(r); document.getElementById(`job-${r.field ?? "field"}`)?.focus(); return; }
    bump();
    toast(r.record.status === "applied" ? `Saved: ${JOB_FIELDS[f.field].label.toLowerCase()} is now ${valueWords(f.field, r.record.to)}.` : `Saved. It takes effect on ${dayWords(r.record.effective)}.`, "success");
    onClose();
  };
  return (
    <Modal open onClose={onClose} id="job-modal" title={`Record a change: ${user.name}`} desc="Dated today or earlier, it applies now; dated later, it waits for its day."
      footer={<><button type="button" className="ds-btn" onClick={onClose}>Cancel</button><button type="submit" form="job-form" className="ds-btn ds-btn--primary" id="job-save">{later ? "Save for later" : "Save and apply"}</button></>}>
      <form id="job-form" className="ch-form" noValidate onSubmit={save}>
        <Field id="job-field" label="What changes" required error={err("field")}>
          <Select id="job-field" options={Object.entries(JOB_FIELDS).map(([k, v]) => [k, v.label])} value={f.field} onChange={set("field")} error={err("field")} />
        </Field>
        <p className="ch-now" id="job-now">Now: <strong>{valueWords(f.field, now)}</strong></p>
        <Field id="job-to" label={`New ${JOB_FIELDS[f.field].label.toLowerCase()}`} required error={err("to")}>
          <Select id="job-to" placeholder="Choose" options={choices} value={f.to ?? ""} onChange={set("to")} error={err("to")} />
        </Field>
        <Field id="job-effective" label="Takes effect on" required error={err("effective")} hint={`At most ${backDays()} days back, never before they joined.`}>
          <Input id="job-effective" type="date" min={addDays(today, -backDays())} value={f.effective} onChange={set("effective")} error={err("effective")} hint={`At most ${backDays()} days back, never before they joined.`} />
        </Field>
        <Field id="job-reason" label="Reason" required error={err("reason")} hint="Shown on their Job history.">
          <TextArea id="job-reason" rows={3} maxLength={200} value={f.reason} onChange={set("reason")} error={err("reason")} hint="Shown on their Job history." />
        </Field>
        {error && !error.field && <p className="form-error" role="alert" id="job-error">{error.error}</p>}
      </form>
    </Modal>
  );
}

const STATE = { pending: ["warning", "Waiting"], applied: ["success", "Applied"], cancelled: ["", "Cancelled"] };
export function JobHistoryCard({ userId, id = "job-history" }) {
  const { userId: me } = useSession();
  const toast = useToast();
  const confirm = useConfirm();
  const list = useData(() => jobHistoryFor(me, userId), [me, userId]);
  const user = useData(() => getUser(userId), [userId]);
  const [open, setOpen] = useState(false);
  if (!list || !user) return null;
  const canRecord = mayRecordJobChange(me) && user.status !== "inactive";
  const today = todayLocal();
  const cancel = async (c) => {
    if (!(await confirm({ message: `Cancel this change?\n${JOB_FIELDS[c.field].label}: ${valueWords(c.field, c.from)} to ${valueWords(c.field, c.to)}, from ${dayWords(c.effective)}.`, confirmLabel: "Cancel the change", cancelLabel: "Keep it", danger: true }))) return;
    const r = cancelJobChange(me, c.id, "", today);
    if (!r.ok) { toast(r.error, "danger"); return; }
    bump();
    toast("Change cancelled.", "success");
  };
  return (
    <Card id={id} title="Job history" meta={list.length ? `${list.length} ${list.length === 1 ? "change" : "changes"}` : undefined}
      actions={canRecord ? <button type="button" className="ds-btn ds-btn--sm" id="job-record" onClick={() => setOpen(true)}>Record a change</button> : null}>
      {!list.length ? <EmptyLine className="ds-hint" id="job-empty">No job changes recorded yet. Designation, department, manager, work location and employment type changes show here, each with its date.</EmptyLine> : (
        <ol className="ch-timeline" id="job-timeline">
          {list.map((c) => {
            const refused = c.status === "pending" && c.history.at(-1)?.what === "refused" ? c.history.at(-1).note : null;
            return (
              <li key={c.id} className="ch-timeline__item" data-job={c.id} data-status={c.status}>
                <span className="ch-timeline__dot" aria-hidden="true"><Icon d={ICONS[c.field]} /></span>
                <div className="ch-timeline__body">
                  <div className="ch-timeline__head">
                    <span className="ch-timeline__date">{dayWords(c.effective)}</span>
                    {c.status === "pending" ? <Pill tone="warning">{`Takes effect on ${dayWords(c.effective)}`}</Pill> : <Pill tone={STATE[c.status][0]}>{STATE[c.status][1]}</Pill>}
                  </div>
                  <p className="ch-timeline__what"><strong>{jobFieldLabel(c.field)}</strong>{": "}<span className="ch-from">{valueWords(c.field, c.from)}</span><span className="ch-arrow" aria-label="to"> → </span><span className="ch-to">{valueWords(c.field, c.to)}</span></p>
                  <p className="ch-timeline__meta">{`By ${nameOf(c.recordedBy)}, ${issuedOn(c.recordedAt)}. ${c.reason}`}</p>
                  {refused && <p className="ch-timeline__warn" role="note">{refused}</p>}
                  {mayCancelJobChange(me, c, today) && <button type="button" className="ds-btn ds-btn--ghost ds-btn--sm" data-job-cancel={c.id} onClick={() => cancel(c)}>Cancel change</button>}
                </div>
              </li>
            );
          })}
        </ol>
      )}
      {open && <RecordChangeDialog user={user} onClose={() => setOpen(false)} />}
    </Card>
  );
}

// ---------- letters ----------
export function LetterPaper({ letter, id }) {
  return (
    <article className="ch-paper" id={id} data-letter={letter.id}>
      <header className="ch-paper__head"><strong className="ch-paper__company">{companyName()}</strong><span className="ch-paper__number">{letter.number}</span></header>
      {letter.voidedAt && <p className="ch-paper__void" role="note">{`Voided ${issuedOn(letter.voidedAt)}: ${letter.voidReason}`}</p>}
      <div className="ch-paper__text">{letter.text}</div>
    </article>
  );
}
// [the print node, print(letter)]: the letter is drawn on <body>, printed alone, then let go.
export function usePrintLetter() {
  const [letter, setLetter] = useState(null);
  useEffect(() => {
    if (!letter) return undefined;
    document.body.classList.add("ch-printing");
    const done = () => { document.body.classList.remove("ch-printing"); setLetter(null); };
    window.addEventListener("afterprint", done, { once: true });
    const t = window.setTimeout(() => { try { window.print(); } catch { done(); } }, 30);
    return () => { window.clearTimeout(t); window.removeEventListener("afterprint", done); document.body.classList.remove("ch-printing"); };
  }, [letter]);
  const node = letter ? createPortal(<div className="ch-print" id="letter-print"><LetterPaper letter={letter} /></div>, document.body) : null;
  return [node, setLetter];
}

export function LetterDialog({ letter, onClose, onPrint, extra }) {
  return (
    <Modal open onClose={onClose} id="letter-modal" size="lg" guard={false} title={`${letter.templateName}, ${letter.number}`}
      footer={<>{extra}<button type="button" className="ds-btn" onClick={onClose}>Close</button><button type="button" className="ds-btn ds-btn--primary" id="letter-print-btn" onClick={() => onPrint(letter)}>Print or save as PDF</button></>}>
      <LetterPaper letter={letter} id="letter-view" />
    </Modal>
  );
}

export function MyLettersCard({ userId }) {
  const { userId: me } = useSession();
  const list = useData(() => lettersFor(me, userId), [me, userId]);
  const [view, setView] = useState(null);
  const [printNode, print] = usePrintLetter();
  if (!list) return null;
  return (
    <Card id="my-letters" title="Letters" meta={list.length ? String(list.length) : undefined}>
      {!list.length ? <EmptyLine className="ds-hint" id="letters-empty">No letters issued to you yet. Letters HR issues to you (offer, appointment, experience and others) show here to view and print.</EmptyLine> : (
        <ul className="ch-letters" id="my-letters-list">
          {list.map((l) => (
            <li key={l.id} data-letter={l.id}>
              <span className="ch-letters__icon" aria-hidden="true"><Icon d="M6 2h9l5 5v15H6zM14 2v6h6M9 13h8M9 17h6" /></span>
              <span className="ch-letters__text"><strong>{l.templateName}</strong><small>{`${l.number}, issued ${issuedOn(l.issuedAt)}`}</small></span>
              {l.voidedAt ? <Pill tone="danger">Voided</Pill> : <Pill tone="success">{LETTER_KINDS[l.kind] ?? "Letter"}</Pill>}
              <span className="ch-letters__actions">
                <button type="button" className="ds-btn ds-btn--ghost ds-btn--sm" data-letter-view={l.id} onClick={() => setView(l)}>View</button>
                <button type="button" className="ds-btn ds-btn--sm" data-letter-print={l.id} onClick={() => print(l)} aria-label={`Print ${l.templateName}, ${l.number}`}>Print</button>
              </span>
            </li>
          ))}
        </ul>
      )}
      {view && <LetterDialog letter={view} onClose={() => setView(null)} onPrint={(l) => print(l)} />}
      {printNode}
    </Card>
  );
}

// ---------- reminders ----------
const RULE_TONE = { birthday: "violet", workAnniversary: "info", probationEnding: "warning", contractEnding: "warning", confirmationDue: "success", [DOC_RULE]: "warning", [ONE_RULE]: "warning", [REVIEW_RULE]: "info" };   // OX1: a document about to expire; PM1
const RULE_ICON = { [ONE_RULE]: "M8 10h8M8 14h5M21 12a8 8 0 0 1-8 8H4l2-3a8 8 0 1 1 15-5", [REVIEW_RULE]: "M4 20h4L19 9l-4-4L4 16v4zM13 7l4 4", birthday: "M4 21h16M5 21v-7h14v7M12 14V9M12 6a1.5 1.5 0 0 1-1.5-1.5C10.5 3 12 2 12 2s1.5 1 1.5 2.5A1.5 1.5 0 0 1 12 6", workAnniversary: "M12 2l3 6 6 1-4.5 4.4 1 6.6L12 17l-5.5 3 1-6.6L3 9l6-1z",
  probationEnding: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M12 7v5l3 2", contractEnding: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M12 7v5l3 2", confirmationDue: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M8 12l3 3 5-6", [DOC_RULE]: "M6 2h9l5 5v15H6zM14 2v6h6M12 12v4M12 19h.01" };
export function RemindersCard({ id = "reminders-card" }) {
  const { userId: me } = useSession();
  const toast = useToast();
  const list = useData(() => remindersFor(me), [me]);
  const hr = mayManageReminders(me);
  if (!hr && !list.length) return null;   // a manager gets the card only when their team has something
  const dismiss = (r) => {
    const res = dismissReminder(me, r.key);
    if (!res.ok) { toast(res.error, "danger"); return; }
    bump();
    toast("Dismissed.", "success");
  };
  return (
    <Card id={id} title="Reminders" meta={list.length ? `${list.length} coming up` : "None"}
      actions={hr && mayOpenPeoplePage(LETTERS) ? <Link className="ds-btn ds-btn--ghost ds-btn--sm" to={`${pageUrl(LETTERS)}#reminder-rules`}>Rules</Link> : null}>
      {!list.length ? <EmptyLine className="ds-hint" id="reminders-empty">Nothing coming up. Reminders follow HR's rules (birthdays, work anniversaries and more) and show here before the day.</EmptyLine> : (
        <ul className="ch-reminders" id="reminders-list">
          {list.map((r) => (
            <li key={r.key} data-reminder={r.key} data-tone={RULE_TONE[r.rule] ?? "warning"}>
              <span className="ch-reminders__icon" aria-hidden="true"><Icon d={RULE_ICON[r.rule] ?? RULE_ICON.contractEnding} /></span>
              <span className="ch-reminders__text"><strong>{r.text}</strong><small>{`${r.label}, ${dayWords(r.date)}`}</small></span>
              <button type="button" className="ds-btn ds-btn--ghost ds-btn--sm" data-dismiss={r.key} aria-label={`Dismiss: ${r.text}`} onClick={() => dismiss(r)}>Dismiss</button>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

// the bell's count and its section
export const reminderCount = (userId) => (userId ? remindersFor(userId).length : 0);
export function BellReminders({ userId, shown = 5 }) {
  const list = useData(() => (userId ? remindersFor(userId) : []), [userId]);
  if (!list.length) return null;
  const to = (r) => (r.rule === ONE_RULE ? `${pageUrl(PERFORMANCE)}?section=ones` : r.rule === REVIEW_RULE ? `${pageUrl(PERFORMANCE)}?section=review` : r.rule === DOC_RULE ? `${pageUrl(DOCUMENTS)}${r.own ? "?tab=mine" : `?tab=mine&person=${r.userId}`}` : mayOpenPeoplePage(LETTERS) || getUser(userId)?.id !== r.userId ? `${pageUrl("users/user-profile.html")}?id=${r.userId}` : pageUrl("account/my-profile.html"));
  return (
    <>
      <div className="bell-panel__header"><h3 className="bell-panel__title" id="bell-reminder-title">Reminders</h3></div>
      <ul className="bell-panel__list" id="bell-reminders" aria-labelledby="bell-reminder-title">
        {list.slice(0, shown).map((r) => (
          <li key={r.key} data-bell-reminder={r.key}>
            <a className="bell-panel__item" href={to(r)}>
              <span className="bell-panel__text"><span className="bell-panel__name">{r.label}</span><span className="bell-panel__what">{r.text}</span></span>
            </a>
          </li>
        ))}
      </ul>
    </>
  );
}