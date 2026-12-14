// MG1: the Approvals inbox's own parts (data/approvers.js decides everything):
//   RouteFlags      an item's "Delegated" and "Escalated" marks
//   FlagChips       the Pending list's filter: All, Delegated to you, Escalated (shown when something is either)
//   DelegationCard  "Delegate my approvals" for a people manager; "Delegations" for HR and an Admin (every one, End, set one for someone)
//   RulesCard       "Approval rules": the working days before an item moves up, per kind, and the longest delegation (HR, an Admin)
//   HandedOnCard    what waits on the person covering for you, read-only ("Delegated to X")
import { useState } from "react";
import { APPROVAL_KINDS, HR_KINDS, KIND_WORDS, SLA_MIN, SLA_MAX, DELEGATION_DAYS_MIN, DELEGATION_DAYS_MAX, approvalRules, setApprovalRules, mayChangeRules,
  delegationsFor, delegationState, mayDelegateOwn, mayDelegateFor, delegateChoices, setDelegation, endDelegation, mayEndDelegation, isPeopleManager,
  todayLocal, escalationWords } from "../../../assets/js/data/approvers.js";
import { getAllUsers, getUser } from "../../../assets/js/data/store.js";
import { formatDay } from "../../../assets/js/ui/leave-view.js";
import { Card } from "../components/Layout.jsx";
import { Field, Input, Select } from "../components/Form.jsx";
import { Segmented } from "../components/Controls.jsx";
import { useData, useSession } from "../data/hooks.js";
import { bump } from "../data/bus.js";
import { useToast } from "./Toast.jsx";
import "../design/approvals.css";

const nameOf = (id) => getUser(id)?.name ?? id;
const STATE_WORDS = { live: ["Active", "success"], upcoming: ["Upcoming", "info"], ended: ["Ended", ""] };
const scopeWords = (d) => (d.kinds === "all" ? "All approvals" : d.kinds.map((k) => KIND_WORDS[k]).join(", "));
const range = (d) => (d.from === d.to ? formatDay(d.from, true) : `${formatDay(d.from)} to ${formatDay(d.to, true)}`);

export function RouteFlags({ flags }) {
  if (!flags || (!flags.delegated && !flags.escalated)) return null;
  return (
    <span className="ap-flags">
      {flags.delegated && <span className="ds-pill ds-pill--info ap-flag" data-flag="delegated">{`Delegated by ${nameOf(flags.route.delegatorId)}`}</span>}
      {flags.escalated && <span className="ds-pill ds-pill--warning ap-flag" data-flag="escalated" title={escalationWords(flags.route)}>Escalated</span>}
    </span>
  );
}
// details words for a flagged row: "Escalated from Sneha Rao after 2 working days"
export const flagWords = (flags) => [flags?.escalated ? escalationWords(flags.route) : "", flags?.delegated ? `Delegated to you by ${nameOf(flags.route.delegatorId)}` : ""].filter(Boolean).join(". ");

export function FlagChips({ value, onChange, delegated, escalated }) {
  if (!delegated && !escalated) return null;
  const chip = (key, label, n) => (
    <button key={key} type="button" className="ap-chip" data-chip={key || "all"} aria-pressed={String(value === key)} onClick={() => onChange(key)}>
      {label}{n !== null && <span className="ap-chip__n">{n}</span>}
    </button>
  );
  return (
    <div className="ap-chips" role="group" aria-label="Show">
      {chip("", "All", null)}
      {delegated > 0 && chip("delegated", "Delegated to you", delegated)}   {/* TE1 (MG1 ruling 4): a chip with 0 isn't shown */}
      {escalated > 0 && chip("escalated", "Escalated", escalated)}
    </div>
  );
}

function DelegationRow({ d, me, today, onEnd }) {
  const state = delegationState(d, today);
  const [word, tone] = STATE_WORDS[state];
  const who = d.fromId === me ? `You to ${nameOf(d.toId)}` : d.toId === me ? `You cover for ${nameOf(d.fromId)}` : `${nameOf(d.fromId)} to ${nameOf(d.toId)}`;
  return (
    <li className="ap-list__item" data-delegation={d.id} data-state={state}>
      <span className="ap-list__text">
        <strong>{who}</strong>
        <small>{`${range(d)}. ${scopeWords(d)}${d.note ? `. ${d.note}` : ""}`}</small>
      </span>
      <span className={`ds-pill${tone ? ` ds-pill--${tone}` : ""} ap-flag`}>{word}</span>
      {mayEndDelegation(me, d, today) && <button type="button" className="ds-btn ds-btn--sm" data-end={d.id} onClick={() => onEnd(d)}>End</button>}
    </li>
  );
}

const blank = (fromId) => ({ fromId, toId: "", from: "", to: "", scope: "all", kinds: [], note: "" });

export function DelegationCard() {
  const { userId } = useSession();
  const toast = useToast();
  const d = useData(() => ({ own: mayDelegateOwn(userId), any: mayDelegateFor(userId), list: delegationsFor(userId), today: todayLocal(), max: approvalRules().maxDelegationDays,
    managers: getAllUsers().filter((u) => u.status !== "inactive" && isPeopleManager(u.id)).sort((a, b) => a.name.localeCompare(b.name)).map((u) => [u.id, u.name]) }), [userId]);
  const [f, setF] = useState(() => blank(d.own ? userId : ""));
  const [errors, setErrors] = useState({});
  if (!d.own && !d.any) return null;
  const set = (k) => (e) => { const v = e && e.target ? e.target.value : e; setF((s) => ({ ...s, [k]: v, ...(k === "fromId" ? { toId: "" } : {}) })); setErrors({}); };
  const fromId = d.any ? f.fromId : userId;
  const choices = fromId ? delegateChoices(fromId).map((u) => [u.id, u.name]) : [];
  const toggleKind = (k) => setF((s) => ({ ...s, kinds: s.kinds.includes(k) ? s.kinds.filter((x) => x !== k) : [...s.kinds, k] }));
  const submit = (e) => {
    e.preventDefault();
    const r = setDelegation(userId, { fromId: fromId || undefined, toId: f.toId, from: f.from, to: f.to, kinds: f.scope === "all" ? "all" : f.kinds, note: f.note });
    if (!r.ok) { if (r.field) setErrors({ [r.field]: r.error }); else toast(r.error, "danger"); return; }
    toast(`Approvals handed on to ${nameOf(r.record.toId)}, ${range(r.record)}.`, "success");
    setF(blank(d.own ? userId : ""));
    bump();
  };
  const end = (row) => {
    const r = endDelegation(userId, row.id);
    toast(r.ok ? "Delegation ended. Approvals come back at once." : r.error, r.ok ? "success" : "danger");
    if (r.ok) bump();
  };
  const err = (k) => errors[k];
  const shown = d.list.filter((x) => delegationState(x, d.today) !== "ended" || d.any).slice(0, 8);
  const title = d.any ? "Delegations" : "Delegate my approvals";
  return (
    <Card id="delegation-card" title={title} meta={`Up to ${d.max} days`}>
      <p className="ds-hint ap-hint">{d.any ? "While a delegation is active, a people manager's approvals go to the person covering. It ends by itself after its last day." : "While you're away, your team's requests go to the person covering. You still see them, read-only. It ends by itself after its last day."}</p>
      {shown.length > 0 && <ul className="ap-list" id="delegation-list">{shown.map((x) => <DelegationRow key={x.id} d={x} me={userId} today={d.today} onEnd={end} />)}</ul>}
      <form className="ap-form" id="delegation-form" onSubmit={submit} noValidate>
        {d.any && <Field id="dg-from" label="Whose approvals" error={err("fromId")}><Select id="dg-from" placeholder="Choose a people manager" options={d.managers} value={f.fromId} error={err("fromId")} onChange={set("fromId")} /></Field>}
        <Field id="dg-to" label="Covered by" error={err("toId")}><Select id="dg-to" placeholder={fromId ? "Choose a people manager" : "Choose whose approvals first"} options={choices} value={f.toId} error={err("toId")} onChange={set("toId")} disabled={!fromId} /></Field>
        <div className="ap-form__dates">
          <Field id="dg-start" label="First day" error={err("from")}><Input id="dg-start" type="date" min={d.today} value={f.from} error={err("from")} onChange={set("from")} /></Field>
          <Field id="dg-end" label="Last day" error={err("to")}><Input id="dg-end" type="date" min={f.from || d.today} value={f.to} error={err("to")} onChange={set("to")} /></Field>
        </div>
        <div className="ds-field">
          <span className="ds-field__label" id="dg-scope-label">What is handed on</span>
          <Segmented label="What is handed on" options={[{ value: "all", label: "All approvals" }, { value: "some", label: "Choose" }]} value={f.scope} onChange={set("scope")} />
          {f.scope === "some" && (
            <div className="ap-kinds" role="group" aria-labelledby="dg-scope-label">
              {APPROVAL_KINDS.filter((k) => !HR_KINDS.includes(k)).map((k) => <label key={k} className="ds-check"><input type="checkbox" data-kind={k} checked={f.kinds.includes(k)} onChange={() => toggleKind(k)} />{KIND_WORDS[k]}</label>)}
            </div>
          )}
          {err("kinds") && <span className="ds-field__error" role="alert">{err("kinds")}</span>}
        </div>
        {(d.any && f.fromId && f.fromId !== userId) && <Field id="dg-note" label="Note" required error={err("note")} hint="Why you're setting this for them, for the audit trail."><Input id="dg-note" maxLength={200} value={f.note} error={err("note")} hint="Why you're setting this for them, for the audit trail." onChange={set("note")} /></Field>}
        <div className="ap-form__actions"><button type="submit" className="ds-btn ds-btn--primary" id="delegation-save">Hand on approvals</button></div>
      </form>
    </Card>
  );
}

export function RulesCard() {
  const { userId } = useSession();
  const toast = useToast();
  const d = useData(() => ({ can: mayChangeRules(userId), rules: approvalRules() }), [userId]);
  const start = () => ({ ...Object.fromEntries(APPROVAL_KINDS.map((k) => [k, String(d.rules.sla[k])])), max: String(d.rules.maxDelegationDays) });
  const [f, setF] = useState(start);
  const [errors, setErrors] = useState({});
  if (!d.can) return null;
  const set = (k) => (e) => { setF((s) => ({ ...s, [k]: e.target.value })); setErrors({}); };
  const save = (e) => {
    e.preventDefault();
    const r = setApprovalRules(userId, { sla: Object.fromEntries(APPROVAL_KINDS.map((k) => [k, f[k] === "" ? NaN : Number(f[k])])), maxDelegationDays: f.max === "" ? NaN : Number(f.max) });
    if (!r.ok) { setErrors({ [r.field ?? "form"]: r.error }); return; }
    toast(r.changed ? "Approval rules saved." : "Nothing changed.", "success");
    bump();
  };
  return (
    <Card id="approval-rules" title="Approval rules">
      <p className="ds-hint ap-hint">{`Working days a request waits with a manager before it moves one step up (weekends and holidays don't count), then to HR. Appeals and improvement plans go straight to HR: after their days they are marked late.`}</p>
      <form className="ap-rules" id="approval-rules-form" onSubmit={save} noValidate>
        {APPROVAL_KINDS.map((k) => (
          <Field key={k} id={`sla-${k}`} label={KIND_WORDS[k]} error={errors[`sla-${k}`]}>
            <Input id={`sla-${k}`} type="number" inputMode="numeric" min={SLA_MIN} max={SLA_MAX} value={f[k]} error={errors[`sla-${k}`]} onChange={set(k)} />
          </Field>
        ))}
        <Field id="max-delegation" label="Longest delegation (days)" error={errors["max-delegation"]}>
          <Input id="max-delegation" type="number" inputMode="numeric" min={DELEGATION_DAYS_MIN} max={DELEGATION_DAYS_MAX} value={f.max} error={errors["max-delegation"]} onChange={set("max")} />
        </Field>
        {errors.form && <p className="ds-field__error" role="alert">{errors.form}</p>}
        <div className="ap-form__actions"><button type="submit" className="ds-btn ds-btn--primary" id="approval-rules-save">Save rules</button></div>
      </form>
    </Card>
  );
}

export function HandedOnCard({ items }) {
  if (!items.length) return null;
  return (
    <Card id="handed-on" title="Delegated while you're away" meta={`${items.length} waiting`}>
      <ul className="ap-list">
        {items.map((x) => (
          <li className="ap-list__item" key={`${x.kind}-${x.id}`} data-handed={x.id}>
            <span className="ap-list__text"><strong>{x.title}</strong><small>{`Delegated to ${nameOf(x.toId)}. ${x.id}`}</small></span>
            <span className="ds-pill ap-flag">Read-only</span>
          </li>
        ))}
      </ul>
      <p className="ds-hint ap-hint">End your delegation to decide them yourself.</p>
    </Card>
  );
}