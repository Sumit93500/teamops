// My leave (pages/leave/my-leave.html + assets/js/pages/my-leave.js), ported as is: balances, the history
// (year filter, 10 a page, Cancel on pending rows), the newest pending request's steps and the next three
// holidays, all for the signed-in person. The numbers come from the same stores and helpers the old page
// calls; a cancel goes through cancelLeave() and every view re-reads (useAction bumps the bus). P4b: from the leave policy's start
// date (Leave policy page) the balances are the policy's: the band badge, accrual to date, carry-forward and encashment, loss of
// pay and how the balance is worked out (ui/leaveband.jsx); before it the page is exactly as it was.
import { useState } from "react";   // the history's year and page
import { Link } from "react-router-dom";
import Frame from "../ui/Frame.jsx";
import Table from "../components/Table.jsx";   // Round B: the history on the shared Table
import { useToast } from "../ui/Toast.jsx";
import { useConfirm } from "../components/Confirm.jsx";
import { StatusBadge, PendingSteps } from "../ui/leave.jsx";
import { StatusPill } from "../components/StatusPill.jsx";   // RT2
import { useData, useAction, useSession, useCan } from "../data/hooks.js";
import { pageUrl } from "../routes.js";
import { PolicyBalances, BandBadge, leavePolicyOn } from "../ui/leaveband.jsx";
import { requestsFor, cancelLeave, currentApproverName, PAST_DAY_WINDOW } from "../../../assets/js/data/leave-store.js";
import { leaveRules, shortLeavesFor, shortLeaveLeft, cancelShortLeave, SHORT_PARTS } from "../../../assets/js/data/leave-rules.js";   // FIN (C12)
import { CancelAskDialog, CancelWaitNote } from "../ui/cancelRequest.jsx";   // FIN (C15)
import { dayNumber, isoFromDayNumber } from "../../../assets/js/data/holidays.js";
import { getAllHolidays } from "../../../assets/js/data/holidays.js";
import { valuesOf } from "../../../assets/js/data/chart-data.js";
import { leaveBalanceChartFor } from "../../../assets/js/data/leave-balance.js";   // QA-FIX 35
import {
  todayIso, formatDay, requestDates, requestTitle, typeLabel, monthName, monthShort, dayOfMonth, weekdayName,
  rejectionNote, newestPending, byNewest,
} from "../../../assets/js/ui/leave-view.js";
import { Select } from "../components/Kit.jsx";   // RD2 (addendum 3): the one field select
import { EmptyLine } from "../components/EmptyState.jsx";   // POLISH-2 (H3)

const PAGE = "leave/my-leave.html";
const PAGE_SIZE = 10;
const HEADS = ["Type", "Dates", "Days", "Applied on", "Status", "Actions"];
const BAR = { casual: "progress", sick: "progress progress--success", earned: "progress", wfh: "progress progress--warning", unpaid: "progress progress--info" };

function BalanceCard({ type, b, month }) {
  const noLimit = b.allowance === null;
  const limit = noLimit ? "No limit" : `${b.allowance} a ${b.per}`;
  const amount = noLimit ? b.approved : b.left;
  const unit = amount === 1 || amount === 0.5 ? "day" : "days";
  // The bar is the share still left; unpaid has no limit to measure against.
  const share = b.allowance ? Math.min(100, Math.max(0, Math.round((b.left / b.allowance) * 100))) : 0;
  const pending = b.pending ? `, ${b.pending} pending` : "";
  let meta;
  if (noLimit) meta = `Salary is deducted if used${pending}`;
  else if (b.per === "month") meta = `${b.approved} used in ${monthName(month)}${pending}`;
  else meta = `${b.approved} used${pending}`;
  return (
    <div className="balance">
      <div className="balance__head"><span className="balance__type">{typeLabel(type)}</span><span className="badge badge--square">{limit}</span></div>
      <div className="balance__value">{String(amount)}<small>{noLimit ? `${unit} taken` : `${unit} left`}</small></div>
      <div className={BAR[type]}><span className="progress__bar" style={{ "--w": `${share}%` }} /></div>
      <p className="balance__meta">{meta}</p>
    </div>
  );
}

function Balances({ userId }) {
  const cards = useData(() => {
    const [y, m] = todayIso().split("-").map(Number);
    const data = leaveBalanceChartFor(userId, todayIso());   // QA-FIX 35: the one balance (data/leave-balance.js)
    const [allowance, approved, pending, left] = ["Allowance", "Approved", "Pending", "Left"].map((name) => valuesOf(data, name));
    return data.labels.map((type, i) => ({ type, month: m, b: { allowance: allowance[i], approved: approved[i], pending: pending[i], left: left[i], per: data.marks[i].per } }));
  }, [userId]);
  return (
    <section className="balance-grid" aria-label="Leave balances">
      {cards.map((c) => <BalanceCard key={c.type} {...c} />)}
    </section>
  );
}

// FIN (C14): who a request waits for, in words: the live name while pending, else the one kept on the request (none on older ones)
export const waitingWords = (r) => (r.status === "pending" ? `Waiting for ${currentApproverName(r) || r.approverName || "HR"}` : "");
// FIN (C15): an approved leave may be asked to be cancelled while its first day is no more than PAST_DAY_WINDOW days back
const mayAskCancel = (r) => r.status === "approved" && r.cancelRequest?.status !== "pending" && r.cancelRequest?.status !== "rejected"
  && r.from >= isoFromDayNumber(dayNumber(todayIso()) - PAST_DAY_WINDOW);

// Round B: the history on the shared Table (Filters, Columns, Export; cards on a phone), the same columns and cells as the hand-drawn one
const historyColumns = (canCancel, onCancel, onAsk) => [
  { key: "type", label: HEADS[0], render: (r) => <span className="table__user-name">{typeLabel(r.type)}</span>, csv: (r) => typeLabel(r.type) },
  { key: "dates", label: HEADS[1], render: (r) => requestDates(r), csv: (r) => requestDates(r), filter: "text" },
  { key: "days", label: HEADS[2], num: true, render: (r) => String(r.days), csv: (r) => String(r.days) },
  { key: "applied", label: HEADS[3], render: (r) => formatDay(r.appliedOn), csv: (r) => formatDay(r.appliedOn) },
  { key: "status", label: HEADS[4], render: (r) => <StatusBadge status={r.status} /> },
  { key: "waiting", label: "With", filter: "text", render: (r) => waitingWords(r) || "—" },   // FIN (C14)
  { key: "actions", label: HEADS[5], actions: true, render: (r) => {
    const note = r.status === "rejected" ? rejectionNote(r) : "";
    if (r.cancelRequest) return <CancelWaitNote record={r} />;   // FIN (C15)
    if (mayAskCancel(r)) return <button className="btn btn--sm" type="button" data-permission="leave:cancel" data-ask-cancel="" hidden={!canCancel} onClick={() => onAsk(r)}>Request cancellation</button>;
    return r.status === "pending"
      ? <button className="btn btn--sm btn--danger" type="button" data-permission="leave:cancel" hidden={!canCancel} onClick={() => onCancel(r)}>Cancel</button>
      : note ? <span className="text-sm text-muted">{note}</span> : null;
  } },
];

export default function MyLeave() {
  const { userId } = useSession();
  const canCreate = useCan("leave:create");
  const canCancel = useCan("leave:cancel");
  const showToast = useToast();
  const thisYear = Number(todayIso().slice(0, 4));
  const [year, setYear] = useState(thisYear);
  const [currentPage, setCurrentPage] = useState(1);

  const requests = useData(() => requestsFor(userId), [userId]);
  const years = [...new Set([thisYear, thisYear - 1, ...requests.map((r) => Number(r.from.slice(0, 4)))])].sort((a, b) => b - a);
  const rows = requests.filter((r) => Number(r.from.slice(0, 4)) === year).sort(byNewest);
  const pending = newestPending(requests);
  const holidays = useData(() => {
    const today = todayIso();
    return getAllHolidays().filter((h) => h.date >= today).slice(0, 3);
  });

  const cancel = useAction(cancelLeave);
  const [ask, setAsk] = useState(null);   // FIN (C15): the approved leave being asked to be cancelled
  const rules = useData(() => leaveRules());
  const shorts = useData(() => shortLeavesFor(userId), [userId]);
  const shortLeft = useData(() => shortLeaveLeft(userId, todayIso().slice(0, 7)), [userId]);
  const dropShort = useAction(cancelShortLeave);
  // The old page's question, in the in-app dialog (round 4) instead of window.confirm.
  const confirm = useConfirm();
  async function cancelRequest(request) {
    if (!(await confirm({ message: `Cancel your ${typeLabel(request.type).toLowerCase()} request for ${requestDates(request)}?`, confirmLabel: "Cancel request", cancelLabel: "Keep it", danger: true }))) return;
    const result = cancel(request.id, userId);
    if (!result.ok) showToast(result.error, "danger");
    else showToast("Leave request cancelled.", "success");
  }

  return (
    <Frame page={PAGE}>
      <div className="page-header">
        <div>
          <h1>My leave</h1>
          <p className="page-header__subtitle">Your balances and every request you have made</p>
          {leavePolicyOn(undefined, userId) && <p className="page-header__subtitle" id="my-band"><BandBadge userId={userId} /></p>}
        </div>
        <div className="page-header__actions">
          <Link className="btn" to={pageUrl("leave/holidays.html")}>Holidays</Link>
          <Link className="btn btn--primary" to={pageUrl("leave/apply-leave.html")} data-permission="leave:create" hidden={!canCreate}>
            <svg className="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
            Apply for leave
          </Link>
        </div>
      </div>

      <div className="stack">
        {leavePolicyOn(undefined, userId) ? <PolicyBalances userId={userId} /> : <Balances userId={userId} />}

        {canCreate && (
          <section className="card fin-apply" id="apply-card">
            <div className="fin-apply__text">
              <h3 className="card__title">Apply</h3>
              <p className="text-sm text-muted">{rules.shortLeave.perMonth > 0
                ? `Full-day leave from your balances, or a short leave of ${rules.shortLeave.hours} hours at the start or end of your shift (${shortLeft} of ${rules.shortLeave.perMonth} left this month; no balance used, no pay deducted).`
                : "Full-day leave from your balances."}</p>
            </div>
            <div className="btn-group">
              {rules.shortLeave.perMonth > 0 && <Link className="btn" id="apply-short" to={`${pageUrl("leave/apply-leave.html")}?type=short`}>Short leave</Link>}
              <Link className="btn btn--primary" id="apply-leave-cta" to={pageUrl("leave/apply-leave.html")}>Apply for leave</Link>
            </div>
          </section>
        )}

        <div className="grid grid-main-aside">
          <div className="stack">
          <Table title="Leave history" filterKey="my-leave-history" exportName="my-leave" columns={historyColumns(canCancel, cancelRequest, (r) => setAsk({ kind: "leave", id: r.id, title: requestTitle(r) }))} rows={rows} pageSize={PAGE_SIZE}
            page={currentPage} onPageChange={setCurrentPage} empty={`No leave requests in ${year}.`} emptyTo={{ to: pageUrl("leave/apply-leave.html"), label: "Apply for leave" }}
            tools={(
              <Select className="select select--sm" aria-label="Filter by year" value={String(year)}
                onChange={(e) => { setYear(Number(e.target.value)); setCurrentPage(1); }}>
                {years.map((y) => <option key={y} value={String(y)}>{String(y)}</option>)}
              </Select>
            )} />
          {shorts.length > 0 && (
            <Table title="Short leave" filterKey="my-short-leave" exportName="my-short-leave" tableId="short-leave-table" rows={shorts} rowKey={(r) => r.id} empty="No short leave yet."
              rowProps={(r) => ({ "data-short-id": r.id })} columns={[
                { key: "date", label: "Date", sort: (r) => r.date, render: (r) => formatDay(r.date) },
                { key: "part", label: "When", render: (r) => `${SHORT_PARTS[r.part] ?? r.part}, ${r.hours} hours` },
                { key: "reason", label: "Reason", filter: "text", render: (r) => r.reason },
                { key: "status", label: "Status", render: (r) => <StatusBadge status={r.status === "taken" ? "approved" : "cancelled"} /> },
                { key: "actions", label: "Actions", actions: true, render: (r) => (r.status === "taken" && r.date > todayIso()
                  ? <button type="button" className="btn btn--sm btn--danger" onClick={() => { const res = dropShort(r.id, userId); showToast(res.ok ? "Short leave cancelled." : res.error, res.ok ? "success" : "danger"); }}>Cancel</button> : null) },
              ]} />
          )}
          </div>

          <aside className="stack">
            <section className="card" id="pending-request" hidden={!pending}>
              <div className="card__header">
                <h3 className="card__title">Pending request</h3>
                <StatusPill value="pending" />{/* RT2: the shared Pending (was "In review") */}
              </div>
              <div className="card__body">
                {pending && <>
                  <p className="fw-medium mb-4">{requestTitle(pending)}</p>
                  <ol className="stepper stepper--vertical"><PendingSteps request={pending} /></ol>
                </>}
              </div>
            </section>

            <section className="card">
              <div className="card__header">
                <h3 className="card__title">Upcoming holidays</h3>
                <Link className="link text-sm" to={pageUrl("leave/holidays.html")}>See all</Link>
              </div>
              <div className="list" id="upcoming-holidays">
                {holidays.length
                  ? holidays.map((h) => (
                    <div className="list__item" key={`${h.date}${h.name}`}>
                      <div className="date-tile"><span className="date-tile__month">{monthShort(h.date)}</span><span className="date-tile__day">{String(dayOfMonth(h.date))}</span></div>
                      <div className="list__content"><span className="list__title">{h.name}</span><span className="list__sub">{`${weekdayName(h.date)}, ${h.kind} holiday`}</span></div>
                    </div>))
                  : <div className="list__item"><EmptyLine as="span" className="list__sub">No upcoming holidays.</EmptyLine></div>}
              </div>
            </section>
          </aside>
        </div>
      </div>
      <CancelAskDialog ask={ask} onClose={() => setAsk(null)} />
    </Frame>
  );
}
