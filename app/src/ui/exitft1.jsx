// FT1: asset recovery and the notice on an exit (docs/onboarding-exit-documents.md). The exit plan's Asset recovery card (the leaver's assets as
// the register says now: Returned, Not returned, Damaged, Lost; IT or HR records each, HR waives with a reason; the exit can't complete until
// each is returned or waived), its Notice card (the countdown, the shortfall, HR's waiver or buyout), the line on the person's own Resignation
// card, the countdown in the Exit list and the notice days by grade. data/exit-recovery.js and data/exit-notice.js decide who may see and do
// what; nothing here filters.
import { localDayOf } from "../../../assets/js/data/day-text.js";   // QA-FIX 45: the local day, not the UTC one
import { useState } from "react";
import { recoveryFor, markAsset, waiveAsset, RECOVERY_STATE } from "../../../assets/js/data/exit-recovery.js";
import { mayDeduct, deductRecovery } from "../../../assets/js/data/exit-recovery-pay.js";
import { noticeFor, noticeOf, gradeNoticeFor, gradeNoticeList, setGradeNotice, recordNoticeAction, cancelNoticeAction, mayManageNotice, NOTICE_ACTION, NOTICE_GRADE_MAX } from "../../../assets/js/data/exit-notice.js";
import { todayLocal } from "../../../assets/js/data/approvers.js";
import { formatDay, nameOf } from "../../../assets/js/ui/leave-view.js";
import { Card, Pill } from "../components/Layout.jsx";
import { Field, Input } from "../components/Form.jsx";
import { useConfirm } from "../components/Confirm.jsx";
import { useData, useSession } from "../data/hooks.js";
import { AskDialog } from "./it.jsx";
import { useDo, rupees, plural } from "./rec-parts.jsx";
import "../design/ft1.css";
import { EmptyLine } from "../components/EmptyState.jsx";   // POLISH-2 (H3)

const STATE_TONE = { returned: "success", "not-returned": "warning", damaged: "danger", lost: "danger" };
const reasonField = { name: "reason", label: "Why", kind: "textarea", required: true, maxLength: 300, hint: "5 to 300 characters. Kept with the record; the audit log notes only that a reason was given." };

// ---------- asset recovery (the exit plan) ----------
export function RecoveryCard({ plan }) {
  const { userId } = useSession();
  const run = useDo(), confirm = useConfirm();
  const [ask, setAsk] = useState(null);   // { kind: "mark" | "waive", row }
  const d = useData(() => ({ rec: recoveryFor(userId, plan.id), deduct: mayDeduct(userId) }), [userId, plan.id, plan.status]);
  const rec = d.rec;
  if (!rec) return null;
  const open = rec.open;
  const states = (row) => (row.inRegister === "issued" ? ["returned", "damaged", "lost", ...(row.state === "lost" ? ["not-returned"] : [])].filter((s) => s !== row.state || s === "lost")
    : row.state === "damaged" ? ["returned", "damaged"] : ["damaged"]);
  const deduct = async (row) => {
    if (!(await confirm({ message: `Add ${rupees(row.amount)} for ${row.tag} as a one-time deduction in the next open month? Finance approves it like any other item.`, confirmLabel: "Add the deduction" }))) return;
    run(deductRecovery(userId, plan.id, row.assetId), "Added as a one-time deduction, waiting for approval.");
  };
  return (
    <Card id="exit-recovery" title="Asset recovery" meta={rec.rows.length ? `${rec.rows.length - rec.pending} of ${rec.rows.length} settled` : undefined}>
      <div className="ds-stack">
        {!rec.rows.length ? <p className="ds-hint" id="recovery-none">{`The asset register shows nothing issued to ${nameOf(rec.userId)}.`}</p> : (
          <ul className="ft1-rows" id="recovery-rows">
            {rec.rows.map((row) => (
              <li key={row.assetId} className="ft1-row" data-asset={row.assetId} data-state={row.state} data-settled={row.settled ? "1" : "0"}>
                <div className="ft1-row__what">
                  <span><strong>{row.tag}</strong>{` ${row.name}`}</span>
                  <span className="ox-pills"><Pill tone={STATE_TONE[row.state]} data-recovery-state={row.state}>{RECOVERY_STATE[row.state]}</Pill>{row.waived && <Pill tone="info" data-waived="1">Waived</Pill>}{row.itemId && <Pill tone="info">{`Deduction ${row.itemId}`}</Pill>}</span>
                  <small>{[row.on && `${row.state === "lost" ? "Marked" : "Back"} ${formatDay(row.on, true)}${row.byName ? ` by ${row.byName}` : ""}`,
                    row.amount ? `${rupees(row.amount)} to recover` : "", row.note, row.waived && `Waived by ${row.waived.byName}: ${row.waived.reason}`].filter(Boolean).join(" · ") || (row.issuedOn ? `Issued ${formatDay(row.issuedOn, true)}` : "")}</small>
                </div>
                {open && (
                  <div className="ft1-row__acts">
                    {rec.mayMark && <button type="button" className="ds-btn ds-btn--sm" data-mark={row.assetId} aria-label={`Record ${row.tag}`} onClick={() => setAsk({ kind: "mark", row })}>Record</button>}
                    {rec.mayWaive && !row.waived && row.state !== "returned" && <button type="button" className="ds-btn ds-btn--ghost ds-btn--sm" data-waive={row.assetId} aria-label={`Waive ${row.tag}`} onClick={() => setAsk({ kind: "waive", row })}>Waive</button>}
                    {rec.mayWaive && row.waived && <button type="button" className="ds-btn ds-btn--ghost ds-btn--sm" data-unwaive={row.assetId} onClick={() => run(waiveAsset(userId, plan.id, row.assetId, false), "The waiver is taken back.")}>Take the waiver back</button>}
                    {d.deduct && ["damaged", "lost"].includes(row.state) && row.amount > 0 && !row.itemId && <button type="button" className="ds-btn ds-btn--ghost ds-btn--sm" data-deduct={row.assetId} onClick={() => deduct(row)}>Add as a deduction</button>}
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
        {rec.toRecover > 0 && <p className="ds-hint" id="recovery-amount">{`To recover for damaged or lost assets: ${rupees(rec.toRecover)}. A note for the final settlement: it isn't taken from pay unless it is added as a one-time deduction.`}</p>}
        <p className={`ft1-gate ${rec.pending ? "ds-note ds-note--warning" : "ds-hint"}`} id="recovery-gate" role="status">{rec.pending ? `${plural(rec.pending, "asset")} still to settle: the exit can't be completed until each is returned or HR waives it.` : rec.rows.length ? "Every asset is returned or waived." : "Nothing to recover."}</p>
        {rec.mayMark && !rec.mayReturn && <p className="ds-hint">A return or damage is recorded in the asset register by someone who issues assets (IT).</p>}
      </div>
      {ask?.kind === "mark" && (
        <AskDialog id="recovery-mark" title={`Record ${ask.row.tag}`} desc={ask.row.name} submitLabel="Save"
          fields={[{ name: "state", label: "What happened", kind: "select", required: true, options: states(ask.row).map((s) => [s, s === "not-returned" ? "Not returned (found, still with them)" : RECOVERY_STATE[s]]), value: states(ask.row)[0] },
            { name: "date", label: "Date", kind: "date", required: true, value: todayLocal() },
            { name: "amount", label: "Amount to recover (₹)", hint: "Only for Damaged or Lost. A note for the final settlement.", maxLength: 9, alias: ["amount"] },
            { name: "note", label: "Note", kind: "textarea", maxLength: 300 }]}
          run={(v) => markAsset(userId, plan.id, ask.row.assetId, v.state, v)} onDone={() => run({ ok: true }, "Recorded.")} onClose={() => setAsk(null)} />
      )}
      {ask?.kind === "waive" && (
        <AskDialog id="recovery-waive" title={`Waive ${ask.row.tag}`} desc="The exit can then complete without it coming back. Audited." submitLabel="Waive it"
          fields={[reasonField]} run={(v) => waiveAsset(userId, plan.id, ask.row.assetId, true, v.reason)} onDone={() => run({ ok: true }, "Waived.")} onClose={() => setAsk(null)} />
      )}
    </Card>
  );
}

// ---------- the notice ----------
const NoticeKv = ({ n, grade }) => (
  <dl className="ft1-kv" id="notice-kv">
    <div><dt>Notice period</dt><dd data-field="notice-days">{n.noticeDays === null ? "Not set" : plural(n.noticeDays, "day")}</dd></div>
    {grade && <div><dt>Grade</dt><dd data-field="notice-grade">{`${grade.gradeLabel}: ${plural(grade.days, "day")}`}</dd></div>}
    <div><dt>Last working day</dt><dd data-field="notice-last-day">{formatDay(n.lastDay, true)}</dd></div>
    <div><dt>Served</dt><dd data-field="notice-served">{plural(n.served, "day")}</dd></div>
    <div><dt>Short</dt><dd data-field="notice-short">{n.short ? plural(n.short, "day") : "None"}</dd></div>
  </dl>
);
const Countdown = ({ n, id = "notice-countdown" }) => (n.daysLeft === null ? null : (
  <p className="ft1-count" id={id} data-days-left={n.daysLeft}>{n.daysLeft > 0 ? <><b>{n.daysLeft}</b><span>{n.daysLeft === 1 ? "day to the last working day" : "days to the last working day"}</span></> : <span>{n.words}</span>}</p>
));
const actionWords = (a) => `${a.label}: ${plural(a.days, "day")}, by ${a.byName} on ${formatDay(localDayOf(a.at), true)}`;

// the exit plan (HR running it, and the leaver); HR records a waiver or buyout of the shortfall
export function NoticeCard({ plan }) {
  const { userId } = useSession();
  const run = useDo(), confirm = useConfirm();
  const [ask, setAsk] = useState(false);
  const d = useData(() => ({ n: noticeFor(plan.requestId), grade: gradeNoticeFor(plan.userId), may: mayManageNotice(userId) && userId !== plan.userId }), [userId, plan.requestId, plan.userId]);
  const n = d.n;
  if (!n || !(plan.runs || plan.userId === userId)) return null;
  const take = async () => {
    if (!(await confirm({ message: `Take back the ${n.action.label.toLowerCase()} notice?`, confirmLabel: "Take it back", danger: true }))) return;
    run(cancelNoticeAction(userId, n.requestId), "Taken back.");
  };
  const live = n.daysLeft !== null && plan.status === "open";
  return (
    <Card id="exit-notice" title="Notice period" meta={n.action ? n.action.label : n.short ? `${plural(n.short, "day")} short` : "Served in full"}>
      <div className="ds-stack">
        <Countdown n={n} />
        <NoticeKv n={n} grade={d.grade} />
        {n.action && <p className="ds-hint" id="notice-action" data-kind={n.action.kind}>{`${actionWords(n.action)}.${plan.runs ? ` Why: ${n.action.reason}` : ""}`}</p>}
        {d.may && live && (
          <div className="ox-row__actions">
            {!n.action && n.short > 0 && <button type="button" className="ds-btn ds-btn--sm" id="notice-act" onClick={() => setAsk(true)}>Waive or buy out</button>}
            {n.action && <button type="button" className="ds-btn ds-btn--ghost ds-btn--sm" id="notice-undo" onClick={take}>Take it back</button>}
          </div>
        )}
      </div>
      {ask && (
        <AskDialog id="notice-action" title="Waive or buy out the notice" desc={`${plural(n.short, "day")} of the ${plural(n.noticeDays, "day")} notice aren't served. Audited.`} submitLabel="Record it"
          fields={[{ name: "kind", label: "What", kind: "select", required: true, options: Object.entries(NOTICE_ACTION).map(([k, w]) => [k, k === "waiver" ? `${w}: the days are let go` : `${w}: they pay for the days`]), value: "waiver" },
            { name: "days", label: "Days it covers", required: true, value: String(n.short), hint: `1 to ${n.short}.`, maxLength: 3 }, reasonField]}
          run={(v) => recordNoticeAction(userId, n.requestId, v.kind, v)} onDone={() => run({ ok: true }, "Recorded.")} onClose={() => setAsk(false)} />
      )}
    </Card>
  );
}

// the person's own Resignation card: the countdown and their notice, read only
export function NoticeLine({ r }) {
  const n = useData(() => (r ? noticeOf(r) : null), [r?.id, r?.status, r?.lastDay]);
  if (!n || n.daysLeft === null) return null;
  return (
    <div className="ds-stack" id="my-notice">
      <Countdown n={n} id="my-notice-countdown" />
      <p className="ds-hint" id="my-notice-words">{[n.noticeDays !== null && `Notice period ${plural(n.noticeDays, "day")}`, n.short ? `${plural(n.short, "day")} short` : "served in full", n.action && actionWords(n.action)].filter(Boolean).join(" · ")}</p>
    </div>
  );
}

// the Exit list's Last day cell
export const NoticeCell = ({ r }) => {
  const n = noticeOf(r);
  return n?.daysLeft === null || !n ? null : <small className="ds-hint ft1-cell" data-days-left={n.daysLeft}>{n.words}{n.action ? ` · ${n.action.label}` : n.short ? ` · ${n.short} short` : ""}</small>;
};

// the settlement card on the exit plan: HR's waiver or buyout, so the statement can follow it
export function NoticeNote({ plan }) {
  const n = useData(() => noticeFor(plan.requestId), [plan.requestId]);
  if (!n?.action) return null;
  return <p className="ds-hint" id="statement-notice-action">{`Notice ${n.action.label.toLowerCase()}: ${plural(n.action.days, "day")} of ${plural(n.short, "day")} short. ${n.action.kind === "waiver" ? "Waive the notice on the statement too, so those days aren't charged." : "The statement charges the days not served."}`}</p>;
}

// the Exit page: notice days by grade (MD1's grades); empty = the employment type's
export function GradeNoticeCard() {
  const { userId } = useSession();
  const run = useDo();
  const list = useData(() => gradeNoticeList(userId), [userId]);
  const [draft, setDraft] = useState({});
  const [error, setError] = useState(null);
  if (!list) return null;
  const changed = list.filter((g) => Object.hasOwn(draft, g.gradeId) && String(draft[g.gradeId]).trim() !== String(g.days ?? ""));
  const save = (e) => {
    e.preventDefault();
    for (const g of changed) {
      const r = setGradeNotice(userId, g.gradeId, String(draft[g.gradeId]).trim());
      if (!r.ok) { setError({ id: g.gradeId, text: r.error }); document.getElementById(`grade-notice-${g.gradeId}`)?.focus(); return; }
    }
    setDraft({}); setError(null);
    run({ ok: true }, "Notice period by grade saved.");
  };
  return (
    <Card id="grade-notice-card" title="Notice period by grade" meta="Days">
      <form className="ds-stack" noValidate onSubmit={save}>
        {list.length ? (
          <div className="ft1-grades">
            {list.map((g) => (
              <Field key={g.gradeId} id={`grade-notice-${g.gradeId}`} label={`${g.label} (${g.code})`} error={error?.id === g.gradeId ? error.text : null}>
                <Input id={`grade-notice-${g.gradeId}`} inputMode="numeric" maxLength={3} placeholder="Type's" value={Object.hasOwn(draft, g.gradeId) ? draft[g.gradeId] : String(g.days ?? "")} error={error?.id === g.gradeId ? error.text : null}
                  onChange={(e) => { setDraft({ ...draft, [g.gradeId]: e.target.value }); setError(null); }} />
              </Field>
            ))}
          </div>
        ) : <EmptyLine className="ds-hint" to="/pages/system/master-data.html" linkText="Master data">No grades yet. Add them in Master data.</EmptyLine>}
        <p className="ds-hint">{`0 to ${NOTICE_GRADE_MAX} days. A grade's days win over the employment type's for a new resignation; leave it empty to use the type's.`}</p>
        {list.length > 0 && <div><button type="submit" className="ds-btn" id="grade-notice-save" disabled={!changed.length}>Save</button></div>}
      </form>
    </Card>
  );
}