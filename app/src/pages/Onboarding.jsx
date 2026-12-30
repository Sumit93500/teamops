// Onboarding (OX1): the app's own page at /pages/people/onboarding.html, in People, for onboarding:manage (HR; the Admin). Who joins this week,
// the plans with their progress, starting one from a template, and the templates. Data: data/onboarding.js, data/checklists.js.
import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { JoinerDrafts } from "../ui/rec-offers.jsx";   // RC1
import { onboardingPlans, onboardingCandidates, joiningThisWeek, startOnboarding, RECENT_DAYS } from "../../../assets/js/data/onboarding.js";
import { checklistTemplates, suggestChecklist, overdueIn } from "../../../assets/js/data/checklists.js";
import { todayLocal } from "../../../assets/js/data/approvers.js";
import { formatDay, nameOf } from "../../../assets/js/ui/leave-view.js";
import { can } from "../../../assets/js/core/rbac.js";
import OwnPage from "../ui/OwnPage.jsx";
import { PageHeader, Card, Pill } from "../components/Layout.jsx";
import { StatStrip, StatCard, Tabs } from "../components/Basics.jsx";
import { Field, Select } from "../components/Form.jsx";
import Table from "../components/Table.jsx";
import Modal from "../components/Modal.jsx";
import { useData, useSession } from "../data/hooks.js";
import { bump } from "../data/bus.js";
import { useToast } from "../ui/Toast.jsx";
import { Progress, TemplatesCard } from "../ui/checklists.jsx";
import { ONBOARDING, ONBOARDING_PLAN, pageUrl } from "../routes.js";
import { useUrlFollow } from "../components/TileLink.jsx";   // QA-FIX2: ?view=late, the Overdue tasks tile's view

const planUrl = (id) => `${pageUrl(ONBOARDING_PLAN)}?id=${id}`;
const ICON = { open: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M12 7v5l3 2", week: "M8 2v4M16 2v4M3 9h18M5 4h14a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2", late: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M12 7v6M12 16h.01" };

function StartForm({ first, onDone }) {
  const { userId } = useSession();
  const toast = useToast();
  const people = useData(() => onboardingCandidates(userId), [userId]);
  const templates = useData(() => checklistTemplates("onboarding", { activeOnly: true }), []);
  const [f, setF] = useState(() => ({ person: first ?? "", template: first ? suggestChecklist("onboarding", first)?.id ?? "" : "" }));
  const [error, setError] = useState(null);
  const err = (k) => (error?.field === k ? error.error : null);
  const pick = (id) => { setF({ person: id, template: suggestChecklist("onboarding", id)?.id ?? "" }); setError(null); };
  const save = (e) => {
    e.preventDefault();
    const r = startOnboarding(userId, f.person, f.template);
    if (!r.ok) { setError(r); document.getElementById(`start-${r.field ?? "person"}`)?.focus(); return; }
    bump();
    toast(`Started: ${r.record.tasks.length} tasks for ${nameOf(f.person)}. Each owner sees theirs in their inbox or bell.`, "success");
    onDone();
  };
  return (
    <form id="start-form" className="ds-stack" noValidate onSubmit={save}>
      <Field id="start-person" label="Who is joining" required error={err("person")} hint={people.length ? undefined : `Nobody to start: a person needs a joining date that is ahead or at most ${RECENT_DAYS} days back.`}>
        <Select id="start-person" placeholder="Choose a person" value={f.person} error={err("person")} options={people.map((p) => [p.id, `${p.name}, joins ${formatDay(p.joining, true)}`])} onChange={(e) => pick(e.target.value)} />
      </Field>
      <Field id="start-template" label="Template" required error={err("template")} hint="Suggested from their department and employment type.">
        <Select id="start-template" placeholder="Choose a template" value={f.template} error={err("template")} options={templates.map((t) => [t.id, `${t.name} (${t.tasks.length} tasks)`])} onChange={(e) => { setF({ ...f, template: e.target.value }); setError(null); }} />
      </Field>
      {error && !["person", "template"].includes(error.field) && <p className="form-error" role="alert">{error.error}</p>}
    </form>
  );
}

function Content() {
  const { userId } = useSession();
  const [params, setParams] = useSearchParams();
  const [start, setStart] = useState(() => (params.get("start") ? { person: params.get("start") } : null));   // null | { person }; RC1: ?start=<id>, straight from a joiner's new record
  const [tab, setTab] = useState(0);
  const [view, setView] = useState("");   // QA-FIX2: "late": the plans with overdue tasks
  useUrlFollow("view", (v) => { if (v === "late") { setView(v); setTab(0); } });
  const d = useData(() => ({ plans: onboardingPlans(userId) ?? [], week: joiningThisWeek(userId) }), [userId]);
  const today = todayLocal();
  const open = d.plans.filter((p) => p.status === "open"), done = d.plans.filter((p) => p.status === "complete");
  const late = open.reduce((n, p) => n + overdueIn(p, today), 0);
  const rows = tab === 0 ? (view === "late" ? open.filter((p) => overdueIn(p, today) > 0) : open) : done;
  const close = () => { setStart(null); if (params.get("start")) setParams({}, { replace: true }); };
  const columns = [
    { key: "person", label: "Person", render: (p) => <Link className="ox-link" to={planUrl(p.id)}>{nameOf(p.userId)}</Link> },
    { key: "joining", label: "Joining", sort: (p) => p.baseDate, render: (p) => formatDay(p.baseDate, true) },
    { key: "template", label: "Template", render: (p) => p.templateName },
    { key: "progress", label: "Progress", render: (p) => <Progress plan={p} /> },
  ];
  return (
    <>
      <PageHeader title="Onboarding" subtitle="Get each new person ready: who does what, and by when"
        actions={<button type="button" className="ds-btn ds-btn--primary" id="onboarding-start" onClick={() => setStart({})}>Start onboarding</button>} />
      <div className="ds-stack">
        <StatStrip label="Key numbers">
          <StatCard icon={ICON.open} tone={1} label="In progress" value={String(open.length)} id="open" />
          <StatCard icon={ICON.week} tone={2} label="Joining this week" value={String(d.week.length)} id="week" />
          <StatCard icon={ICON.late} tone={4} label="Overdue tasks" value={String(late)} id="late" to={`${pageUrl(ONBOARDING)}?view=late`} />
        </StatStrip>
        <JoinerDrafts />
        {d.week.length > 0 && (
          <Card id="joining-week" title="Joining this week" meta={String(d.week.length)}>
            <ul className="ox-list">
              {d.week.map((u) => (
                <li className="ox-row" key={u.id} data-joiner={u.id}>
                  <div className="ox-row__text"><strong>{u.name}</strong><small>{[u.designation, formatDay(u.joining, true)].filter(Boolean).join(", ")}</small></div>
                  {u.planId ? <Link className="ds-btn ds-btn--ghost ds-btn--sm" to={planUrl(u.planId)} aria-label={`Open ${u.name}'s plan`}>Open plan</Link>
                    : u.id === userId ? <Pill>You</Pill> : <button type="button" className="ds-btn ds-btn--sm" aria-label={`Start onboarding for ${u.name}`} onClick={() => setStart({ person: u.id })}>Start</button>}
                </li>
              ))}
            </ul>
          </Card>
        )}
        <Card id="onboarding-plans" title="Plans">
          <Tabs pill active={tab} onChange={(i) => { setTab(i); setView(""); }} tabs={[{ label: "In progress", count: String(open.length) }, { label: "Complete", count: String(done.length) }]} />
          {view === "late" && <p className="ds-hint" id="ox-view-note" role="status">Showing plans with overdue tasks. <button type="button" className="ds-btn ds-btn--ghost ds-btn--sm" onClick={() => setView("")}>Show all</button></p>}
          <Table bare columns={columns} rows={rows} tableId="onboarding-table" rowProps={(p) => ({ "data-plan": p.id })}
            empty={tab === 0 ? "No onboarding in progress. Start one for someone who is joining." : "None complete yet."} />
        </Card>
        <TemplatesCard kind="onboarding" />
      </div>
      {start && (
        <Modal open onClose={close} id="start-modal" title="Start onboarding" footer={<><button type="button" className="ds-btn" onClick={close}>Cancel</button><button type="submit" form="start-form" className="ds-btn ds-btn--primary" id="start-save">Start</button></>}>
          <StartForm first={start.person} onDone={close} />
        </Modal>
      )}
    </>
  );
}

export default function Onboarding() {
  return <OwnPage page={ONBOARDING} title="Onboarding" allowed={can("onboarding:manage")}><Content /></OwnPage>;
}