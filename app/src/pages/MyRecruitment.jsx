// RC1: the three pages a person has without recruitment:manage: My openings (a manager's, /recruitment/my-openings.html), My interviews (a panelist's,
// /recruitment/my-interviews.html) and My referrals (everyone's, /recruitment/my-referrals.html). Each reads only the person's own (data/rec-*.js).
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { mayRaise, myRequisitions, openOpenings } from "../../../assets/js/data/rec-requisitions.js";
import { candidatesFor } from "../../../assets/js/data/rec-candidates.js";
import { myInterviews } from "../../../assets/js/data/rec-interviews.js";
import { myReferrals, refer, REFERRAL_STATUS } from "../../../assets/js/data/rec-referrals.js";
import OwnPage from "../ui/OwnPage.jsx";
import { PageHeader, Card } from "../components/Layout.jsx";
import { EmptyState } from "../components/Basics.jsx";
import { Field, Input, Select, TextArea } from "../components/Form.jsx";
import Modal from "../components/Modal.jsx";
import { useData, useSession } from "../data/hooks.js";
import { FilePicker } from "../ui/files.jsx";
import { openingOptions } from "../ui/rec-candidates.jsx";
import { InterviewItem } from "../ui/rec-interviews.jsx";
import { OpeningDialog, OpeningRow, countsOf } from "../ui/rec-openings.jsx";
import { Tag, dayOf, openingUrl, useDo } from "../ui/rec-parts.jsx";
import { MY_OPENINGS, MY_INTERVIEWS, MY_REFERRALS } from "../routes.js";

const CASE = "M4 8h16v11H4zM9 8V5h6v3", WHEN = "M8 2v4M16 2v4M3 9h18M5 4h14a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2", HEART = "M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M2 21a7 7 0 0 1 14 0M19 8v6M16 11h6";

function Openings() {
  const { userId } = useSession();
  const navigate = useNavigate();
  const [asking, setAsking] = useState(false);
  const d = useData(() => ({ list: myRequisitions(userId), candidates: candidatesFor(userId), may: mayRaise(userId) }), [userId]);
  const ask = <button type="button" className="ds-btn ds-btn--primary" id="opening-new" onClick={() => setAsking(true)}>Ask for an opening</button>;
  return (
    <>
      <PageHeader title="My openings" subtitle="The people you want to hire, and how far each opening is." actions={d.may && ask} />
      {d.list.length ? <ul className="rc-list" id="openings-list">{d.list.map((r, i) => <OpeningRow key={r.id} r={r} i={i} counts={countsOf(d.candidates, r.id)} />)}</ul>
        : <Card><EmptyState icon={CASE} title="No openings yet" text={d.may ? "Ask for one: your manager, HR and Finance approve it, then recruiters start." : "Only people managers can ask for an opening."} /></Card>}
      {asking && <OpeningDialog onClose={() => setAsking(false)} onSaved={(id) => navigate(openingUrl(id))} />}
    </>
  );
}
export function MyOpenings() { return <OwnPage page={MY_OPENINGS} title="My openings"><Openings /></OwnPage>; }

function Interviews() {
  const { userId } = useSession();
  const list = useData(() => myInterviews(userId), [userId]);
  const groups = [["Your scorecard is due", list.filter((i) => i.begun && !i.mineIn)], ["To come", list.filter((i) => !i.begun)], ["Done", list.filter((i) => i.mineIn).reverse()]].filter(([, l]) => l.length);
  return (
    <>
      <PageHeader title="My interviews" subtitle="Interviews you are on, and your scorecards." />
      <div className="ds-stack">
        {groups.length ? groups.map(([title, l]) => <Card key={title} title={title} meta={String(l.length)}><ul className="rc-list">{l.map((i, n) => <InterviewItem key={i.id} i={i} n={n} named />)}</ul></Card>)
          : <Card><EmptyState icon={WHEN} title="No interviews" text="When a recruiter puts you on a panel, the interview shows here and on your calendar." /></Card>}
      </div>
    </>
  );
}
export function MyInterviews() { return <OwnPage page={MY_INTERVIEWS} title="My interviews"><Interviews /></OwnPage>; }

function ReferDialog({ openings, first, onClose }) {
  const { userId } = useSession();
  const run = useDo();
  const [f, setF] = useState({ requisitionId: first ?? "", name: "", email: "", phone: "", relationship: "" }), [file, setFile] = useState(null), [error, setError] = useState(null);
  const set = (k) => (e) => { const v = e.target.value; setF((s) => ({ ...s, [k]: v })); setError(null); };
  const err = (k) => (error?.field === k ? error.error : null);
  const send = (e) => {
    e.preventDefault();
    const r = refer(userId, f.requisitionId, f, file ? { name: file.name, bytes: file.bytes } : null);
    if (!r.ok) { setError(r); document.getElementById(`ref-${r.field ?? "name"}`)?.focus(); return; }
    run(r, `Thank you. ${f.name.trim()} is referred.`); onClose();
  };
  return (
    <Modal open onClose={onClose} id="ref-modal" title="Refer someone" desc="Ask them first: their details go to the recruiters."
      footer={<><button type="button" className="ds-btn" onClick={onClose}>Cancel</button><button type="submit" form="ref-form" className="ds-btn ds-btn--primary" id="ref-send">Refer them</button></>}>
      <form id="ref-form" className="ds-stack" noValidate onSubmit={send}>
        {error && !error.field && <p className="ds-note ds-note--danger" role="alert">{error.error}</p>}
        <Field id="ref-requisitionId" label="Opening" required error={err("requisitionId")}><Select id="ref-requisitionId" value={f.requisitionId} placeholder="Choose" options={openingOptions(openings)} onChange={set("requisitionId")} error={err("requisitionId")} /></Field>
        <Field id="ref-name" label="Their full name" required error={err("name")}><Input id="ref-name" autoComplete="off" maxLength={80} value={f.name} onChange={set("name")} error={err("name")} /></Field>
        <div className="ds-form-grid">
          <Field id="ref-email" label="E-mail" error={err("email")} hint="An e-mail address or a phone number."><Input id="ref-email" type="email" autoComplete="off" maxLength={120} value={f.email} onChange={set("email")} error={err("email")} hint="1" /></Field>
          <Field id="ref-phone" label="Phone" error={err("phone")}><Input id="ref-phone" type="tel" autoComplete="off" maxLength={20} value={f.phone} onChange={set("phone")} error={err("phone")} /></Field>
        </div>
        <Field id="ref-relationship" label="How you know them" required error={err("relationship")}><TextArea id="ref-relationship" rows={2} maxLength={300} value={f.relationship} onChange={set("relationship")} error={err("relationship")} /></Field>
        <FilePicker id="ref-resume" kind="candidate-resume" label="Resume (optional)" value={file} onChange={(x) => { setFile(x); setError(null); }} error={err("resume")} />
      </form>
    </Modal>
  );
}
const DOM = { applied: "neutral", "in-process": "leave", hired: "money", ended: "alert" };
function Referrals() {
  const { userId } = useSession();
  const [asking, setAsking] = useState(null);   // { first }
  const d = useData(() => ({ list: myReferrals(userId), openings: openOpenings(userId) }), [userId]);
  return (
    <>
      <PageHeader title="My referrals" subtitle="Know someone good? Refer them for an open position." />
      <div className="ds-stack">
        <Card id="open-positions" title="Open positions" meta={d.openings.length ? String(d.openings.length) : undefined}>
          {d.openings.length ? (
            <ul className="rc-list">
              {d.openings.map((o, i) => (
                <li key={o.id} className="rc-row" data-position={o.id} data-dom="money" style={{ "--i": i }}>
                  <div className="rc-row__main"><strong>{o.designation}</strong><small>{[o.departmentName, o.office, o.employmentType].filter(Boolean).join(", ")}</small>
                    <details className="rc-earlier"><summary>About the job</summary><p className="rc-words">{o.description}</p>{o.skills.length > 0 && <ul className="rc-skills" aria-label="Skills">{o.skills.map((s) => <li key={s}>{s}</li>)}</ul>}</details></div>
                  <span className="rc-row__tags"><button type="button" className="ds-btn ds-btn--sm ds-btn--primary" data-refer={o.id} onClick={() => setAsking({ first: o.id })}>Refer someone<span className="visually-hidden">{` for ${o.designation}`}</span></button></span>
                </li>
              ))}
            </ul>
          ) : <EmptyState icon={CASE} title="Nothing is open now" text="Open positions show here when there are some." />}
        </Card>
        <Card id="my-referrals" title="People you referred" meta={d.list.length ? String(d.list.length) : undefined}>
          {d.list.length ? <ul className="rc-list">{d.list.map((f, i) => <li key={f.id} className="rc-row" data-referral={f.id} data-dom={DOM[f.status]} style={{ "--i": i }}><div className="rc-row__main"><strong>{f.name}</strong><small>{`${f.opening}, ${dayOf(f.on)}`}</small></div><span className="rc-row__tags"><Tag dom={DOM[f.status]}>{REFERRAL_STATUS[f.status]}</Tag></span></li>)}</ul>
            : <EmptyState icon={HEART} title="Nobody yet" text="When you refer someone, you can follow where they stand here." />}
        </Card>
      </div>
      {asking && <ReferDialog openings={d.openings} first={asking.first} onClose={() => setAsking(null)} />}
    </>
  );
}
export function MyReferrals() { return <OwnPage page={MY_REFERRALS} title="My referrals"><Referrals /></OwnPage>; }