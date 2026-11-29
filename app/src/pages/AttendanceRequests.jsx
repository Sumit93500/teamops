// AT1: Attendance requests (/pages/attendance/requests.html), the app's own page, for everyone (attendance:regularize or shifts:view).
//   Mine          your day fixes and shift requests, newest first, with where each stands; Cancel while it waits
//   Asked of me   swaps a teammate asked you to agree to (Agree / Decline)
//   To decide     (a manager, HR, an Admin) your team's waiting requests: Approve / Reject; HR and an Admin see every waiting one and
//                 decide one waiting for a manager as an override (with a note)
// The header's main action is Fix a day; Change shift beside it. The rules are the data layer's; the decisions go through the same flows as
// the inbox (components/Decision.jsx), so a decision here and there is one and the same.
import { useState } from "react";
import { useLocation } from "react-router-dom";
import { dayFixesVisibleTo, dayFixRole, cancelDayFix } from "../../../assets/js/data/attendance-requests.js";
import { shiftRequestsVisibleTo, shiftChangeRole, cancelShiftChange } from "../../../assets/js/data/shift-requests.js";
import { isManager } from "../../../assets/js/data/reporting.js";
import OwnPage from "../ui/OwnPage.jsx";
import { PageHeader } from "../components/Layout.jsx";
import { Tabs, EmptyState } from "../components/Basics.jsx";
import { useConfirm } from "../components/Confirm.jsx";
import { useDecision, CORRECTION_FLOW, OVERRIDE_FLOW, SHIFT_FLOW, SHIFT_OVERRIDE_FLOW, SWAP_FLOW } from "../components/Decision.jsx";
import { useData, useSession, useCan } from "../data/hooks.js";
import { bump } from "../data/bus.js";
import { ATT_REQUESTS } from "../routes.js";
import { mayOpenAttPage } from "../shell/attendanceAccess.js";
import { useToast } from "../ui/Toast.jsx";
import { DayFixDialog, ShiftChangeDialog, RequestRow, fixView, shiftView } from "../ui/attreq.jsx";
import "../design/at1.css";

const when = (r) => r.history[0].at;
const newest = (a, b) => when(b.record).localeCompare(when(a.record)) || b.key.localeCompare(a.key, "en", { numeric: true });
const oldest = (a, b) => -newest(a, b);

function read(userId, canDecide) {
  const fixes = dayFixesVisibleTo(userId), shifts = shiftRequestsVisibleTo(userId);
  const mine = [...fixes.filter((r) => r.userId === userId).map((r) => fixView(r, userId)), ...shifts.filter((r) => r.userId === userId).map((r) => shiftView(r, userId))].sort(newest);
  const asked = shifts.filter((r) => r.colleagueId === userId).map((r) => shiftView(r, userId)).sort((a, b) => (a.record.status === "consent" ? 0 : 1) - (b.record.status === "consent" ? 0 : 1) || newest(a, b));
  const decide = !canDecide ? [] : [
    ...fixes.filter((r) => r.status === "pending" && dayFixRole(userId, r)).map((r) => ({ ...fixView(r, userId), role: dayFixRole(userId, r) })),
    ...shifts.filter((r) => r.status === "pending" && shiftChangeRole(userId, r)).map((r) => ({ ...shiftView(r, userId), role: shiftChangeRole(userId, r) })),
  ].sort((a, b) => (a.role === "override" ? 1 : 0) - (b.role === "override" ? 1 : 0) || oldest(a, b));
  return { mine, asked, decide };
}

function Content() {
  const { userId } = useSession();
  const canFix = useCan("attendance:regularize"), canShift = useCan("shifts:view");
  const approvesFixes = useCan("attendance:approve"), assignsShifts = useCan("shifts:assign");
  const approver = approvesFixes || assignsShifts;
  const canDecide = approver || isManager(userId);
  const toast = useToast();
  const confirm = useConfirm();
  const { search } = useLocation();
  const d = useData(() => read(userId, canDecide), [userId, canDecide]);
  const tabs = [{ key: "mine", label: "Mine", count: d.mine.filter((v) => v.tone === "waiting").length },
    ...(d.asked.length ? [{ key: "asked", label: "Asked of me", count: d.asked.filter((v) => v.record.status === "consent").length }] : []),
    ...(canDecide ? [{ key: "decide", label: "To decide", count: d.decide.length }] : [])];
  const wanted = new URLSearchParams(search).get("tab");
  const [tab, setTab] = useState(() => Math.max(0, tabs.findIndex((t) => t.key === wanted)));
  const active = tabs[Math.min(tab, tabs.length - 1)].key;
  const [dialog, setDialog] = useState(null);   // "fix" | "shift"
  const flows = { fix: useDecision(CORRECTION_FLOW), fixOverride: useDecision(OVERRIDE_FLOW), shift: useDecision(SHIFT_FLOW), shiftOverride: useDecision(SHIFT_OVERRIDE_FLOW), swap: useDecision(SWAP_FLOW) };

  const cancel = async (v) => {
    if (!(await confirm({ message: `Cancel this request?\n${v.title}`, confirmLabel: "Cancel request", cancelLabel: "Keep it", danger: true }))) return;
    const r = v.kind === "fix" ? cancelDayFix(userId, v.key) : cancelShiftChange(userId, v.key);
    toast(r.ok ? "Request cancelled." : r.error, r.ok ? "success" : "danger");
    bump();
  };
  const actionsFor = (v) => {
    if (active === "mine") return v.tone === "waiting" ? <button type="button" className="ds-btn ds-btn--sm ds-btn--ghost" data-cancel={v.key} onClick={() => cancel(v)}>Cancel</button> : null;
    if (active === "asked") return v.record.status === "consent" ? <>
      <button type="button" className="ds-btn ds-btn--sm" data-decline={v.key} onClick={() => flows.swap.reject(v.record)}>Decline</button>
      <button type="button" className="ds-btn ds-btn--sm ds-btn--primary" data-agree={v.key} onClick={() => flows.swap.approve(v.record)}>Agree</button></> : null;
    const flow = v.kind === "fix" ? (v.role === "override" ? flows.fixOverride : flows.fix) : (v.role === "override" ? flows.shiftOverride : flows.shift);
    const hr = v.role === "override";
    return <>
      <button type="button" className="ds-btn ds-btn--sm" data-reject={v.key} onClick={() => flow.reject(v.record)}>{hr ? "Reject as HR" : "Reject"}</button>
      <button type="button" className={`ds-btn ds-btn--sm${hr ? "" : " ds-btn--primary"}`} data-approve={v.key} onClick={() => flow.approve(v.record)}>{hr ? "Approve as HR" : "Approve"}</button></>;
  };
  const list = d[active];
  const EMPTY = { mine: ["Nothing asked yet", "A missed punch or a shift you need to change: ask from the buttons above."], asked: ["Nothing waiting for you", "When a teammate asks to swap shifts with you, it shows here."],
    decide: ["Nothing waiting for a decision", "Your team's fixes and shift changes show here while they wait."] };
  const overrides = active === "decide" ? list.filter((v) => v.role === "override").length : 0;
  return (
    <>
      <PageHeader title="Attendance requests" subtitle="Fix a day or change a shift, and decide your team's requests"
        actions={<>
          {canShift && <button type="button" className="ds-btn" id="ar-shift" onClick={() => setDialog("shift")}>Change shift</button>}
          {canFix && <button type="button" className="ds-btn ds-btn--primary" id="ar-fix" onClick={() => setDialog("fix")}>Fix a day</button>}
        </>} />
      <section className="ar-panel" aria-label="Requests" data-dom="attendance">
        <Tabs pill tabs={tabs.map((t) => ({ label: t.label, count: t.count || null }))} active={tabs.findIndex((t) => t.key === active)} onChange={setTab} />
        {active === "decide" && overrides > 0 && <p className="ar-note" id="ar-override-note">{`${overrides} of these ${overrides === 1 ? "waits" : "wait"} for a manager. As HR you can decide in place of them, with a note.`}</p>}
        {list.length === 0 ? <EmptyState title={EMPTY[active][0]} text={EMPTY[active][1]} /> : (
          <ul className="ar-list" id={`ar-${active}`}>
            {list.map((v) => <RequestRow key={`${v.kind}-${v.key}`} v={v}>{actionsFor(v)}</RequestRow>)}
          </ul>
        )}
      </section>
      {dialog === "fix" && <DayFixDialog open onClose={() => setDialog(null)} />}
      {dialog === "shift" && <ShiftChangeDialog open onClose={() => setDialog(null)} />}
      {Object.entries(flows).map(([k, f]) => <span key={k} style={{ display: "contents" }}>{f.modal}</span>)}
    </>
  );
}

export default function AttendanceRequests() {
  return <OwnPage page={ATT_REQUESTS} title="Attendance requests" allowed={mayOpenAttPage(ATT_REQUESTS)}><Content /></OwnPage>;
}