// PY2: final settlements on screen (docs/payroll-payment-settlement.md): the statement as a sheet (also what is printed), its colour by state, the exit plan's card, and the Settlements
// tab of Payroll inputs. data/settlements.js works the money out and decides who may read and do what; nothing here filters or adds up.
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { SETTLEMENT_STATUS, ENCASHABLE_TYPES, encashableTypes, maySetEncashable, setEncashable, settlementsFor, settlementsDue, settlementOfPlan, buildSettlement, buildProblem } from "../../../assets/js/data/settlements.js";
import { GRATUITY_YEARS_RULES, gratuityYearsRule, setGratuityYears } from "../../../assets/js/data/settlements.js";   // RT3
import { monthWords } from "../../../assets/js/data/pay-inputs-store.js";
import { getUser } from "../../../assets/js/data/store.js";
import { employmentOf } from "../../../assets/js/data/employment.js";
import { formatDay, departmentName } from "../../../assets/js/ui/leave-view.js";
import { rupeesInWords } from "../../../assets/js/ui/money.js";
import { COMPANY, companyInitial } from "../data/company.js";
import { settlementUrl } from "../data/payNews.js";
import { Card } from "../components/Layout.jsx";
import { EmptyState } from "../components/Basics.jsx";
import { Kv } from "../components/Form.jsx";
import Table from "../components/Table.jsx";
import { useData, useSession } from "../data/hooks.js";
import { Tag, useDo, plural, rupees } from "./rec-parts.jsx";
import "../design/py1.css";
import "../design/py2.css";
import { StatusPill } from "../components/StatusPill.jsx";
import { NoticeNote } from "./exitft1.jsx";   // FT1

const DOM = { draft: "neutral", "waiting-hr": "leave", "waiting-finance": "leave", approved: "approvals", paid: "money", rejected: "alert" };
export const SettlementTag = ({ status }) => <StatusPill value={status} data-settlement-state={status} keep><Tag dom={DOM[status]} data-settlement-state={status}>{SETTLEMENT_STATUS[status]}</Tag></StatusPill>;   // RT2
export const netWords = (st) => `${rupees(st.net)} to pay${st.toRecover ? `, ${rupees(st.toRecover)} to recover` : ""}`;

// RT3: a proposed line (the notice, until HR confirms it) says so beside its name
const Line = ({ l }) => <div className="pay-line pay-line--input" data-line={l.key} data-source={l.source} data-proposed={l.proposed ? "" : undefined}><dt>{l.name}{l.proposed && <> <span className="rt3-proposed" data-dom="leave">Proposed: HR confirms</span></>}<small className="pay-line__how">{l.how}</small></dt><dd data-field={l.key}>{rupees(l.amount)}</dd></div>;
// s: settlementFor(viewer, id). The payslip's sheet, so it prints the same way.
export function Statement({ s }) {
  const st = s.statement, u = getUser(s.userId), side = (x) => st.lines.filter((l) => l.side === x), taken = side("deduction");
  return (
    <article className="payslip" id="settlement" aria-label={`Final settlement for ${s.name}`}>
      <header className="payslip__head">
        <div className="payslip__brand"><span className="payslip__logo">{companyInitial()}</span><div className="payslip__company"><strong>{COMPANY.name}</strong><span>{COMPANY.address}</span></div></div>
        <div className="payslip__period"><span>Final settlement</span><strong>{s.id}</strong><small className="text-muted">{`Last working day ${formatDay(st.lastDay, true)}`}</small></div>
      </header>
      <dl className="payslip__info">
        <div><dt>Employee name</dt><dd>{s.name}</dd></div>
        <div><dt>Employee ID</dt><dd>{s.userId}</dd></div>
        <div><dt>Designation</dt><dd>{u?.designation || "—"}</dd></div>
        <div><dt>Department</dt><dd>{departmentName(u?.department) || "—"}</dd></div>
        <div><dt>Joined</dt><dd>{st.joinedOn ? formatDay(st.joinedOn, true) : employmentOf(s.userId)?.joiningDate ?? "—"}</dd></div>
        <div><dt>Month</dt><dd>{monthWords(st.month)}</dd></div>
        <div><dt>Monthly gross</dt><dd>{rupees(st.monthlyGross)}</dd></div>
        {s.paidOn && <div><dt>Paid on</dt><dd data-field="paid-on">{formatDay(s.paidOn, true)}</dd></div>}
      </dl>
      <div className="payslip__cols">
        <section className="payslip__col"><h3>Due to the person</h3><dl>{side("earning").map((l) => <Line key={l.key} l={l} />)}<div className="pay-line pay-line--total"><dt>Total</dt><dd data-field="earnings">{rupees(st.earnings)}</dd></div></dl></section>
        <section className="payslip__col"><h3>Taken</h3><dl>{taken.length ? taken.map((l) => <Line key={l.key} l={l} />) : <div className="pay-line"><dt>Nothing</dt><dd>{rupees(0)}</dd></div>}<div className="pay-line pay-line--total"><dt>Total</dt><dd data-field="deductions">{rupees(st.deductions)}</dd></div></dl></section>
      </div>
      {st.unverified && <p className="payslip__words">Some rates behind these figures are samples until an Admin verifies them.</p>}
      <div className="payslip__net"><div><span>Net payable</span><strong data-field="net">{rupees(st.net)}</strong></div></div>
      <p className="payslip__words">{`Amount in words: ${rupeesInWords(st.net)}`}</p>
      {st.toRecover > 0 && <p className="payslip__words pp-recover" data-field="to-recover">{`To be recovered from the person: ${rupees(st.toRecover)}`}</p>}
      <footer className="payslip__foot"><span>This is a computer-generated statement and does not need a signature.</span></footer>
    </article>
  );
}

// the exit plan's card (HR and the Admin): build it, or where it stands
export function PlanSettlement({ plan }) {
  const { userId } = useSession();
  const run = useDo(), navigate = useNavigate();
  const d = useData(() => ({ s: settlementOfPlan(userId, plan.id), no: buildProblem(userId, plan.id) }), [userId, plan.id]);
  const build = () => { const r = buildSettlement(userId, plan.id); if (run(r, `${r.record?.id} is a draft.`)) navigate(settlementUrl(r.record.id)); };
  const s = d.s;
  return (
    <Card id="exit-statement" title="Settlement statement" meta={s ? s.id : undefined} actions={s ? <SettlementTag status={s.status} /> : null}>
      <div className="ds-stack">
        {s?.statement && <Kv id="statement-kv" rows={[["Net payable", rupees(s.statement.net)], s.statement.toRecover > 0 && ["To recover from the person", rupees(s.statement.toRecover)], s.paidOn && ["Paid on", formatDay(s.paidOn, true)]]} />}
        {!s && d.no && <p className="ds-hint" id="statement-why-not">{d.no.error}</p>}
        <NoticeNote plan={plan} />
        <div className="rc-actions">
          {s && <Link className="ds-btn ds-btn--sm" id="statement-open" to={settlementUrl(s.id)}>Open the statement</Link>}
          {!d.no && <button type="button" className={`ds-btn ds-btn--sm${s ? "" : " ds-btn--primary"}`} id="statement-build" onClick={build}>{s ? "Build it again" : "Build the statement"}</button>}
        </div>
      </div>
    </Card>
  );
}

function EncashCard() {
  const { userId } = useSession();
  const run = useDo();
  const d = useData(() => ({ now: encashableTypes(), may: maySetEncashable(userId) }), [userId]);
  const [pick, setPick] = useState(null), value = pick ?? d.now;
  const save = (e) => { e.preventDefault(); const r = setEncashable(userId, value); if (run(r, r.changed === false ? "Nothing changed." : "Saved.")) setPick(null); };
  return (
    <Card id="encash-card" title="Leave paid out at the end" meta={d.now.length ? d.now.map((t) => ENCASHABLE_TYPES[t]).join(", ") : "None"}>
      <form className="ds-stack" onSubmit={save}>
        <fieldset className="ox-checks" disabled={!d.may}><legend>What is left on the last day is paid for these</legend>
          {Object.entries(ENCASHABLE_TYPES).map(([t, label]) => <label key={t}><input type="checkbox" name={t} checked={value.includes(t)} onChange={(e) => setPick(e.target.checked ? [...value, t] : value.filter((x) => x !== t))} /> {label}</label>)}
        </fieldset>
        {d.may ? <div><button type="submit" className="ds-btn" id="encash-save" disabled={!pick}>Save</button></div> : <p className="ds-hint">HR changes this.</p>}
      </form>
    </Card>
  );
}
// RT3: how gratuity years are counted (HR): the Act rule by default, or completed years only. Who qualifies and the formula don't change.
function GratuityYearsCard() {
  const { userId } = useSession();
  const run = useDo();
  const d = useData(() => ({ now: gratuityYearsRule(), may: maySetEncashable(userId) }), [userId]);
  const [pick, setPick] = useState(null), value = pick ?? d.now;
  const save = (e) => { e.preventDefault(); const r = setGratuityYears(userId, value); if (run(r, r.changed === false ? "Nothing changed." : "Saved.")) setPick(null); };
  return (
    <Card id="gratuity-years-card" title="Gratuity years" meta={GRATUITY_YEARS_RULES[d.now]}>
      <form className="ds-stack" onSubmit={save}>
        <fieldset className="ox-checks" disabled={!d.may}><legend>The years gratuity is paid for, once someone has 5 completed years</legend>
          {Object.entries(GRATUITY_YEARS_RULES).map(([k, label]) => <label key={k}><input type="radio" name="gratuity-years" value={k} checked={value === k} onChange={() => setPick(k)} /> {label}</label>)}
        </fieldset>
        <p className="ds-hint">{"The Act rule counts the completed years, plus one when more than six months is left over. Statements already sent keep their figures."}</p>
        {d.may ? <div><button type="submit" className="ds-btn" id="gratuity-years-save" disabled={pick === null || pick === d.now}>Save</button></div> : <p className="ds-hint">HR changes this.</p>}
      </form>
    </Card>
  );
}
export function SettlementsTab() {
  const { userId } = useSession();
  const run = useDo(), navigate = useNavigate();
  const d = useData(() => ({ list: settlementsFor(userId) ?? [], due: settlementsDue(userId) ?? [] }), [userId]);
  const build = (p) => { const r = buildSettlement(userId, p.planId); if (run(r, `${r.record?.id} is a draft.`)) navigate(settlementUrl(r.record.id)); };
  const columns = [
    { key: "name", label: "Person", sort: (s) => s.name, render: (s) => <span className="te-cell"><Link className="rc-link" to={settlementUrl(s.id)}>{s.name}</Link><small>{s.id}</small></span> },
    { key: "last", label: "Last day", sort: (s) => s.lastDay, render: (s) => formatDay(s.lastDay, true) },
    { key: "net", label: "Net payable", num: true, sort: (s) => s.statement?.net ?? 0, render: (s) => (s.statement ? <span className="te-cell"><span>{rupees(s.statement.net)}</span>{s.statement.toRecover > 0 && <small className="pi-missed">{`${rupees(s.statement.toRecover)} to recover`}</small>}</span> : "—") },
    { key: "state", label: "State", render: (s) => <span className="rc-tags"><SettlementTag status={s.status} />{s.late && <Tag dom="alert">Late</Tag>}</span> },
  ];
  return (
    <>
      {d.due.length > 0 && (
        <Card id="settlements-due" title="Ready for a statement" meta={plural(d.due.length, "person", "people")}>
          <ul className="rc-list">{d.due.map((p, n) => (
            <li className="rc-row" key={p.planId} data-dom="leave" data-due={p.planId} style={{ "--i": n }}>
              <span className="rc-row__main"><strong>{p.name}</strong><small>{`Last working day ${formatDay(p.lastDay, true)}`}</small></span>
              <span className="rc-row__tags"><button type="button" className="ds-btn ds-btn--sm ds-btn--primary" data-build={p.planId} onClick={() => build(p)}>Build the statement</button></span>
            </li>))}</ul>
        </Card>
      )}
      <Card id="settlements-card" title="Final settlements" meta={d.list.length ? plural(d.list.length, "settlement") : undefined}>
        {d.list.length ? <Table bare tableId="settlements-table" columns={columns} rows={d.list} rowProps={(s) => ({ "data-settlement": s.id })} /> : <EmptyState title="No settlements yet" text="An approved exit with its settlement record saved shows up here." />}
      </Card>
      <EncashCard />
      <GratuityYearsCard />
    </>
  );
}