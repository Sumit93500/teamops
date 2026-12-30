// Helpdesk (HD1): HR's queue at /pages/helpdesk/queue.html (helpdesk:manage; People group). Tickets this person may see (grievances only
// with helpdesk:grievances), filters, take-it, and the settings: due days by category and canned replies.
import { useState } from "react";
import { ListCats } from "../ui/requestCats.jsx";   // FIN 6: the category tabs
import { Link } from "react-router-dom";
import { queueTickets, queueSummary, assignTicket, agentsFor, helpdeskSettings, setDueDays, saveCannedReply, removeCannedReply, HELPDESK_CATEGORIES, TICKET_PRIORITIES, TICKET_STATUS, DUE_MAX, TEXT_MAX } from "../../../assets/js/data/helpdesk.js";
import { ticketLabel, ticketIdFrom, SALARY_REASONS } from "../../../assets/js/data/helpdesk.js";   // FT1
import { deflectionCount } from "../../../assets/js/data/knowledge.js";
import { formatDay } from "../../../assets/js/ui/leave-view.js";
import { can } from "../../../assets/js/core/rbac.js";
import OwnPage from "../ui/OwnPage.jsx";
import { PageHeader, Card, Pill } from "../components/Layout.jsx";
import { StatStrip, StatCard, Tabs } from "../components/Basics.jsx";
import { FilterBar, FilterSelect, FilterSearch } from "../components/Controls.jsx";
import { Field, Input, TextArea } from "../components/Form.jsx";
import Table from "../components/Table.jsx";
import Modal from "../components/Modal.jsx";
import { useConfirm } from "../components/Confirm.jsx";
import { useData, useSession } from "../data/hooks.js";
import { bump } from "../data/bus.js";
import { useToast } from "../ui/Toast.jsx";
import { STATUS_TONE, PRIORITY_TONE, capital, ticketUrl } from "../ui/helpdesk.jsx";
import { HELPDESK_QUEUE, pageUrl } from "../routes.js";
import { useUrlFollow } from "../components/TileLink.jsx";   // QA-FIX2: ?assignee=none and ?overdue=yes, a stat tile's view

const ICON = { open: "M4 4h16v12H5.5L4 18z", late: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M12 7v6M12 16h.01", none: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M19 8v6M22 11h-6", star: "M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z", book: "M4 19V5a2 2 0 0 1 2-2h14v16H6a2 2 0 0 0-2 2zM6 17h14" };
const opts = (pairs) => pairs.map(([value, label]) => ({ value, label }));
const BLANK = { status: "open-all", category: "", priority: "", assignee: "", overdue: "", q: "", salary: false, salaryReason: "" };   // FT1: salary, salaryReason

function Queue() {
  const { userId } = useSession();
  const toast = useToast();
  const [f, setF] = useState(BLANK);
  const set = (k) => (v) => setF((s) => ({ ...s, [k]: v }));
  useUrlFollow("assignee", (v) => { if (v === "none") setF({ ...BLANK, assignee: "none" }); });
  useUrlFollow("overdue", (v) => { if (v === "yes") setF({ ...BLANK, overdue: "yes" }); });
  const all = useData(() => queueTickets(userId, { status: f.status, category: f.category, priority: f.priority, assignee: f.assignee, overdue: f.overdue === "yes", salary: f.salary, salaryReason: f.salary ? f.salaryReason : "" }) ?? [], [userId, f]);
  const people = useData(() => agentsFor("Other"), []);
  const anyCat = useData(() => queueTickets(userId, { status: f.status, category: "", priority: f.priority, assignee: f.assignee, overdue: f.overdue === "yes", salary: f.salary, salaryReason: f.salary ? f.salaryReason : "" }) ?? [], [userId, f.status, f.priority, f.assignee, f.overdue, f.salary, f.salaryReason]);   // FIN 6
  const asId = ticketIdFrom(f.q);   // FT1: HD-0042, HD-42, #42 or 42
  const rows = all.filter((t) => t.id === asId || `${t.id} ${ticketLabel(t.id)} ${t.subject} ${t.requesterName}`.toLowerCase().includes(f.q.trim().toLowerCase()));
  const take = (t) => { const r = assignTicket(userId, t.id, userId); if (!r.ok) { toast(r.error, "danger"); return; } bump(); toast(`${ticketLabel(t.id)} is yours.`, "success"); };
  const columns = [
    { key: "subject", label: "Ticket", render: (t) => <span className="hd-cell"><Link className="hd-link" to={ticketUrl(t.id)}>{t.subject}</Link><small>{`${ticketLabel(t.id)}, ${t.category}${t.salary?.reason ? `: ${t.salary.reason}` : ""}`}{t.overdue && <span className="hd-late">, overdue</span>}</small></span> },
    { key: "requester", label: "Requester", render: (t) => t.requesterName },
    { key: "priority", label: "Priority", render: (t) => <Pill tone={PRIORITY_TONE[t.priority]}>{capital(t.priority)}</Pill> },
    { key: "due", label: "Due", sort: (t) => t.dueOn, render: (t) => (t.overdue ? <Pill tone="danger">{`Overdue, ${formatDay(t.dueOn)}`}</Pill> : formatDay(t.dueOn)) },
    { key: "assignee", label: "Assigned to", render: (t) => t.assigneeName || "Nobody" },
    { key: "status", label: "Status", render: (t) => <Pill tone={STATUS_TONE[t.status]}>{TICKET_STATUS[t.status]}</Pill> },
    { key: "actions", label: "Actions", actions: true, render: (t) => (t.assigneeId !== userId && !["resolved", "closed", "withdrawn"].includes(t.status) ? <button type="button" className="ds-btn ds-btn--sm" data-take={t.id} onClick={() => take(t)}>Take</button> : null) },
  ];
  return (
    <Card id="queue-card" title="Queue" meta={`${rows.length} ${rows.length === 1 ? "ticket" : "tickets"}`}>
      <FilterBar label="Ticket filters" active={JSON.stringify(f) !== JSON.stringify(BLANK)} onClearAll={() => setF(BLANK)}>
        <FilterSearch label="Search" value={f.q} onChange={set("q")} placeholder="HD-0042, subject or name" />
        <FilterSelect label="Status" value={f.status} onChange={set("status")} options={opts([["open-all", "Unfinished"], ...Object.entries(TICKET_STATUS)])} allLabel="All statuses" />
        <FilterSelect label="Category" value={f.category} onChange={set("category")} options={HELPDESK_CATEGORIES} allLabel="All categories" />
        <FilterSelect label="Priority" value={f.priority} onChange={set("priority")} options={opts(TICKET_PRIORITIES.map((p) => [p, capital(p)]))} allLabel="All priorities" />
        <FilterSelect label="Assigned" value={f.assignee} onChange={set("assignee")} options={opts([["me", "To me"], ["none", "Nobody"], ...people.map((p) => [p.id, p.name])])} allLabel="Anyone" />
        <FilterSelect label="Due" value={f.overdue} onChange={set("overdue")} options={opts([["yes", "Overdue only"]])} allLabel="Any" />
        <button type="button" className={`status-chip${f.salary ? " is-on" : ""}`} id="queue-salary" aria-pressed={String(f.salary)} onClick={() => setF((s) => ({ ...s, salary: !s.salary, salaryReason: "" }))}>Salary</button>
        {f.salary && <FilterSelect label="What is wrong" value={f.salaryReason} onChange={set("salaryReason")} options={opts(SALARY_REASONS.map((x) => [x, x]))} allLabel="Any reason" />}
      </FilterBar>
      <ListCats id="helpdesk-queue" rows={anyCat} catOf={(t) => t.category} value={f.category} onChange={set("category")} />
      <Table bare tableClass="table table--fit" columns={columns} rows={rows} rowKey={(t) => t.id} rowProps={(t) => ({ "data-ticket": t.id })} empty="No tickets match these filters." />
    </Card>
  );
}

function CannedDialog({ reply, onClose }) {
  const { userId } = useSession();
  const toast = useToast();
  const [title, setTitle] = useState(reply?.title ?? ""), [text, setText] = useState(reply?.text ?? ""), [error, setError] = useState(null);
  const save = (e) => {
    e.preventDefault();
    const r = saveCannedReply(userId, { id: reply?.id, title, text });
    if (!r.ok) { setError(r); return; }
    bump(); toast("Canned reply saved.", "success"); onClose();
  };
  return (
    <Modal open onClose={onClose} id="canned-modal" title={reply ? "Change the reply" : "New canned reply"}
      footer={<><button type="button" className="ds-btn" onClick={onClose}>Cancel</button><button type="submit" form="canned-form" className="ds-btn ds-btn--primary">Save</button></>}>
      <form id="canned-form" className="ds-stack" noValidate onSubmit={save}>
        <Field id="canned-title" label="Name" required error={error?.field === "title" ? error.error : null}><Input id="canned-title" value={title} maxLength={60} onChange={(e) => { setTitle(e.target.value); setError(null); }} /></Field>
        <Field id="canned-text" label="Reply" required error={error?.field !== "title" ? error?.error : null}><TextArea id="canned-text" rows={4} maxLength={TEXT_MAX} value={text} onChange={(e) => { setText(e.target.value); setError(null); }} /></Field>
      </form>
    </Modal>
  );
}

function Settings() {
  const { userId } = useSession();
  const toast = useToast();
  const confirm = useConfirm();
  const s = useData(() => helpdeskSettings(), []);
  const [draft, setDraft] = useState(null), [error, setError] = useState(null), [canned, setCanned] = useState(null);
  const v = draft ?? s.dueDays;
  const save = (e) => {
    e.preventDefault();
    const r = setDueDays(userId, v);
    if (!r.ok) { setError(r); document.getElementById(`due-${HELPDESK_CATEGORIES.indexOf(r.field)}`)?.focus(); return; }
    setDraft(null); setError(null); bump(); toast("Due days saved.", "success");
  };
  const remove = async (c) => {
    if (!(await confirm({ message: `Remove the reply "${c.title}"?`, confirmLabel: "Remove", cancelLabel: "Keep it", danger: true }))) return;
    const r = removeCannedReply(userId, c.id);
    if (!r.ok) { toast(r.error, "danger"); return; }
    bump(); toast("Removed.", "success");
  };
  return (
    <div className="ox-two">
      <Card id="due-card" title="Answer due" meta="Working days, by category">
        <form className="ds-stack" noValidate onSubmit={save}>
          <div className="hd-due">{HELPDESK_CATEGORIES.map((c, i) => (
            <Field key={c} id={`due-${i}`} label={c} error={error?.field === c ? error.error : null}>
              <Input id={`due-${i}`} type="number" min={1} max={DUE_MAX} inputMode="numeric" value={String(v[c])} onChange={(e) => { setDraft({ ...v, [c]: e.target.value }); setError(null); }} />
            </Field>
          ))}</div>
          <p className="ds-hint">A change applies to new tickets and to tickets moved to another category.</p>
          <div><button type="submit" className="ds-btn" id="due-save" disabled={!draft || HELPDESK_CATEGORIES.every((c) => String(draft[c]) === String(s.dueDays[c]))}>Save</button></div>
        </form>
      </Card>
      <Card id="canned-card" title="Canned replies" meta={`${s.canned.length}`} actions={<button type="button" className="ds-btn ds-btn--sm" id="canned-new" onClick={() => setCanned({})}>New reply</button>}>
        {s.canned.length ? <ul className="ox-list">{s.canned.map((c) => (
          <li className="ox-row" key={c.id}><span className="ox-row__text"><strong>{c.title}</strong><small>{c.text}</small></span>
            <span className="ox-row__actions"><button type="button" className="ds-btn ds-btn--sm" aria-label={`Edit ${c.title}`} onClick={() => setCanned(c)}>Edit</button><button type="button" className="ds-btn ds-btn--sm" aria-label={`Remove ${c.title}`} onClick={() => remove(c)}>Remove</button></span></li>
        ))}</ul> : <p className="ds-hint">Short answers you use often, ready to drop into a reply.</p>}
      </Card>
      {canned && <CannedDialog reply={canned.id ? canned : null} onClose={() => setCanned(null)} />}
    </div>
  );
}

function Content() {
  const { userId } = useSession();
  const [tab, setTab] = useState(0);
  const d = useData(() => ({ s: queueSummary(userId), solved: deflectionCount(userId) }), [userId]);
  return (
    <>
      <PageHeader title="Helpdesk" subtitle="Questions from employees. Replies and internal notes are kept on each ticket." />
      <StatStrip label="Helpdesk now">
        <StatCard icon={ICON.open} tone={1} label="Unfinished" value={String(d.s.open)} />
        <StatCard icon={ICON.none} tone={2} label="Unassigned" value={String(d.s.unassigned)} to={`${pageUrl(HELPDESK_QUEUE)}?assignee=none`} />
        <StatCard icon={ICON.late} tone={3} label="Overdue" value={String(d.s.overdue)} to={`${pageUrl(HELPDESK_QUEUE)}?overdue=yes`} />
        <StatCard icon={ICON.star} tone={4} label="Satisfaction" value={d.s.rating === null ? "None" : `${d.s.rating} of 5`} />
        <StatCard icon={ICON.book} tone={1} label="Solved by articles" value={String(d.solved ?? 0)} />
      </StatStrip>
      <div className="hd-tabs"><Tabs pill active={tab} onChange={setTab} tabs={[{ label: "Queue" }, { label: "Settings" }]} /></div>
      {tab === 0 ? <Queue /> : <Settings />}
    </>
  );
}

export default function HelpdeskQueue() {
  return <OwnPage page={HELPDESK_QUEUE} title="Helpdesk" allowed={can("helpdesk:manage")}><Content /></OwnPage>;
}