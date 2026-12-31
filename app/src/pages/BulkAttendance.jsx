// AT1: Bulk attendance (/pages/attendance/bulk.html), the app's own page, for attendance:bulk-mark (HR, Admin). Three steps:
//   1 choose   the date, what to mark (present, absent, leave and its type), who (a department, an office, or people) and a reason
//   2 preview  each person: what the day reads now and what marking does, or why it can't (data/attendance-bulk.js bulkPreview)
//   3 confirm  "Mark N people present on 3 Dec 2026?" in the in-app dialog, then bulkMark with the preview's token; the result in words
// Nothing is written before the confirm, and a confirm after anything changed is refused (preview again).
import { useState } from "react";
import { bulkPreview, bulkMark, bulkPeople, BULK_LEAVE_TYPES } from "../../../assets/js/data/attendance-bulk.js";
import { LEAVE_POLICY } from "../../../assets/js/data/leave-store.js";
import { getAllDepartments } from "../../../assets/js/data/store.js";
import { getOffices } from "../../../assets/js/data/offices-store.js";
import { formatDay, todayIso } from "../../../assets/js/ui/leave-view.js";
import OwnPage from "../ui/OwnPage.jsx";
import { PageHeader } from "../components/Layout.jsx";
import { Segmented } from "../components/Controls.jsx";
import { useConfirm } from "../components/Confirm.jsx";
import { useSession } from "../data/hooks.js";
import { bump } from "../data/bus.js";
import { BULK_ATTENDANCE } from "../routes.js";
import { mayOpenAttPage } from "../shell/attendanceAccess.js";
import { useToast } from "../ui/Toast.jsx";
import "../design/at1.css";
import { Select } from "../components/Kit.jsx";   // RD2 (addendum 3): the one field select
import DateInput from "../ui/DateInput.jsx";   // POLISH-1 (D13): the one date field

const MARK_WORDS = { present: "present", absent: "absent", leave: "on leave" };
const RANK = { mark: 0, refused: 1, same: 2 };
const OUTCOME = { mark: ["mark", "Will be marked"], same: ["same", "No change"], refused: ["no", "Not marked"] };
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
const IDS = { date: "bk-date", mark: "bk-mark", leaveType: "bk-type", reason: "bk-reason", people: "bk-who" };

function Content() {
  const { userId } = useSession();
  const toast = useToast();
  const confirm = useConfirm();
  const today = todayIso();
  const [f, setF] = useState({ date: today, mark: "present", leaveType: "casual", who: "department", department: "", office: "", userIds: [], reason: "" });
  const [find, setFind] = useState("");
  const [error, setError] = useState(null);
  const [preview, setPreview] = useState(null);   // { rows, counts, token, input }
  const [done, setDone] = useState(null);
  const set = (k) => (e) => { const v = e?.target ? e.target.value : e; setF((s) => ({ ...s, [k]: v })); setError(null); };
  const input = () => ({ date: f.date, mark: f.mark, leaveType: f.leaveType, reason: f.reason, ...(f.who === "people" ? { userIds: f.userIds } : f.who === "office" ? { office: f.office } : { department: f.department }) });
  const everyone = bulkPeople(userId, {});
  const shown = everyone.filter((u) => !find.trim() || u.name.toLowerCase().includes(find.trim().toLowerCase()));
  const toggle = (id) => setF((s) => ({ ...s, userIds: s.userIds.includes(id) ? s.userIds.filter((x) => x !== id) : [...s.userIds, id] }));

  const look = (e) => {
    e.preventDefault();
    if (f.who === "department" && !f.department) { setError({ field: "people", message: "Choose a department." }); document.getElementById("bk-dept")?.focus(); return; }
    if (f.who === "office" && !f.office) { setError({ field: "people", message: "Choose an office." }); document.getElementById("bk-office")?.focus(); return; }
    const p = bulkPreview(userId, input());
    if (!p.ok) { const field = IDS[p.field] ? p.field : "date"; setError({ field, message: p.error }); document.getElementById(IDS[field])?.focus(); return; }
    setPreview({ ...p, input: input() });
    setTimeout(() => document.getElementById("bk-preview-title")?.focus());
  };
  const markNow = async () => {
    const n = preview.counts.mark;
    const what = f.mark === "leave" ? `on ${LEAVE_POLICY[f.leaveType].label.toLowerCase()}` : MARK_WORDS[f.mark];
    if (!(await confirm({ message: `Mark ${plural(n, "person", "people")} ${what} on ${formatDay(f.date, true)}?\nThis is recorded as done by you.`, confirmLabel: `Mark ${plural(n, "person", "people")}` }))) return;
    const r = bulkMark(userId, preview.input, { token: preview.token, confirmed: true });
    if (!r.ok) { toast(r.error, "danger"); if (r.field === "preview") setPreview(null); return; }
    bump();
    setDone(r.batch);
    setPreview(null);
    toast(`Marked ${plural(r.batch.marked, "person", "people")}.`, "success");
    setTimeout(() => document.getElementById("bk-done-title")?.focus());
  };
  const err = (field, id) => (error?.field === field ? <span className="form-error" id={`${id}-error`}>{error.message}</span> : null);

  if (done) {
    return (
      <>
        <PageHeader title="Bulk attendance" subtitle="Mark many people present, absent or on leave for one date" />
        <section className="bk-panel bk-done" aria-labelledby="bk-done-title" data-dom="attendance">
          <h2 className="bk-h2" id="bk-done-title" tabIndex={-1}>{`Done: ${formatDay(done.date, true)}`}</h2>
          <ul className="bk-counts">
            <li data-tone="mark"><strong data-num>{done.marked}</strong> marked {done.mark === "leave" ? `on ${LEAVE_POLICY[done.leaveType].label.toLowerCase()}` : MARK_WORDS[done.mark]}</li>
            <li data-tone="same"><strong data-num>{done.same}</strong> unchanged</li>
            <li data-tone="no"><strong data-num>{done.refused + done.failed.length}</strong> not marked</li>
          </ul>
          {done.failed.length > 0 && <ul className="bk-failed">{done.failed.map((x) => <li key={x.userId}>{`${x.name}: ${x.text}`}</li>)}</ul>}
          <p className="bk-note">It is in the audit trail as one entry, with these counts.</p>
          <button type="button" className="ds-btn ds-btn--primary" id="bk-again" onClick={() => { setDone(null); setF((s) => ({ ...s, reason: "", userIds: [] })); }}>Mark another date</button>
        </section>
      </>
    );
  }
  return (
    <>
      <PageHeader title="Bulk attendance" subtitle="Mark many people present, absent or on leave for one date" />
      {!preview ? (
        <form className="bk-panel" id="bk-form" noValidate onSubmit={look} aria-label="Choose who and what" data-dom="attendance">
          <div className="bk-grid">
            <div className="form-field">
              <label className="form-label form-label--required" htmlFor="bk-date">Date</label>
              <DateInput className="input" id="bk-date" type="date" max={f.mark === "leave" ? undefined : today} value={f.date} onChange={set("date")} aria-describedby={error?.field === "date" ? "bk-date-error" : undefined} />
              {err("date", "bk-date")}
            </div>
            <div className="form-field" id="bk-mark">
              <span className="form-label">Mark as</span>
              <Segmented label="Mark as" value={f.mark} onChange={set("mark")} options={[{ value: "present", label: "Present" }, { value: "absent", label: "Absent" }, { value: "leave", label: "Leave" }]} />
              {f.mark === "absent" && <span className="form-hint" id="bk-absent-hint">A day with no check-in already reads absent once it's over; a recorded check-in is never removed here.</span>}
              {f.mark === "present" && <span className="form-hint">Each person's shift start and end become their check-in and check-out.</span>}
            </div>
            {f.mark === "leave" && (
              <div className="form-field">
                <label className="form-label form-label--required" htmlFor="bk-type">Leave type</label>
                <Select className="select" id="bk-type" value={f.leaveType} onChange={set("leaveType")}>
                  {BULK_LEAVE_TYPES.map((t) => <option key={t} value={t}>{LEAVE_POLICY[t].label}</option>)}
                </Select>
                {err("leaveType", "bk-type")}
              </div>
            )}
          </div>
          <fieldset className="bk-who" id="bk-who">
            <legend className="form-label form-label--required">Who</legend>
            <Segmented label="Choose people by" value={f.who} onChange={set("who")} options={[{ value: "department", label: "Department" }, { value: "office", label: "Office" }, { value: "people", label: "People" }]} />
            {f.who === "department" && (
              <Select className="select bk-pick" id="bk-dept" aria-label="Department" value={f.department} onChange={set("department")}>
                <option value="">Choose a department</option>
                {getAllDepartments().map((x) => <option key={x.code} value={x.code}>{x.name}</option>)}
              </Select>
            )}
            {f.who === "office" && (
              <Select className="select bk-pick" id="bk-office" aria-label="Office" value={f.office} onChange={set("office")}>
                <option value="">Choose an office</option>
                {getOffices().map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
              </Select>
            )}
            {f.who === "people" && (
              <div className="bk-people">
                <input className="input bk-find" type="search" aria-label="Find people" placeholder="Find a person" value={find} onChange={(e) => setFind(e.target.value)} />
                <p className="bk-picked" aria-live="polite">{f.userIds.length ? `${plural(f.userIds.length, "person", "people")} chosen` : "Nobody chosen yet"}</p>
                <ul className="bk-list" aria-label="People">
                  {shown.map((u) => (
                    <li key={u.id}><label className="bk-person"><input type="checkbox" checked={f.userIds.includes(u.id)} onChange={() => toggle(u.id)} /><span>{u.name}</span></label></li>
                  ))}
                </ul>
              </div>
            )}
            {err("people", "bk-who")}
          </fieldset>
          <div className="form-field">
            <label className="form-label form-label--required" htmlFor="bk-reason">Reason</label>
            <textarea className="textarea" id="bk-reason" maxLength={200} placeholder="For example: the biometric reader was down" value={f.reason} onChange={set("reason")} aria-describedby={error?.field === "reason" ? "bk-reason-error" : undefined} />
            {err("reason", "bk-reason")}
          </div>
          <div className="bk-actions"><button type="submit" className="ds-btn ds-btn--primary" id="bk-preview">Preview</button></div>
        </form>
      ) : (
        <section className="bk-panel" aria-labelledby="bk-preview-title" id="bk-preview-panel" data-dom="attendance">
          <h2 className="bk-h2" id="bk-preview-title" tabIndex={-1}>{`Preview: ${f.mark === "leave" ? LEAVE_POLICY[f.leaveType].label.toLowerCase() : MARK_WORDS[f.mark]}, ${formatDay(f.date, true)}`}</h2>
          <ul className="bk-counts" aria-label="In this preview">
            <li data-tone="mark"><strong data-num>{preview.counts.mark}</strong> to mark</li>
            <li data-tone="same"><strong data-num>{preview.counts.same}</strong> no change</li>
            <li data-tone="no"><strong data-num>{preview.counts.refused}</strong> not marked</li>
          </ul>
          <ul className="bk-rows" id="bk-rows">
            {[...preview.rows].sort((a, b) => RANK[a.outcome] - RANK[b.outcome]).map((r) => (   // who will be marked first, then why not, then no change
              <li key={r.userId} className="bk-row" data-outcome={r.outcome}>
                <span className={`ar-dot ar-dot--${OUTCOME[r.outcome][0] === "mark" ? "done" : OUTCOME[r.outcome][0] === "same" ? "off" : "no"}`} aria-hidden="true" />
                <span className="bk-row__name">{r.name}</span>
                <span className="bk-row__now">{r.now || "–"}</span>
                <span className="bk-row__then"><span className="visually-hidden">{`${OUTCOME[r.outcome][1]}: `}</span>{r.text}</span>
              </li>
            ))}
          </ul>
          <div className="bk-actions">
            <button type="button" className="ds-btn" id="bk-back" onClick={() => setPreview(null)}>Back</button>
            <button type="button" className="ds-btn ds-btn--primary" id="bk-confirm" disabled={!preview.counts.mark} onClick={markNow}>{preview.counts.mark ? `Mark ${plural(preview.counts.mark, "person", "people")}` : "Nobody to mark"}</button>
          </div>
        </section>
      )}
    </>
  );
}

export default function BulkAttendance() {
  return <OwnPage page={BULK_ATTENDANCE} title="Bulk attendance" allowed={mayOpenAttPage(BULK_ATTENDANCE)}><Content /></OwnPage>;
}