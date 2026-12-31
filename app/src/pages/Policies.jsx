// Policies (PL1): the Policy Library at /pages/help/policies.html, in Help and Learning, for everyone (policies:read; docs/policies.md).
//   the list    the published policies that apply to the person, by area, with a search; each with its acknowledgement as a StatusPill
//               (Acknowledged, Pending, New version: they agreed to an older version)
//   ?id=POL-n   one policy: its version, the date it takes effect, who it applies to, the words, and "I have read and agree"
//   ?view=      RT4a: pending (not yet agreed to the version in use) or acknowledged: the list filtered so; the Documents page's
//               "Policy acknowledgements" line opens it (one list of policy acknowledgements, not two)
//   Manage      policies:manage (HR; the Admin), on the same page: new, edit (a published policy's change is its next version: the published
//               one is never edited), publish, retire, who it applies to, who has not acknowledged, every version
// Data: data/policies.js, which checks every permission again.
import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { policiesFor, allPolicies, getPolicy, pendingFor, createPolicy, savePolicy, publishPolicy, retirePolicy, acknowledgePolicy, mayManagePolicies, appliesWords,
  POLICY_AREAS, POLICY_STATUS, POLICY_KEYS, POLICY_LIMITS, TEMPLATE_NOTE } from "../../../assets/js/data/policies.js";
import { ROLES, ROLE_KEYS } from "../../../assets/js/config/roles.js";
import { getAllDepartments } from "../../../assets/js/data/store.js";
import { todayLocal } from "../../../assets/js/data/approvers.js";
import { formatDay, localDateOf, nameOf } from "../../../assets/js/ui/leave-view.js";
import OwnPage from "../ui/OwnPage.jsx";
import { PageHeader, Card, Pill } from "../components/Layout.jsx";
import { Tabs, EmptyState } from "../components/Basics.jsx";
import { Field, Input, Select, TextArea } from "../components/Form.jsx";
import { FilterBar, FilterSearch, FilterSelect } from "../components/Controls.jsx";
import { StatusPill } from "../components/StatusPill.jsx";
import Modal from "../components/Modal.jsx";
import { useConfirm } from "../components/Confirm.jsx";
import { Icon } from "../components/icons.jsx";
import { useData, useSession } from "../data/hooks.js";
import { bump } from "../data/bus.js";
import { useToast } from "../ui/Toast.jsx";
import { POLICY_ICON } from "../ui/PolicyLink.jsx";
import { POLICIES, pageUrl } from "../routes.js";
import "../design/pl1.css";
import { EmptyLine } from "../components/EmptyState.jsx";   // POLISH-2 (H3)

export const AREA_DOM = { Conduct: "people", Time: "attendance", People: "leave", Pay: "money", "Assets and IT": "desk", Help: "growth", Privacy: "system" };
const STATUS_TONE = { draft: "warning", published: "success", retired: "" };
const day = (d) => formatDay(d, true);
const on = (stamp) => (stamp ? formatDay(localDateOf(stamp), true) : "");
const LIST = pageUrl(POLICIES);

// the words: a blank line starts a paragraph, lines starting "- " are a list
function PolicyText({ text, id }) {
  const blocks = String(text ?? "").split(/\n{2,}/);
  return (
    <div className="pl1-text" id={id}>
      {blocks.map((b, i) => {
        const lines = b.split("\n"), points = lines.filter((l) => l.startsWith("- "));
        if (!points.length) return <p key={i}>{b}</p>;
        const lead = lines.filter((l) => !l.startsWith("- ")).join(" ");
        return <div key={i}>{lead && <p>{lead}</p>}<ul>{points.map((l, j) => <li key={j}>{l.slice(2)}</li>)}</ul></div>;
      })}
    </div>
  );
}
const versionLine = (p) => `Version ${p.version}, in effect from ${day(p.effectiveFrom)}`;

// ---------- the list (everyone) ----------
export const ACK_VIEWS = [{ value: "pending", label: "Pending" }, { value: "acknowledged", label: "Acknowledged" }];   // RT4a
const inView = (p, view) => !view || (view === "acknowledged" ? p.ackStatus === "acknowledged" : p.ackStatus !== "acknowledged");
function ReadList() {
  const { userId } = useSession();
  const list = useData(() => policiesFor(userId), [userId]);
  const [q, setQ] = useState(""), [area, setArea] = useState(0);
  const [params, setParams] = useSearchParams();   // RT4a: ?view=
  const view = ACK_VIEWS.some((v) => v.value === params.get("view")) ? params.get("view") : "";
  const setView = (v) => { const next = new URLSearchParams(params); if (v) next.set("view", v); else next.delete("view"); setParams(next, { replace: true }); };
  const areas = ["All", ...POLICY_AREAS.filter((a) => list.some((p) => p.area === a))];
  const words = q.trim().toLowerCase();
  const shown = list.filter((p) => inView(p, view) && (area === 0 || p.area === areas[area]) && (!words || `${p.title} ${p.area} ${p.body}`.toLowerCase().includes(words)));
  const done = list.filter((p) => p.ackStatus === "acknowledged").length;
  if (!list.length) return <EmptyState title="No policies for you yet." text="The company's policies show here once HR publishes them." />;
  return (
    <div className="ds-stack">
      <p className="pl1-count" id="pl1-count"><b>{done}</b>{` of ${list.length} acknowledged`}</p>
      <FilterBar label="Policy filters" active={Boolean(q) || area > 0 || Boolean(view)} onClearAll={() => { setQ(""); setArea(0); setView(""); }}>
        <FilterSearch label="Search" value={q} onChange={setQ} placeholder="Title or words" />
        <FilterSelect label="Acknowledgement" value={view} onChange={setView} options={ACK_VIEWS} allLabel="Every policy" />
      </FilterBar>
      <Tabs pill active={Math.min(area, areas.length - 1)} onChange={setArea} tabs={areas.map((a) => ({ label: a, count: String(a === "All" ? list.length : list.filter((p) => p.area === a).length) }))} />
      {!shown.length ? <EmptyLine className="ds-hint" id="pl1-none">No policy matches.</EmptyLine> : (
        <ul className="pl1-list" id="pl1-list">
          {shown.map((p) => (
            <li key={p.id} className="pl1-card" data-policy={p.id} data-key={p.key} data-dom={AREA_DOM[p.area] ?? "neutral"} data-ack={p.ackStatus}>
              <span className="pl1-card__icon" aria-hidden="true"><Icon d={POLICY_ICON} /></span>
              <div className="pl1-card__text">
                <h3 className="pl1-card__title"><Link to={`${LIST}?id=${p.id}`}>{p.title}</Link></h3>
                <p className="pl1-card__meta"><span className="dom-chip" data-dom={AREA_DOM[p.area] ?? "neutral"}>{p.area}</span>{versionLine(p)}</p>
              </div>
              <StatusPill value={p.ackStatus} module="policy" />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

// ---------- the form (manage) ----------
const blank = () => ({ title: "", key: "", area: POLICY_AREAS[0], body: "", effectiveFrom: todayLocal(), appliesTo: { kind: "all" } });
function PolicyForm({ policy, onDone }) {
  const { userId } = useSession();
  const toast = useToast();
  const start = policy ? (policy.nextDraft ?? policy) : blank();
  const [f, setF] = useState(() => ({ title: start.title, key: start.key, area: start.area, body: start.body, effectiveFrom: policy && !policy.nextDraft && policy.status === "published" ? todayLocal() : start.effectiveFrom, appliesTo: start.appliesTo }));
  const [error, setError] = useState(null);
  const err = (k) => (error?.field === k ? error.error : null);
  const put = (k, v) => { setF({ ...f, [k]: v }); setError(null); };
  const kind = f.appliesTo.kind;
  const picked = kind === "roles" ? f.appliesTo.roles ?? [] : kind === "departments" ? f.appliesTo.departments ?? [] : [];
  const toggle = (v) => { const list = picked.includes(v) ? picked.filter((x) => x !== v) : [...picked, v]; put("appliesTo", kind === "roles" ? { kind, roles: list } : { kind, departments: list }); };
  const choices = kind === "roles" ? ROLE_KEYS.map((k) => [k, ROLES[k].label]) : kind === "departments" ? getAllDepartments().map((d) => [d.code, d.name]) : [];
  const keyChoices = [...new Set([...Object.keys(POLICY_KEYS), ...(f.key && !POLICY_KEYS[f.key] ? [f.key] : [])])].map((k) => [k, POLICY_KEYS[k] ? `${k} (${POLICY_KEYS[k]})` : k]);
  const save = (e) => {
    e.preventDefault();
    const r = policy ? savePolicy(userId, policy.id, f) : createPolicy(userId, f);
    if (!r.ok) { setError(r); document.getElementById(`pl1-f-${r.field}`)?.focus(); return; }
    bump();
    toast(!policy ? "Saved as a draft. Publish it when it is ready." : r.asNextVersion ? `Saved as version ${policy.version + 1}, a draft. Version ${policy.version} stays in use until you publish.` : "Draft saved.", "success");
    onDone(r.policy.id);
  };
  return (
    <form id="pl1-form" className="ds-stack" noValidate onSubmit={save}>
      {policy?.status === "published" && <p className="ds-note" role="note" id="pl1-next-note">{`Version ${policy.version} is published and is never changed. Your changes become version ${policy.version + 1}, a draft until you publish it.`}</p>}
      <div className="ds-form-grid">
        <Field id="pl1-f-title" label="Title" required full error={err("title")}><Input id="pl1-f-title" maxLength={POLICY_LIMITS.title} value={f.title} error={err("title")} onChange={(e) => put("title", e.target.value)} /></Field>
        <Field id="pl1-f-key" label="Linked from" hint="The pages that show a link to this policy. An unlinked policy is read here only." error={err("key")}><Select id="pl1-f-key" placeholder="Not linked from a page" value={f.key} error={err("key")} options={keyChoices} onChange={(e) => put("key", e.target.value)} /></Field>
        <Field id="pl1-f-area" label="Area" error={err("area")}><Select id="pl1-f-area" value={f.area} options={POLICY_AREAS.map((a) => [a, a])} onChange={(e) => put("area", e.target.value)} /></Field>
        <Field id="pl1-f-effectiveFrom" label="Takes effect" required error={err("effectiveFrom")}><Input id="pl1-f-effectiveFrom" type="date" value={f.effectiveFrom} error={err("effectiveFrom")} onChange={(e) => put("effectiveFrom", e.target.value)} /></Field>
        <Field id="pl1-f-appliesTo" label="Applies to" error={err("appliesTo")}><Select id="pl1-f-appliesTo" value={kind} options={[["all", "Everyone"], ["roles", "Some roles"], ["departments", "Some departments"]]}
          onChange={(e) => put("appliesTo", e.target.value === "all" ? { kind: "all" } : e.target.value === "roles" ? { kind: "roles", roles: [] } : { kind: "departments", departments: [] })} /></Field>
      </div>
      {kind !== "all" && (
        <fieldset className="pl1-checks" id="pl1-f-who"><legend>{kind === "roles" ? "Roles" : "Departments"}</legend>
          {choices.map(([v, label]) => <label key={v}><input type="checkbox" checked={picked.includes(v)} onChange={() => toggle(v)} />{label}</label>)}
        </fieldset>
      )}
      <Field id="pl1-f-body" label="The policy" required full hint="A blank line starts a paragraph; a line starting with a dash and a space is a point in a list." error={err("body")}>
        <TextArea id="pl1-f-body" rows={14} maxLength={POLICY_LIMITS.body} value={f.body} error={err("body")} onChange={(e) => put("body", e.target.value)} />
      </Field>
      {error && !error.field && <p className="form-error" role="alert">{error.error}</p>}
    </form>
  );
}
function FormModal({ policy, onClose }) {
  const [, setParams] = useSearchParams();
  const title = !policy ? "New policy" : policy.status === "published" ? `Edit as version ${policy.version + 1}: ${policy.title}` : `Edit the draft: ${policy.title}`;
  return (
    <Modal open onClose={onClose} id="pl1-modal" size="lg" title={title}
      footer={<><button type="button" className="ds-btn" onClick={onClose}>Cancel</button><button type="submit" form="pl1-form" className="ds-btn ds-btn--primary" id="pl1-save">Save as draft</button></>}>
      <PolicyForm policy={policy} onDone={(id) => { onClose(); if (!policy) setParams({ id }); }} />
    </Modal>
  );
}

// ---------- manage (policies:manage) ----------
function ManageList() {
  const { userId } = useSession();
  const list = useData(() => allPolicies(userId) ?? [], [userId]);
  const [tab, setTab] = useState(0), [adding, setAdding] = useState(false);
  const keys = ["published", "draft", "retired"];
  const shown = list.filter((p) => p.status === keys[tab]);
  return (
    <Card id="pl1-manage" title="Every policy" meta={String(list.length)} actions={<button type="button" className="ds-btn ds-btn--primary ds-btn--sm" id="pl1-new" onClick={() => setAdding(true)}>New policy</button>}>
      <Tabs pill active={tab} onChange={setTab} tabs={keys.map((k) => ({ label: POLICY_STATUS[k], count: String(list.filter((p) => p.status === k).length) }))} />
      {!shown.length ? <EmptyLine className="ds-hint">None.</EmptyLine> : (
        <ul className="pl1-rows" id="pl1-rows">
          {shown.map((p) => (
            <li key={p.id} className="pl1-row" data-manage={p.id} data-status={p.status} data-dom={AREA_DOM[p.area] ?? "neutral"}>
              <div className="pl1-row__text"><Link to={`${LIST}?id=${p.id}`}><strong>{p.title}</strong></Link>
                <small>{`${p.area}, version ${p.version}, for ${appliesWords(p.appliesTo).toLowerCase() === "everyone" ? "everyone" : appliesWords(p.appliesTo)}${p.nextDraft ? `; version ${p.version + 1} in draft` : ""}`}</small></div>
              {p.status === "published" && <span className="pl1-row__acks" data-acks={p.id}>{`${p.acknowledged} of ${p.audience} acknowledged`}</span>}
              <Pill tone={STATUS_TONE[p.status]}>{POLICY_STATUS[p.status]}</Pill>
            </li>
          ))}
        </ul>
      )}
      {adding && <FormModal onClose={() => setAdding(false)} />}
    </Card>
  );
}

// ---------- one policy ----------
function Detail({ id }) {
  const { userId } = useSession();
  const toast = useToast();
  const confirm = useConfirm();
  const manage = useData(() => mayManagePolicies(userId), [userId]);
  const p = useData(() => getPolicy(userId, id), [userId, id]);
  const mine = useData(() => policiesFor(userId).find((x) => x.id === id) ?? null, [userId, id]);
  const waiting = useData(() => (manage ? pendingFor(userId, id) : null), [userId, id, manage]);
  const [editing, setEditing] = useState(false);
  if (!p) return (<><PageHeader title="Policy" back={{ to: LIST, label: "Policies" }} /><EmptyState title="This policy isn't one you can open." to={LIST} linkText="All policies" /></>);
  const run = (r, words) => { if (!r.ok) { toast(r.error, "danger"); return; } bump(); toast(words, "success"); };
  const agree = () => run(acknowledgePolicy(userId, p.id), `Recorded: you have read and agree to version ${p.version}.`);
  const publish = async () => {
    const next = p.status === "published" ? p.version + 1 : p.version;
    if (!(await confirm({ message: `Publish version ${next} of "${p.title}"?${p.status === "published" ? `\nVersion ${p.version} moves to the version history, and everyone is asked to read the new one.` : ""}`, confirmLabel: "Publish", cancelLabel: "Not yet" }))) return;
    run(publishPolicy(userId, p.id), `Version ${next} published.`);
  };
  const retire = async () => {
    if (!(await confirm({ message: `Retire "${p.title}"?\nNobody reads it any more; its versions and acknowledgements are kept.`, confirmLabel: "Retire", cancelLabel: "Keep it", danger: true }))) return;
    run(retirePolicy(userId, p.id), "Retired.");
  };
  const ack = mine?.ackStatus ?? null;
  return (
    <>
      <PageHeader title={p.title} subtitle={p.area} back={{ to: LIST, label: "Policies" }} />
      <div className="ds-stack pl1-detail" data-policy={p.id} data-status={p.status} data-dom={AREA_DOM[p.area] ?? "neutral"}>
        {p.template && <div className="ds-note ds-note--warning pl1-template" role="note" id="pl1-template-note"><strong>{TEMPLATE_NOTE}</strong></div>}
        <Card id="pl1-policy" title={versionLine(p)} meta={`Applies to: ${appliesWords(p.appliesTo)}`} actions={ack ? <StatusPill value={ack} module="policy" id="pl1-ack-status" /> : <Pill tone={STATUS_TONE[p.status]}>{POLICY_STATUS[p.status]}</Pill>}>
          <PolicyText text={p.body} id="pl1-body" />
          {ack && (
            <div className="pl1-agree" id="pl1-agree">
              {ack === "acknowledged" ? <p className="pl1-agree__done" id="pl1-agreed">{`You agreed to version ${p.version} on ${on(mine.ackAt)}.`}</p> : (
                <>
                  {ack === "new-version" && <p className="pl1-agree__was">{`You agreed to version ${mine.ackVersion}. This is version ${p.version}: please read it again.`}</p>}
                  <button type="button" className="ds-btn ds-btn--primary" id="pl1-ack" onClick={agree}>I have read and agree</button>
                </>
              )}
            </div>
          )}
        </Card>
        {manage && (
          <Card id="pl1-admin" title="Manage" meta={POLICY_STATUS[p.status]}
            actions={<span className="pl1-actions">
              {p.status !== "retired" && <button type="button" className="ds-btn ds-btn--sm" id="pl1-edit" onClick={() => setEditing(true)}>{p.status === "published" ? (p.nextDraft ? `Edit version ${p.version + 1}` : "Edit as a new version") : "Edit the draft"}</button>}
              {(p.status === "draft" || p.nextDraft) && <button type="button" className="ds-btn ds-btn--primary ds-btn--sm" id="pl1-publish" onClick={publish}>{p.status === "draft" ? "Publish" : `Publish version ${p.version + 1}`}</button>}
              {p.status !== "retired" && <button type="button" className="ds-btn ds-btn--ghost ds-btn--sm" id="pl1-retire" onClick={retire}>Retire</button>}
            </span>}>
            <dl className="pl1-facts">
              <div><dt>Linked from</dt><dd>{POLICY_KEYS[p.key] ? `${p.key} (${POLICY_KEYS[p.key]})` : "Not linked from a page"}</dd></div>
              <div><dt>Applies to</dt><dd>{appliesWords(p.appliesTo)}</dd></div>
              {p.publishedAt && <div><dt>Published</dt><dd>{`${on(p.publishedAt)} by ${nameOf(p.publishedBy)}`}</dd></div>}
              {p.retiredAt && <div><dt>Retired</dt><dd>{`${on(p.retiredAt)} by ${nameOf(p.retiredBy)}`}</dd></div>}
              {p.status === "published" && <div><dt>Acknowledged</dt><dd id="pl1-ack-count">{`${p.acknowledged} of ${p.audience}`}</dd></div>}
            </dl>
            {p.nextDraft && <details className="pl1-next" id="pl1-next"><summary>{`Version ${p.version + 1} (draft, saved ${on(p.nextDraft.savedAt)}): ${p.nextDraft.title}`}</summary><PolicyText text={p.nextDraft.body} id="pl1-next-body" /></details>}
          </Card>
        )}
        {manage && p.status === "published" && waiting && (
          <Card id="pl1-waiting" title="Not acknowledged yet" meta={String(waiting.length)}>
            {!waiting.length ? <p className="ds-hint">Everyone it applies to has acknowledged this version.</p> : (
              <ul className="pl1-people" id="pl1-waiting-list">{waiting.map((w) => <li key={w.id} data-person={w.id}><span>{w.name}</span><StatusPill value={w.status} module="policy" /></li>)}</ul>
            )}
          </Card>
        )}
        {manage && p.history.length > 0 && (
          <Card id="pl1-history" title="Earlier versions" meta={String(p.history.length)}>
            <ul className="pl1-history">
              {[...p.history].reverse().map((h) => (
                <li key={h.version} data-version={h.version}><details><summary>{`Version ${h.version}, in effect from ${day(h.effectiveFrom)}, replaced ${on(h.replacedAt)}`}</summary><PolicyText text={h.body} /></details></li>
              ))}
            </ul>
          </Card>
        )}
        {editing && <FormModal policy={p} onClose={() => setEditing(false)} />}
      </div>
    </>
  );
}

function Content() {
  const { userId } = useSession();
  const [params, setParams] = useSearchParams();
  const manage = useData(() => mayManagePolicies(userId), [userId]);
  const id = params.get("id");
  if (id) return <Detail id={id} />;
  const keys = ["mine", ...(manage ? ["manage"] : [])];
  const tab = Math.max(0, keys.indexOf(params.get("tab") ?? "mine"));
  return (
    <>
      <PageHeader title="Policies" subtitle="The company's rules in plain words. Read them, and say when you have." back={null} />
      <div className="ds-stack pl1-page" data-dom="growth">
        {manage && <Tabs active={tab} onChange={(i) => setParams(keys[i] === "mine" ? {} : { tab: keys[i] }, { replace: true })} tabs={[{ label: "For me" }, { label: "Manage" }]} />}
        {keys[tab] === "mine" && <ReadList />}
        {keys[tab] === "manage" && <ManageList />}
      </div>
    </>
  );
}
export default function Policies() {
  return <OwnPage page={POLICIES} title="Policies"><Content /></OwnPage>;
}