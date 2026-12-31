// One exit plan (OX1): /pages/people/exit-plan.html?id=XP-n. HR sees every clearance, the exit interview, the final settlement record and Complete
// exit; IT, Finance, the manager and the person only the tasks they own (data/exits.js getExitPlan).
import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { getExitPlan, setExitTask, getInterview, saveInterview, settlementDraft, saveSettlement, completeExit, completeExitProblem, exitLetterChoices, EXIT_REASONS, RATINGS, PLAN_STATUS } from "../../../assets/js/data/exits.js";
import { previewLetter, PLACEHOLDERS } from "../../../assets/js/data/letters.js";
import { todayLocal } from "../../../assets/js/data/approvers.js";
import { formatDay, nameOf } from "../../../assets/js/ui/leave-view.js";
import OwnPage from "../ui/OwnPage.jsx";
import { PageHeader, Card, Pill } from "../components/Layout.jsx";
import { EmptyState } from "../components/Basics.jsx";
import { Field, Select, TextArea, Kv } from "../components/Form.jsx";
import Modal from "../components/Modal.jsx";
import { useConfirm } from "../components/Confirm.jsx";
import { useData, useSession } from "../data/hooks.js";
import { bump } from "../data/bus.js";
import { useToast } from "../ui/Toast.jsx";
import { AskDialog } from "../ui/it.jsx";
import { rupees } from "../ui/payroll.jsx";
import { Progress, TaskGroups } from "../ui/checklists.jsx";
import { PlanSettlement } from "../ui/settlement.jsx";   // PY2
import { settlementOfPlan, SETTLEMENT_STATUS } from "../../../assets/js/data/settlements.js";
import { EXIT_PLAN } from "../routes.js";
import { RecoveryCard, NoticeCard } from "../ui/exitft1.jsx";   // FT1
import { EmptyLine } from "../components/EmptyState.jsx";   // POLISH-2 (H3)

function InterviewForm({ plan, saved, onDone }) {
  const { userId } = useSession();
  const toast = useToast();
  const [f, setF] = useState(() => saved ?? { reason: "", ratings: {}, comments: "" });
  const [error, setError] = useState(null);
  const err = (k) => (error?.field === k ? error.error : null);
  const save = (e) => {
    e.preventDefault();
    const r = saveInterview(userId, plan.id, f);
    if (!r.ok) { setError(r); const el = document.getElementById(`interview-${r.field}`); (el?.matches("fieldset") ? el.querySelector("input") : el)?.focus(); return; }
    bump();
    toast("Exit interview saved. Only HR and the Admin can read it.", "success");
    onDone();
  };
  return (
    <form id="interview-form" className="ds-stack" noValidate onSubmit={save}>
      <Field id="interview-reason" label="Why they are leaving" required error={err("reason")}>
        <Select id="interview-reason" placeholder="Choose the reason" value={f.reason} error={err("reason")} options={EXIT_REASONS.map((x) => [x, x])} onChange={(e) => { setF({ ...f, reason: e.target.value }); setError(null); }} />
      </Field>
      <p className="ds-hint">Ratings: 1 is poor, 5 is very good.</p>
      {Object.entries(RATINGS).map(([k, label]) => (
        <fieldset className="ox-rating" key={k} id={`interview-rating-${k}`} aria-describedby={err(`rating-${k}`) ? `interview-rating-${k}-error` : undefined}>
          <legend>{label}</legend>
          <span className="ox-rating__row">
            {[1, 2, 3, 4, 5].map((n) => (
              <label key={n} className="ox-rating__opt"><input type="radio" name={`rating-${k}`} value={n} checked={f.ratings[k] === n} onChange={() => { setF({ ...f, ratings: { ...f.ratings, [k]: n } }); setError(null); }} /><span>{n}</span></label>
            ))}
          </span>
          {err(`rating-${k}`) && <span className="form-error" role="alert" id={`interview-rating-${k}-error`}>{err(`rating-${k}`)}</span>}
        </fieldset>
      ))}
      <Field id="interview-comments" label="Comments" error={err("comments")}><TextArea id="interview-comments" rows={4} maxLength={1000} value={f.comments} error={err("comments")} onChange={(e) => { setF({ ...f, comments: e.target.value }); setError(null); }} /></Field>
      {error && !error.field && <p className="form-error" role="alert">{error.error}</p>}
    </form>
  );
}

function CompleteCard({ p }) {
  const { userId } = useSession();
  const toast = useToast();
  const confirm = useConfirm();
  const d = useData(() => ({ problem: completeExitProblem(userId, p.id), letters: exitLetterChoices(), fs: settlementOfPlan(userId, p.id) }), [userId, p.id]);
  const [letters, setLetters] = useState([]);
  const later = p.baseDate > todayLocal();
  // what their record still lacks for the chosen letters (the last working day is filled in by completing)
  const lacks = useData(() => [...new Set(letters.flatMap((t) => { const x = previewLetter(userId, p.userId, t); return x.ok ? x.missing.filter((m) => m !== "lastWorkingDay") : []; }))], [userId, p.userId, letters.join()]);
  if (p.status !== "open") {
    return (
      <Card id="exit-complete" title="Complete exit" meta={PLAN_STATUS[p.status]}>
        <p className="ds-hint" id="exit-closed">{p.status === "scheduled" ? `Every required task is done. ${nameOf(p.userId)} becomes inactive on ${formatDay(p.baseDate, true)}, when OfficeOS is next opened, and the chosen letters are issued then.`
          : p.status === "complete" ? `${nameOf(p.userId)} is inactive from ${formatDay(p.baseDate, true)}. ${p.lettersIssued.length ? `Letters issued: ${p.lettersIssued.join(", ")}.` : "No letter was issued with it."}` : "The resignation was withdrawn, so this plan was cancelled."}</p>
      </Card>
    );
  }
  const go = async () => {
    const what = later ? `Their last working day is ${formatDay(p.baseDate, true)}: they stay active until then.` : "They become inactive now and can't sign in. Nothing is deleted.";
    if (!(await confirm({ message: `Complete ${nameOf(p.userId)}'s exit?\n${what}`, confirmLabel: "Complete exit", danger: true }))) return;
    const r = completeExit(userId, p.id, { letters });
    if (!r.ok) { toast(r.error, "danger"); return; }
    bump();
    toast(r.scheduled ? "Set: the exit closes on the last working day." : "Exit complete.", "success");
    if (r.lettersRefused?.length) toast(`A letter wasn't issued: ${r.lettersRefused.join(" ")} Issue it on the Letters page.`, "danger");
  };
  return (
    <Card id="exit-complete" title="Complete exit">
      <div className="ds-stack">
        <fieldset className="ox-checks"><legend>Letters to issue with it</legend>
          {d.letters.map((t) => <label key={t.id}><input type="checkbox" checked={letters.includes(t.id)} onChange={(e) => setLetters(e.target.checked ? [...letters, t.id] : letters.filter((x) => x !== t.id))} /> {t.name}</label>)}
          {!d.letters.length && <EmptyLine className="ds-hint">No relieving or experience letter template is on.</EmptyLine>}
        </fieldset>
        {lacks.length > 0 && <p className="ds-note ds-note--warning" role="status" id="exit-letter-missing">{`Their record has no ${lacks.map((m) => PLACEHOLDERS[m].toLowerCase()).join(", ")}, so the letter can't be issued. Add it on their record first.`}</p>}
        {d.fs && d.fs.status !== "paid" && <p className="ds-hint" id="exit-settlement-state">{`The settlement is ${SETTLEMENT_STATUS[d.fs.status].toLowerCase()}. The exit can be completed without it.`}</p>}{/* PY2 */}
        {d.problem && <p className="ds-hint" id="exit-why-not">{d.problem.error}</p>}
        <div><button type="button" className="ds-btn ds-btn--primary" id="exit-complete-go" disabled={Boolean(d.problem)} aria-describedby={d.problem ? "exit-why-not" : undefined} onClick={go}>Complete exit</button></div>
      </div>
    </Card>
  );
}

function Content() {
  const { userId } = useSession();
  const toast = useToast();
  const [params] = useSearchParams();
  const id = params.get("id") ?? "";
  const [open, setOpen] = useState(null);   // null | "interview" | "settlement"
  const d = useData(() => { const p = getExitPlan(userId, id); return { p, interview: p?.runs ? getInterview(userId, id) : null, draft: p?.runs ? settlementDraft(userId, id) : null }; }, [userId, id]);
  const p = d.p;
  if (!p) return <><PageHeader title="Exit plan" /><EmptyState title="This plan isn't yours to see." text="Only HR and the people with a task in it can open an exit plan." /></>;
  const special = (t) => {
    if (t.state !== "open" || !p.runs || p.status !== "open" || !["interview", "settlement"].includes(t.kind)) return null;
    return <button type="button" className="ds-btn ds-btn--sm" data-record={t.kind} onClick={() => setOpen(t.kind)}>{t.kind === "interview" ? "Record interview" : "Record settlement"}</button>;
  };
  const s = p.settlement, from = s ?? d.draft, close = () => setOpen(null);
  const num = (name, label, value, hint) => ({ name, label, required: true, value: String(value ?? ""), hint });
  return (
    <>
      <PageHeader title={p.userId === userId ? "Your exit" : `Exit: ${nameOf(p.userId)}`} subtitle={`Last working day ${formatDay(p.baseDate, true)}`}
        actions={<Pill tone={p.status === "complete" ? "success" : p.status === "cancelled" ? "" : "info"} id="plan-status">{PLAN_STATUS[p.status]}</Pill>} />
      <div className="ds-stack">
        <Card id="plan-tasks" title={p.runs ? "Clearances and tasks" : "Your tasks"}>
          <Progress plan={p} />
          <TaskGroups plan={p} kind="exit" extra={special} readOnly={p.status !== "open"} act={(t, what, note) => setExitTask(userId, p.id, t.id, what, note)} />
        </Card>
        <RecoveryCard plan={p} />{/* FT1 */}
        <NoticeCard plan={p} />
        {p.runs && (
          <div className="ox-two">
            <Card id="exit-interview" title="Exit interview" meta="HR and the Admin only" actions={d.interview && p.status === "open" ? <button type="button" className="ds-btn ds-btn--ghost ds-btn--sm" onClick={() => setOpen("interview")}>Edit</button> : null}>
              {d.interview ? <Kv id="interview-kv" rows={[["Reason", d.interview.reason], ...Object.entries(RATINGS).map(([k, label]) => [label, `${d.interview.ratings[k]} of 5`]), d.interview.comments && ["Comments", d.interview.comments]]} /> : <p className="ds-hint">Not recorded.</p>}
            </Card>
            <Card id="exit-settlement" title="Settlement record" meta="What the statement is worked out from" actions={s && p.status === "open" ? <button type="button" className="ds-btn ds-btn--ghost ds-btn--sm" onClick={() => setOpen("settlement")}>Edit</button> : null}>
              {s ? <Kv id="settlement-kv" rows={[["Last working day", formatDay(s.lastDay, true)], ["Notice served", `${s.noticeServed} days`], ["Leave balance", `${s.leaveDays} days`], ["Advances to recover", rupees(s.advancesDue)], s.note && ["Note", s.note]]} /> : <p className="ds-hint">Not recorded.</p>}
            </Card>
          </div>
        )}
        {p.runs && <PlanSettlement plan={p} />}{/* PY2 */}
        {p.runs && <CompleteCard p={p} />}
      </div>
      {open === "interview" && (
        <Modal open onClose={close} id="interview-modal" size="lg" title={`Exit interview: ${nameOf(p.userId)}`} desc="Only HR and the Admin can read this." footer={<><button type="button" className="ds-btn" onClick={close}>Cancel</button><button type="submit" form="interview-form" className="ds-btn ds-btn--primary" id="interview-save">Save interview</button></>}>
          <InterviewForm plan={p} saved={d.interview} onDone={close} />
        </Modal>
      )}
      {open === "settlement" && (
        <AskDialog id="settlement" title="Final settlement record" desc="Filled in from today's records: check each figure. The settlement statement works the money out from it." submitLabel="Save record"
          fields={[num("noticeServed", "Notice served (days)", from.noticeServed, d.draft.noticeDays != null ? `The notice period is ${d.draft.noticeDays} days.` : undefined), num("leaveDays", "Leave balance (days)", from.leaveDays), num("advancesDue", "Advances to recover (₹)", from.advancesDue),
            { name: "note", label: "Note", kind: "textarea", maxLength: 1000, value: from.note }]}
          run={(v) => saveSettlement(userId, p.id, v)} onDone={() => toast("Settlement record saved.", "success")} onClose={close} />
      )}
    </>
  );
}
export default function ExitPlan() {
  return <OwnPage page={EXIT_PLAN} title="Exit plan"><Content /></OwnPage>;
}