// My requests (pages/requests/my-requests.html + assets/js/pages/my-requests.js), ported (round 13a): the signed-in person's
// leave requests, attendance corrections, expense claims and asset requests (data/own-requests.js), newest sent first, with
// All / Pending / Approved / Rejected, the type filter, Cancel while it can be cancelled (asked in the in-app dialog), and the
// newest pending request's progress. Components: Table, Tabs, Badge, Stepper; the progress steps' words come from the old
// helpers (leave-view.js pendingSteps, expense-view.js expenseSteps, asset-request-view.js assetRequestSteps), read off the
// steps they build and drawn by Stepper.
import { localDayOf } from "../../../assets/js/data/day-text.js";   // QA-FIX 45: the local day, not the UTC one
import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams, useNavigate } from "react-router-dom";
import { CategoryTabs, categoryOf } from "../ui/requestCats.jsx";   // FIN (B6)
import { CancelAskDialog, CancelWaitNote } from "../ui/cancelRequest.jsx";   // FIN (C15)
import Modal from "../components/Modal.jsx";   // FIN (B10): a request's details
import { getUser } from "../../../assets/js/data/store.js";
import { requestsFor, cancelLeave, currentApproverName } from "../../../assets/js/data/leave-store.js";
import { regularizationsFor, cancelRegularization } from "../../../assets/js/data/attendance-store.js";
import { expensesFor, cancelExpense, waitingOn } from "../../../assets/js/data/expenses-store.js";
import { assetRequestsFor, cancelAssetRequest, waitingOn as assetWaitingOn } from "../../../assets/js/data/asset-requests-store.js";
import { myRequestRows } from "../data/myRequests.js";   // QA-FIX 36
import { requestsFor as itRequestsFor, cancelRequest as cancelItRequest } from "../../../assets/js/data/it-desk.js";   // AS2: IT requests (asset requests and returns)
import { TYPES as IT_TYPES } from "../../../assets/js/data/it-rules.js";
import { RequestAssetDialog, IT_STATUS } from "../ui/assetRequests.jsx";
import { categoryLabel, stageBadge, expenseSteps } from "../../../assets/js/ui/expense-view.js";
import { requestTitle as assetTitle, statusBadgeOf, endNote, assetRequestSteps } from "../../../assets/js/ui/asset-request-view.js";
import { formatDay, requestDates, requestTitle, typeLabel, rejectionNote, newestPending, pendingSteps, nameOf } from "../../../assets/js/ui/leave-view.js";
import Frame from "../ui/Frame.jsx";
import Table from "../components/Table.jsx";
import { useToast } from "../ui/Toast.jsx";
import { useConfirm } from "../components/Confirm.jsx";
import { Badge, badgeOf, Tabs, Stepper } from "../components/Basics.jsx";
import { StatusBadge } from "../ui/leave.jsx";
import { statusRank, StatusPill } from "../components/StatusPill.jsx";
import { rupees } from "../ui/payroll.jsx";
import { useData, useSession, useCan } from "../data/hooks.js";
import { countText } from "../data/counts.js";   // F2: one counter wording
import { bump } from "../data/bus.js";
import { pageUrl, IT_MINE, IT_REQUEST } from "../routes.js";
import { useUrlFollow } from "../components/TileLink.jsx";   // QA-FIX2: ?tab=pending (all, approved, rejected), the Open requests tile's view
import { ResignationCard } from "../ui/resignation.jsx";   // OX1
import { MyTickets } from "../ui/helpdesk.jsx";   // HD1
import { ticketsFor } from "../../../assets/js/data/helpdesk.js";
import { Select } from "../components/Kit.jsx";   // RD2 (addendum 3): the one field select

const PAGE = "requests/my-requests.html";
const TABS = [["all", "All"], ["pending", "Pending"], ["approved", "Approved"], ["rejected", "Denied"]];   // RT2: Denied
const HELPDESK_TAB = TABS.length;   // HD1: the fifth tab, the person's helpdesk tickets (?tab=helpdesk)
const TYPES = [["", "All types"], ["leave", "Leave"], ["asset", "Asset"], ["it", "IT"], ["attendance", "Attendance"], ["expense", "Expense"]];
const BADGE_TEXT = { leave: "Leave", attendance: "Attendance", expense: "Expense", asset: "Asset", it: "IT" };
// AS2: an IT request's tab: open, in progress, awaiting approval and approved are pending; done is approved (carried out)
const names = (ids) => ids.map(nameOf).join(", ");
const correctionTitle = (r) => `Regularization, ${formatDay(r.date)}`;
const expenseTitle = (c) => `${categoryLabel(c.category)}, ${rupees(c.amount)}`;
// An old helper's badge node as a Badge.
const FromNode = ({ node }) => <Badge {...badgeOf(node.className)}>{node.textContent}</Badge>;
// An old helper's stepper steps (li nodes) as Stepper's data.
const stepsOf = (nodes) => nodes.map((li) => ({ state: li.classList.contains("is-done") ? "done" : li.classList.contains("is-current") ? "current" : "", title: li.querySelector("strong")?.textContent ?? "", detail: li.querySelector("small")?.textContent ?? "" }));

function withText(kind, r) {
  if (kind === "expense" || kind === "asset") {
    const open = kind === "expense" ? ["pending", "approved"] : ["pending", "approved"];
    if (open.includes(r.status)) {
      const ids = kind === "expense" ? waitingOn(r) : assetWaitingOn(r);
      if (!ids.length) return "Nobody yet";
      return r.status === "approved" ? `${kind === "expense" ? "Payment" : "Assign"}: ${names(ids)}` : names(ids);
    }
    const ends = kind === "expense" ? ["paid", "rejected"] : ["fulfilled", "rejected", "closed"];
    const last = [...r.history].reverse().find((h) => ends.includes(h.decision));
    return last ? names([last.byUserId]) : "—";
  }
  if (r.status === "pending") return currentApproverName(r) || r.approverName || "HR";
  if (r.status === "cancelled") return "—";
  const decision = [...r.history].reverse().find((h) => ["approved", "rejected", "auto-approved"].includes(h.decision));
  if (decision?.decision === "auto-approved") return "Auto-approved";
  return getUser(decision?.byUserId)?.name ?? "HR";
}

// HD1: on a phone the tabs are one row that scrolls (design/hd1.css): the open one is scrolled into view and a fade shows there is more
function useTabBar(tab) {
  const ref = useRef(null);
  useEffect(() => {
    const box = ref.current, list = box?.querySelector('[role="tablist"]');
    if (!list) return undefined;
    const show = () => { const on = list.querySelector('[aria-selected="true"]'); if (on) list.scrollLeft = Math.max(0, on.offsetLeft - (list.clientWidth - on.offsetWidth) / 2); };
    let gone = false;
    show();
    document.fonts?.ready.then(() => { if (!gone) { show(); mark(); } });   // the tabs widen when the font arrives
    const mark = () => {
      box.classList.toggle("is-cut-left", list.scrollLeft > 1);
      box.classList.toggle("is-cut-right", list.scrollLeft + list.clientWidth < list.scrollWidth - 1);
    };
    mark();
    list.addEventListener("scroll", mark, { passive: true });
    window.addEventListener("resize", mark);
    return () => { gone = true; list.removeEventListener("scroll", mark); window.removeEventListener("resize", mark); };
  }, [tab]);
  return ref;
}

// FIN (C14): "Waiting for <name>" while a request waits on someone; else who decided it, as before
const withWords = (x) => {
  const w = x.kind === "it" ? (x.r.assignedTo ? names([x.r.assignedTo]) : "IT desk") : withText(x.kind, x.r);
  const waits = x.kind === "it" ? !["done", "cancelled", "rejected"].includes(x.r.status) : ["pending"].includes(x.r.status) || (x.kind === "expense" && x.r.status === "approved");
  if (!(waits && w && w !== "—" && w !== "Nobody yet")) return w;
  return /^Payment: /.test(w) ? `Waiting for payment by ${w.slice(9)}` : `Waiting for ${w.replace(/^Assign: /, "")}`;   // the stage stays in the words
};
// FIN (C15): an approved leave or claim may be asked to be cancelled (not once paid, not twice)
const askable = (x) => (x.kind === "leave" || x.kind === "expense") && x.r.status === "approved" && !x.r.cancelRequest;
const VERB = { applied: "Sent", approved: "Approved", rejected: "Rejected", cancelled: "Cancelled", paid: "Paid", fulfilled: "Fulfilled", closed: "Closed", "auto-approved": "Approved automatically", skipped: "Skipped" };

export default function MyRequests() {
  const { userId } = useSession();
  const canCancel = useCan("requests:cancel"), canLeave = useCan("leave:create"), canClaim = useCan("expenses:create"), canAsset = useCan("assets:request");
  const showToast = useToast();
  const confirm = useConfirm();
  const [params] = useSearchParams(), asked = params.get("tab") === "helpdesk";
  const [tab, setTab] = useState(asked ? HELPDESK_TAB : 0);
  useEffect(() => { if (asked) setTab(HELPDESK_TAB); }, [asked]);
  const tabBar = useTabBar(tab);
  const tickets = useData(() => ticketsFor(userId).length, [userId]);
  const [type, setType] = useState("");
  const [cat, setCat] = useState("all");   // FIN (B6): never remembered
  useUrlFollow("tab", (v) => { const i = TABS.findIndex(([k]) => k === v); if (i >= 0) { setTab(i); setType(""); setCat("all"); } });
  const [ask, setAsk] = useState(null);   // FIN (C15)
  const [detail, setDetail] = useState(null);   // FIN (B10)
  const navigate = useNavigate();
  const [asking, setAsking] = useState(false);
  const d = useData(() => {
    if (!getUser(userId)) return null;
    const rows = myRequestRows(userId);   // QA-FIX 36: the same list the dashboard counts (data/myRequests.js)
    const pending = newestPending([...requestsFor(userId), ...regularizationsFor(userId), ...expensesFor(userId)]);   // IT2: no old asset-request progress
    return { rows, pending };
  }, [userId]);
  if (!d) return <Frame page={PAGE}><div /></Frame>;

  const cancel = async (kind, r) => {
    const ask = {   // only the kind's own question is built: each reads its own fields
      leave: () => [`Cancel your ${typeLabel(r.type).toLowerCase()} request for ${requestDates(r)}?`, "Cancel request"],
      attendance: () => [`Cancel your correction request for ${formatDay(r.date)}?`, "Cancel request"],
      expense: () => [`Cancel your expense claim for ${expenseTitle(r)}?`, "Cancel claim"],
      asset: () => [`Cancel your asset request (${assetTitle(r)})?`, "Cancel request"],
      it: () => [`Cancel your IT request (${r.title})?`, "Cancel request"],
    }[kind]();
    if (!(await confirm({ message: ask[0], confirmLabel: ask[1], cancelLabel: "Keep it", danger: true }))) return;
    if (kind === "leave") { const res = cancelLeave(r.id, userId); showToast(res.ok ? "Leave request cancelled." : res.error, res.ok ? "success" : "danger"); }
    if (kind === "attendance") { const res = cancelRegularization(r.id, userId); showToast(res.ok ? "Correction request cancelled." : "Couldn't cancel the request. It may already have been decided.", res.ok ? "success" : "danger"); }
    if (kind === "expense") { const res = cancelExpense(r.id, userId); showToast(res.ok ? "Expense claim cancelled." : "Couldn't cancel the claim. It may already have been decided.", res.ok ? "success" : "danger"); }
    if (kind === "it") { const res = cancelItRequest(userId, r.id, "Cancelled by the person who asked"); showToast(res.ok ? "IT request cancelled." : res.error, res.ok ? "success" : "danger"); }
    if (kind === "asset") { const res = cancelAssetRequest(r.id, userId); showToast(res.ok ? "Asset request cancelled." : "Couldn't cancel the request. An asset may already have been handed over.", res.ok ? "success" : "danger"); }
    bump();
  };
  const helpdesk = tab === HELPDESK_TAB, which = helpdesk ? "" : TABS[tab][0];
  const counts = { all: d.rows.length };
  ["pending", "approved", "rejected"].forEach((s) => { counts[s] = d.rows.filter((x) => x.status === s).length; });
  const inTab = d.rows.filter((x) => (which === "all" || x.status === which) && (!type || x.kind === type));
  const catOf = (x) => categoryOf(x.kind, x.r);
  const shown = inTab.filter((x) => cat === "all" || catOf(x) === cat);
  const title = (x) => (x.kind === "it" ? x.r.title : { leave: requestTitle, attendance: correctionTitle, expense: expenseTitle, asset: assetTitle }[x.kind](x.r));
  const status = (x) => (x.kind === "it" ? <Badge tone={IT_STATUS[x.r.status]?.[1] ?? ""} dot>{IT_STATUS[x.r.status]?.[0] ?? x.r.status}</Badge> : x.kind === "asset" ? <StatusPill value={x.r.status} module="asset"><FromNode node={statusBadgeOf(x.r)} /></StatusPill> : x.kind === "expense" && x.r.status === "paid" ? <FromNode node={stageBadge(x.r)} /> : <StatusBadge status={x.r.status} />);
  const actions = (x) => {
    const r = x.r;
    // IT2: the old asset-request chain is closed: its rows stay readable, nothing can be done to them, and nothing waits on them
    if (x.kind === "asset" && ["pending", "approved"].includes(r.status)) return <span className="text-sm text-muted" data-closed-chain="">Closed: ask IT instead.</span>;
    const cancellable = x.kind === "it" ? ["open", "in-progress", "awaiting-approval", "approved", "rejected"].includes(r.status) : x.kind === "asset" ? false : r.status === "pending";
    if (cancellable) return <button className="btn btn--sm btn--danger" type="button" data-permission="requests:cancel" hidden={!canCancel || undefined} onClick={() => cancel(x.kind, r)}>Cancel</button>;
    if (r.cancelRequest) return <CancelWaitNote record={r} />;   // FIN (C15)
    if (askable(x)) return <button className="btn btn--sm" type="button" data-permission="requests:cancel" data-ask-cancel="" hidden={!canCancel || undefined} onClick={() => setAsk({ kind: x.kind === "expense" ? "claim" : "leave", id: r.id, title: title(x) })}>Request cancellation</button>;
    const note = x.kind === "it" ? (r.status === "done" && r.closedNote ? `Asset ${r.closedNote}` : "") : x.kind === "asset" ? endNote(r) : r.status === "rejected" ? rejectionNote(r) : "";
    return note ? <span className="text-sm text-muted">{note}</span> : null;
  };
  const columns = [
    { key: "title", label: "Request", render: (x) => (x.kind === "it" ? <Link className="table__user-name" to={`${pageUrl(IT_REQUEST)}?id=${x.id}`}>{title(x)}</Link> : <span className="table__user-name">{title(x)}</span>) },
    { key: "type", label: "Type", render: (x) => <Badge square>{BADGE_TEXT[x.kind]}</Badge> },
    { key: "sent", label: "Sent", render: (x) => formatDay(x.sent) },
    { key: "with", label: "With", render: (x) => withWords(x) },
    { key: "status", label: "Status", sort: (x) => statusRank(x.status, x.kind), csv: (x) => x.status, render: status },
    { key: "actions", label: "Actions", actions: true, render: actions },
  ];
  // the newest pending request's progress
  const p = d.pending;
  const isClaim = p?.id.startsWith("EXP-"), isAsset = p?.id.startsWith("ARQ-");
  const progressTitle = p && (isClaim ? `Expense: ${expenseTitle(p)}` : isAsset ? `Asset: ${assetTitle(p)}` : p.issue ? correctionTitle(p) : `${typeLabel(p.type)}, ${requestDates(p)}`);
  const steps = p ? stepsOf(isClaim ? expenseSteps(p) : isAsset ? assetRequestSteps(p) : pendingSteps(p)) : [];

  return (
    <Frame page={PAGE}>
      <div className="page-header">
        <div>
          <h1>My requests</h1>
          <p className="page-header__subtitle">Track everything you have asked for, in one place</p>
        </div>
        <div className="page-header__actions">
          <Link className="btn" to={pageUrl("leave/apply-leave.html")} data-permission="leave:create" hidden={!canLeave || undefined}>Apply for leave</Link>
          <Link className="btn" to={pageUrl("requests/claim-expense.html")} data-permission="expenses:create" hidden={!canClaim || undefined}>Claim an expense</Link>
          <button className="btn" type="button" id="request-asset" data-permission="assets:request" hidden={!canAsset || undefined} onClick={() => setAsking(true)}>Request an asset</button>
          <Link className="btn" to={pageUrl(IT_MINE)} id="my-it-requests">My IT requests</Link>
        </div>
      </div>
      <div className="grid grid-main-aside grid-main-aside--wide">{/* FIN (C15): "Request cancellation" widened the table: the aside goes under it below 1440px, as on the inbox */}
        <section className="card">
          <div className="table__toolbar">
            <div className="rq-tabs" ref={tabBar}>
              <Tabs pill active={tab} onChange={setTab} tabs={[...TABS.map(([k, label]) => ({ label, count: String(counts[k]) })), { label: "Helpdesk", count: String(tickets) }]} />
            </div>
            <Select className="select select--sm" hidden={helpdesk || undefined} aria-label="Filter by type" value={type} onChange={(e) => setType(e.target.value)}>
              {TYPES.map(([v, label]) => <option key={label} value={v}>{label}</option>)}
            </Select>
          </div>
          {!helpdesk && <CategoryTabs rows={inTab} value={cat} onChange={setCat} typeOf={catOf} />}
          {helpdesk ? <div className="card__body"><MyTickets /></div> : <>
          <Table bare pager={false} tableClass="table table--fit" columns={columns} rows={shown} rowKey={(x) => `${x.kind}-${x.id}`}
            onRowOpen={(x) => (x.kind === "it" ? navigate(`${pageUrl(IT_REQUEST)}?id=${x.id}`) : setDetail(x))} rowLabel={(x) => `Open ${title(x)}`}
            rowProps={(x) => (x.kind === "expense" ? { "data-claim-id": x.id } : x.kind === "asset" || x.kind === "it" ? { "data-request-id": x.id } : {})} empty="No requests match these filters." />
          <div className="card__footer"><span className="card__meta">{countText(shown.length, d.rows.length, "request", { filtered: shown.length !== d.rows.length })}</span></div>
          </>}
        </section>
        <aside className="stack">
          <section className="card" id="request-progress" hidden={!p || undefined}>
            <div className="card__header">
              <h3 className="card__title">{progressTitle ?? "Casual leave, 3 Oct"}</h3>
              <StatusPill value="pending" />{/* RT2: the shared Pending (was "In review") */}
            </div>
            <div className="card__body"><Stepper steps={steps} /></div>
          </section>
          <ResignationCard />
          <div className="alert alert--info">You can cancel a request while it is still pending. Once a leave or a claim is approved, ask for its cancellation with a reason: the approver decides.</div>
        </aside>
      </div>
      {asking && <RequestAssetDialog onClose={() => setAsking(false)} />}
      <CancelAskDialog ask={ask} onClose={() => setAsk(null)} />
      <Modal open={Boolean(detail)} onClose={() => setDetail(null)} title={detail ? title(detail) : ""} id="request-detail" guard={false}
        footer={<button type="button" className="btn" onClick={() => setDetail(null)}>Close</button>}>
        {detail && <>
          <dl className="kv" id="request-detail-kv">
            <div className="kv__row"><dt>Type</dt><dd>{BADGE_TEXT[detail.kind]}</dd></div>
            <div className="kv__row"><dt>Sent</dt><dd>{formatDay(detail.sent)}</dd></div>
            <div className="kv__row"><dt>Status</dt><dd>{status(detail)}</dd></div>
            <div className="kv__row"><dt>With</dt><dd data-waiting="">{withWords(detail)}</dd></div>
            {detail.r.reason && <div className="kv__row"><dt>Reason</dt><dd>{detail.r.reason}</dd></div>}
            {detail.r.late && <div className="kv__row"><dt>Note</dt><dd><Badge tone="warning">Late claim</Badge></dd></div>}
            {detail.r.cancelRequest && <div className="kv__row"><dt>Cancellation</dt><dd><CancelWaitNote record={detail.r} /></dd></div>}
          </dl>
          {Array.isArray(detail.r.history) && detail.r.history.length > 0 && (
            <ol className="fin-history" aria-label="What happened">
              {detail.r.history.map((h, i) => <li key={i}><strong>{VERB[h.decision] ?? h.decision}</strong>{` by ${names([h.byUserId])}, ${formatDay(localDayOf(h.at))}`}{h.note ? `: ${h.note}` : ""}</li>)}
            </ol>
          )}
        </>}
      </Modal>
    </Frame>
  );
}
