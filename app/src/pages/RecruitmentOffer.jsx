// One offer (RC1): /pages/recruitment/offer.html?id=OFR-n. Recruiters run it, Finance approves it by the candidate's number, the opening's hiring manager reads it
// without the pay. The letter is a normal issued letter (data/letters.js) kept for the candidate. data/rec-offers.js decides all of it.
import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { offerFor, offerPay, decideOffer, sendOffer, answerOffer, cancelOffer, issueOffer, OFFER_STATUS } from "../../../assets/js/data/rec-offers.js";
import { candidateFor, moveStage } from "../../../assets/js/data/rec-candidates.js";
import { getLetter, getTemplate } from "../../../assets/js/data/letters.js";
import { can } from "../../../assets/js/core/rbac.js";
import { formatDay, nameOf } from "../../../assets/js/ui/leave-view.js";
import OwnPage from "../ui/OwnPage.jsx";
import { PageHeader, Card } from "../components/Layout.jsx";
import { EmptyState } from "../components/Basics.jsx";
import { Field, Kv, Select } from "../components/Form.jsx";
import { useData, useSession } from "../data/hooks.js";
import { LetterDialog, usePrintLetter } from "../ui/corehr.jsx";
import { Decide, History, ReasonDialog, STATE_DOM, Steps, Tag, candidateUrl, dayTime, openingUrl, rupees, useDo } from "../ui/rec-parts.jsx";
import { OFFER, ONBOARDING, pageUrl } from "../routes.js";

const WORDS = { prepared: "Prepared", "approved-hr": "Approved by HR", approved: "Approved by Finance", rejected: "Not approved", sent: "Sent to the candidate", accepted: "Accepted", declined: "Declined", expired: "Expired", cancelled: "Cancelled", "letter-issued": "Letter issued" };
const FLOW = { "waiting-hr": 0, "waiting-finance": 1, ready: 2, sent: 3, accepted: 4, declined: 4, expired: 4 };
function steps(o) {
  const by = (what) => o.history.findLast((h) => h.what === what)?.by, at = FLOW[o.status] ?? -1, stopped = ["rejected", "cancelled"].includes(o.status);
  const facts = [["HR", "approved-hr"], ["Finance", "approved"], ["Ready", "approved"], ["Sent", "sent"], ["Answer", o.status]];
  return facts.map(([label, what], n) => {
    const who = by(what), done = n === 4 ? at === 4 : Boolean(who);
    return { label, who: done ? (n === 4 ? OFFER_STATUS[o.status] : n === 2 ? (o.readyOn ? formatDay(o.readyOn) : "") : nameOf(who)) : stopped ? "Not reached" : at === n ? "Waiting" : "Next", state: done ? "done" : stopped ? "stopped" : at === n ? "now" : "next" };
  });
}

function AnswerDialog({ o, onClose }) {
  const { userId } = useSession();
  const [answer, setAnswer] = useState("");
  const done = answer === "accepted" ? "Accepted. HR can now create the employee from Onboarding." : answer === "declined" ? "Declined." : "Expired.";
  return (
    <ReasonDialog id="answer" title={`${o.candidate}'s answer`} label={answer === "declined" ? "Why they declined" : "Note"} optional={answer !== "declined"} submit="Record it" act={(text) => answerOffer(userId, o.id, answer, text)} done={done} onClose={onClose}>
      <Field id="answer-kind" label="Answer" required><Select id="answer-kind" value={answer} placeholder="Choose" options={[["accepted", "Accepted"], ["declined", "Declined"], ["expired", "No answer in time (expired)"]]} onChange={(e) => setAnswer(e.target.value)} /></Field>
    </ReasonDialog>
  );
}

function Content() {
  const { userId } = useSession();
  const run = useDo();
  const [params] = useSearchParams();
  const id = params.get("id") ?? "";
  const d = useData(() => { const o = offerFor(userId, id); return { o, pay: o ? offerPay(userId, id) : null, letter: o?.letterId && o.relation === "all" ? getLetter(o.letterId) : null, c: o && o.relation === "all" ? candidateFor(userId, o.candidateId) : null }; }, [userId, id]);
  const [ask, setAsk] = useState(null), [view, setView] = useState(null), [printNode, print] = usePrintLetter();
  const o = d.o;
  if (!o) return <><PageHeader title="Offer" /><Card id="offer-none"><EmptyState title="Offer not found" text="It isn't one you can read, or the link is wrong." /></Card></>;
  const recruiter = o.relation === "all", live = ["waiting-hr", "waiting-finance", "ready", "sent"].includes(o.status);
  const stage = d.c?.applications.find((a) => a.requisitionId === o.requisitionId)?.stage;
  const issue = () => { const r = issueOffer(userId, o.id); if (run(r, "Letter issued.")) setView(r.letter); };
  return (
    <>
      <PageHeader title={`Offer for ${o.candidate}`} subtitle={`${o.id}, ${o.opening}`}
        actions={recruiter && <span className="rc-actions" id="offer-actions">
          {live && <button type="button" className="ds-btn" id="offer-cancel" onClick={() => setAsk("cancel")}>Cancel the offer</button>}
          {["ready", "sent", "accepted"].includes(o.status) && (d.letter ? <button type="button" className="ds-btn" id="offer-letter" onClick={() => setView(d.letter)}>View the letter</button> : <button type="button" className="ds-btn" id="offer-issue" onClick={issue}>Issue the letter</button>)}
          {o.status === "ready" && <button type="button" className="ds-btn ds-btn--primary" id="offer-send" onClick={() => run(sendOffer(userId, o.id), "Marked as sent.")}>Mark as sent</button>}
          {o.status === "sent" && <button type="button" className="ds-btn ds-btn--primary" id="offer-answer" onClick={() => setAsk("answer")}>Record the answer</button>}
          {o.status === "accepted" && stage === "offer" && <button type="button" className="ds-btn ds-btn--primary" id="offer-hired" onClick={() => run(moveStage(userId, o.candidateId, o.requisitionId, "hired"), `${o.candidate} is hired.`)}>Mark as hired</button>}
        </span>} />
      <div className="ds-stack">
        <Card id="offer-facts">
          <div className="rc-facts">
            <div className="rc-tags"><Tag dom={STATE_DOM[o.status]} id="offer-state" data-state={o.status}>{OFFER_STATUS[o.status]}</Tag>{o.late && <Tag dom="alert">Late</Tag>}</div>
            <Steps id="offer-steps" label="Where it is" steps={steps(o)} />
            {o.mayDecide && <Decide id="offer" what={o.id} act={(decision, text) => decideOffer(o.id, userId, decision, text)} />}
            {o.relation === "finance" && <p className="ds-hint">You see the candidate's number, not their name.</p>}
            <Kv id="offer-kv" rows={[["Designation", o.designation], ["Department", o.departmentName], ["Office", o.office], ["Joining date", formatDay(o.joiningDate, true)],
              d.pay && ["Yearly pay", <span key="p" id="offer-pay">{rupees(d.pay.ctc)}{d.pay.overBand && <> <Tag dom="alert">Over the budget</Tag></>}</span>], d.pay?.note && ["About the pay", d.pay.note],
              ["Letter", d.letter ? `${getTemplate(o.templateId)?.name ?? "Offer"}, ${d.letter.number}${d.letter.voidedAt ? " (voided)" : ""}` : getTemplate(o.templateId)?.name ?? "Not set"], ["Prepared by", o.preparedByName]]} />
            <p className="rc-actions">
              {o.relation !== "finance" && <Link className="ds-btn ds-btn--sm" to={candidateUrl(o.candidateId, o.requisitionId)}>Open the candidate</Link>}
              <Link className="ds-btn ds-btn--sm" to={openingUrl(o.requisitionId)}>Open the opening</Link>
              {o.status === "accepted" && recruiter && can("onboarding:manage") && <Link className="ds-btn ds-btn--sm" id="offer-joiner" to={pageUrl(ONBOARDING)}>Create the employee from Onboarding</Link>}
            </p>
            <details className="rc-earlier"><summary>What happened</summary><History id="offer-history" rows={o.history.map((h, i) => ({ key: i, words: WORDS[h.what] ?? h.what, meta: `${h.byName}, ${dayTime(h.at)}`, text: h.note }))} /></details>
          </div>
        </Card>
      </div>
      {ask === "cancel" && <ReasonDialog id="offer-cancel-d" title="Cancel the offer" label="Why" submit="Cancel the offer" danger act={(t) => cancelOffer(userId, o.id, t)} done="Offer cancelled." onClose={() => setAsk(null)} />}
      {ask === "answer" && <AnswerDialog o={o} onClose={() => setAsk(null)} />}
      {view && <LetterDialog letter={view} onClose={() => setView(null)} onPrint={(l) => print(l)} />}
      {printNode}
    </>
  );
}

export default function RecruitmentOffer() {
  return <OwnPage page={OFFER} title="Offer"><Content /></OwnPage>;
}