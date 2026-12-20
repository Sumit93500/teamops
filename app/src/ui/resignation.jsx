// OX1: the Resignation card on My requests: send one, see where it stands, withdraw it, and open your exit tasks. Data: data/exits.js.
import PolicyLink from "./PolicyLink.jsx";   // PL1: the policy link
import { useState } from "react";
import { Link } from "react-router-dom";
import { exitRequestsOf, requestExit, withdrawExit, mayWithdrawExit, proposedLastDay, noticeDaysFor, planOfRequest, getExitPlan, EXIT_REASONS, EXIT_STATUS } from "../../../assets/js/data/exits.js";
import { formatDay } from "../../../assets/js/ui/leave-view.js";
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
export function ResignationCard() {
  const { userId } = useSession();
  const toast = useToast();
  const [ask, setAsk] = useState(null);   // null | "send" | "withdraw"
  const d = useData(() => { const r = exitRequestsOf(userId)[0] ?? null; const plan = r ? getExitPlan(userId, planOfRequest(r.id)) : null; return { r, fs: r ? settlementOfRequest(userId, r.id) : null, plan: plan?.status === "open" ? plan : null, day: proposedLastDay(userId), notice: noticeDaysFor(userId) }; }, [userId]);
  const r = d.r, live = r && ["waiting-manager", "waiting-hr", "approved"].includes(r.status), declined = r?.history.at(-1)?.what === "withdrawal-declined" ? r.history.at(-1).note : "";
  const why = r && LAST[r.status] ? r.history.filter((h) => h.what === LAST[r.status]).at(-1)?.note : "";
  return (
    <Card id="resignation" title="Resignation" actions={r ? <StatusPill value={r.status} id="resignation-status" keep><Pill tone={TONE[r.status]} id="resignation-status">{EXIT_STATUS[r.status]}</Pill></StatusPill> : null}>
      <div className="ds-stack">
        <PolicyLink policyKey="offboarding" />
        {r ? <Kv rows={[["Last working day", formatDay(r.lastDay, true)], r.lastDay !== r.askedLastDay && ["You asked for", formatDay(r.askedLastDay, true)], ["Reason", r.reason], why && ["Note", why], r.withdrawal && ["Withdrawal", "Waiting for HR"], declined && ["Withdrawal declined", declined]]} />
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
        <AskDialog id="resign" title="Submit a resignation" desc="It goes to your manager, then HR. You can withdraw it until it is approved." submitLabel="Submit"
          fields={[{ name: "reason", label: "Reason", kind: "select", required: true, options: EXIT_REASONS.map((x) => [x, x]) },
            { name: "lastDay", label: "Last working day", kind: "date", required: true, value: d.day, hint: `Your notice period is ${d.notice} days. HR may set another day.` },
            { name: "note", label: "Note", kind: "textarea", maxLength: 1000, hint: "Needed only when the reason is Other." }]}
          run={(v) => requestExit(userId, v)} onDone={() => toast("Sent to your manager.", "success")} onClose={() => setAsk(null)} />
      )}
      {ask === "withdraw" && (
        <AskDialog id="withdraw" title="Withdraw your resignation" desc={r.status === "approved" ? "It is already approved, so HR has to agree." : "It stops at once."} submitLabel={r.status === "approved" ? "Ask HR" : "Withdraw"}
          fields={[{ name: "note", label: "Note", kind: "textarea", maxLength: 1000, hint: "Optional." }]}
          run={(v) => withdrawExit(r.id, userId, v.note)} onDone={(x) => toast(x.asks ? "HR has been asked to agree." : "Resignation withdrawn.", "success")} onClose={() => setAsk(null)} />
      )}
    </Card>
  );
}