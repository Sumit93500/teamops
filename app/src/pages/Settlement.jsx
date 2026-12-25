// PY2: one final settlement, the app's own page at /pages/payroll/settlement.html?id=FS-n. HR and Finance see it with its steps, its notes and what they may do; the person sees their own once it
// is approved, without the notes (data/settlements.js settlementFor). Print or save as PDF prints the statement alone. docs/payroll-payment-settlement.md
import { TallyButton } from "../ui/tally.jsx";   // TL1
import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { settlementFor, sendSettlement, decideSettlement, waiveNotice, confirmNotice } from "../../../assets/js/data/settlements.js";
import OwnPage from "../ui/OwnPage.jsx";
import { PageHeader, Card } from "../components/Layout.jsx";
import { EmptyState } from "../components/Basics.jsx";
import { useConfirm } from "../components/Confirm.jsx";
import { useData, useSession } from "../data/hooks.js";
import { Decide, History, ReasonDialog, Steps, Tag, useDo, dayTime, rupees } from "../ui/rec-parts.jsx";
import { Statement, SettlementTag } from "../ui/settlement.jsx";
import { paymentUrl } from "../data/payNews.js";
import { can } from "../../../assets/js/core/rbac.js";
import { EXIT_PLAN, SETTLEMENT, pageUrl } from "../routes.js";

const WHAT = { built: "Built", sent: "Sent for approval", "approved-hr": "Approved by HR", approved: "Approved by Finance", rejected: "Not approved", paid: "Paid", "notice-waived": "Notice waived", "notice-charged": "Notice charged again",
  "notice-confirmed": "Notice line confirmed", "notice-unconfirmed": "Notice confirmation taken back" };   // RT3
const ORDER = ["draft", "waiting-hr", "waiting-finance", "approved", "paid"];
function steps(s) {
  const last = (what) => s.history.filter((h) => h.what === what).at(-1), by = (what) => (last(what) ? `${last(what).byName}, ${dayTime(last(what).at)}` : "");
  const now = ORDER.indexOf(s.status), rows = [["Built", `${s.preparedByName}`, 0], ["HR", by("approved-hr") || "Decides first", 1], ["Finance", by("approved") || "Decides second", 2], ["Payment", by("paid") || "In a bank file", 3]];
  if (s.status === "rejected") { const no = last("rejected"), at = last("approved-hr") ? 2 : 1; return rows.map(([label, who, n]) => ({ label, who: n === at ? `Not approved: ${no.byName}` : who, state: n < at ? "done" : n === at ? "stopped" : "next" })); }
  return rows.map(([label, who, n]) => ({ label, who, state: n < now || s.status === "paid" ? "done" : n === now ? "now" : "next" }));
}

function Manage({ s }) {
  const { userId } = useSession();
  const run = useDo(), confirm = useConfirm(), [waiving, setWaiving] = useState(false);
  const send = async () => { if (await confirm({ message: `Send ${s.id} for approval?\n${rupees(s.statement.net)} to ${s.name}. HR decides first, then Finance.`, confirmLabel: "Send for approval" })) run(sendSettlement(userId, s.id), "Sent to HR."); };
  const ready = s.problems.length === 0;
  return (
    <div className="ds-stack fs-noprint">
      <Card id="settlement-steps-card" title="Where it stands" actions={<span className="rc-tags"><SettlementTag status={s.status} />{s.late && <Tag dom="alert">Late</Tag>}</span>}>
        <div className="ds-stack">
          <Steps id="settlement-steps" label="Steps" steps={steps(s)} />
          {!ready && <div className="rc-warn" id="settlement-problems" data-dom="leave"><p>{s.status === "draft" ? "It can't be sent yet:" : "It can't be approved yet:"}</p><ul>{s.problems.map((p) => <li key={p}>{p}</li>)}</ul></div>}
          {s.waiver && <p className="pi-advice" id="settlement-waiver" data-dom="approvals">{`Notice waived by ${s.waiver.byName}: ${s.waiver.reason}`}</p>}
          {s.mayConfirmNotice && <p className="pi-advice" id="settlement-notice-proposed" data-dom="leave">The notice line is proposed: confirm it, or waive the notice, before it is sent.</p>}
          {s.noticeConfirmed && !s.mayConfirmNotice && s.status === "draft" && <p className="pi-advice" id="settlement-notice-confirmed" data-dom="approvals">{`Notice line confirmed by ${s.noticeConfirmed.byName}`}</p>}
          {s.status === "rejected" && <p className="ds-hint">Build it again from the exit plan or Payroll inputs.</p>}
          <div className="rc-actions">
            {s.mayDecide && <Decide id="settlement" what={s.id} act={(decision, text) => decideSettlement(s.id, userId, decision, text)} />}
            {s.maySend && <button type="button" className="ds-btn ds-btn--primary" id="settlement-send" disabled={!ready} aria-describedby={ready ? undefined : "settlement-problems"} onClick={send}>Send for approval</button>}
            {s.mayConfirmNotice && <button type="button" className="ds-btn" id="notice-confirm" onClick={() => run(confirmNotice(userId, s.id, true), "The notice line is confirmed.")}>Confirm the notice line</button>}
            {s.mayWaive && !s.waiver && <button type="button" className="ds-btn" id="notice-waive" onClick={() => setWaiving(true)}>Waive the notice</button>}
            {s.mayWaive && s.waiver && <button type="button" className="ds-btn" id="notice-charge" onClick={() => run(waiveNotice(userId, s.id, false), "The notice is charged again.")}>Charge the notice again</button>}
            {s.status === "approved" && can("payroll:create") && s.statement.net > 0 && <Link className="ds-btn ds-btn--primary" id="settlement-pay" to={paymentUrl(s.month)}>Open Payment</Link>}
            {can("exit:manage") && <Link className="ds-btn" id="settlement-plan" to={`${pageUrl(EXIT_PLAN)}?id=${s.exitPlanId}`}>Open the exit plan</Link>}
          </div>
        </div>
      </Card>
      {waiving && <ReasonDialog id="waive" title="Waive the notice" desc="The days not served aren't taken from the settlement." label="Why" submit="Waive it" act={(text) => waiveNotice(userId, s.id, true, text)} done="The notice is waived." onClose={() => setWaiving(false)} />}
    </div>
  );
}

function Content() {
  const { userId } = useSession(), [params] = useSearchParams(), id = params.get("id") ?? "";
  const s = useData(() => settlementFor(userId, id), [userId, id]);
  if (!s) return <><PageHeader title="Final settlement" /><EmptyState title="This settlement isn't yours to see." text="HR and Finance can open one, and the person it is for once it is approved." /></>;
  if (!s.statement) return <><PageHeader title={`Final settlement: ${s.name}`} /><EmptyState title="Nothing to work out" text="There is no pay on file for their last month." /></>;
  return (
    <div className="fs-page">
      <PageHeader title={s.own ? "Your final settlement" : `Final settlement: ${s.name}`} subtitle={s.status === "draft" ? "A draft: worked out from today's records" : undefined}
        actions={<>{s.own && <SettlementTag status={s.status} />}{!s.own && <TallyButton kind="settlement" reference={s.id} className="ds-btn" blocked={["approved", "paid"].includes(s.status) ? "" : "Only an approved settlement can be exported to Tally."} />}<button type="button" className="ds-btn" id="settlement-pdf" onClick={async (e) => { const b = e.currentTarget; b.disabled = true; try { const { sheetPdf } = await import("../ui/sheetPdf.js"); await sheetPdf(document.getElementById("settlement"), { name: `settlement-${s.id}`, title: `Final settlement ${s.id}`, actorId: userId }); } finally { b.disabled = false; } }}>Download PDF</button>{/* RT4b: one A4 page (ui/sheetPdf.js) */}<button type="button" className="ds-btn" id="settlement-print" onClick={() => window.print()}>Print or save as PDF</button></>} />
      <div className="ds-stack">
        {!s.own && <Manage s={s} />}
        <Statement s={s} />
        {!s.own && <Card id="settlement-history" title="History" className="fs-noprint"><History id="settlement-log" rows={s.history.map((h, i) => ({ key: i, words: WHAT[h.what] ?? h.what, meta: `${h.byName}, ${dayTime(h.at)}`, text: h.note }))} /></Card>}
      </div>
    </div>
  );
}
export default function Settlement() {
  return <OwnPage page={SETTLEMENT} title="Final settlement"><Content /></OwnPage>;
}