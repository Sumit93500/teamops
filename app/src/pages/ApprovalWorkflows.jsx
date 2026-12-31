// Approval workflows (AD2): the Admin's page at the old route /pages/access/approval-workflows.html (settings:edit). Every kind of approval the
// resolver knows (data/approvers.js APPROVAL_KINDS, never a list of this page's own), who decides it, and the rules an Admin may change. A kind
// the data rules fix shows a padlock and why. Data: data/workflow-settings.js, which checks again. A change counts for requests sent afterwards.
import { useState } from "react";
import { workflowTable, saveWorkflow, resetWorkflow, mayManageWorkflows, WORKFLOW_LIMITS, RULE_WORDS, TARGET_WORDS } from "../../../assets/js/data/workflow-settings.js";
import { localDay } from "../../../assets/js/data/approvers.js";
import { getUser } from "../../../assets/js/data/store.js";
import { formatDay } from "../../../assets/js/ui/leave-view.js";
import OwnPage from "../ui/OwnPage.jsx";
import Modal from "../components/Modal.jsx";
import Table from "../components/Table.jsx";
import { PageHeader, Card, Pill } from "../components/Layout.jsx";
import { Field, Input, Select, Switch } from "../components/Form.jsx";
import { useConfirm } from "../components/Confirm.jsx";
import { useToast } from "../ui/Toast.jsx";
import { useData, useSession } from "../data/hooks.js";
import { bump } from "../data/bus.js";
import { WORKFLOWS } from "../routes.js";
import { LockMark } from "../ui/ad2.jsx";
import { EmptyLine } from "../components/EmptyState.jsx";   // POLISH-2 (H3)

const days = (n) => `${n} working ${n === 1 ? "day" : "days"}`;
const value = (field, v) => (field === "slaDays" ? days(v) : field === "escalateTo" ? TARGET_WORDS[v] : field === "reminderPct" ? `${v}%` : v ? "yes" : "no");
const changeWords = (h) => Object.keys(h.to).map((f) => `${RULE_WORDS[f]}: was ${value(f, h.from[f])}, now ${value(f, h.to[f])}`).join(". ");

function RulesDialog({ row, userId, onClose, saved }) {
  const [f, setF] = useState(() => ({ ...row.rules, slaDays: String(row.rules.slaDays), reminderPct: String(row.rules.reminderPct) }));
  const [error, setError] = useState(null);
  const set = (k) => (v) => { setF((s) => ({ ...s, [k]: v })); setError(null); };
  const err = (k) => (error?.field === k ? error.error : null);
  const [minDays, maxDays] = WORKFLOW_LIMITS.slaDays, [minPct, maxPct] = WORKFLOW_LIMITS.reminderPct;
  const number = (t) => (t.trim() === "" ? NaN : Number(t));
  const submit = (e) => {
    e.preventDefault();
    const r = saveWorkflow(userId, row.kind, { ...f, slaDays: number(f.slaDays), reminderPct: number(f.reminderPct) });
    if (!r.ok) { setError(r); document.getElementById(`wf-${r.field}`)?.focus(); return; }
    saved(r, `${row.name} saved. It counts for requests sent from now on.`);
  };
  return (
    <Modal open onClose={onClose} id="wf-modal" title={`${row.name}: rules`} desc="They count for requests sent from now on. Requests already waiting keep the rules they were sent with."
      footer={<><button type="button" className="ds-btn" onClick={onClose}>Cancel</button><button type="submit" form="wf-form" className="ds-btn ds-btn--primary">Save rules</button></>}>
      <form id="wf-form" className="a2-form" noValidate onSubmit={submit}>
        <Field id="wf-slaDays" label={RULE_WORDS.slaDays} required error={err("slaDays")} hint={`${minDays} to ${maxDays}. Weekends and holidays don't count.`}>
          <Input id="wf-slaDays" type="number" inputMode="numeric" min={minDays} max={maxDays} value={f.slaDays} error={err("slaDays")} hint="x" onChange={(e) => set("slaDays")(e.target.value)} />
        </Field>
        <Field id="wf-escalateTo" label={RULE_WORDS.escalateTo} required error={err("escalateTo")} hint="When nobody answered in time. The first approver can still decide.">
          <Select id="wf-escalateTo" options={row.targets.map((t) => [t, TARGET_WORDS[t]])} value={f.escalateTo} error={err("escalateTo")} hint="x" onChange={(e) => set("escalateTo")(e.target.value)} />
        </Field>
        <Field id="wf-reminderPct" label="Due soon mark at (% of those days)" required error={err("reminderPct")} hint={`${minPct} to ${maxPct}. Shown on the request in the approver's bell.`}>
          <Input id="wf-reminderPct" type="number" inputMode="numeric" min={minPct} max={maxPct} value={f.reminderPct} error={err("reminderPct")} hint="x" onChange={(e) => set("reminderPct")(e.target.value)} />
        </Field>
        <div className="a2-switches">
          <Switch id="wf-delegation" label="The approver may hand these on while away" checked={f.delegation} onChange={set("delegation")} />
          <Switch id="wf-rejectNeedsComment" label="A rejection needs a comment" checked={f.rejectNeedsComment} onChange={set("rejectNeedsComment")} />
        </div>
      </form>
    </Modal>
  );
}

function Content() {
  const { userId } = useSession();
  const toast = useToast(), confirm = useConfirm();
  const rows = useData(() => workflowTable(userId) ?? [], [userId]);
  const [editing, setEditing] = useState(null);
  const open = rows.find((r) => r.kind === editing);
  const changes = rows.flatMap((r) => r.history.map((h) => ({ ...h, kind: r.kind, name: r.name }))).sort((a, b) => b.at.localeCompare(a.at)).slice(0, 12);
  const saved = (r, words) => { setEditing(null); bump(); toast(r.changed ? words : "Nothing changed.", "success"); };
  const reset = async (row) => {
    if (!(await confirm({ message: `Reset ${row.name} to the default rules?\nRequests already waiting keep the rules they were sent with.`, confirmLabel: "Reset" }))) return;
    const r = resetWorkflow(userId, row.kind);
    if (!r.ok) { toast(r.error, "danger"); return; }
    saved(r, `${row.name} is back to the default rules.`);
  };
  const columns = [
    { key: "name", label: "Request", csv: (r) => `${r.name} ${r.about}`, render: (r) => <span className="a2-name"><strong>{r.name}</strong><span>{r.about}</span></span> },
    { key: "route", label: "Who decides", csv: (r) => r.route.join(" "), render: (r) => <ol className="a2-route" aria-label={`Who decides: ${r.route.join(", then ")}`}>{r.route.map((s) => <li key={s}>{s}</li>)}</ol> },
    { key: "days", label: "Answer within", csv: (r) => r.rules.slaDays, render: (r) => <span className="a2-name"><strong className="a2-days">{days(r.rules.slaDays)}</strong>{!r.locked && <span>{`Due soon at ${r.rules.reminderPct}%`}</span>}</span> },
    { key: "to", label: "If late", render: (r) => <span className="a2-late">{r.locked ? "Stays with HR, marked late" : TARGET_WORDS[r.rules.escalateTo]}</span> },
    { key: "more", label: "Delegation, comment", render: (r) => <span className="a2-name"><span className="a2-strong">{r.rules.delegation ? "Can be handed on" : "Not handed on"}</span><span>{r.rules.rejectNeedsComment ? "Comment to reject" : "No comment needed"}</span></span> },
    { key: "act", label: "Actions", actions: true, render: (r) => (r.locked ? <LockMark id={`wf-lock-${r.kind}`} why={r.locked} />
      : <span className="a2-actions"><button type="button" className="ds-btn ds-btn--sm" data-edit={r.kind} aria-label={`Change ${r.name}`} onClick={() => setEditing(r.kind)}>Change</button>{!r.isDefault && <button type="button" className="ds-btn ds-btn--ghost ds-btn--sm" data-reset={r.kind} aria-label={`Reset ${r.name} to default`} onClick={() => reset(r)}>Reset</button>}</span>) },
  ];
  const locked = rows.filter((r) => r.locked);
  return (
    <div className="a2-page">
      <PageHeader title="Approval workflows" subtitle="How long each request may wait, and where it goes next" back={null} />
      <p className="ds-note" id="wf-note">A change counts only for requests sent after it. Requests already waiting keep the rules they were sent with.</p>
      <Table title={`${rows.length} kinds of request`} columns={columns} rows={rows} rowKey={(r) => r.kind} pageSize={50} pager={false} filter="Find a request" tableId="wf-table" rowProps={(r) => ({ "data-kind": r.kind, "data-locked": r.locked ? "1" : undefined, "data-changed": r.isDefault ? undefined : "1" })} />
      {locked.length > 0 && <p className="a2-help" id="wf-locked"><strong>{`${locked.map((r) => r.name).join(" and ")} are fixed. `}</strong>{locked[0].locked}</p>}
      <Card id="wf-history" title="Changes" meta={changes.length ? "Newest first" : ""}>
        {changes.length === 0 ? <EmptyLine className="a2-help">No changes yet: every request uses the default rules.</EmptyLine> : (
          <ul className="a2-history">
            {changes.map((h) => (
              <li key={`${h.kind}-${h.at}`} data-history={h.kind}>
                <span className="a2-history__head"><strong>{h.name}</strong>{h.reset && <Pill tone="info">Reset to default</Pill>}<span>{`${formatDay(localDay(h.at), true)}, ${getUser(h.by)?.name ?? h.by}`}</span></span>
                <span>{changeWords(h)}</span>
              </li>
            ))}
          </ul>
        )}
      </Card>
      {open && <RulesDialog row={open} userId={userId} onClose={() => setEditing(null)} saved={saved} />}
    </div>
  );
}

export default function ApprovalWorkflows() {
  const { userId } = useSession();
  return <OwnPage page={WORKFLOWS} title="Approval workflows" allowed={mayManageWorkflows(userId)}><Content /></OwnPage>;
}