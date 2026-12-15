// One opening (RC1): /pages/recruitment/opening.html?id=RQ-n. Its facts and where the approval is, for whoever may read it (the requester, recruiters, Finance,
// its approvers); under it, for the hiring manager and recruiters, the candidates as a board or a table. Children of Recruitment or My openings.
import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { isRecruiter, isHiringManager } from "../../../assets/js/data/rec-store.js";
import { requisitionFor, sendRequisition, deleteDraft, decideRequisition, holdRequisition, resumeRequisition, closeRequisition, mayRunOpening, REASONS, REQUISITION_STATUS } from "../../../assets/js/data/rec-requisitions.js";
import { candidatesFor } from "../../../assets/js/data/rec-candidates.js";
import { formatDay, nameOf } from "../../../assets/js/ui/leave-view.js";
import OwnPage from "../ui/OwnPage.jsx";
import { PageHeader, Card } from "../components/Layout.jsx";
import { EmptyState } from "../components/Basics.jsx";
import { Segmented } from "../components/Controls.jsx";
import { Kv } from "../components/Form.jsx";
import { useConfirm } from "../components/Confirm.jsx";
import { useData, useSession } from "../data/hooks.js";
import { Board } from "../ui/rec-board.jsx";
import { CandidateDialog, CandidateTable } from "../ui/rec-candidates.jsx";
import { OpeningDialog, ageDom } from "../ui/rec-openings.jsx";
import { Decide, History, ReasonDialog, STATE_DOM, Steps, Tag, dayTime, plural, rupees, useDo } from "../ui/rec-parts.jsx";
import { MY_OPENINGS, OPENING, RECRUITMENT, pageUrl } from "../routes.js";

const WORDS = { created: "Draft made", changed: "Changed", sent: "Sent for approval", "approved-manager": "Approved by the manager", "approved-hr": "Approved by HR", approved: "Approved by Finance: the opening is open", rejected: "Rejected", held: "Put on hold", resumed: "Opened again", closed: "Closed" };
function route(r) {
  const at = ["waiting-manager", "waiting-hr", "waiting-finance"].indexOf(r.status), by = (what) => r.history.findLast((h) => h.what === what)?.by;
  const done = ["approved-manager", "approved-hr", "approved"].map(by), stopped = r.status === "rejected" || (r.status === "closed" && !r.approvedOn);
  const last = r.history.findLast((h) => h.what === "rejected");
  // nobody above the requester: HR decided the first step too
  return [["Manager", 0], ["HR", 1], ["Finance", 2]].map(([label, n]) => {
    if (done[n]) return { label, who: nameOf(done[n]), state: "done" };
    if (done[n + 1]) return { label, who: "Nobody above: HR decided", state: "done" };
    if (at === n) return { label, who: r.withWhom ? `With ${r.withWhom}` : "", state: "now" };
    if (stopped) return { label, who: last && !done.slice(n).some(Boolean) && (n === 0 || done[n - 1]) ? `Rejected by ${nameOf(last.by)}` : "Not reached", state: "stopped" };
    return { label, who: "Next", state: "next" };
  });
}

function Candidates({ r }) {
  const { userId } = useSession();
  const recruiter = isRecruiter(userId);
  const [view, setView] = useState("board"), [adding, setAdding] = useState(false);
  const list = useData(() => candidatesFor(userId, { requisitionId: r.id }), [userId, r.id]);
  return (
    <section className="ds-stack" id="opening-candidates" aria-label="Candidates">
      <div className="rc-bar2">
        <h2 className="perf-h2">{plural(list.length, "candidate")}</h2>
        <span className="rc-actions">
          <Segmented label="Show as" value={view} onChange={setView} options={[{ value: "board", label: "Board" }, { value: "table", label: "Table" }]} />
          {recruiter && r.state === "approved" && <button type="button" className="ds-btn ds-btn--primary" id="opening-add" onClick={() => setAdding(true)}>Add a candidate</button>}
        </span>
      </div>
      {!list.length ? <Card><EmptyState title="Nobody has applied yet" text={recruiter ? "Add a candidate to start." : "Recruiters add candidates here, and colleagues can refer someone."} /></Card>
        : view === "board" ? <Board requisitionId={r.id} candidates={list} mayMove={recruiter} /> : <Card><CandidateTable rows={list} requisitionId={r.id} /></Card>}
      {adding && <CandidateDialog requisitionId={r.id} onClose={() => setAdding(false)} />}
    </section>
  );
}

function Content() {
  const { userId } = useSession();
  const navigate = useNavigate(), confirm = useConfirm(), run = useDo();
  const [params] = useSearchParams();
  const id = params.get("id") ?? "";
  const r = useData(() => requisitionFor(userId, id), [userId, id]);
  const [ask, setAsk] = useState(null);   // "hold" | "resume" | "close" | "edit"
  if (!r) return <><PageHeader title="Opening" /><Card id="opening-none"><EmptyState title="Opening not found" text="It isn't one you can read, or the link is wrong." /></Card></>;
  const own = r.hiringManagerId === userId, runs = mayRunOpening(userId, r), sees = isRecruiter(userId) || isHiringManager(userId, r.id), draft = r.status === "draft";
  const remove = async () => {
    if (!(await confirm({ message: "Delete this draft?", confirmLabel: "Delete", danger: true }))) return;
    if (run(deleteDraft(userId, r.id), "Draft deleted.")) navigate(pageUrl(own ? MY_OPENINGS : RECRUITMENT));
  };
  return (
    <>
      <PageHeader title={r.designation} subtitle={`${r.id}, ${r.departmentName}, ${r.office}`}
        actions={<span className="rc-actions" id="opening-actions">
          {draft && own && <><button type="button" className="ds-btn" id="opening-delete" onClick={remove}>Delete</button><button type="button" className="ds-btn" id="opening-edit" onClick={() => setAsk("edit")}>Change</button><button type="button" className="ds-btn ds-btn--primary" id="opening-send" onClick={() => run(sendRequisition(userId, r.id), "Sent for approval.")}>Send for approval</button></>}
          {runs && r.status === "approved" && r.state === "approved" && <button type="button" className="ds-btn" id="opening-hold" onClick={() => setAsk("hold")}>Put on hold</button>}
          {runs && r.status === "on-hold" && <button type="button" className="ds-btn" id="opening-resume" onClick={() => setAsk("resume")}>Open again</button>}
          {runs && !draft && !["closed", "rejected"].includes(r.status) && <button type="button" className="ds-btn" id="opening-close" onClick={() => setAsk("close")}>Close</button>}
        </span>} />
      <div className="ds-stack">
        <Card id="opening-facts">
          <div className="rc-facts">
            <div className="rc-tags"><Tag dom={STATE_DOM[r.state]} id="opening-state" data-state={r.state}>{REQUISITION_STATUS[r.state]}</Tag>{r.approvedOn && <Tag dom="approvals">{`${r.hires} of ${r.headcount} hired`}</Tag>}{r.state === "approved" && <Tag dom={ageDom(r.ageDays)}>{r.ageDays ? `Open ${plural(r.ageDays, "day")}` : "Opened today"}</Tag>}</div>
            {!draft && <Steps id="opening-steps" label="Approval" steps={route(r)} />}
            {r.mayDecide && <Decide id="opening" what={r.id} act={(decision, text) => decideRequisition(r.id, userId, decision, text)} />}
            <Kv id="opening-kv" rows={[
              ["Hiring manager", r.hiringManager], ["How many", String(r.headcount)], ["Employment type", r.employmentType], r.level && ["Level", r.level],
              ["Reason", r.reason === "replacement" ? `Replacing ${r.replaces}` : REASONS[r.reason]], ["Start by", formatDay(r.startDate, true)], r.approvedOn && ["Opened", formatDay(r.approvedOn, true)],
              ["Budget for the yearly pay", r.budget ? `${rupees(r.budget.min)} to ${rupees(r.budget.max)}` : "Not set", { muted: !r.budget }]]} />
            {r.skills.length > 0 && <ul className="rc-skills" aria-label="Skills">{r.skills.map((s) => <li key={s}>{s}</li>)}</ul>}
            <details className="rc-earlier" open={draft || r.mayDecide}><summary>Job description</summary><p className="rc-words">{r.description}</p></details>
            <details className="rc-earlier"><summary>What happened</summary>
              <History id="opening-history" rows={r.history.map((h, i) => ({ key: i, words: WORDS[h.what] ?? h.what, meta: `${nameOf(h.by)}, ${dayTime(h.at)}`, text: h.note }))} />
            </details>
          </div>
        </Card>
        {sees && r.approvedOn && <Candidates r={r} />}
      </div>
      {ask === "edit" && <OpeningDialog draft={r} onClose={() => setAsk(null)} />}
      {ask === "hold" && <ReasonDialog id="op-hold" title="Put this opening on hold" desc="Candidates stay where they are; nobody new can be added." label="Why" submit="Put on hold" act={(t) => holdRequisition(userId, r.id, t)} done="On hold." onClose={() => setAsk(null)} />}
      {ask === "resume" && <ReasonDialog id="op-resume" title="Open it again" label="Note" optional submit="Open again" act={(t) => resumeRequisition(userId, r.id, t)} done="Open again." onClose={() => setAsk(null)} />}
      {ask === "close" && <ReasonDialog id="op-close" title="Close this opening" desc="It can't be opened again. Its candidates stay on record." label="Why" submit="Close it" danger act={(t) => closeRequisition(userId, r.id, t)} done="Closed." onClose={() => setAsk(null)} />}
    </>
  );
}

export default function RecruitmentOpening() {
  return <OwnPage page={OPENING} title="Opening"><Content /></OwnPage>;
}