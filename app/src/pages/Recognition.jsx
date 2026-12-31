// Recognition (EN1): /pages/recognition/recognition.html, Main, for everyone signed in (docs/engagement.md).
//   Wall     public praise the person hasn't hidden, newest first, by company value and month; the most appreciated of the month
//   Mine     the praise you received and gave
//   Values   engagement:manage: the company values
// Praise is given in one place only, Performance's Give feedback: this page links there and writes nothing but the values.
import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { wallPraise, wallMonths, mostAppreciated, myPraise, monthOf, TOP } from "../../../assets/js/data/recognition-wall.js";
import { companyValues, saveValues, VALUE_COLORS, VALUES_MIN, VALUES_MAX } from "../../../assets/js/data/company-values.js";
import { mayManageEngagement } from "../../../assets/js/data/engagement-common.js";
import OwnPage from "../ui/OwnPage.jsx";
import { PageHeader, Card } from "../components/Layout.jsx";
import { EmptyState } from "../components/Basics.jsx";
import { Field, Input, Select } from "../components/Form.jsx";
import { Segmented } from "../components/Controls.jsx";
import { useData, useSession } from "../data/hooks.js";
import { bump } from "../data/bus.js";
import { useToast } from "../ui/Toast.jsx";
import { dayOf, plural } from "../ui/performance.jsx";
import { RECOGNITION, PERFORMANCE, pageUrl } from "../routes.js";
import "../design/en1.css";
import { EmptyLine } from "../components/EmptyState.jsx";   // POLISH-2 (H3)

const monthWords = (m) => new Date(`${m}-01T12:00:00`).toLocaleDateString("en-GB", { month: "long", year: "numeric" });
const Praise = ({ f, i, mine }) => (
  <li className="en-item" data-praise={f.id} data-value={f.value?.color} data-dom={f.value ? undefined : "leave"} style={{ "--i": i }}>
    <h3>{mine === "given" ? `To ${f.toName}` : f.toName}</h3>
    <span className="en-chip">{f.value?.name ?? f.tag}</span>
    <p>{f.text}</p>
    <p className="en-meta">{mine === "given" ? dayOf(f.at) : `From ${f.fromName}, ${dayOf(f.at)}`}</p>
  </li>
);

function Wall() {
  const { userId } = useSession();
  const [valueId, setValue] = useState(""), [month, setMonth] = useState("");
  const d = useData(() => {
    const current = monthOf(new Date().toISOString());
    return { values: companyValues(), months: wallMonths(userId), current, list: wallPraise(userId, { valueId, month }), top: mostAppreciated(userId, month || current) };
  }, [userId, valueId, month]);
  return (
    <>
      <Card id="most-appreciated" title="Most appreciated" meta={monthWords(month || d.current)}>
        {!d.top.length ? <EmptyLine className="ds-hint">No public praise in this month yet.</EmptyLine> : <ol className="en-top">{d.top.slice(0, TOP).map((p) => <li key={p.id} data-top={p.id}><b>{p.count}</b><span>{p.name}</span></li>)}</ol>}
      </Card>
      <Card id="wall" title="The wall" actions={<Link className="ds-btn ds-btn--primary ds-btn--sm" id="give-praise" to={`${pageUrl(PERFORMANCE)}?section=feedback`}>Give praise</Link>}>
        <div className="en-filters">
          <Field id="wall-value" label="Value"><Select id="wall-value" value={valueId} placeholder="All values" options={d.values.map((v) => [v.id, v.name])} onChange={(e) => setValue(e.target.value)} /></Field>
          <Field id="wall-month" label="Month"><Select id="wall-month" value={month} placeholder="All months" options={d.months.map((m) => [m, monthWords(m)])} onChange={(e) => setMonth(e.target.value)} /></Field>
        </div>
        {!d.list.length ? <EmptyState title="Nothing on the wall yet." text="Praise someone publicly and it shows here." /> : <ul className="en-grid">{d.list.map((f, i) => <Praise key={f.id} f={f} i={i} />)}</ul>}
      </Card>
    </>
  );
}
function Mine() {
  const { userId } = useSession();
  const d = useData(() => myPraise(userId), [userId]);
  const [view, setView] = useState("received");
  const list = d[view];
  return (
    <Card id="my-praise" title="Your praise">
      <Segmented label="Your praise" options={[{ value: "received", label: `Received (${d.received.length})` }, { value: "given", label: `Given (${d.given.length})` }]} value={view} onChange={setView} />
      {!list.length ? <EmptyState title={view === "received" ? "No praise yet." : "You haven't praised anyone yet."} text="A few kind, exact words go a long way." to={`${pageUrl(PERFORMANCE)}?section=feedback`} linkText="Give praise" /> : <ul className="en-grid">{list.map((f, i) => <Praise key={f.id} f={f} i={i} mine={view} />)}</ul>}
    </Card>
  );
}
function Values() {
  const { userId } = useSession();
  const toast = useToast();
  const [list, setList] = useState(() => companyValues()), [error, setError] = useState("");
  const change = (i, k, x) => { setList((l) => l.map((v, n) => (n === i ? { ...v, [k]: x } : v))); setError(""); };
  const send = (e) => { e.preventDefault(); const r = saveValues(userId, list); if (!r.ok) { setError(r.error); return; } setList(companyValues()); bump(); toast("The values are saved.", "success"); };
  return (
    <Card id="values" title="Company values" meta={plural(list.length, "value")}>
      <form className="en-values" noValidate onSubmit={send}>
        {error && <p className="ds-note ds-note--danger" role="alert">{error}</p>}
        {list.map((v, i) => (
          <div className="en-value-row" key={i} data-valuerow={i}>
            <Field id={`value-${i}-name`} label="Name"><Input id={`value-${i}-name`} maxLength={30} value={v.name} onChange={(e) => change(i, "name", e.target.value)} /></Field>
            <Field id={`value-${i}-color`} label="Colour"><Select id={`value-${i}-color`} value={v.color} options={VALUE_COLORS.map((c) => [c, c[0].toUpperCase() + c.slice(1)])} onChange={(e) => change(i, "color", e.target.value)} /></Field>
            <Field id={`value-${i}-meaning`} label="What it means"><Input id={`value-${i}-meaning`} maxLength={120} value={v.meaning} onChange={(e) => change(i, "meaning", e.target.value)} /></Field>
            {list.length > VALUES_MIN ? <button type="button" className="ds-btn ds-btn--sm" aria-label={`Remove ${v.name || "value"}`} onClick={() => setList((l) => l.filter((_, n) => n !== i))}>Remove</button> : <span />}
          </div>
        ))}
        <div className="perf-actions">
          {list.length < VALUES_MAX && <button type="button" className="ds-btn ds-btn--sm" id="value-add" onClick={() => setList((l) => [...l, { name: "", color: "blue", meaning: "" }])}>Add a value</button>}
          <button type="submit" className="ds-btn ds-btn--primary ds-btn--sm">Save values</button>
        </div>
      </form>
    </Card>
  );
}

export default function Recognition() {
  const { userId } = useSession();
  const [params, setParams] = useSearchParams();
  const manage = mayManageEngagement(userId);
  const tabs = [["wall", "Wall"], ["mine", "Mine"], ...(manage ? [["values", "Values"]] : [])];
  const asked = params.get("tab"), tab = tabs.some(([k]) => k === asked) ? asked : "wall";
  return (
    <OwnPage page={RECOGNITION} title="Recognition">
      <PageHeader title="Recognition" subtitle="What people have thanked each other for." />
      <div className="ds-stack">
        <Segmented label="Recognition" options={tabs.map(([value, label]) => ({ value, label }))} value={tab} onChange={(t) => setParams({ tab: t })} />
        {tab === "wall" && <Wall />}
        {tab === "mine" && <Mine />}
        {tab === "values" && <Values />}
      </div>
    </OwnPage>
  );
}