// Performance (PM1): /pages/performance/performance.html, People group, for everyone signed in (docs/performance-1.md).
//   My performance  everyone: the cycle, Goals, Self-review, Results (PM2), 1:1s, Feedback (with the 360), and Plan for somebody who has one
//   My team         someone with direct reports, or whom HR set as a reviewer: the reviews to write (PM2), where each stands, team goals, one person
//   Cycles          performance:manage: the review cycles, company goals, who is where (status and dates only)
//   Calibration     performance:manage (PM2): the steps after the reviews, the ratings, the 360, the appeals (ui/calibration.jsx)
//   Plans           performance:manage (PM2): improvement plans (ui/plans.jsx)
// The address holds where you are: ?tab=team|cycles|calibration|plans, ?section=goals|review|results|ones|feedback|plan, ?person=<id>, ?one=<1:1>,
// ?review=<id>&cycle=<cycle> a review to write, ?appeal=, ?plan= and ?goal=<goal> (or ?id= from the header search) open one. The data functions decide what each person may see; a wrong address shows nothing more.
import { EmptyLine } from "../components/EmptyState.jsx";   // POLISH-2 (H3)
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { allCycles, getCycle, cycleFor, saveCycle, openCycle, closeCycle, deleteCycle, participantsOf, goalSettingOpen, goalWindow, phaseOn, PHASES, CYCLE_STATUS, DEFAULT_SCALE, DEFAULT_COMPETENCIES, RATING_STEPS, COMPETENCY_MAX, NAME_MAX, LABEL_MAX, DESC_MAX } from "../../../assets/js/data/perf-cycles.js";
import { goalsOf, sharedGoals, goalTree, weightOf, goalsToAnswer } from "../../../assets/js/data/perf-goals.js";
import { heldDates, rhythmOf } from "../../../assets/js/data/one-on-ones.js";
import { selfReviewStatus, reopensWaitingFor, REVIEW_STATUS } from "../../../assets/js/data/self-reviews.js";
import { unreadFeedback, requestsFor } from "../../../assets/js/data/feedback.js";
import { stageOf } from "../../../assets/js/data/perf-stages.js";   // PM2
import { teamTotals } from "../../../assets/js/data/calibration.js";
import { reviewsToWrite } from "../../../assets/js/data/manager-reviews.js";
import { reviewsGiven, resultsNews } from "../../../assets/js/data/review-results.js";
import { asksFor, listsWaitingFor } from "../../../assets/js/data/peer-360.js";
import { myPlans, plansToAcknowledge } from "../../../assets/js/data/improvement-plans.js";
import { directReportsOf, managerOf } from "../../../assets/js/data/reporting.js";
import { audienceChoices, audienceWords } from "../../../assets/js/data/audience.js";
import { getUser } from "../../../assets/js/data/store.js";
import { todayLocal } from "../../../assets/js/data/approvers.js";
import { addDays } from "../../../assets/js/data/holidays.js";
import { can } from "../../../assets/js/core/rbac.js";
import OwnPage from "../ui/OwnPage.jsx";
import { PageHeader, Card, Pill } from "../components/Layout.jsx";
import { Tabs, EmptyState } from "../components/Basics.jsx";
import { Field, Input, Select, Person } from "../components/Form.jsx";
import { Segmented } from "../components/Controls.jsx";
import Table from "../components/Table.jsx";
import Modal from "../components/Modal.jsx";
import { useConfirm } from "../components/Confirm.jsx";
import { useData, useSession } from "../data/hooks.js";
import { bump } from "../data/bus.js";
import { useToast } from "../ui/Toast.jsx";
import { GoalRow, GoalTree, GoalForm, GoalDialog, WeightMeter, CycleLine, Health, day, nameOf, plural } from "../ui/performance.jsx";
import OneOnOnes from "../ui/oneonones.jsx";
import FeedbackSection, { TeamFeedback } from "../ui/feedback.jsx";
import SelfReview, { PersonReview, REVIEW_TONE } from "../ui/selfreview.jsx";
import { ReviewsToWrite, ReviewPage } from "../ui/managerreview.jsx";   // PM2
import { MyResults, PastReviews, ReviewsGiven, AppealDialog } from "../ui/results.jsx";
import Calibration from "../ui/calibration.jsx";
import { My360, ListsToApprove, Results360 } from "../ui/peer360.jsx";
import PlansTab, { MyPlans, PersonPlans, PlanDialog } from "../ui/plans.jsx";
import { PERFORMANCE } from "../routes.js";

// ---------- My performance ----------
function MyGoals({ cycle, onOpen }) {
  const { userId } = useSession();
  const [adding, setAdding] = useState(false);
  const today = todayLocal();
  const d = useData(() => ({ goals: goalsOf(userId, userId, cycle.id), weight: weightOf(userId, userId, cycle.id), answer: new Set(goalsToAnswer(userId)), tree: goalTree(userId, cycle.id), setting: goalSettingOpen(cycle, userId, today), window: goalWindow(cycle, getUser(userId)) }), [userId, cycle.id, today]);
  const shared = d.tree.some((n) => n.goal.type !== "individual");
  const live = d.goals.filter((g) => g.status !== "dropped"), dropped = d.goals.filter((g) => g.status === "dropped");
  return (
    <div className="ds-stack" id="my-goals">
      <div className="perf-bar">
        <p className="ds-hint">{d.setting ? `Goal setting is open for you until ${day(d.window.to)}.` : today < d.window.from ? `Goal setting opens on ${day(d.window.from)}.` : `Goal setting closed on ${day(d.window.to)}. Only your manager can change a goal now.`}</p>
        {d.setting && <button type="button" className="ds-btn ds-btn--primary ds-btn--sm" id="goal-new" onClick={() => setAdding(true)}>Add a goal</button>}
      </div>
      {live.length > 0 && <WeightMeter weight={d.weight} />}
      {!live.length ? <EmptyState title={d.setting ? "What do you want to achieve?" : "No goals in this cycle."} text={d.setting ? "Add three to five goals. Their weights make 100 together." : "Goals are added while goal setting is open."} />
        : <ul className="perf-rows">{live.map((g, i) => <li key={g.id} style={{ "--i": i }}><GoalRow goal={g} onOpen={onOpen} note={d.answer.has(g.id) ? (g.proposal ? "your answer is needed" : "changes asked") : undefined} /></li>)}</ul>}
      {shared && <Card id="goal-tree" title="How it fits together" meta="Company, team, you"><GoalTree nodes={d.tree} onOpen={onOpen} label="Goals from the company to you" /></Card>}
      {dropped.length > 0 && <details className="perf-history"><summary>{plural(dropped.length, "dropped goal")}</summary><ul className="perf-rows">{dropped.map((g) => <li key={g.id}><GoalRow goal={g} onOpen={onOpen} /></li>)}</ul></details>}
      {adding && <GoalForm cycleId={cycle.id} onClose={(id) => { setAdding(false); if (id) onOpen(id); }} />}
    </div>
  );
}

const SECTIONS = [["goals", "Goals"], ["review", "Self-review"], ["results", "Results"], ["ones", "1:1s"], ["feedback", "Feedback"]];
function Mine({ params, go }) {
  const { userId } = useSession();
  const d = useData(() => ({ cycle: cycleFor(userId), plan: myPlans(userId).length > 0, news: { feedback: unreadFeedback(userId) + requestsFor(userId).waiting.length + asksFor(userId).length, results: Object.values(resultsNews(userId)).reduce((a, b) => a + b, 0), plan: plansToAcknowledge(userId) } }), [userId]);
  const sections = d.plan ? [...SECTIONS, ["plan", "Plan"]] : SECTIONS;   // PM2: only somebody with a plan has the section
  const asked = params.get("section"), section = sections.some(([k]) => k === asked) ? asked : params.get("one") ? "ones" : "goals";
  return (
    <div className="ds-stack">
      {d.cycle && <CycleLine cycle={d.cycle} />}
      <div className="perf-sections"><Segmented label="My performance" options={sections.map(([value, label]) => ({ value, label: d.news[value] ? `${label} (${d.news[value]})` : label }))} value={section} onChange={(s) => go({ section: s, one: null })} /></div>
      {section === "goals" && (d.cycle ? <MyGoals key={d.cycle.id} cycle={d.cycle} onOpen={(goal) => go({ goal })} /> : <EmptyState title="No review cycle is open." text="Goals and self-reviews start when HR opens one. 1:1s and feedback work any time." />)}
      {section === "review" && <SelfReview />}
      {section === "ones" && <OneOnOnes openId={params.get("one")} onOpen={(one) => go({ section: "ones", one })} />}
      {section === "results" && <MyResults />}
      {section === "feedback" && <><My360 /><FeedbackSection /></>}
      {section === "plan" && <MyPlans onOpen={(plan) => go({ plan })} />}
    </div>
  );
}

// ---------- one person, for their manager or HR ----------
function PersonView({ personId, onBack, onOpen, onPlan, backWords }) {
  const { userId } = useSession();
  const d = useData(() => {
    const user = getUser(personId), allowed = user && user.id !== userId && (managerOf(personId) === userId || can("performance:manage"));
    const cycle = allowed ? cycleFor(personId) : null;
    return { user: allowed ? user : null, cycle, goals: cycle ? goalsOf(userId, personId, cycle.id) : [], weight: cycle ? weightOf(userId, personId, cycle.id) : null, boss: allowed && managerOf(personId) === userId };
  }, [userId, personId]);
  if (!d.user) return <EmptyState title="Nothing here for you." text="Only someone's manager and HR see their goals." />;
  return (
    <div className="ds-stack" id="person-view" data-person={personId}>
      <div className="perf-bar"><Person name={d.user.name} sub={d.user.designation} /><button type="button" className="ds-btn ds-btn--sm" id="person-back" onClick={onBack}>{backWords}</button></div>
      {!d.cycle ? <EmptyState title="Not in an open review cycle." text="Goals and the self-review show here once they are in one." /> : <>
        <Card id="person-goals" title="Goals" meta={d.cycle.name}>
          <div className="ds-stack">{d.goals.length > 0 && <WeightMeter weight={d.weight} own={false} />}
            {!d.goals.length ? <p className="ds-hint">They haven't sent a goal yet. A draft is theirs alone until then.</p> : <ul className="perf-rows">{d.goals.map((g, i) => <li key={g.id} style={{ "--i": i }}><GoalRow goal={g} onOpen={onOpen} /></li>)}</ul>}</div>
        </Card>
        <PersonReview personId={personId} cycle={d.cycle} />
        <Results360 personId={personId} cycleId={d.cycle.id} />
      </>}
      <PastReviews personId={personId} />
      <PersonPlans personId={personId} onOpen={onPlan} />
      {d.boss && <TeamFeedback only={personId} />}
    </div>
  );
}

// ---------- My team ----------
// PM2: the teams of the people who report to this person: totals only, never a name in them
function TeamsBelow({ cycleId }) {
  const { userId } = useSession();
  const list = useData(() => teamTotals(userId, cycleId), [userId, cycleId]);
  if (!list.length) return null;
  return <Card id="teams-below" title="Teams below yours" meta="Totals only"><ul className="perf-rows">{list.map((t) => (
    <li className="perf-row" key={t.leadId} data-dom={t.submitted === t.people ? "money" : "approvals"}><div className="perf-goal__main"><strong>{`${t.leadName}'s team`}</strong><span className="perf-goal__meta">{`${t.submitted} of ${plural(t.people, "review")} submitted`}</span></div>{t.ratings && <span className="perf-chips">{t.ratings.filter((r) => r.count).map((r) => <span className="perf-count" key={r.value} title={r.label}><b>{r.count}</b>{`rated ${r.value}`}</span>)}</span>}</li>))}</ul></Card>;
}
const CountDots = ({ goals }) => {
  const n = (h) => goals.filter((g) => g.status === "approved" && g.health === h).length, waiting = goals.filter((g) => g.status === "waiting" && !g.proposal).length, shown = ["on-track", "at-risk", "behind"].filter((h) => n(h));
  if (!goals.length) return <span className="perf-goal__meta">No goals sent yet</span>;
  return <span className="perf-chips">{shown.map((h) => <span key={h} className="perf-count"><b>{n(h)}</b><Health health={h} /></span>)}{waiting > 0 && <Pill tone="warning">{`${waiting} to approve`}</Pill>}{!shown.length && !waiting && <span className="perf-goal__meta">{plural(goals.length, "goal")}</span>}</span>;
};
function Team({ params, go }) {
  const { userId } = useSession();
  const [adding, setAdding] = useState(false);
  const d = useData(() => {
    const cycle = cycleFor(userId), today = todayLocal(), asks = new Set(reopensWaitingFor(userId).map((r) => r.userId));
    const people = directReportsOf(userId).filter((u) => u.status !== "inactive").sort((a, b) => a.name.localeCompare(b.name)).map((u) => {
      const c = cycleFor(u.id);
      return { u, cycle: c, goals: c ? goalsOf(userId, u.id, c.id).filter((g) => g.status !== "dropped") : [], review: c ? selfReviewStatus(userId, u.id, c.id) : null, rhythm: rhythmOf(userId, userId, u.id), ask: asks.has(u.id), selfOn: c && phaseOn(c, today) };
    });
    return { cycle, people, today, given: reviewsGiven(userId), shared: cycle ? sharedGoals(userId, cycle.id).filter((g) => g.type === "team" && g.own) : [] };
  }, [userId]);
  const open = (goal) => go({ goal });
  if (params.get("review")) return <ReviewPage key={params.get("review")} personId={params.get("review")} cycleId={params.get("cycle") ?? d.cycle?.id ?? ""} onBack={() => go({ review: null, cycle: null })} />;
  if (params.get("person")) return <PersonView personId={params.get("person")} backWords="My team" onBack={() => go({ person: null })} onOpen={open} onPlan={(plan) => go({ plan })} />;
  return (
    <div className="ds-stack" id="my-team">
      <ReviewsToWrite onOpen={(review, cycle) => go({ review, cycle })} />
      <ListsToApprove />
      {d.people.length > 0 && <ul className="perf-team">{d.people.map(({ u, cycle, goals, review, rhythm, ask }, i) => (
        <li className="perf-member" key={u.id} data-member={u.id} style={{ "--i": i }}>
          <div className="perf-member__head"><Person name={u.name} sub={u.designation} /><button type="button" className="ds-btn ds-btn--sm" aria-label={`Open ${u.name}`} onClick={() => go({ person: u.id })}>Open</button></div>
          {cycle ? <CountDots goals={goals} /> : <span className="perf-goal__meta">Not in an open cycle</span>}
          <dl className="perf-facts">
            {review && <div><dt>Self-review</dt><dd>{ask ? <Pill tone="warning">Asks to reopen</Pill> : <Pill tone={REVIEW_TONE[review.status]}>{REVIEW_STATUS[review.status]}</Pill>}</dd></div>}
            <div><dt>Last 1:1</dt><dd>{rhythm?.last ? day(rhythm.last) : "None yet"}{rhythm?.dueOn && rhythm.dueOn < d.today && <span className="perf-says perf-says--late"> (due)</span>}</dd></div>
          </dl>
        </li>
      ))}</ul>}
      {d.cycle && <TeamsBelow cycleId={d.cycle.id} />}
      <ReviewsGiven list={d.given} />
      {d.people.length > 0 && <Card id="team-goals" title="Team goals" meta="Your direct reports see these" actions={d.cycle && <button type="button" className="ds-btn ds-btn--sm" id="team-goal-new" onClick={() => setAdding(true)}>Add a team goal</button>}>
        {!d.cycle ? <EmptyLine className="ds-hint">Team goals need an open review cycle.</EmptyLine> : !d.shared.length ? <EmptyLine className="ds-hint">None yet. People can align their own goals to these.</EmptyLine> : <ul className="perf-rows">{d.shared.map((g) => <li key={g.id}><GoalRow goal={g} onOpen={open} /></li>)}</ul>}
      </Card>}
      {d.people.length > 0 && <TeamFeedback />}
      {adding && <GoalForm type="team" cycleId={d.cycle.id} onClose={() => setAdding(false)} />}
    </div>
  );
}

// ---------- Cycles ----------
function blankCycle() {
  const start = todayLocal(), at = (n) => addDays(start, n);
  return { name: "", start, end: at(180), phases: { goals: { from: start, to: at(20) }, self: { from: at(150), to: at(160) }, manager: { from: at(161), to: at(172) }, results: { from: at(173), to: at(180) } }, audience: "everyone", scale: DEFAULT_SCALE.map((s) => ({ ...s })), competencies: DEFAULT_COMPETENCIES.map((c) => ({ ...c })) };
}
function CycleDialog({ cycle, onClose }) {
  const { userId } = useSession();
  const toast = useToast();
  const [v, setV] = useState(() => (cycle ? { ...cycle } : blankCycle())), [error, setError] = useState(null);
  const locked = cycle?.status === "open";
  const audiences = useData(() => audienceChoices(), []);
  const change = (f) => { setV((s) => f(structuredClone(s))); setError(null); };
  const set = (k) => (e) => { const x = e.target.value; change((s) => { s[k] = x; return s; }); };
  const err = (k) => (error?.field === k ? error.error : null);
  const save = (e) => {
    e.preventDefault();
    const r = saveCycle(userId, v);
    if (!r.ok) { setError(r); document.getElementById(`cycle-${r.field}`)?.focus(); return; }
    bump(); toast("Cycle saved.", "success"); onClose();
  };
  return (
    <Modal open onClose={onClose} id="cycle-modal" title={cycle ? "Change the cycle" : "New review cycle"} desc={locked ? "It is open: who is included and the competencies stay as they are." : "It stays a draft until you open it."}
      footer={<><button type="button" className="ds-btn" onClick={onClose}>Cancel</button><button type="submit" form="cycle-form" className="ds-btn ds-btn--primary">Save</button></>}>
      <form id="cycle-form" className="ds-stack" noValidate onSubmit={save}>
        {error && <p className="ds-note ds-note--danger" role="alert">{error.error}</p>}
        <Field id="cycle-name" label="Name" required error={err("name")}><Input id="cycle-name" maxLength={NAME_MAX} placeholder="January to June 2027" value={v.name} onChange={set("name")} error={err("name")} /></Field>
        <div className="ds-form-grid">
          <Field id="cycle-start" label="First day" required error={err("start")}><Input id="cycle-start" type="date" value={v.start} onChange={set("start")} error={err("start")} /></Field>
          <Field id="cycle-end" label="Last day" required error={err("end")}><Input id="cycle-end" type="date" value={v.end} onChange={set("end")} error={err("end")} /></Field>
          <Field id="cycle-audience" label="Who is included" required error={err("audience")}><Select id="cycle-audience" value={v.audience} disabled={locked} onChange={set("audience")} options={audiences} /></Field>
          <Field id="cycle-step" label="Overall rating in" error={err("step")}><Select id="cycle-step" value={String(v.step ?? 1)} disabled={locked} onChange={set("step")} options={RATING_STEPS.map((s) => [String(s), { 1: "Whole numbers", 0.5: "Halves (3.5)", 0.1: "Tenths (3.4)" }[s]])} /></Field>
        </div>
        <fieldset className="perf-set"><legend>Phases</legend><div className="perf-phase-form">{PHASES.map(([k, label]) => (
          <div key={k} className="perf-phase-row"><strong>{label}</strong>{["from", "to"].map((p) => <Field key={p} id={`cycle-${k}-${p}`} label={p === "from" ? "From" : "To"} error={err(`${k}-${p}`)}><Input id={`cycle-${k}-${p}`} type="date" aria-label={`${label}, ${p}`} value={v.phases[k][p]} onChange={(e) => { const x = e.target.value; change((s) => { s.phases[k][p] = x; return s; }); }} error={err(`${k}-${p}`)} /></Field>)}</div>
        ))}</div></fieldset>
        <fieldset className="perf-set"><legend>Rating scale</legend><div className="ds-form-grid">{v.scale.map((s, i) => <Field key={s.value} id={`cycle-scale-${i + 1}`} label={String(s.value)} error={err(`scale-${i + 1}`)}><Input id={`cycle-scale-${i + 1}`} maxLength={LABEL_MAX} value={s.label} onChange={(e) => { const x = e.target.value; change((d) => { d.scale[i].label = x; return d; }); }} error={err(`scale-${i + 1}`)} /></Field>)}</div></fieldset>
        <fieldset className="perf-set" disabled={locked}><legend>Competencies</legend><div className="ds-stack">{v.competencies.map((c, i) => (
          <div className="perf-comp" key={c.id ?? `new-${i}`}><Field id={`cycle-competency-${i}`} label="Name" error={err(`competency-${i}`)}><Input id={`cycle-competency-${i}`} maxLength={LABEL_MAX} value={c.name} onChange={(e) => { const x = e.target.value; change((d) => { d.competencies[i].name = x; return d; }); }} error={err(`competency-${i}`)} /></Field>
            <Field id={`cycle-competency-text-${i}`} label="What it means"><Input id={`cycle-competency-text-${i}`} maxLength={DESC_MAX} value={c.description} onChange={(e) => { const x = e.target.value; change((d) => { d.competencies[i].description = x; return d; }); }} /></Field>
            {v.competencies.length > 1 && !locked && <button type="button" className="ds-btn ds-btn--sm" aria-label={`Remove ${c.name || `competency ${i + 1}`}`} onClick={() => change((d) => { d.competencies.splice(i, 1); return d; })}>Remove</button>}</div>
        ))}{v.competencies.length < COMPETENCY_MAX && !locked && <button type="button" className="ds-btn ds-btn--sm perf-left" id="cycle-competency-add" onClick={() => change((d) => { d.competencies.push({ name: "", description: "" }); return d; })}>Add a competency</button>}</div></fieldset>
      </form>
    </Modal>
  );
}
const CYCLE_TONE = { draft: "", open: "success", closed: "" };
function People({ cycle, onPerson }) {
  const { userId } = useSession();
  const rows = useData(() => {
    const held = heldDates(userId) ?? [];
    return participantsOf(cycle).map((u) => { const goals = goalsOf(userId, u.id, cycle.id).filter((g) => g.status !== "dropped"); return { id: u.id, name: u.name, manager: managerOf(u.id) ? nameOf(managerOf(u.id)) : "Nobody", goals: goals.length, approved: goals.filter((g) => ["approved", "completed"].includes(g.status)).length, weight: weightOf(userId, u.id, cycle.id).total, ...selfReviewStatus(userId, u.id, cycle.id), last: held.find((h) => h.reportId === u.id)?.on ?? "" }; });
  }, [userId, cycle.id]);
  const columns = [
    { key: "name", label: "Person", sort: (r) => r.name, render: (r) => (r.id === userId ? r.name : <button type="button" className="perf-goal__open" onClick={() => onPerson(r.id)}>{r.name}</button>) },
    { key: "manager", label: "Manager", sort: (r) => r.manager, render: (r) => r.manager },
    { key: "goals", label: "Goals approved", sort: (r) => r.approved, render: (r) => (r.goals ? `${r.approved} of ${r.goals}` : "None sent") },
    { key: "weight", label: "Weight", num: true, sort: (r) => r.weight, render: (r) => r.weight || "" },
    { key: "status", label: "Self-review", sort: (r) => r.status, render: (r) => <Pill tone={r.asked ? "warning" : REVIEW_TONE[r.status]}>{r.asked ? "Asks to reopen" : REVIEW_STATUS[r.status]}</Pill> },
    { key: "last", label: "Last 1:1", sort: (r) => r.last, render: (r) => (r.last ? day(r.last) : "None yet") },
  ];
  return <Card id="cycle-people" title={cycle.name} meta={plural(rows.length, "person", "people")}><Table bare tableClass="table table--fit" columns={columns} rows={rows} rowKey={(r) => r.id} empty="Nobody is in this cycle." /></Card>;
}
function Cycles({ params, go }) {
  const { userId } = useSession();
  const toast = useToast(), confirm = useConfirm();
  const [editing, setEditing] = useState(null), [adding, setAdding] = useState(null);
  const list = useData(() => allCycles(userId) ?? [], [userId]);
  const open = list.filter((c) => c.status === "open"), chosen = getCycle(params.get("cycle") ?? "") ?? open[0] ?? null;
  const company = useData(() => (chosen && chosen.status !== "draft" ? sharedGoals(userId, chosen.id).filter((g) => g.type === "company") : []), [userId, chosen?.id]);
  const act = async (c, ask, run, words) => { if (!(await confirm(ask))) return; const r = run(userId, c.id); if (!r.ok) { toast(r.error, "danger"); return; } bump(); toast(words, "success"); };
  if (params.get("person")) return <PersonView personId={params.get("person")} backWords="Cycles" onBack={() => go({ person: null })} onOpen={(goal) => go({ goal })} onPlan={(plan) => go({ plan })} />;
  return (
    <div className="ds-stack" id="cycles">
      <div className="perf-bar"><p className="ds-hint">A cycle holds goal setting, the self-review, the manager's review and the results.</p><button type="button" className="ds-btn ds-btn--primary ds-btn--sm" id="cycle-new" onClick={() => setEditing({})}>New cycle</button></div>
      {!list.length ? <EmptyState title="No review cycle yet." text="Make the first one. It comes with a rating scale and six competencies you can change." /> : (
        <ul className="perf-rows">{list.map((c) => (
          <li className="perf-row" key={c.id} data-cycle={c.id} data-dom={c.status === "open" ? "money" : c.status === "draft" ? "approvals" : "neutral"} aria-current={chosen?.id === c.id && c.status !== "draft" ? "true" : undefined}>
            <div className="perf-goal__main">{c.status === "draft" ? <strong>{c.name}</strong> : <button type="button" className="perf-goal__open" onClick={() => go({ cycle: c.id })}>{c.name}</button>}<span className="perf-goal__meta">{`${day(c.start)} to ${day(c.end)}, ${audienceWords(c.audience)}`}</span></div>
            <Pill tone={CYCLE_TONE[c.status]}>{CYCLE_STATUS[c.status]}</Pill>
            <span className="perf-actions">
              {c.status !== "closed" && <button type="button" className="ds-btn ds-btn--sm" aria-label={`Change ${c.name}`} onClick={() => setEditing(c)}>Change</button>}
              {c.status === "draft" && <button type="button" className="ds-btn ds-btn--sm" aria-label={`Delete ${c.name}`} onClick={() => act(c, { message: `Delete the draft "${c.name}"?`, confirmLabel: "Delete", danger: true }, deleteCycle, "Draft deleted.")}>Delete</button>}
              {c.status === "draft" && <button type="button" className="ds-btn ds-btn--primary ds-btn--sm" data-open-cycle={c.id} onClick={() => act(c, { message: `Open "${c.name}" for ${audienceWords(c.audience)}? Who is included and the competencies are fixed then.`, confirmLabel: "Open it" }, openCycle, "The cycle is open.")}>Open it</button>}
              {c.status === "open" && <button type="button" className="ds-btn ds-btn--danger ds-btn--sm" data-close-cycle={c.id} onClick={() => act(c, { message: `Close "${c.name}"?\nIts goals and reviews can only be read then.${stageOf(c).from && !stageOf(c).released ? " Its results aren't out yet: release them on the Calibration tab first, or nobody is told." : ""}`, confirmLabel: "Close it", danger: true }, closeCycle, "The cycle is closed.")}>Close</button>}
            </span>
          </li>
        ))}</ul>
      )}
      {chosen && chosen.status !== "draft" && <>
        <Card id="company-goals" title="Company goals" meta="Everyone sees these" actions={chosen.status === "open" && <button type="button" className="ds-btn ds-btn--sm" id="company-goal-new" onClick={() => setAdding(chosen.id)}>Add a company goal</button>}>
          {!company.length ? <EmptyLine className="ds-hint">None yet. Team goals and people's goals can be aligned to these.</EmptyLine> : <ul className="perf-rows">{company.map((g) => <li key={g.id}><GoalRow goal={g} onOpen={(goal) => go({ goal })} /></li>)}</ul>}
        </Card>
        <People key={chosen.id} cycle={chosen} onPerson={(person) => go({ person })} />
      </>}
      {editing && <CycleDialog cycle={editing.id ? editing : null} onClose={() => setEditing(null)} />}
      {adding && <GoalForm type="company" cycleId={adding} onClose={() => setAdding(null)} />}
    </div>
  );
}

// ---------- the page ----------
export default function Performance() {
  const { userId } = useSession();
  const [params, setParams] = useSearchParams();
  const d = useData(() => ({ lead: directReportsOf(userId).some((u) => u.status !== "inactive") || reviewsToWrite(userId).length > 0 || listsWaitingFor(userId).length > 0 || reviewsGiven(userId).length > 0, hr: can("performance:manage") }), [userId]);
  const tabs = [["my", "My performance"], ...(d.lead ? [["team", "My team"]] : []), ...(d.hr ? [["cycles", "Cycles"], ["calibration", "Calibration"], ["plans", "Plans"]] : [])];
  const asked = params.get("tab"), active = Math.max(0, tabs.findIndex(([k]) => k === asked)), tab = tabs[active][0];
  const go = (next) => setParams((p) => { const q = new URLSearchParams(p); for (const [k, v] of Object.entries(next)) { if (v) q.set(k, v); else q.delete(k); } if (!("goal" in next)) { q.delete("goal"); q.delete("id"); } for (const k of ["appeal", "plan"]) if (!(k in next)) q.delete(k); return q; });
  const goal = params.get("goal") ?? (/^PG-\d+$/.test(params.get("id") ?? "") ? params.get("id") : null);
  const appeal = params.get("appeal"), plan = params.get("plan");   // PM2
  useEffect(() => { document.getElementById("one-title")?.focus(); }, [params.get("one")]);
  return (
    <OwnPage page={PERFORMANCE} title="Performance">
      <main className="page" id="main">
        <PageHeader title="Performance" subtitle="Goals, 1:1s, feedback and reviews" />
        {tabs.length > 1 && <div className="perf-tabs"><Tabs pill active={active} onChange={(i) => setParams(i ? { tab: tabs[i][0] } : {})} tabs={tabs.map(([, label]) => ({ label }))} /></div>}
        {tab === "my" && <Mine params={params} go={go} />}
        {tab === "team" && <Team params={params} go={go} />}
        {tab === "cycles" && <Cycles params={params} go={go} />}
        {tab === "calibration" && <Calibration params={params} go={go} />}
        {tab === "plans" && <PlansTab onOpen={(p) => go({ plan: p })} />}
        {goal && <GoalDialog key={goal} id={goal} onClose={() => go({ goal: null, id: null })} />}
        {appeal && <AppealDialog key={appeal} id={appeal} onClose={() => go({ appeal: null })} />}
        {plan && <PlanDialog key={plan} id={plan} onClose={() => go({ plan: null })} />}
      </main>
    </OwnPage>
  );
}