// AT1: the pieces of the Attendance requests page: the "Fix a day" and "Change shift" dialogs, and a request as a soft row with a status
// dot. The rules are the data layer's (data/attendance-requests.js, data/shift-requests.js); the dialogs show its refusals under the field
// it names. Dates in words ("3 Dec 2026"), never an id.
import { useState } from "react";
import Modal from "../components/Modal.jsx";
import { Segmented } from "../components/Controls.jsx";
import { requestDayFix, DAY_FIX_KINDS, KIND_WORDS, kindLabel, timesText, clockWords } from "../../../assets/js/data/attendance-requests.js";
import { requestShiftChange, teammatesOf, STATUS_WORDS } from "../../../assets/js/data/shift-requests.js";
import { getShifts, getShift } from "../../../assets/js/data/shifts-store.js";
import { shiftIdOn } from "../../../assets/js/data/shift-assignments.js";
import { shiftRulesFrom } from "../../../assets/js/data/shift-settings.js";
import { ATTENDANCE_RULES } from "../../../assets/js/data/attendance-store.js";
import { correctionContext } from "../../../assets/js/data/night-fix.js";
import { fixRoute } from "../../../assets/js/data/attendance-requests.js";   // MG1
import { shiftRoute } from "../../../assets/js/data/shift-requests.js";
import { routeWords, approverFor } from "../../../assets/js/data/approvers.js";
import { getUser } from "../../../assets/js/data/store.js";
import { dayNumber, isoFromDayNumber } from "../../../assets/js/data/holidays.js";
import { formatDay, todayIso, nameOf } from "../../../assets/js/ui/leave-view.js";
import { officeNow } from "../../../assets/js/data/shift-engine.js";
import { useSession } from "../data/hooks.js";
import { bump } from "../data/bus.js";
import { useToast } from "./Toast.jsx";
import { ICONS } from "../../../assets/js/ui/icons.js";
import { sessionChoices } from "../ui/sessionsList.js";   // CI2: which check-in a fix is for
import { StatusPill } from "../components/StatusPill.jsx";
import { Select } from "../components/Kit.jsx";   // RD2 (addendum 3): the one field select
import DateInput from "./DateInput.jsx";   // POLISH-1 (D13): the one date field

const fieldError = (error, field, id) => (error?.field === field ? <span className="form-error" id={`${id}-error`}>{error.message}</span> : null);
const described = (error, field, id) => (error?.field === field ? `${id}-error` : undefined);
// who a request goes to, in words
export const approverWords = (userId) => { const r = approverFor(userId, "attendance"); return r.approverId ? `${routeWords(r)} (HR can decide too)` : "HR or an Admin"; };   // MG1: the live route

const FIX_IDS = { date: "fix-date", kind: "fix-kind", session: "fix-session", checkIn: "fix-in", checkOut: "fix-out", reason: "fix-reason" };
export function DayFixDialog({ open, onClose, initial = {} }) {
  const { userId } = useSession();
  const toast = useToast();
  const today = todayIso();
  const [f, setF] = useState({ date: initial.date ?? "", kind: initial.kind ?? "", session: "0", checkIn: "", checkOut: "", reason: "" });
  const [error, setError] = useState(null);
  const set = (k) => (e) => { setF((s) => ({ ...s, [k]: e.target.value })); setError(null); };
  const needIn = f.kind && f.kind !== "missed-check-out", needOut = f.kind === "missed-check-out" || f.kind === "missed-both";
  const ctx = f.date ? correctionContext(userId, f.date, f.checkOut) : null;
  const which = f.kind === "late-arrival" && f.date ? sessionChoices(userId, f.date) : [];   // CI2: two or more check-ins that day
  const minDate = isoFromDayNumber(dayNumber(today) - ATTENDANCE_RULES.requestWindowDays);
  const submit = (e) => {
    e.preventDefault();
    const r = requestDayFix(userId, f);
    if (!r.ok) { const field = FIX_IDS[r.field] ? r.field : "date"; setError({ field, message: r.error }); document.getElementById(FIX_IDS[field])?.focus(); return; }
    toast(`Fix request sent to ${approverWords(userId).replace(" (HR can decide too)", "")}.`, "success");
    bump();
    onClose(true);
  };
  return (
    <Modal open={open} onClose={() => onClose(false)} id="fix-dialog" title="Fix a day" desc="Ask for a missed or wrong punch to be fixed. Your manager decides; HR can too."
      footer={<><button className="btn" type="button" data-modal-close onClick={() => onClose(false)}>Cancel</button><button className="btn btn--primary" type="submit" form="fix-form" id="fix-send">Send request</button></>}>
      <form id="fix-form" noValidate onSubmit={submit}>
        <div className="form"><div className="form-grid">
          <div className="form-field">
            <label className="form-label form-label--required" htmlFor="fix-date">Date</label>
            <DateInput className="input" id="fix-date" type="date" min={minDate} max={today} value={f.date} onChange={set("date")} aria-describedby={described(error, "date", "fix-date") ?? (ctx ? "fix-shift" : undefined)} />
            {ctx && <span className="form-hint" id="fix-shift">{`Your shift that day: ${ctx.shiftName}, ${clockWords(ctx.start)} to ${clockWords(ctx.end)}${ctx.crossesMidnight ? " (next morning)" : ""}`}</span>}
            {fieldError(error, "date", "fix-date")}
          </div>
          <div className="form-field">
            <label className="form-label form-label--required" htmlFor="fix-kind">What went wrong?</label>
            <Select className="select" id="fix-kind" value={f.kind} onChange={set("kind")} aria-describedby={described(error, "kind", "fix-kind")}>
              <option value="">Select</option>
              {DAY_FIX_KINDS.map((k) => <option key={k} value={k}>{KIND_WORDS[k]}</option>)}
            </Select>
            {fieldError(error, "kind", "fix-kind")}
          </div>
          {which.length > 1 && (
            <div className="form-field">
              <label className="form-label form-label--required" htmlFor="fix-session">Which check-in?</label>
              <Select className="select" id="fix-session" value={f.session} onChange={set("session")} aria-describedby={described(error, "session", "fix-session")}>
                {which.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
              </Select>
              {fieldError(error, "session", "fix-session")}
            </div>
          )}
          {needIn && (
            <div className="form-field">
              <label className="form-label form-label--required" htmlFor="fix-in">{f.kind === "late-arrival" ? "The right check-in time" : "Check-in time"}</label>
              <input className="input" id="fix-in" type="time" value={f.checkIn} onChange={set("checkIn")} aria-describedby={described(error, "checkIn", "fix-in")} />
              {fieldError(error, "checkIn", "fix-in")}
            </div>
          )}
          {needOut && (
            <div className="form-field">
              <label className="form-label form-label--required" htmlFor="fix-out">Check-out time</label>
              <input className="input" id="fix-out" type="time" value={f.checkOut} onChange={set("checkOut")} aria-describedby={described(error, "checkOut", "fix-out") ?? (ctx?.crossesMidnight ? "fix-next-day" : undefined)} />
              {ctx?.crossesMidnight && <span className="form-hint" id="fix-next-day">{`A night shift's check-out is the next morning, up to ${clockWords(ctx.until)}.`}</span>}
              {fieldError(error, "checkOut", "fix-out")}
            </div>
          )}
          <div className="form-field form-field--full">
            <label className="form-label form-label--required" htmlFor="fix-reason">Reason</label>
            <textarea className="textarea" id="fix-reason" maxLength={200} placeholder="Say briefly what happened" value={f.reason} onChange={set("reason")} aria-describedby={described(error, "reason", "fix-reason") ?? "fix-reason-hint"} />
            <span className="form-hint" id="fix-reason-hint">{`Within ${ATTENDANCE_RULES.requestWindowDays} days of the date. It goes to ${approverWords(userId)}.`}</span>
            {fieldError(error, "reason", "fix-reason")}
          </div>
        </div></div>
      </form>
    </Modal>
  );
}

const SC_IDS = { type: "sc-type", date: "sc-date", shiftId: "sc-shift", colleagueId: "sc-mate", reason: "sc-reason" };
export function ShiftChangeDialog({ open, onClose }) {
  const { userId } = useSession();
  const toast = useToast();
  const now = officeNow();
  const first = shiftRulesFrom() > now.date ? shiftRulesFrom() : now.date;
  const [f, setF] = useState({ type: "change", date: "", shiftId: "", colleagueId: "", reason: "" });
  const [error, setError] = useState(null);
  const set = (k) => (e) => { setF((s) => ({ ...s, [k]: e.target.value })); setError(null); };
  const mates = teammatesOf(userId);
  const mine = f.date ? getShift(shiftIdOn(userId, f.date)) : null;
  const submit = (e) => {
    e.preventDefault();
    const r = requestShiftChange(userId, { type: f.type, date: f.date, reason: f.reason, ...(f.type === "swap" ? { colleagueId: f.colleagueId || null } : { shiftId: f.shiftId || null }) });
    if (!r.ok) { const field = SC_IDS[r.field] ? r.field : "date"; setError({ field, message: r.error }); document.getElementById(SC_IDS[field])?.focus(); return; }
    toast(f.type === "swap" ? `Swap asked: ${nameOf(f.colleagueId)} agrees first, then it goes to ${approverWords(userId).replace(" (HR can decide too)", "")}.` : `Shift change sent to ${approverWords(userId).replace(" (HR can decide too)", "")}.`, "success");
    bump();
    onClose(true);
  };
  return (
    <Modal open={open} onClose={() => onClose(false)} id="shift-dialog" title="Change shift" desc="Work another shift on one date, or swap with a teammate. Your manager decides; HR can too."
      footer={<><button className="btn" type="button" data-modal-close onClick={() => onClose(false)}>Cancel</button><button className="btn btn--primary" type="submit" form="shift-form" id="sc-send">Send request</button></>}>
      <form id="shift-form" noValidate onSubmit={submit}>
        <div className="form"><div className="form-grid">
          <div className="form-field form-field--full" id="sc-type">
            <span className="form-label">What do you need?</span>
            <Segmented label="What do you need?" value={f.type} onChange={(v) => { setF((s) => ({ ...s, type: v })); setError(null); }}
              options={[{ value: "change", label: "Another shift" }, { value: "swap", label: "Swap with a teammate" }]} />
          </div>
          <div className="form-field">
            <label className="form-label form-label--required" htmlFor="sc-date">Date</label>
            <DateInput className="input" id="sc-date" type="date" min={first} value={f.date} onChange={set("date")} aria-describedby={described(error, "date", "sc-date") ?? (mine ? "sc-now" : undefined)} />
            {mine && <span className="form-hint" id="sc-now">{`You're on ${mine.name} that day, ${clockWords(mine.start)} to ${clockWords(mine.end)}.`}</span>}
            {fieldError(error, "date", "sc-date")}
          </div>
          {f.type === "change" ? (
            <div className="form-field">
              <label className="form-label form-label--required" htmlFor="sc-shift">Shift</label>
              <Select className="select" id="sc-shift" value={f.shiftId} onChange={set("shiftId")} aria-describedby={described(error, "shiftId", "sc-shift")}>
                <option value="">Select</option>
                {getShifts().map((s) => <option key={s.id} value={s.id}>{`${s.name}, ${clockWords(s.start)} to ${clockWords(s.end)}`}</option>)}
              </Select>
              {fieldError(error, "shiftId", "sc-shift")}
            </div>
          ) : (
            <div className="form-field">
              <label className="form-label form-label--required" htmlFor="sc-mate">Teammate</label>
              <Select className="select" id="sc-mate" value={f.colleagueId} onChange={set("colleagueId")} aria-describedby={described(error, "colleagueId", "sc-mate") ?? "sc-mate-hint"}>
                <option value="">{mates.length ? "Select" : "No teammates"}</option>
                {mates.map((u) => <option key={u.id} value={u.id}>{f.date ? `${u.name}, on ${getShift(shiftIdOn(u.id, f.date))?.name ?? "their shift"}` : u.name}</option>)}
              </Select>
              <span className="form-hint" id="sc-mate-hint">They agree first; you then work each other's shift that day.</span>
              {fieldError(error, "colleagueId", "sc-mate")}
            </div>
          )}
          <div className="form-field form-field--full">
            <label className="form-label form-label--required" htmlFor="sc-reason">Reason</label>
            <textarea className="textarea" id="sc-reason" maxLength={200} placeholder="Say briefly why" value={f.reason} onChange={set("reason")} aria-describedby={described(error, "reason", "sc-reason")} />
            {fieldError(error, "reason", "sc-reason")}
          </div>
        </div></div>
      </form>
    </Modal>
  );
}

// ---------- a request as a row ----------
const SHIFT_TONE = { consent: "waiting", pending: "waiting", approved: "done", rejected: "no", declined: "no", cancelled: "off" };
const FIX_TONE = { pending: "waiting", approved: "done", rejected: "no", cancelled: "off" };
const lastNote = (r, decision) => [...r.history].reverse().find((h) => (h.decision ?? h.action) === decision)?.note ?? "";
// MG1: who it waits for now, on the live route (data/approvers.js); to the approver: "you"
const waitingFor = (route, viewerId) => (route.approverId ? (route.approverId === viewerId ? "you" : routeWords(route)) : "HR");

// A day fix: { key, tone, title, sub, status } (for the person who asked, or for a decider: who = their name)
export function fixView(r, viewerId) {
  const own = r.userId === viewerId;
  const status = r.status === "pending" ? `Waiting for ${waitingFor(fixRoute(r), viewerId)}` : r.status === "rejected" ? `Denied${lastNote(r, "rejected") ? `: ${lastNote(r, "rejected")}` : ""}`
    : r.status === "approved" ? `Approved${r.history.some((h) => h.override) ? " by HR" : ""}` : "Withdrawn";   // RT2: Denied, Withdrawn
  return { key: r.id, kind: "fix", tone: FIX_TONE[r.status] ?? "off", title: `${own ? "" : `${nameOf(r.userId)}: `}${kindLabel(r)}, ${formatDay(r.date, true)}`,
    sub: `${timesText(r).replace(/^./, (c) => c.toUpperCase())}${r.recordedTime ? ` (recorded ${clockWords(r.recordedTime)})` : ""}. ${r.reason}`, status, record: r };
}
// A shift request, from where the viewer stands
export function shiftView(r, viewerId) {
  const own = r.userId === viewerId;
  const what = r.type === "swap" ? `Swap with ${r.colleagueId === viewerId ? "you" : nameOf(r.colleagueId)}` : `${getShift(r.shiftId)?.name ?? "Another shift"} instead of ${getShift(r.fromShiftId)?.name ?? "your shift"}`;
  const status = r.status === "consent" ? (r.colleagueId === viewerId ? "Waiting for you to agree" : `Waiting for ${nameOf(r.colleagueId)} to agree`)
    : r.status === "pending" ? `Waiting for ${waitingFor(shiftRoute(r), viewerId)}` : r.status === "declined" ? `Denied by ${nameOf(r.colleagueId)}` : r.status === "rejected" ? `Denied${lastNote(r, "rejected") ? `: ${lastNote(r, "rejected")}` : ""}`
      : r.status === "approved" ? `Approved${r.history.some((h) => h.override) ? " by HR" : ""}` : STATUS_WORDS[r.status] ?? r.status;
  return { key: r.id, kind: "shift", tone: SHIFT_TONE[r.status] ?? "off", title: `${own ? "" : `${nameOf(r.userId)}: `}${what}, ${formatDay(r.date, true)}`, sub: r.reason, status, record: r };
}

export function RequestRow({ v, children }) {
  return (
    <li className="ar-row" data-request={v.key} data-tone={v.tone} data-dom="attendance">
      <span className={`ar-dot ar-dot--${v.tone}`} aria-hidden="true" />
      <span className="ar-blob" aria-hidden="true"><svg className="icon" viewBox="0 0 24 24"><path d={v.kind === "fix" ? ICONS.clock : ICONS.swap} /></svg></span>
      <div className="ar-row__main">
        <p className="ar-row__title">{v.title}</p>
        <p className="ar-row__sub">{v.sub}</p>
      </div>
      <div className="ar-row__end">
        <span className="ar-row__status"><StatusPill value={v.record?.status} module="attendance" />{v.status}</span>
        {children && <div className="ar-row__actions">{children}</div>}
      </div>
    </li>
  );
}