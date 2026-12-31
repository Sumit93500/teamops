// RC1: an opening's board: a column per stage, a card per candidate, and a list by stage on a phone. A card is moved with its Move button (the keyboard's
// way, and the phone's) or dragged to a column; a move that needs a reason opens the same dialog. data/rec-candidates.js moveStage decides every move.
import { useState } from "react";
import { Link } from "react-router-dom";
import { STAGES, stageLabel } from "../../../assets/js/data/rec-settings.js";
import { moveStage, moveProblem, REJECT_REASONS, ENDED } from "../../../assets/js/data/rec-candidates.js";
import { dayNumber } from "../../../assets/js/data/holidays.js";
import { todayLocal, localDay } from "../../../assets/js/data/approvers.js";
import { Field, Select, TextArea } from "../components/Form.jsx";
import Modal from "../components/Modal.jsx";
import { useSession } from "../data/hooks.js";
import { usePhone } from "./phone.jsx";
import { useToast } from "./Toast.jsx";
import { STAGE_DOM, candidateUrl, plural, useDo, years } from "./rec-parts.jsx";
import { EmptyLine } from "../components/EmptyState.jsx";   // POLISH-2 (H3)

const ALL = [...STAGES, ...ENDED];
const daysIn = (a) => Math.max(0, dayNumber(todayLocal()) - dayNumber(localDay(a.at)));

// c: a candidate's view; application: the one on this opening; to: the stage asked for (a drag), or none
export function MoveDialog({ c, application, to = null, onClose }) {
  const { userId } = useSession();
  const run = useDo();
  const next = STAGES[STAGES.indexOf(application.stage) + 1];
  const [f, setF] = useState({ to: to ?? (next && next !== "hired" ? next : ""), reason: "", note: "" }), [error, setError] = useState(null);
  const set = (k) => (e) => { setF({ ...f, [k]: e.target.value }); setError(null); };
  const err = (k) => (error?.field === k ? error.error : null);
  const send = (e) => {
    e.preventDefault();
    const r = moveStage(userId, c.id, application.requisitionId, f.to, f);
    if (!r.ok) { setError(r); document.getElementById(`move-${r.field ?? "to"}`)?.focus(); return; }
    run(r, `${c.name}: ${stageLabel(f.to)}.`); onClose();
  };
  return (
    <Modal open onClose={onClose} id="move-modal" size="sm" title={`Move ${c.name}`} desc={`Now: ${stageLabel(application.stage)}.`}
      footer={<><button type="button" className="ds-btn" onClick={onClose}>Cancel</button><button type="submit" form="move-form" className={`ds-btn ${f.to === "rejected" ? "ds-btn--danger" : "ds-btn--primary"}`} id="move-save">Move</button></>}>
      <form id="move-form" className="ds-stack" noValidate onSubmit={send}>
        <Field id="move-to" label="Move to" required error={error && !error.field ? error.error : null}><Select id="move-to" value={f.to} placeholder="Choose a stage" options={ALL.filter((s) => s !== application.stage).map((s) => [s, stageLabel(s)])} onChange={set("to")} error={error && !error.field ? error.error : null} /></Field>
        {f.to === "rejected" && <Field id="move-reason" label="Why" required error={err("reason")}><Select id="move-reason" value={f.reason} placeholder="Choose a reason" options={REJECT_REASONS} onChange={set("reason")} error={err("reason")} /></Field>}
        <Field id="move-note" label="Note" required={f.to === "rejected" && f.reason === "Other"} hint="Only recruiters and the hiring manager read it." error={err("note")}><TextArea id="move-note" rows={2} maxLength={500} value={f.note} onChange={set("note")} hint="1" error={err("note")} /></Field>
      </form>
    </Modal>
  );
}

function BoardCard({ c, application, mayMove, onMove, setDrag }) {
  const days = daysIn(application);
  return (
    <li className="rc-card" data-candidate={c.id} data-dom={STAGE_DOM[application.stage]} draggable={mayMove && application.stage !== "hired" ? true : undefined}
      onDragStart={(e) => { e.dataTransfer.setData("text/plain", c.id); e.dataTransfer.effectAllowed = "move"; setDrag(c.id); }} onDragEnd={() => setDrag(null)}>
      <Link className="rc-link" to={candidateUrl(c.id, application.requisitionId)}>{c.name}</Link>
      <small>{[c.currentRole, years(c.experience)].filter(Boolean).join(", ") || "No details yet"}</small>
      <span className="rc-card__foot">
        <small>{days ? plural(days, "day") : "Today"}</small>
        {mayMove && application.stage !== "hired" && <button type="button" className="ds-btn ds-btn--sm" data-move={c.id} aria-label={`Move ${c.name}`} onClick={() => onMove(c, application)}>Move</button>}
      </span>
    </li>
  );
}

export function Board({ requisitionId, candidates, mayMove }) {
  const { userId } = useSession();
  const phone = usePhone(), toast = useToast(), run = useDo();
  const [move, setMove] = useState(null), [drag, setDrag] = useState(null), [over, setOver] = useState(null);
  const all = candidates.map((c) => ({ c, application: c.applications.find((a) => a.requisitionId === requisitionId) })).filter((x) => x.application);
  const columns = ALL.map((stage) => ({ stage, list: all.filter((x) => x.application.stage === stage) })).filter((x) => !ENDED.includes(x.stage) || x.list.length || x.stage === "rejected");
  const ask = (c, application, to = null) => setMove({ c, application, to });
  const drop = (stage) => {
    const x = all.find((y) => y.c.id === drag);
    setDrag(null); setOver(null);
    if (!x || x.application.stage === stage) return;
    const no = moveProblem(userId, x.c.id, requisitionId, stage);
    if (no) { toast(no.error, "danger"); return; }
    if (stage === "rejected") { ask(x.c, x.application, stage); return; }
    run(moveStage(userId, x.c.id, requisitionId, stage), `${x.c.name}: ${stageLabel(stage)}.`);
  };
  const cards = (x) => (x.list.length ? <ul className="rc-cards">{x.list.map(({ c, application }) => <BoardCard key={c.id} c={c} application={application} mayMove={mayMove} onMove={ask} setDrag={setDrag} />)}</ul> : <EmptyLine className="rc-none">Nobody here</EmptyLine>);
  return (
    <>
      {phone ? (
        <div className="rc-stages" id="board">
          {columns.map((x) => (
            <details key={x.stage} className="rc-stagelist" data-column={x.stage} data-dom={STAGE_DOM[x.stage]} open={x.list.length > 0 && !ENDED.includes(x.stage)}>
              <summary><span className="perf-dot" aria-hidden="true" />{stageLabel(x.stage)}<b>{x.list.length}</b></summary>
              {cards(x)}
            </details>
          ))}
        </div>
      ) : (
        <div className="rc-board" id="board" role="group" aria-label="Candidates by stage" tabIndex={0}>
          {columns.map((x) => (
            <section key={x.stage} className={`rc-column${over === x.stage ? " is-over" : ""}`} data-column={x.stage} data-dom={STAGE_DOM[x.stage]} aria-label={`${stageLabel(x.stage)}, ${x.list.length}`}
              onDragOver={(e) => { if (drag) { e.preventDefault(); setOver(x.stage); } }} onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setOver(null); }} onDrop={(e) => { e.preventDefault(); drop(x.stage); }}>
              <h3>{stageLabel(x.stage)}<b>{x.list.length}</b></h3>
              {cards(x)}
            </section>
          ))}
        </div>
      )}
      {move && <MoveDialog {...move} onClose={() => setMove(null)} />}
    </>
  );
}