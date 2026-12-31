// Recruitment (RC1): the app's own page at /pages/recruitment/job-openings.html, in People, for recruitment:manage (HR; the Admin). Openings, candidates,
// interviews, offers, referrals and the settings, one tab each (?tab=). docs/recruitment.md; the rules are in data/rec-*.js.
import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { isRecruiter } from "../../../assets/js/data/rec-store.js";
import { requisitionsFor, REQUISITION_STATUS } from "../../../assets/js/data/rec-requisitions.js";
import { candidatesFor, SOURCES } from "../../../assets/js/data/rec-candidates.js";
import { interviewsFor } from "../../../assets/js/data/rec-interviews.js";
import { offersFor, OFFER_STATUS } from "../../../assets/js/data/rec-offers.js";
import { referralsFor, BONUS_STATE, BONUS_DAYS, REFERRAL_STATUS } from "../../../assets/js/data/rec-referrals.js";
import { STAGES, STAGE_LABELS, CLOSED_LABELS, LEVELS, RETENTION, MAX_CRITERIA, recSettings, saveRecSettings, stageLabel } from "../../../assets/js/data/rec-settings.js";
import { ensureDefaultTemplates } from "../../../assets/js/data/letters.js";
import { formatDay } from "../../../assets/js/ui/leave-view.js";
import OwnPage from "../ui/OwnPage.jsx";
import { PageHeader, Card } from "../components/Layout.jsx";
import { StatStrip, StatCard, EmptyState } from "../components/Basics.jsx";
import { Segmented, FilterBar, FilterSelect, FilterSearch } from "../components/Controls.jsx";
import { Field, Input } from "../components/Form.jsx";
import Table from "../components/Table.jsx";
import { useData, useSession } from "../data/hooks.js";
import { bump } from "../data/bus.js";
import { CandidateDialog, CandidateTable } from "../ui/rec-candidates.jsx";
import { OpeningRow, countsOf } from "../ui/rec-openings.jsx";
import { InterviewItem } from "../ui/rec-interviews.jsx";
import { OfferRow } from "../ui/rec-offers.jsx";
import { Tag, candidateUrl, dayOf, plural, rupees, useDo } from "../ui/rec-parts.jsx";
import { RECRUITMENT } from "../routes.js";
import { EmptyLine } from "../components/EmptyState.jsx";   // POLISH-2 (H3)

const TABS = [["openings", "Openings"], ["candidates", "Candidates"], ["interviews", "Interviews"], ["offers", "Offers"], ["referrals", "Referrals"], ["settings", "Settings"]];
const ICON = { open: "M4 8h16v11H4zM9 8V5h6v3", people: "M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M2 21a7 7 0 0 1 14 0M17 11l2 2 4-4", when: "M8 2v4M16 2v4M3 9h18M5 4h14a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2", offer: "M6 2h9l5 5v15H6zM14 2v6h6M9 13h8M9 17h6" };

function Openings({ list, candidates }) {
  const [f, setF] = useState({ state: "", department: "", q: "" });
  if (!list.length) return <Card id="openings"><EmptyState icon={ICON.open} title="No openings yet" text="A manager asks for one under My openings. It shows here once it is sent for approval." /></Card>;
  const states = [...new Set(list.map((r) => r.state))], departments = [...new Set(list.map((r) => r.departmentName))].sort();
  const rows = list.filter((r) => (!f.state || r.state === f.state) && (!f.department || r.departmentName === f.department) && (!f.q || `${r.designation} ${r.id} ${r.hiringManager}`.toLowerCase().includes(f.q.toLowerCase())));
  return (
    <>
      <FilterBar label="Filter openings" active={Boolean(f.state || f.department || f.q)} onClearAll={() => setF({ state: "", department: "", q: "" })}>
        <FilterSearch label="Find" placeholder="Job, number or manager" value={f.q} onChange={(q) => setF({ ...f, q })} />
        <FilterSelect label="State" value={f.state} onChange={(state) => setF({ ...f, state })} options={states.map((s) => ({ value: s, label: REQUISITION_STATUS[s] }))} />
        <FilterSelect label="Department" value={f.department} onChange={(department) => setF({ ...f, department })} options={departments} />
      </FilterBar>
      {rows.length ? <ul className="rc-list" id="openings-list">{rows.map((r, i) => <OpeningRow key={r.id} r={r} i={i} counts={countsOf(candidates, r.id)} />)}</ul> : <EmptyLine className="ds-hint">No opening matches.</EmptyLine>}
    </>
  );
}

function Candidates({ list }) {
  const [f, setF] = useState({ stage: "", source: "", q: "", purge: "" });
  if (!list.length) return <Card id="candidates"><EmptyState icon={ICON.people} title="No candidates yet" text="Add the first one, or wait for a colleague's referral." /></Card>;
  const has = (c, q) => [c.name, c.email, c.currentRole, c.company, c.id, ...c.tags].some((t) => String(t ?? "").toLowerCase().includes(q));
  const rows = list.filter((c) => (!f.stage || c.applications.some((a) => a.stage === f.stage)) && (!f.source || c.source === f.source) && (!f.purge || c.retention?.toPurge) && (!f.q || has(c, f.q.toLowerCase())));
  const purge = list.filter((c) => c.retention?.toPurge).length;
  return (
    <>
      <div className="rc-filters"><FilterBar label="Filter candidates" active={Boolean(f.stage || f.source || f.q || f.purge)} onClearAll={() => setF({ stage: "", source: "", q: "", purge: "" })}>
        <FilterSearch label="Find" placeholder="Name, e-mail, role or tag" value={f.q} onChange={(q) => setF({ ...f, q })} />
        <FilterSelect label="Stage" value={f.stage} onChange={(stage) => setF({ ...f, stage })} options={[...STAGES, ...Object.keys(CLOSED_LABELS)].map((s) => ({ value: s, label: stageLabel(s) }))} />
        <FilterSelect label="Source" value={f.source} onChange={(source) => setF({ ...f, source })} options={Object.entries(SOURCES).map(([value, label]) => ({ value, label }))} />
        {purge > 0 && <FilterSelect label="Keeping" value={f.purge} onChange={(p) => setF({ ...f, purge: p })} options={[{ value: "yes", label: `To purge (${purge})` }]} />}
      </FilterBar></div>
      <Card id="candidates"><CandidateTable rows={rows} empty="No candidate matches." /></Card>
    </>
  );
}

function Interviews() {
  const { userId } = useSession();
  const list = useData(() => interviewsFor(userId), [userId]);
  const groups = [["To come", list.filter((i) => i.status !== "cancelled" && !i.begun)], ["Waiting for an outcome", list.filter((i) => i.status !== "cancelled" && i.begun && !i.outcome)], ["Finished", list.filter((i) => i.status === "cancelled" || i.outcome).reverse()]];
  if (!list.length) return <Card id="interviews"><EmptyState icon={ICON.when} title="No interviews yet" text="Open a candidate who is at the interview stage to schedule one." /></Card>;
  return groups.filter(([, l]) => l.length).map(([title, l]) => <Card key={title} title={title} meta={String(l.length)}><ul className="rc-list">{l.map((i, n) => <InterviewItem key={i.id} i={i} n={n} named recruiter scores={false} />)}</ul></Card>);
}

function Offers() {
  const { userId } = useSession();
  const [state, setState] = useState("");
  const list = useData(() => offersFor(userId), [userId]);
  if (!list.length) return <Card id="offers"><EmptyState icon={ICON.offer} title="No offers yet" text="Open a candidate who is at the offer stage to prepare one." /></Card>;
  const rows = list.filter((o) => !state || o.status === state);
  return (
    <>
      <FilterBar label="Filter offers" active={Boolean(state)} onClearAll={() => setState("")}><FilterSelect label="State" value={state} onChange={setState} options={[...new Set(list.map((o) => o.status))].map((s) => ({ value: s, label: OFFER_STATUS[s] }))} /></FilterBar>
      <ul className="rc-list" id="offers-list">{rows.map((o, i) => <OfferRow key={o.id} o={o} i={i} />)}</ul>
    </>
  );
}

const REF_DOM = { applied: "neutral", "in-process": "leave", hired: "money", ended: "alert" };
const BONUS_DOM = { none: "neutral", waiting: "leave", due: "money", lost: "alert", paid: "money" };   // PY1: paid, its month's payroll run was approved
function Referrals() {
  const { userId } = useSession();
  const list = useData(() => referralsFor(userId) ?? [], [userId]);
  if (!list.length) return <Card id="referrals"><EmptyState icon={ICON.people} title="No referrals yet" text="Everyone can refer someone for an open position under My referrals." /></Card>;
  const columns = [
    { key: "name", label: "Candidate", render: (f) => <span className="te-cell"><Link className="rc-link" to={candidateUrl(f.candidateId, f.requisitionId)}>{f.name}</Link><small>{f.opening}</small></span> },
    { key: "referrer", label: "Referred by", sort: (f) => f.referrer, render: (f) => <span className="te-cell"><span>{f.referrer}</span><small>{f.relationship}</small></span> },
    { key: "at", label: "On", sort: (f) => f.at, render: (f) => dayOf(f.at) },
    { key: "status", label: "Where it stands", render: (f) => <Tag dom={REF_DOM[f.status]}>{REFERRAL_STATUS[f.status]}</Tag> },
    { key: "bonus", label: "Bonus", render: (f) => <span className="te-cell"><Tag dom={BONUS_DOM[f.bonus.state]}>{BONUS_STATE[f.bonus.state]}</Tag>{f.bonus.amount && <small>{`${rupees(f.bonus.amount)}${f.bonus.dueOn && f.bonus.state !== "paid" ? `, ${f.bonus.state === "due" ? "since" : "on"} ${formatDay(f.bonus.dueOn, true)}` : ""}`}</small>}</span> },
  ];
  return <Card id="referrals" footer={`A bonus becomes due ${BONUS_DAYS} days after the joining date, if the person is still here. Finance then adds it to a payroll run.`}><Table bare tableId="referrals-table" columns={columns} rows={list} rowProps={(f) => ({ "data-referral": f.id })} /></Card>;
}

function Settings() {
  const { userId } = useSession();
  const run = useDo();
  const now = useData(() => recSettings());
  const start = () => ({ stageLabels: { ...now.stageLabels }, criteria: now.criteria.map((c) => ({ ...c })), retentionMonths: String(now.retentionMonths), referralBonus: Object.fromEntries(LEVELS.map((l) => [l, String(now.referralBonus[l] ?? "")])) });
  const [f, setF] = useState(start), [error, setError] = useState(null);
  const put = (patch) => { setF((s) => ({ ...s, ...patch })); setError(null); };
  const err = (k) => (error?.field === k ? error.error : null);
  const save = (e) => {
    e.preventDefault();
    const r = saveRecSettings(userId, f);
    if (!r.ok) { setError(r); document.getElementById(r.field === "criteria" ? "crit-0" : r.field)?.focus(); return; }
    run(r, r.changed === false ? "Nothing changed." : "Settings saved.");
  };
  return (
    <form id="rec-settings" className="ds-stack" noValidate onSubmit={save}>
      <div className="rc-two">
        <Card title="Stages" meta="The order is fixed; the words are yours">
          <div className="ds-stack">{STAGES.map((s) => <Field key={s} id={`stage-${s}`} label={STAGE_LABELS[s]} error={err(`stage-${s}`)}><Input id={`stage-${s}`} value={f.stageLabels[s]} maxLength={30} onChange={(e) => put({ stageLabels: { ...f.stageLabels, [s]: e.target.value } })} error={err(`stage-${s}`)} /></Field>)}</div>
        </Card>
        <Card title="What interviewers rate" meta="1 to 5 each. Scorecards already in keep their own words">
          <div className="ds-stack">
            {f.criteria.map((c, i) => (
              <div className="rc-crit" key={i}>
                <Field id={`crit-${i}`} label={`Question ${i + 1}`}><Input id={`crit-${i}`} value={c.label} maxLength={40} onChange={(e) => { const label = e.target.value; put({ criteria: f.criteria.map((x, n) => (n === i ? { ...x, label } : x)) }); }} /></Field>
                <button type="button" className="ds-btn ds-btn--sm" aria-label={`Remove ${c.label || `question ${i + 1}`}`} disabled={f.criteria.length < 2} onClick={() => put({ criteria: f.criteria.filter((_, n) => n !== i) })}>Remove</button>
              </div>
            ))}
            {err("criteria") && <span className="ds-field__error" role="alert">{err("criteria")}</span>}
            <button type="button" className="ds-btn ds-btn--sm rc-left" id="crit-add" disabled={f.criteria.length >= MAX_CRITERIA} onClick={() => put({ criteria: [...f.criteria, { label: "" }] })}>Add a question</button>
          </div>
        </Card>
        <Card title="Keeping records">
          <Field id="retentionMonths" label="Months to keep someone who wasn't hired" required error={err("retentionMonths")} hint="After that their record is marked To purge. Nothing is deleted here."><Input id="retentionMonths" type="number" min={RETENTION[0]} max={RETENTION[1]} inputMode="numeric" value={f.retentionMonths} onChange={(e) => put({ retentionMonths: e.target.value })} error={err("retentionMonths")} hint="1" /></Field>
        </Card>
        <Card title="Referral bonus (₹)" meta="By the opening's level. Empty means none">
          <div className="ds-form-grid">{LEVELS.map((l) => <Field key={l} id={`bonus-${l}`} label={l} error={err(`bonus-${l}`)}><Input id={`bonus-${l}`} type="number" min={1} inputMode="numeric" value={f.referralBonus[l]} onChange={(e) => put({ referralBonus: { ...f.referralBonus, [l]: e.target.value } })} error={err(`bonus-${l}`)} /></Field>)}</div>
        </Card>
      </div>
      <div className="rc-actions"><button type="submit" className="ds-btn ds-btn--primary" id="rec-settings-save">Save settings</button></div>
    </form>
  );
}

function Content() {
  const { userId } = useSession();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const [adding, setAdding] = useState(false);
  useEffect(() => { if (ensureDefaultTemplates(userId)) bump(); }, [userId]);   // the offer letter template (CH1's defaults), if nobody opened Letters yet
  const d = useData(() => ({ openings: requisitionsFor(userId) ?? [], candidates: candidatesFor(userId), interviews: interviewsFor(userId), offers: offersFor(userId) }), [userId]);
  const asked = params.get("tab"), tab = TABS.some(([k]) => k === asked) ? asked : "openings";
  const open = d.openings.filter((r) => r.state === "approved"), live = d.candidates.filter((c) => c.applications.some((a) => ["applied", "screening", "interview", "offer"].includes(a.stage)));
  const coming = d.interviews.filter((i) => i.status !== "cancelled" && !i.begun), out = d.offers.filter((o) => ["waiting-hr", "waiting-finance", "ready", "sent"].includes(o.status));
  return (
    <>
      <PageHeader title="Recruitment" subtitle="Openings, the people applying, and how far each one is."
        actions={<button type="button" className="ds-btn ds-btn--primary" id="cand-add" onClick={() => setAdding(true)}>Add a candidate</button>} />
      <div className="ds-stack">
        <StatStrip label="Key numbers">
          <StatCard icon={ICON.open} dom="money" id="rec-open" label="Open positions" value={String(open.reduce((n, r) => n + r.left, 0))} note={plural(open.length, "opening")} />
          <StatCard icon={ICON.people} dom="leave" id="rec-live" label="In process" value={String(live.length)} note={plural(d.candidates.length, "candidate")} />
          <StatCard icon={ICON.when} dom="approvals" id="rec-interviews" label="Interviews to come" value={String(coming.length)} />
          <StatCard icon={ICON.offer} dom="tasks" id="rec-offers" label="Offers in progress" value={String(out.length)} />
        </StatStrip>
        <div className="perf-sections"><Segmented label="Recruitment" value={tab} onChange={(t) => setParams({ tab: t })} options={TABS.map(([value, label]) => ({ value, label }))} /></div>
        {tab === "openings" && <Openings list={d.openings} candidates={d.candidates} />}
        {tab === "candidates" && <Candidates list={d.candidates} />}
        {tab === "interviews" && <Interviews />}
        {tab === "offers" && <Offers />}
        {tab === "referrals" && <Referrals />}
        {tab === "settings" && <Settings />}
      </div>
      {adding && <CandidateDialog onClose={() => setAdding(false)} onSaved={(id) => navigate(candidateUrl(id))} />}
    </>
  );
}

export default function Recruitment() {
  const { userId } = useSession();
  return <OwnPage page={RECRUITMENT} title="Recruitment" allowed={isRecruiter(userId)}><Content /></OwnPage>;
}