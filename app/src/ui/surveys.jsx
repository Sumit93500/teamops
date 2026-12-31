// EN1: pulse surveys (data/surveys.js decides who sees what): the person's list and answer form, HR's list, editor and results. Results are
// drawn only for a closed survey and only for groups of five answers or more; a comment is bare words.
import { useState } from "react";
import { mySurveys, surveyForm, answerSurvey, allSurveys, saveSurvey, openSurvey, closeSurvey, deleteSurvey, surveyResults, setCloseLoop, hideComment, participationOf, QUESTION_TYPES, SURVEY_STATE, QUESTIONS_MAX, OPTIONS_MAX, COMMENT_MAX, LOOP_MAX } from "../../../assets/js/data/surveys.js";
import { mayManageEngagement } from "../../../assets/js/data/engagement-common.js";
import { audienceChoices } from "../../../assets/js/data/audience.js";
import { todayLocal } from "../../../assets/js/data/approvers.js";
import { addDays } from "../../../assets/js/data/holidays.js";
import { Card, Pill } from "../components/Layout.jsx";
import { EmptyState } from "../components/Basics.jsx";
import { Field, Input, Select, TextArea, Switch } from "../components/Form.jsx";
import Modal from "../components/Modal.jsx";
import { useConfirm } from "../components/Confirm.jsx";
import { useData, useSession } from "../data/hooks.js";
import { bump } from "../data/bus.js";
import { useToast } from "./Toast.jsx";
import { day, plural } from "./performance.jsx";
import "../design/perf.css";
import "../design/en1.css";
import { EmptyLine } from "../components/EmptyState.jsx";   // POLISH-2 (H3)

const TONE = { draft: "", scheduled: "info", open: "success", closed: "" };
const DOM = { draft: "neutral", scheduled: "approvals", open: "money", closed: "neutral" };

// ---------- answering ----------
const scale = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => from + i);
function Question({ q, value, onChange, n }) {
  const name = `sv-${q.id}`;
  const options = q.type === "rating" ? scale(1, 5) : q.type === "enps" ? scale(0, 10) : q.type === "yesno" ? ["yes", "no"] : q.options;
  if (q.type === "text") return (
    <fieldset className="en-q" data-q={q.id}><legend>{`${n}. ${q.text}${q.required ? " (required)" : ""}`}</legend>
      <div className="ds-control"><textarea id={name} aria-label={q.text} rows={3} maxLength={COMMENT_MAX} value={value ?? ""} onChange={(e) => onChange(e.target.value)} /></div></fieldset>
  );
  const many = q.type === "multi", chosen = many ? value ?? [] : value;
  return (
    <fieldset className="en-q" data-q={q.id}><legend>{`${n}. ${q.text}${q.required ? " (required)" : ""}`}</legend>
      <div className="en-opts">{options.map((o) => (
        <label className="en-opt" key={o}><input type={many ? "checkbox" : "radio"} name={name} value={o} checked={many ? chosen.includes(o) : chosen === o}
          onChange={() => onChange(many ? (chosen.includes(o) ? chosen.filter((x) => x !== o) : [...chosen, o]) : o)} />{o === "yes" ? "Yes" : o === "no" ? "No" : o}</label>))}</div>
      {q.type === "rating" && <div className="en-ends"><span>1 is low</span><span>5 is high</span></div>}
      {q.type === "enps" && <div className="en-ends"><span>0 is not at all</span><span>10 is certainly</span></div>}
    </fieldset>
  );
}
export function AnswerForm({ id, onDone }) {
  const { userId } = useSession();
  const toast = useToast();
  const s = useData(() => surveyForm(userId, id), [userId, id]);
  const [values, setValues] = useState({}), [error, setError] = useState(null);
  if (!s) return <EmptyState title="Nothing to answer here." text="The survey is closed, or you have answered it." />;
  const send = (e) => { e.preventDefault(); const r = answerSurvey(userId, id, values); if (!r.ok) { setError(r); document.querySelector(`[data-q="${r.field}"] :is(input,textarea)`)?.focus(); return; } bump(); toast("Thank you. Your answers are in.", "success"); onDone(); };
  return (
    <Card id="survey-form" title={s.title} meta={`Closes ${day(s.closeOn)}`}>
      <form className="ds-stack" noValidate onSubmit={send}>
        {s.intro && <p className="ds-hint">{s.intro}</p>}
        <p className="ds-note" id="survey-privacy">{s.anonymous ? "Anonymous: your name is not stored with your answers. Results are shown only for groups of 5 or more." : "Not anonymous: your name is recorded with your answers. Results are still shown as totals."}</p>
        {error && <p className="ds-note ds-note--danger" role="alert">{error.error}</p>}
        {s.questions.map((q, i) => <Question key={q.id} q={q} n={i + 1} value={values[q.id]} onChange={(v) => { setValues((x) => ({ ...x, [q.id]: v })); setError(null); }} />)}
        <div className="perf-actions"><button type="submit" className="ds-btn ds-btn--primary">Send my answers</button><button type="button" className="ds-btn" onClick={onDone}>Cancel</button></div>
      </form>
    </Card>
  );
}
export function MySurveys({ onOpen }) {
  const { userId } = useSession();
  const list = useData(() => mySurveys(userId), [userId]);
  return (
    <Card id="my-surveys" title="Surveys for you">
      {!list.length ? <EmptyState title="No survey is waiting." text="When HR asks, it shows up here and in the bell." /> : <ul className="en-grid">{list.map((s, i) => (
        <li className="en-item" key={s.id} data-survey={s.id} data-dom={s.state === "open" && !s.answered ? "approvals" : "neutral"} style={{ "--i": i }}>
          <h3>{s.title}</h3>
          <p className="en-meta">{s.state === "open" ? `Closes ${day(s.closeOn)}` : "Closed"}{s.anonymous ? ", anonymous" : ", with your name"}, {plural(s.questions, "question")}</p>
          {s.intro && <p>{s.intro}</p>}
          {s.answered ? <Pill tone="success">You answered</Pill> : s.state === "open" ? <button type="button" className="ds-btn ds-btn--sm ds-btn--primary" data-answer={s.id} onClick={() => onOpen(s.id)}>Answer</button> : <Pill>You didn't answer</Pill>}
          {s.closeLoop && <div className="en-protect" data-loop={s.id}><strong>What happens next</strong><span>{s.closeLoop}</span></div>}
        </li>))}</ul>}
    </Card>
  );
}

// ---------- HR: the editor ----------
const blank = () => ({ type: "rating", text: "", required: false, options: ["", ""] });
function Editor({ survey, onClose }) {
  const { userId } = useSession();
  const toast = useToast();
  const [v, setV] = useState(() => (survey ? { ...survey, questions: survey.questions.map((q) => ({ options: ["", ""], ...q })) } : { title: "", intro: "", audience: "everyone", openOn: todayLocal(), closeOn: addDays(todayLocal(), 7), anonymous: true, questions: [blank()] })), [error, setError] = useState(null);
  const change = (f) => { setV((s) => f(structuredClone(s))); setError(null); };
  const set = (k) => (e) => { const x = e.target.value; change((s) => ({ ...s, [k]: x })); };
  const q = (i, k, x) => change((s) => { s.questions[i][k] = x; return s; });
  const err = (k) => (error?.field === k ? error.error : null);
  const send = (e) => { e.preventDefault(); const r = saveSurvey(userId, v, survey?.id ?? null); if (!r.ok) { setError(r); document.getElementById(`sv-${r.field}`)?.focus(); return; } bump(); toast("Saved as a draft.", "success"); onClose(); };
  return (
    <Modal open onClose={onClose} id="survey-modal" size="lg" title={survey ? "Edit survey" : "New survey"} desc="Saved as a draft until you open it."
      footer={<><button type="button" className="ds-btn" onClick={onClose}>Cancel</button><button type="submit" form="sv-editor" className="ds-btn ds-btn--primary">Save draft</button></>}>
      <form id="sv-editor" className="ds-stack" noValidate onSubmit={send}>
        {error && !["title", "closeOn", "audience", "intro"].includes(error.field) && <p className="ds-note ds-note--danger" role="alert">{error.error}</p>}
        <Field id="sv-title" label="Title" required error={err("title")}><Input id="sv-title" maxLength={120} value={v.title} onChange={set("title")} error={err("title")} /></Field>
        <Field id="sv-intro" label="Introduction" error={err("intro")}><TextArea id="sv-intro" rows={2} maxLength={1000} value={v.intro} onChange={set("intro")} /></Field>
        <div className="ds-form-grid">
          <Field id="sv-audience" label="Who it is for" error={err("audience")}><Select id="sv-audience" value={v.audience} options={audienceChoices()} onChange={set("audience")} /></Field>
          <Field id="sv-openOn" label="Opens"><Input id="sv-openOn" type="date" value={v.openOn} onChange={set("openOn")} /></Field>
          <Field id="sv-closeOn" label="Closes" error={err("closeOn")}><Input id="sv-closeOn" type="date" value={v.closeOn} onChange={set("closeOn")} error={err("closeOn")} /></Field>
        </div>
        <Switch id="sv-anonymous" label="Anonymous (no names are stored)" checked={v.anonymous} onChange={(x) => change((s) => ({ ...s, anonymous: x }))} />
        {!v.anonymous && <p className="ds-note ds-note--danger">Use this only for facts, such as event feedback. The form tells people their name is recorded.</p>}
        {v.questions.map((x, i) => (
          <fieldset className="perf-set" key={i} data-editq={i + 1}><legend>{`Question ${i + 1}`}</legend><div className="ds-stack">
            <Field id={`sv-q${i}-type`} label="Type"><Select id={`sv-q${i}-type`} value={x.type} options={Object.entries(QUESTION_TYPES)} onChange={(e) => q(i, "type", e.target.value)} /></Field>
            <Field id={`sv-q${i}-text`} label="Question" required><Input id={`sv-q${i}-text`} maxLength={300} value={x.text} onChange={(e) => q(i, "text", e.target.value)} /></Field>
            {(x.type === "single" || x.type === "multi") && <div className="ds-stack">{x.options.map((o, k) => <Field key={k} id={`sv-q${i}-o${k}`} label={`Choice ${k + 1}`}><Input id={`sv-q${i}-o${k}`} maxLength={80} value={o} onChange={(e) => { const t = e.target.value; change((s) => { s.questions[i].options[k] = t; return s; }); }} /></Field>)}
              {x.options.length < OPTIONS_MAX && <button type="button" className="ds-btn ds-btn--sm perf-left" onClick={() => change((s) => { s.questions[i].options.push(""); return s; })}>Add a choice</button>}</div>}
            <Switch id={`sv-q${i}-required`} label="Required" checked={x.required} onChange={(t) => q(i, "required", t)} />
            {v.questions.length > 1 && <button type="button" className="ds-btn ds-btn--sm perf-left" aria-label={`Remove question ${i + 1}`} onClick={() => change((s) => { s.questions.splice(i, 1); return s; })}>Remove</button>}
          </div></fieldset>
        ))}
        {v.questions.length < QUESTIONS_MAX && <button type="button" className="ds-btn ds-btn--sm perf-left" id="sv-add" onClick={() => change((s) => { s.questions.push(blank()); return s; })}>Add a question</button>}
      </form>
    </Modal>
  );
}
export function ManageSurveys({ onResults }) {
  const { userId } = useSession();
  const toast = useToast(), confirm = useConfirm();
  const [editing, setEditing] = useState(null);
  const list = useData(() => allSurveys(userId)?.map((s) => ({ ...s, part: participationOf(userId, s.id) })) ?? [], [userId]);
  const act = (r, words) => { if (!r.ok) return toast(r.error, "danger"); bump(); toast(words, "success"); };
  const ask = async (message, run, words) => { if (await confirm({ message, confirmLabel: "Yes" })) act(run(), words); };
  if (!mayManageEngagement(userId)) return null;
  return (
    <Card id="manage-surveys" title="Run surveys" actions={<button type="button" className="ds-btn ds-btn--primary ds-btn--sm" id="survey-new" onClick={() => setEditing({})}>New survey</button>}>
      {!list.length ? <EmptyState title="No survey yet." text="Start with three or four short questions." /> : <ul className="perf-rows">{list.map((s, i) => (
        <li className="perf-row" key={s.id} data-row={s.id} data-dom={DOM[s.state]} style={{ "--i": i }}>
          <div className="perf-goal__main"><strong>{s.title}</strong><span className="perf-goal__meta">{`${s.audienceName}, ${day(s.openOn)} to ${day(s.closeOn)}`}</span>
            {s.state !== "draft" && <span className="perf-goal__meta" data-rate={s.id}>{`${s.part.answered} of ${s.part.people} answered (${s.part.rate}%)`}</span>}</div>
          <span className="perf-chips"><Pill tone={TONE[s.state]}>{SURVEY_STATE[s.state]}</Pill>
            {s.status === "draft" && <><button type="button" className="ds-btn ds-btn--sm" data-edit={s.id} onClick={() => setEditing(s)}>Edit</button><button type="button" className="ds-btn ds-btn--sm ds-btn--primary" data-open={s.id} onClick={() => ask("Open this survey? It can't be changed afterwards.", () => openSurvey(userId, s.id), "The survey is open.")}>Open</button><button type="button" className="ds-btn ds-btn--sm" data-delete={s.id} onClick={() => ask("Delete this draft?", () => deleteSurvey(userId, s.id), "Deleted.")}>Delete</button></>}
            {(s.state === "open" || s.state === "scheduled") && <button type="button" className="ds-btn ds-btn--sm" data-close={s.id} onClick={() => ask("Close this survey now? Nobody can answer afterwards, and it can't be opened again.", () => closeSurvey(userId, s.id), "Closed.")}>Close</button>}
            {s.state === "closed" && <button type="button" className="ds-btn ds-btn--sm ds-btn--primary" data-results={s.id} onClick={() => onResults(s.id)}>Results</button>}</span>
        </li>))}</ul>}
      {editing && <Editor survey={editing.id ? editing : null} onClose={() => setEditing(null)} />}
    </Card>
  );
}

// ---------- HR: results ----------
export function Bars({ counts, label, wide = false }) {
  const max = Math.max(1, ...counts.map((c) => c.count));
  return (
    <ul className={`en-bars${wide ? " en-bars--wide" : ""}`} aria-label={label}>{counts.map((c) => (
      <li key={c.label}><span title={c.label}>{c.label}</span><span className="en-track" aria-hidden="true"><i style={{ width: `${(c.count / max) * 100}%` }} /></span><b>{c.count}</b></li>))}</ul>
  );
}
function CountTable({ counts, total, head }) {
  return (
    <table className="en-table" data-export-exempt="one survey question's answer counts" data-filter-exempt="one survey question's answer counts"><thead><tr><th scope="col">{head}</th><th scope="col">Answers</th><th scope="col">Share</th></tr></thead>
      <tbody>{counts.map((c) => <tr key={c.label}><th scope="row">{c.label}</th><td>{c.count}</td><td>{total ? `${Math.round((c.count / total) * 100)}%` : "0%"}</td></tr>)}</tbody></table>
  );
}
function Gauge({ score, promoters, passives, detractors }) {
  const share = (score + 100) / 200, arc = Math.PI * 80, tone = score < 0 ? "low" : score < 30 ? "mid" : "high";
  return (
    <div className="en-gauge" role="img" aria-label={`Recommend score ${score} of minus 100 to 100: ${promoters} promoters, ${passives} passives, ${detractors} detractors`}>
      <svg viewBox="0 0 200 110" aria-hidden="true"><path d="M20 100a80 80 0 0 1 160 0" /><path className="en-gauge__on" data-tone={tone} d="M20 100a80 80 0 0 1 160 0" style={{ strokeDasharray: `${arc * share} ${arc}` }} /></svg>
      <strong>{score > 0 ? `+${score}` : score}</strong><small>{`${promoters} promoters, ${passives} passives, ${detractors} detractors`}</small>
    </div>
  );
}
const measure = (r) => (r.type === "rating" ? `Average ${r.average} of 5` : r.type === "yesno" ? `${r.yes}% said yes` : r.type === "enps" ? `eNPS ${r.score}` : "");
function Result({ r, was, surveyId }) {
  const { userId } = useSession();
  const toast = useToast();
  return (
    <section className="ds-stack" data-result={r.id}><h3 className="perf-h3">{r.text}</h3>
      {r.few ? <div className="en-protect" data-few={r.id}><strong>Not enough answers to protect privacy</strong></div> : <>
        <p className="en-meta">{[measure(r), `${r.answers} answers`, was && `was ${was.was} last time`].filter(Boolean).join(", ")}</p>
        {r.type === "text" ? (!r.comments.length ? <EmptyLine className="ds-hint">No comments to show.</EmptyLine> : <ul className="en-quotes">{r.comments.map((c, i) => <li key={i}><span>{c}</span><button type="button" className="ds-btn ds-btn--sm" data-hide={r.id} onClick={() => { const x = hideComment(userId, surveyId, r.id, c); if (!x.ok) return toast(x.error, "danger"); bump(); toast("Comment hidden.", "success"); }}>Hide</button></li>)}</ul>) : <>
          {r.type === "enps" && <Gauge {...r} />}
          <div className="en-chart"><Bars counts={r.counts} label={r.text} wide={r.type === "single" || r.type === "multi"} /><CountTable counts={r.counts} total={r.answers} head={r.type === "rating" ? "Rating" : r.type === "enps" ? "Score" : "Choice"} /></div></>}
      </>}
    </section>
  );
}
export function SurveyResults({ id, onBack }) {
  const { userId } = useSession();
  const toast = useToast();
  const r = useData(() => surveyResults(userId, id), [userId, id]);
  const [dim, setDim] = useState("everyone"), [group, setGroup] = useState(""), [loop, setLoop] = useState(null);
  if (!r) return <EmptyState title="No results to show." text="Results appear after a survey closes." />;
  const groups = dim === "departments" ? r.departments : dim === "offices" ? r.offices : [];
  const chosen = groups.find((g) => g.id === group) ?? groups[0];
  const questions = r.few ? [] : chosen ? chosen.questions : r.questions;
  const was = (qid) => (chosen ? null : r.previous?.rows.find((x) => x.id === qid));
  const save = (e) => { e.preventDefault(); const x = setCloseLoop(userId, id, loop ?? r.closeLoop ?? ""); if (!x.ok) return toast(x.error, "danger"); bump(); setLoop(null); toast("Saved. The audience can read it.", "success"); };
  return (
    <div className="ds-stack" id="survey-results">
      <div className="perf-bar"><h2 className="perf-h3">{r.title}</h2><button type="button" className="ds-btn ds-btn--sm" id="results-back" onClick={onBack}>All surveys</button></div>
      <p className="en-meta">{`Closed ${day(r.closeOn)}. ${r.answered} of ${r.people} answered (${r.rate}%).`}</p>
      {r.few ? <div className="en-protect" id="results-few"><strong>Not enough answers to protect privacy</strong><span>Results show once 5 or more people have answered.</span></div> : <>
        {(r.departments.length > 0 || r.offices.length > 0) && <div className="en-filters">
          <Field id="res-dim" label="Show"><Select id="res-dim" value={dim} options={[["everyone", "Everyone"], ...(r.departments.length ? [["departments", "By department"]] : []), ...(r.offices.length ? [["offices", "By office"]] : [])]} onChange={(e) => { setDim(e.target.value); setGroup(""); }} /></Field>
          {chosen && <Field id="res-group" label="Group"><Select id="res-group" value={chosen.id} options={groups.map((g) => [g.id, `${g.name} (${g.answers})`])} onChange={(e) => setGroup(e.target.value)} /></Field>}
        </div>}
        <Card id="results-body" title={chosen ? chosen.name : "Everyone"}><div className="ds-stack">{questions.map((q) => <Result key={q.id} r={q} was={was(q.id)} surveyId={id} />)}</div></Card>
      </>}
      <Card id="close-loop" title="Close the loop" meta="Everyone in the audience can read it">
        <form className="ds-stack" noValidate onSubmit={save}>
          <Field id="res-loop" label="What will you do about it?"><TextArea id="res-loop" rows={3} maxLength={LOOP_MAX} value={loop ?? r.closeLoop ?? ""} onChange={(e) => setLoop(e.target.value)} /></Field>
          <button type="submit" className="ds-btn ds-btn--sm ds-btn--primary perf-left">Save</button>
        </form>
      </Card>
    </div>
  );
}