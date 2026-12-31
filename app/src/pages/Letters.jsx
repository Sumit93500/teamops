// Letters (CH1): the app's own page at /pages/users/letters.html, in the sidebar's People group (letters:issue or letters:manage: HR; the
// Admin). Issue a letter (a person and a template, the filled preview, what is missing listed before issuing, then Print or Save as PDF);
// the letters issued (View, Print, Void with a reason: a letter is a record, never edited or deleted); the templates (letters:manage: add,
// edit, turn off; plain text with placeholders, an unknown or pay placeholder and HTML refused); and HR's rules that live with this
// work: the reminder rules (reminders:manage) and how far back a job change may be dated (users:edit). data/letters.js,
// data/reminders.js and data/employment-history.js decide everything; every change is audited.
import { useEffect, useState } from "react";
import { getAllUsers } from "../../../assets/js/data/store.js";
import { letterTemplates, issuedLetters, ensureDefaultTemplates, saveTemplate, setTemplateActive, templateProblem, placeholdersIn, previewLetter, issueLetter, voidLetter,
  mayManageLetters, mayIssueLetters, mayOpenLetters, LETTER_KINDS, PLACEHOLDERS } from "../../../assets/js/data/letters.js";
import { reminderRules, setReminderRules, ruleFieldExists, mayManageReminders, REMINDER_RULES, WINDOW, DAYS_MAX } from "../../../assets/js/data/reminders.js";
import { backDays, setBackDays, mayRecordJobChange, BACK_DAYS_MAX } from "../../../assets/js/data/employment-history.js";
import { nameOf } from "../../../assets/js/ui/leave-view.js";
import { letterPerson } from "../../../assets/js/data/letters.js";   // RC1: a candidate's offer letter has no employee
import { useData, useSession } from "../data/hooks.js";
import { bump } from "../data/bus.js";
import { LETTERS } from "../routes.js";
import OwnPage from "../ui/OwnPage.jsx";
import { PageHeader, Card, Pill } from "../components/Layout.jsx";
import { Field, Input, Select, TextArea, Switch } from "../components/Form.jsx";
import Table from "../components/Table.jsx";
import Modal from "../components/Modal.jsx";
import { useToast } from "../ui/Toast.jsx";
import { LetterPaper, LetterDialog, usePrintLetter } from "../ui/corehr.jsx";
import "../design/corehr.css";
import { EmptyLine } from "../components/EmptyState.jsx";   // POLISH-2 (H3)

const issuedOn = (iso) => new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

// ---------- a template ----------
function TemplateForm({ template, onDone }) {
  const { userId } = useSession();
  const toast = useToast();
  const [f, setF] = useState(template ? { name: template.name, kind: template.kind, body: template.body } : { name: "", kind: "other", body: "" });
  const [error, setError] = useState(null);
  const set = (k) => (e) => { setF({ ...f, [k]: e.target.value }); setError(null); };
  const err = (k) => (error?.field === k ? error.error : null);
  // as typed: the placeholders it names that aren't known (or would carry pay), shown at once; saving is blocked until they are gone
  const live = placeholdersIn(f.body);
  const bad = [...live.pay, ...live.unknown];
  const braces = (xs) => xs.map((x) => `{{${x}}}`).join(", ");
  const badWords = [live.pay.length && `Pay can't go in a letter yet: ${braces(live.pay)}.`, live.unknown.length && `Unknown placeholder${live.unknown.length > 1 ? "s" : ""}: ${braces(live.unknown)}.`].filter(Boolean).join(" ");
  const insert = (name) => {
    const el = document.getElementById("tpl-body");
    const at = el?.selectionStart ?? f.body.length;
    const body = `${f.body.slice(0, at)}{{${name}}}${f.body.slice(el?.selectionEnd ?? at)}`;
    setF({ ...f, body });
    setError(null);
    window.setTimeout(() => { el?.focus(); el?.setSelectionRange(at + name.length + 4, at + name.length + 4); });
  };
  const save = (e) => {
    e.preventDefault();
    const r = saveTemplate(userId, { ...(template ? { id: template.id } : {}), ...f });
    if (!r.ok) { setError(r); document.getElementById(`tpl-${r.field ?? "body"}`)?.focus(); return; }
    bump();
    toast(template ? "Template saved." : "Template added.", "success");
    onDone();
  };
  return (
    <form id="tpl-form" className="ch-form" noValidate onSubmit={save}>
      <div className="ch-row">
        <Field id="tpl-name" label="Name" required error={err("name")}><Input id="tpl-name" value={f.name} maxLength={80} onChange={set("name")} error={err("name")} /></Field>
        <Field id="tpl-kind" label="Kind" required error={err("kind")}><Select id="tpl-kind" options={Object.entries(LETTER_KINDS)} value={f.kind} onChange={set("kind")} error={err("kind")} /></Field>
      </div>
      <div className="ch-chips" role="group" aria-label="Insert a placeholder">
        {Object.entries(PLACEHOLDERS).map(([k, label]) => <button key={k} type="button" className="ch-chip" data-placeholder={k} title={label} onClick={() => insert(k)}>{`{{${k}}}`}</button>)}
      </div>
      <Field id="tpl-body" label="Letter" required error={err("body") ?? (bad.length ? badWords : null)}
        hint="Plain text, line breaks kept. No HTML. Placeholders in double braces are filled from the person's record when the letter is issued.">
        <TextArea id="tpl-body" rows={12} value={f.body} onChange={set("body")} error={err("body") ?? (bad.length ? "bad" : null)} hint="Plain text, line breaks kept." />
      </Field>
    </form>
  );
}

// ---------- issuing ----------
function IssueForm({ onIssued }) {
  const { userId } = useSession();
  const toast = useToast();
  const people = getAllUsers().slice().sort((a, b) => a.name.localeCompare(b.name));
  const templates = letterTemplates({ activeOnly: true });
  const [f, setF] = useState({ userId: "", templateId: templates[0]?.id ?? "", note: "" });
  const [error, setError] = useState(null);
  const set = (k) => (e) => { setF({ ...f, [k]: e.target.value }); setError(null); };
  const p = f.userId && f.templateId ? previewLetter(userId, f.userId, f.templateId) : null;
  const issue = (e) => {
    e.preventDefault();
    const r = issueLetter(userId, f.userId, f.templateId, f.note);
    if (!r.ok) { setError(r); return; }
    bump();
    toast(`Issued ${r.record.number}.`, "success");
    onIssued(r.record);
  };
  return (
    <form id="issue-form" className="ch-form" noValidate onSubmit={issue}>
      <div className="ch-row">
        <Field id="issue-person" label="Person" required error={error?.field === "person" ? error.error : null}>
          <Select id="issue-person" placeholder="Choose a person" options={people.map((u) => [u.id, `${u.name} (${u.id})${u.status === "inactive" ? ", left" : ""}`])} value={f.userId} onChange={set("userId")} />
        </Field>
        <Field id="issue-template" label="Template" required error={error?.field === "template" ? error.error : null}>
          <Select id="issue-template" options={templates.map((t) => [t.id, t.name])} value={f.templateId} onChange={set("templateId")} />
        </Field>
      </div>
      {p && !p.ok && <p className="form-error" role="alert" id="issue-problem">{p.error}</p>}
      {p?.ok && p.missing.length > 0 && (
        <div className="ch-missing" role="alert" id="issue-missing">
          <strong>Missing before it can be issued:</strong>
          <ul>{p.missing.map((m) => <li key={m} data-missing={m}>{PLACEHOLDERS[m]}</li>)}</ul>
          <span>Fill these in on the person's record first. A letter is never issued with a blank.</span>
        </div>
      )}
      {p?.ok && <div className="ch-preview" id="issue-preview"><span className="ch-preview__label">Preview</span><LetterPaper letter={{ id: "preview", number: "Number given on issue", text: p.text }} /></div>}
      {!p && <p className="ds-hint" id="issue-hint">Choose a person and a template to see the letter filled in.</p>}
      <Field id="issue-note" label="Note (optional)" hint="Kept with the letter, not printed."><Input id="issue-note" maxLength={200} value={f.note} onChange={set("note")} /></Field>
      {error && !["person", "template"].includes(error.field) && <p className="form-error" role="alert" id="issue-error">{error.error}</p>}
    </form>
  );
}

function VoidForm({ letter, onDone }) {
  const { userId } = useSession();
  const toast = useToast();
  const [reason, setReason] = useState("");
  const [error, setError] = useState(null);
  const save = (e) => {
    e.preventDefault();
    const r = voidLetter(userId, letter.id, reason);
    if (!r.ok) { setError(r.error); document.getElementById("void-reason")?.focus(); return; }
    bump();
    toast(`${letter.number} voided.`, "success");
    onDone();
  };
  return (
    <form id="void-form" className="ch-form" noValidate onSubmit={save}>
      <p className="ds-hint">{`${letter.templateName} for ${letterPerson(letter)}. It stays on record, marked voided; nothing is deleted.`}</p>
      <Field id="void-reason" label="Why it is voided" required error={error}><TextArea id="void-reason" rows={3} maxLength={200} value={reason} onChange={(e) => { setReason(e.target.value); setError(null); }} error={error} /></Field>
    </form>
  );
}

// ---------- HR's rules ----------
function ReminderRulesCard() {
  const { userId } = useSession();
  const toast = useToast();
  const rules = useData(() => reminderRules(), []);
  const [draft, setDraft] = useState(null);
  const now = draft ?? rules;
  const [error, setError] = useState(null);
  const set = (k, part) => (v) => { setDraft({ ...now, [k]: { ...now[k], ...part(v) } }); setError(null); };
  const changed = draft && JSON.stringify(draft) !== JSON.stringify(rules);
  const save = (e) => {
    e.preventDefault();
    const r = setReminderRules(userId, Object.fromEntries(Object.entries(now).map(([k, v]) => [k, REMINDER_RULES[k].days ? { on: v.on, days: Number(v.days) } : { on: v.on }])));
    if (!r.ok) { setError(r); return; }
    setDraft(null);
    bump();
    toast("Reminder rules saved.", "success");
  };
  return (
    <Card id="reminder-rules" title="Reminder rules" meta="Who and when">
      <form id="rules-form" noValidate onSubmit={save}>
        <ul className="ch-rules">
          {Object.entries(REMINDER_RULES).map(([k, def]) => {
            const exists = ruleFieldExists(k);
            return (
              <li key={k} data-rule={k} data-skipped={exists ? undefined : ""}>
                <Switch id={`rule-${k}`} label={def.label} checked={Boolean(now[k].on)} onChange={set(k, (v) => ({ on: v }))} describedBy={`rule-${k}-note`} />
                {def.days && (
                  <span className="ch-rules__days">
                    <label htmlFor={`rule-${k}-days`}>Days before</label>
                    <Input id={`rule-${k}-days`} type="number" min={0} max={DAYS_MAX} inputMode="numeric" value={String(now[k].days)} onChange={(e) => set(k, (v) => ({ days: v }))(e.target.value)}
                      error={error?.field === k ? error.error : null} />
                  </span>
                )}
                <small id={`rule-${k}-note`} className={exists ? "ch-rules__note" : "ch-rules__note ch-rules__note--skip"}>
                  {exists ? (def.days ? `From the ${def.fieldWords}. A manager sees their own team's ${k === "probationEnding" ? "probation" : k === "contractEnding" ? "contract" : "confirmation"} reminders${k === "confirmationDue" ? " only through HR" : " too"}.` : `From the ${def.fieldWords}, ${WINDOW} days ahead. HR and the Admin only.`)
                    : `Skipped: the employee record has no ${def.fieldWords} yet, so this rule can't remind anyone.`}
                </small>
              </li>
            );
          })}
        </ul>
        {error && <p className="form-error" role="alert" id="rules-error">{error.error}</p>}
        <div className="te-actions ch-end"><button type="submit" className="ds-btn ds-btn--primary" id="rules-save" disabled={!changed}>Save rules</button></div>
      </form>
    </Card>
  );
}

function JobRulesCard() {
  const { userId } = useSession();
  const toast = useToast();
  const now = useData(() => backDays(), []);
  const [v, setV] = useState(null);
  const [error, setError] = useState(null);
  const save = (e) => {
    e.preventDefault();
    const r = setBackDays(userId, Number(v ?? now));
    if (!r.ok) { setError(r.error); return; }
    setV(null);
    bump();
    toast("Saved.", "success");
  };
  return (
    <Card id="job-rules" title="Job changes" meta="Back-dating">
      <form id="job-rules-form" className="ch-inline" noValidate onSubmit={save}>
        <Field id="job-back" label="A change may be dated up to (days back)" error={error}>
          <Input id="job-back" type="number" min={0} max={BACK_DAYS_MAX} inputMode="numeric" value={String(v ?? now)} onChange={(e) => { setV(e.target.value); setError(null); }} error={error} hint="below" />
        </Field>
        <button type="submit" className="ds-btn" id="job-back-save" disabled={v === null || Number(v) === now}>Save</button>
      </form>
      <p className="ds-field__helper" id="job-back-hint">{`Never before the person joined. 0 to ${BACK_DAYS_MAX}.`}</p>
    </Card>
  );
}

// ---------- the page ----------
function Content() {
  const { userId } = useSession();
  const toast = useToast();
  useEffect(() => { if (ensureDefaultTemplates(userId)) bump(); }, [userId]);   // the five defaults, written on HR's first visit (never over anything stored)
  const d = useData(() => ({ templates: letterTemplates(), letters: issuedLetters(userId) ?? [], manage: mayManageLetters(userId), issue: mayIssueLetters(userId), rules: mayManageReminders(userId), job: mayRecordJobChange(userId) }), [userId]);
  const [open, setOpen] = useState(null);   // { kind: "template" | "issue" | "void" | "view", template?, letter? }
  const [printNode, print] = usePrintLetter();
  const close = () => setOpen(null);
  const toggle = (t) => { const r = setTemplateActive(userId, t.id, !t.active); if (!r.ok) { toast(r.error, "danger"); return; } bump(); toast(r.record.active ? `${t.name} turned back on.` : `${t.name} turned off.`, "success"); };
  const letterCols = [
    { key: "number", label: "Letter", render: (l) => <span className="te-cell"><strong>{l.number}</strong><small>{l.templateName}</small></span> },
    { key: "person", label: "Person", render: (l) => (l.candidateId ? `${letterPerson(l)} (candidate)` : nameOf(l.userId)) },
    { key: "issued", label: "Issued", render: (l) => <span className="te-cell"><span>{issuedOn(l.issuedAt)}</span><small>{`by ${nameOf(l.issuedBy)}`}</small></span> },
    { key: "status", label: "Status", render: (l) => (l.voidedAt ? <Pill tone="danger" title={l.voidReason}>Voided</Pill> : <Pill tone="success">Issued</Pill>) },
    { key: "actions", label: "Actions", actions: true, render: (l) => (
      <span className="te-actions">
        <button type="button" className="ds-btn ds-btn--ghost ds-btn--sm" data-view={l.id} onClick={() => setOpen({ kind: "view", letter: l })}>View</button>
        <button type="button" className="ds-btn ds-btn--sm" data-print={l.id} onClick={() => print(l)}>Print</button>
        {d.issue && !l.voidedAt && <button type="button" className="ds-btn ds-btn--ghost ds-btn--sm ch-danger" data-void={l.id} onClick={() => setOpen({ kind: "void", letter: l })}>Void</button>}
      </span>) },
  ];
  const tplCols = [
    { key: "name", label: "Template", render: (t) => <span className="te-cell"><strong>{t.name}</strong><small>{t.setBy ? `Changed by ${nameOf(t.setBy)}, ${issuedOn(t.setAt)}` : "Default"}</small></span> },
    { key: "kind", label: "Kind", render: (t) => LETTER_KINDS[t.kind] },
    { key: "uses", label: "Fills in", render: (t) => <span className="ch-uses">{placeholdersIn(t.body).used.map((p) => PLACEHOLDERS[p]).join(", ") || "Nothing"}</span> },
    { key: "status", label: "Status", render: (t) => (t.active ? <Pill tone="success">On</Pill> : <Pill>Off</Pill>) },
    { key: "actions", label: "Actions", actions: true, render: (t) => d.manage && (
      <span className="te-actions">
        <button type="button" className="ds-btn ds-btn--ghost ds-btn--sm" data-edit={t.id} onClick={() => setOpen({ kind: "template", template: t })}>Edit</button>
        <button type="button" className="ds-btn ds-btn--ghost ds-btn--sm" data-toggle={t.id} onClick={() => toggle(t)}>{t.active ? "Turn off" : "Turn on"}</button>
      </span>) },
  ];
  const TITLES = { template: open?.template ? `Edit ${open.template.name}` : "New template", issue: "Issue a letter", void: `Void ${open?.letter?.number ?? ""}` };
  const FORMS = { template: "tpl-form", issue: "issue-form", void: "void-form" };
  const SAVE = { template: "Save template", issue: "Issue", void: "Void letter" };
  const broken = d.templates.filter((t) => templateProblem(t));
  return (
    <>
      <PageHeader title="Letters" subtitle="Issue letters from templates; every letter is kept as issued"
        actions={<span className="te-actions">
          {d.manage && <button type="button" className="ds-btn" id="tpl-new" onClick={() => setOpen({ kind: "template" })}>New template</button>}
          {d.issue && <button type="button" className="ds-btn ds-btn--primary" id="letter-issue" onClick={() => setOpen({ kind: "issue" })}>Issue a letter</button>}
        </span>} />
      <div className="ds-stack">
        <Card id="letters-issued" title="Letters issued" meta={d.letters.length ? String(d.letters.length) : "None yet"}>
          {d.letters.length ? <Table bare columns={letterCols} rows={d.letters} rowKey={(l) => l.id} tableId="letters-table" />
            : <EmptyLine className="ds-hint" id="letters-none">No letters issued yet. Issue a letter: choose a person and a template, check the preview, then print it or save it as a PDF.</EmptyLine>}
        </Card>
        <Card id="letter-templates" title="Templates" meta={`${d.templates.filter((t) => t.active).length} on`}>
          <Table bare columns={tplCols} rows={d.templates} rowKey={(t) => t.id} tableId="templates-table" />
          {broken.length > 0 && <p className="form-error" role="alert">{`${broken.map((t) => t.name).join(", ")} can't be used until fixed.`}</p>}
        </Card>
        {(d.rules || d.job) && (
          <div className="ch-two">
            {d.rules && <ReminderRulesCard />}
            {d.job && <JobRulesCard />}
          </div>
        )}
      </div>
      <Modal open={Boolean(open && open.kind !== "view")} onClose={close} id="letters-modal" size={open?.kind === "void" ? "" : "lg"} title={open && open.kind !== "view" ? TITLES[open.kind] : ""}
        footer={open && open.kind !== "view" ? <><button type="button" className="ds-btn" onClick={close}>Cancel</button><button type="submit" form={FORMS[open.kind]} className={`ds-btn ${open.kind === "void" ? "ds-btn--danger" : "ds-btn--primary"}`} id="letters-save">{SAVE[open.kind]}</button></> : null}>
        {open?.kind === "template" && <TemplateForm template={open.template} onDone={close} />}
        {open?.kind === "issue" && <IssueForm onIssued={(l) => setOpen({ kind: "view", letter: l })} />}
        {open?.kind === "void" && <VoidForm letter={open.letter} onDone={close} />}
      </Modal>
      {open?.kind === "view" && <LetterDialog letter={open.letter} onClose={close} onPrint={(l) => print(l)} />}
      {printNode}
    </>
  );
}

export default function Letters() {
  const { userId } = useSession();
  return <OwnPage page={LETTERS} title="Letters" allowed={mayOpenLetters(userId)}><Content /></OwnPage>;
}