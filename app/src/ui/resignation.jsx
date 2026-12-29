// OX1: the Resignation card on My requests: send one, see where it stands, withdraw it, and open your exit tasks. Data: data/exits.js.
import { localDayOf } from "../../../assets/js/data/day-text.js";   // QA-FIX 45: the local day, not the UTC one
import PolicyLink from "./PolicyLink.jsx";   // PL1: the policy link
import { useState } from "react";
import { Link } from "react-router-dom";
import { exitRequestsOf, requestExit, withdrawExit, mayWithdrawExit, proposedLastDay, noticeDaysFor, planOfRequest, getExitPlan, EXIT_REASONS, EXIT_STATUS } from "../../../assets/js/data/exits.js";
import { formatDay, nameOf } from "../../../assets/js/ui/leave-view.js";
import { Card, Pill } from "../components/Layout.jsx";
import { Kv } from "../components/Form.jsx";
import { useData, useSession } from "../data/hooks.js";
import { useToast } from "./Toast.jsx";
import { AskDialog } from "./it.jsx";
import { EXIT_PLAN, pageUrl } from "../routes.js";
import { settlementOfRequest } from "../../../assets/js/data/settlements.js";   // PY2
import { settlementUrl } from "../data/payNews.js";
import "../design/ox1.css";
import { StatusPill } from "../components/StatusPill.jsx";
import { NoticeLine } from "./exitft1.jsx";   // FT1

const TONE = { "waiting-manager": "info", "waiting-hr": "info", approved: "success", rejected: "danger", withdrawn: "", completed: "" };
const LAST = { rejected: "rejected", withdrawn: "withdrawn" };
// FIN (28): HR's answer to a withdrawal, from the whole history (never only its last entry): the latest decline or agreement after the
// person's last ask, with who, when and why; null when there is none
export function withdrawalOutcome(r) {
  if (!r?.history) return null;
  const asked = r.history.map((h) => h.what).lastIndexOf("withdrawal-asked");
  if (asked < 0) return null;
  const e = r.history.slice(asked + 1).find((h) => h.what === "withdrawal-declined" || (h.what === "withdrawn" && h.by !== r.userId));
  return e ? { declined: e.what === "withdrawal-declined", by: e.by, at: e.at, note: e.note ?? "" } : null;
}
export function ResignationCard() {
  const { userId } = useSession();
  const toast = useToast();
  const [ask, setAsk] = useState(null);   // null | "send" | "withdraw"
  const d = useData(() => { const r = exitRequestsOf(userId)[0] ?? null; const plan = r ? getExitPlan(userId, planOfRequest(r.id)) : null; return { r, fs: r ? settlementOfRequest(userId, r.id) : null, plan: plan?.status === "open" ? plan : null, day: proposedLastDay(userId), notice: noticeDaysFor(userId) }; }, [userId]);
  const r = d.r, live = r && ["waiting-manager", "waiting-hr", "approved"].includes(r.status), out = withdrawalOutcome(r), declined = out?.declined && live ? out : null;
  const why = r && LAST[r.status] ? r.history.filter((h) => h.what === LAST[r.status]).at(-1)?.note : "";
  return (
    <Card id="resignation" title="Resignation" actions={r ? <StatusPill value={r.status} id="resignation-status" keep label={declined && r.status === "approved" ? "Approved, withdrawal declined" : undefined}><Pill tone={TONE[r.status]} id="resignation-status">{declined && r.status === "approved" ? "Approved, withdrawal declined" : EXIT_STATUS[r.status]}</Pill></StatusPill> : null}>
      <div className="ds-stack">
        <PolicyLink policyKey="offboarding" />
        {r ? <Kv rows={[["Last working day", formatDay(r.lastDay, true)], r.lastDay !== r.askedLastDay && ["You asked for", formatDay(r.askedLastDay, true)], ["Reason", r.reason], why && ["Note", why], r.withdrawal && ["Withdrawal", "Waiting for HR"],
          declined && [`Withdrawal declined by ${nameOf(declined.by)}`, `${declined.note}${declined.at ? ` (${formatDay(localDayOf(declined.at), true)})` : ""}`],
          out && !out.declined && r.status === "withdrawn" && [`Withdrawal agreed by ${nameOf(out.by)}`, `${out.note || "Your resignation is withdrawn."}${out.at ? ` (${formatDay(localDayOf(out.at), true)})` : ""}`]]} />
          : <p className="ds-hint">Your manager approves it first, then HR.</p>}
        {live && <NoticeLine r={r} />}
        <div className="ox-row__actions">
          {d.plan && <Link className="ds-btn ds-btn--primary ds-btn--sm" id="my-exit-tasks" to={`${pageUrl(EXIT_PLAN)}?id=${d.plan.id}`}>Your exit tasks</Link>}
          {d.fs && <Link className="ds-btn ds-btn--sm" id="my-settlement" to={settlementUrl(d.fs.id)}>Your final settlement</Link>}
          {live && mayWithdrawExit(r) && <button type="button" className="ds-btn ds-btn--sm" id="resignation-withdraw" onClick={() => setAsk("withdraw")}>Withdraw</button>}
          {!live && <button type="button" className="ds-btn ds-btn--sm" id="resignation-new" onClick={() => setAsk("send")}>Submit a resignation</button>}
        </div>
      </div>
      {ask === "send" && (
        // FIN (D20): the last working day is not typed by the person: it is today plus the notice period, shown read only; HR may adjust it
        <AskDialog id="resign" title="Submit a resignation" desc="It goes to your manager, then HR. You can withdraw it until it is approved." submitLabel="Submit"
          intro={<div className="fin-lastday" id="resign-last-day"><Kv rows={[["Last working day", formatDay(d.day, true)]]} />
            <p className="ds-field__helper" id="resign-last-day-hint">{`Today plus your notice period of ${d.notice} days. HR may adjust it.`}</p></div>}
          fields={[{ name: "reason", label: "Reason", kind: "select", required: true, options: EXIT_REASONS.map((x) => [x, x]) },
            { name: "note", label: "Note", kind: "textarea", maxLength: 1000, hint: "Needed only when the reason is Other." }]}
          run={(v) => requestExit(userId, { ...v, lastDay: proposedLastDay(userId) })} onDone={() => toast("Sent to your manager.", "success")} onClose={() => setAsk(null)} />
      )}
      {ask === "withdraw" && (
        <AskDialog id="withdraw" title="Withdraw your resignation" desc={r.status === "approved" ? "It is already approved, so HR has to agree." : "It stops at once."} submitLabel={r.status === "approved" ? "Ask HR" : "Withdraw"}
          fields={[{ name: "note", label: "Note", kind: "textarea", maxLength: 1000, hint: "Optional." }]}
          run={(v) => withdrawExit(r.id, userId, v.note)} onDone={(x) => toast(x.asks ? "HR has been asked to agree." : "Resignation withdrawn.", "success")} onClose={() => setAsk(null)} />
      )}
    </Card>
  );
}