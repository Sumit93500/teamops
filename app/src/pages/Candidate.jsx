// One candidate (RC1): /pages/recruitment/candidate.html?id=CN-n (&opening=RQ-n: the application to start on). Recruiters see all of it, the opening's hiring
// manager their own opening's part, an interviewer the card, the resume and their own interviews (data/rec-candidates.js candidateFor, data/rec-interviews.js).
import { EmptyLine } from "../components/EmptyState.jsx";   // POLISH-2 (H3)
import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { candidateFor, SOURCES } from "../../../assets/js/data/rec-candidates.js";
import { interviewsOf } from "../../../assets/js/data/rec-interviews.js";
import { offersFor } from "../../../assets/js/data/rec-offers.js";
import { stageLabel } from "../../../assets/js/data/rec-settings.js";
import { formatDay, nameOf } from "../../../assets/js/ui/leave-view.js";
import OwnPage from "../ui/OwnPage.jsx";
import { PageHeader, Card } from "../components/Layout.jsx";
import { EmptyState } from "../components/Basics.jsx";
import { Segmented } from "../components/Controls.jsx";
import { Kv } from "../components/Form.jsx";
import { useData, useSession } from "../data/hooks.js";
import { MoveDialog } from "../ui/rec-board.jsx";
import { CandidateDialog, LinkDialog } from "../ui/rec-candidates.jsx";
import { InterviewDialog, InterviewItem } from "../ui/rec-interviews.jsx";
import { OfferDialog, OfferRow } from "../ui/rec-offers.jsx";
import { History, Resume, StageTag, candidateUrl, dayOf, dayTime, offerUrl, openingUrl, years } from "../ui/rec-parts.jsx";
import { CANDIDATE } from "../routes.js";

const DONE = ["rejected", "withdrawn", "hired"], LIVE_OFFER = ["waiting-hr", "waiting-finance", "ready", "sent", "accepted"];

function Application({ c, a, recruiter, offers }) {
  const navigate = useNavigate();
  const [ask, setAsk] = useState(null);
  const offer = offers.find((o) => o.requisitionId === a.requisitionId && LIVE_OFFER.includes(o.status));
  return (
    <Card id="application" title={a.opening} actions={<Link className="ds-btn ds-btn--sm" to={openingUrl(a.requisitionId)}>Open the opening</Link>}>
      <div className="ds-stack">
        <div className="rc-tags"><StageTag stage={a.stage} /><span className="ds-hint">{`Since ${dayOf(a.at)}`}</span>{a.reason && <span className="ds-hint">{a.reason}</span>}</div>
        {recruiter && (
          <div className="rc-actions">
            {a.stage === "interview" && <button type="button" className="ds-btn ds-btn--primary" id="iv-schedule" onClick={() => setAsk("interview")}>Schedule an interview</button>}
            {a.stage === "offer" && !offer && <button type="button" className="ds-btn ds-btn--primary" id="offer-prepare" onClick={() => setAsk("offer")}>Prepare an offer</button>}
            {a.stage !== "hired" && <button type="button" className="ds-btn" id="cand-move" onClick={() => setAsk("move")}>{DONE.includes(a.stage) ? "Bring back" : "Move"}</button>}
          </div>
        )}
        {a.history && (
          <details className="rc-earlier"><summary>What happened</summary>
            <History id="stage-history" rows={a.history.map((h, i) => ({ key: i, words: h.from ? `${stageLabel(h.from)} to ${stageLabel(h.to)}` : stageLabel(h.to), meta: `${nameOf(h.by)}, ${dayTime(h.at)}`, text: h.reason }))} />
          </details>
        )}
      </div>
      {ask === "move" && <MoveDialog c={c} application={a} onClose={() => setAsk(null)} />}
      {ask === "interview" && <InterviewDialog candidateId={c.id} requisitionId={a.requisitionId} onClose={() => setAsk(null)} />}
      {ask === "offer" && <OfferDialog candidate={c} requisitionId={a.requisitionId} onClose={() => setAsk(null)} onSaved={(id) => navigate(offerUrl(id))} />}
    </Card>
  );
}

function Content() {
  const { userId } = useSession();
  const [params, setParams] = useSearchParams();
  const id = params.get("id") ?? "", asked = params.get("opening");
  const d = useData(() => { const c = candidateFor(userId, id); return { c, interviews: c ? interviewsOf(userId, id) : [], offers: c && c.relation !== "interviewer" ? offersFor(userId, { candidateId: id }) : [] }; }, [userId, id]);
  const [ask, setAsk] = useState(null);
  const c = d.c;
  if (!c) return <><PageHeader title="Candidate" /><Card id="candidate-none"><EmptyState title="Candidate not found" text="They aren't someone you can read about, or the link is wrong." /></Card></>;
  const recruiter = c.relation === "recruiter", apps = c.applications ?? [], a = apps.find((x) => x.requisitionId === asked) ?? apps.at(-1) ?? null;
  const interviews = a ? d.interviews.filter((i) => i.requisitionId === a.requisitionId) : d.interviews;
  return (
    <>
      <PageHeader title={c.name} subtitle={[c.currentRole, c.company].filter(Boolean).join(", ") || c.id}
        actions={recruiter && <span className="rc-actions"><button type="button" className="ds-btn" id="cand-link" onClick={() => setAsk("link")}>Add to an opening</button><button type="button" className="ds-btn" id="cand-edit" onClick={() => setAsk("edit")}>Change details</button></span>} />
      <div className="ds-stack">
        {c.duplicates?.length > 0 && <p className="rc-warn" data-dom="leave" id="cand-duplicates"><strong>Same e-mail: </strong>{c.duplicates.map((x, i) => <span key={x.id}>{i > 0 && ", "}<Link to={candidateUrl(x.id)}>{`${x.name} (${x.id})`}</Link></span>)}</p>}
        {c.retention?.toPurge && <p className="rc-warn" data-dom="alert" id="cand-purge"><strong>To purge. </strong>{`The time to keep this record ended on ${formatDay(c.retention.purgeOn, true)}.`}</p>}
        <div className="rc-page">
          <Card id="cand-card" title="About them">
            <div className="ds-stack">
              <Kv id="cand-kv" rows={[["Experience", years(c.experience) || "Not set", { muted: c.experience === null }],
                c.relation !== "interviewer" && ["E-mail", c.email || "Not given", { muted: !c.email }], c.relation !== "interviewer" && ["Phone", c.phone || "Not given", { muted: !c.phone }],
                c.source && ["Source", c.referrer ? `Referred by ${c.referrer}` : SOURCES[c.source]], c.addedAt && ["Added", dayOf(c.addedAt)],
                recruiter && c.retention && !c.retention.toPurge && ["Kept until", formatDay(c.retention.purgeOn, true)]]} />
              <Resume id={c.id} meta={c.resume} />
              {c.tags?.length > 0 && <ul className="rc-skills" aria-label="Tags">{c.tags.map((t) => <li key={t}>{t}</li>)}</ul>}
              {c.notes && <div><h3 className="perf-h3">Notes</h3><p className="rc-words">{c.notes}</p></div>}
              {c.mergeNotes?.map((m) => <p key={m.at} className="ds-hint">{`${dayOf(m.at)}: ${m.note}`}</p>)}
            </div>
          </Card>
          <div className="ds-stack">
            {apps.length > 1 && <div className="perf-sections"><Segmented label="Opening" value={a.requisitionId} onChange={(v) => setParams({ id, opening: v })} options={apps.map((x) => ({ value: x.requisitionId, label: x.opening }))} /></div>}
            {a ? <Application key={a.requisitionId} c={c} a={a} recruiter={recruiter} offers={d.offers} /> : c.relation !== "interviewer" && <Card><EmptyState title="No opening yet" text="Add them to an opening to start." /></Card>}
            {(interviews.length > 0 || a?.stage === "interview") && (
              <Card id="cand-interviews" title={c.relation === "interviewer" ? "Your interviews with them" : "Interviews"} meta={interviews.length ? String(interviews.length) : undefined}>
                {interviews.length ? <ul className="rc-list">{interviews.map((i, n) => <InterviewItem key={i.id} i={i} n={n} recruiter={recruiter} />)}</ul> : <EmptyLine className="ds-hint">None scheduled yet.</EmptyLine>}
              </Card>
            )}
            {d.offers.length > 0 && <Card id="cand-offers" title="Offers"><ul className="rc-list">{d.offers.map((o) => <OfferRow key={o.id} o={o} />)}</ul></Card>}
          </div>
        </div>
      </div>
      {ask === "edit" && <CandidateDialog candidate={c} onClose={() => setAsk(null)} />}
      {ask === "link" && <LinkDialog candidate={c} onClose={() => setAsk(null)} />}
    </>
  );
}

export default function Candidate() {
  return <OwnPage page={CANDIDATE} title="Candidate"><Content /></OwnPage>;
}