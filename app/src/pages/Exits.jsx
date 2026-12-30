// Exit (OX1): the app's own page at /pages/people/exits.html, in People, for exit:manage (HR; the Admin). The resignations and their exit plans in
// one list, the notice period and the exit templates. A resignation is approved in the Approvals inbox, not here. Data: data/exits.js.
import { useState } from "react";
import { Link } from "react-router-dom";
import { exitRequests, exitPlans, startExitPlan, setLastDay, noticeSettings, setNoticeDays, EXIT_STATUS, PLAN_STATUS, NOTICE_MAX } from "../../../assets/js/data/exits.js";
import { checklistTemplates, suggestChecklist, overdueIn, EMPLOYMENT_TYPES } from "../../../assets/js/data/checklists.js";
import { todayLocal } from "../../../assets/js/data/approvers.js";
import { formatDay, nameOf } from "../../../assets/js/ui/leave-view.js";
import { can } from "../../../assets/js/core/rbac.js";
import OwnPage from "../ui/OwnPage.jsx";
import { PageHeader, Card, Pill } from "../components/Layout.jsx";
import { StatStrip, StatCard, Tabs } from "../components/Basics.jsx";
import { Field, Input } from "../components/Form.jsx";
import Table from "../components/Table.jsx";
import { useData, useSession } from "../data/hooks.js";
import { bump } from "../data/bus.js";
import { useToast } from "../ui/Toast.jsx";
import { AskDialog } from "../ui/it.jsx";
import { Progress, TemplatesCard } from "../ui/checklists.jsx";
import { EXITS, EXIT_PLAN, pageUrl } from "../routes.js";
import { useUrlFollow } from "../components/TileLink.jsx";   // QA-FIX2: ?view= (waiting, leaving, late) and ?month= (a last day in that month), a tile's view
import { monthText } from "../../../assets/js/data/day-text.js";
import { StatusPill } from "../components/StatusPill.jsx";
import { NoticeCell, GradeNoticeCard } from "../ui/exitft1.jsx";   // FT1

const planUrl = (id) => `${pageUrl(EXIT_PLAN)}?id=${id}`;
export const EXIT_TONE = { "waiting-manager": "info", "waiting-hr": "warning", approved: "success", rejected: "danger", withdrawn: "", completed: "" };
const LIVE = ["waiting-manager", "waiting-hr", "approved"];
const ICON = { wait: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M12 7v5l3 2", leave: "M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4M10 8l-4 4 4 4M6 12h9", late: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M12 7v6M12 16h.01" };

function NoticeCard() {
  const { userId } = useSession();
  const toast = useToast();
  const now = useData(() => noticeSettings(), []);
  const [draft, setDraft] = useState(null);
  const [error, setError] = useState(null);
  const v = draft ?? now;
  const save = (e) => {
    e.preventDefault();
    const r = setNoticeDays(userId, v);
    if (!r.ok) { setError(r); document.getElementById(`notice-${r.field}`)?.focus(); return; }
    setDraft(null); setError(null);
    bump();
    toast("Notice period saved.", "success");
  };
  return (
    <Card id="notice-card" title="Notice period" meta="Days">
      <form className="ds-stack" noValidate onSubmit={save}>
        {EMPLOYMENT_TYPES.map((k) => (
          <Field key={k} id={`notice-${k}`} label={k} error={error?.field === k ? error.error : null}>
            <Input id={`notice-${k}`} type="number" min={0} max={NOTICE_MAX} inputMode="numeric" value={String(v[k])} error={error?.field === k ? error.error : null} onChange={(e) => { setDraft({ ...v, [k]: e.target.value }); setError(null); }} />
          </Field>
        ))}
        <p className="ds-hint">Sets the last working day a new resignation proposes.</p>
        <div><button type="submit" className="ds-btn" id="notice-save" disabled={!draft || EMPLOYMENT_TYPES.every((k) => String(draft[k]) === String(now[k]))}>Save</button></div>
      </form>
    </Card>
  );
}

function Content() {
  const { userId } = useSession();
  const toast = useToast();
  const [ask, setAsk] = useState(null);   // { kind: "start" | "day", r }
  const [tab, setTab] = useState(0);
  const [view, setView] = useState(""), [month, setMonth] = useState("");   // QA-FIX2
  useUrlFollow("view", (v, p) => { if (!VIEWS[v]) return; setView(v); setTab(0); const m = p.get("month") ?? ""; setMonth(/^\d{4}-\d{2}$/.test(m) ? m : ""); });
  const d = useData(() => {
    const plans = exitPlans(userId) ?? [];
    return { rows: (exitRequests(userId) ?? []).map((r) => ({ ...r, plan: plans.find((p) => p.requestId === r.id && p.status !== "cancelled") ?? null })), templates: checklistTemplates("exit", { activeOnly: true }) };
  }, [userId]);
  const today = todayLocal();
  const live = d.rows.filter((r) => LIVE.includes(r.status)), closed = d.rows.filter((r) => !LIVE.includes(r.status));
  const late = live.reduce((n, r) => n + (r.plan?.status === "open" ? overdueIn(r.plan, today) : 0), 0);
  const viewed = view ? live.filter((r) => VIEWS[view].test(r, today) && (!month || String(r.lastDay ?? "").startsWith(month))) : live;
  const columns = [
    { key: "person", label: "Person", render: (r) => (r.plan ? <Link className="ox-link" to={planUrl(r.plan.id)}>{nameOf(r.userId)}</Link> : <strong className="ox-link">{nameOf(r.userId)}</strong>) },
    { key: "lastDay", label: "Last day", sort: (r) => r.lastDay, render: (r) => <>{formatDay(r.lastDay, true)}{LIVE.includes(r.status) && <NoticeCell r={r} />}</> },
    { key: "status", label: "Status", render: (r) => <span className="ox-pills"><StatusPill value={r.status} keep><Pill tone={EXIT_TONE[r.status]}>{EXIT_STATUS[r.status]}</Pill></StatusPill>{r.withdrawal && <Pill tone="warning">Asks to withdraw</Pill>}</span> },
    { key: "plan", label: "Exit plan", render: (r) => (!r.plan ? <span className="ds-hint">{r.status === "approved" ? "Not started" : "None"}</span> : r.plan.status === "open" ? <Progress plan={r.plan} /> : <Pill tone={r.plan.status === "complete" ? "success" : "info"}>{PLAN_STATUS[r.plan.status]}</Pill>) },
    { key: "actions", label: "Actions", actions: true, render: (r) => r.status === "approved" && (
      <span className="ox-row__actions">
        {(!r.plan || r.plan.status === "open") && <button type="button" className="ds-btn ds-btn--ghost ds-btn--sm" data-set-day={r.id} aria-label={`Set ${nameOf(r.userId)}'s last working day`} onClick={() => setAsk({ kind: "day", r })}>Set last day</button>}
        {!r.plan && <button type="button" className="ds-btn ds-btn--primary ds-btn--sm" data-start-exit={r.id} aria-label={`Start ${nameOf(r.userId)}'s exit plan`} onClick={() => setAsk({ kind: "start", r })}>Start exit plan</button>}
      </span>) },
  ];
  return (
    <>
      <PageHeader title="Exit" subtitle="Resignations, clearances and the last day. Resignations are approved in the Approvals inbox." />
      <div className="ds-stack">
        <StatStrip label="Key numbers">
          <StatCard icon={ICON.wait} tone={3} label="Waiting for approval" value={String(live.filter((r) => r.status !== "approved").length)} id="waiting" to={`${pageUrl(EXITS)}?view=waiting`} />
          <StatCard icon={ICON.leave} tone={1} label="Leaving" value={String(live.filter((r) => r.status === "approved").length)} id="leaving" to={`${pageUrl(EXITS)}?view=leaving`} />
          <StatCard icon={ICON.late} tone={4} label="Overdue tasks" value={String(late)} id="late" to={`${pageUrl(EXITS)}?view=late`} />
        </StatStrip>
        <Card id="exit-list" title="Resignations">
          <Tabs pill active={tab} onChange={(i) => { setTab(i); setView(""); setMonth(""); }} tabs={[{ label: "Current", count: String(live.length) }, { label: "Closed", count: String(closed.length) }]} />
          {view && <p className="ds-hint" id="ox-view-note" role="status">Showing {`${VIEWS[view]?.words}${month ? `, last day in ${monthText(month)}` : ""}`}. <button type="button" className="ds-btn ds-btn--ghost ds-btn--sm" onClick={() => { setView(""); setMonth(""); }}>Show all</button></p>}
          <Table bare columns={columns} rows={tab === 0 ? viewed : closed} tableId="exit-table" rowProps={(r) => ({ "data-exit": r.id })} empty={tab === 0 ? "No resignations now." : "None closed yet."} />
        </Card>
        <div className="ox-two"><TemplatesCard kind="exit" /><NoticeCard /></div>
        <GradeNoticeCard />
      </div>
      {ask?.kind === "start" && (
        <AskDialog id="exit-start" title={`Start ${nameOf(ask.r.userId)}'s exit plan`} desc={`Last working day ${formatDay(ask.r.lastDay, true)}`} submitLabel="Start exit plan"
          fields={[{ name: "template", label: "Template", kind: "select", required: true, options: d.templates.map((t) => [t.id, `${t.name} (${t.tasks.length} tasks)`]), value: suggestChecklist("exit", ask.r.userId)?.id ?? "" }]}
          run={(v) => startExitPlan(userId, ask.r.id, v.template)} onDone={(r) => toast(`Started: ${r.record.tasks.length} tasks. Each owner sees theirs in their inbox or bell.`, "success")} onClose={() => setAsk(null)} />
      )}
      {ask?.kind === "day" && (
        <AskDialog id="exit-day" title="Set the last working day" desc={`${nameOf(ask.r.userId)} asked for ${formatDay(ask.r.askedLastDay, true)}`} submitLabel="Save"
          fields={[{ name: "lastDay", label: "Last working day", kind: "date", required: true, value: ask.r.lastDay }, { name: "reason", label: "Note", hint: "Optional.", maxLength: 200 }]}
          run={(v) => setLastDay(userId, ask.r.id, v.lastDay, v.reason)} onDone={() => toast("Saved. The open tasks moved with it.", "success")} onClose={() => setAsk(null)} />
      )}
    </>
  );
}
// QA-FIX2: the views a tile opens on the Current tab
const VIEWS = { waiting: { words: "resignations waiting for approval", test: (r) => r.status !== "approved" }, leaving: { words: "approved resignations", test: (r) => r.status === "approved" },
  late: { words: "exit plans with overdue tasks", test: (r, today) => r.plan?.status === "open" && overdueIn(r.plan, today) > 0 } };
export default function Exits() {
  return <OwnPage page={EXITS} title="Exit" allowed={can("exit:manage")}><Content /></OwnPage>;
}