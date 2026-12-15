// RC1: offers and joiner drafts on screen. The pay is read only through offerPay(), which answers recruiters and Finance and nobody else.
import { useState } from "react";
import { Link } from "react-router-dom";
import { prepareOffer, offerTemplates, joinerDrafts, OFFER_STATUS, JOINER_STATE } from "../../../assets/js/data/rec-offers.js";
import { requisitionFor, designationChoices } from "../../../assets/js/data/rec-requisitions.js";
import { onboardingPlans } from "../../../assets/js/data/onboarding.js";
import { getAllDepartments } from "../../../assets/js/data/store.js";
import { getOffices } from "../../../assets/js/data/offices-store.js";
import { formatDay } from "../../../assets/js/ui/leave-view.js";
import { todayLocal } from "../../../assets/js/data/approvers.js";
import { Card } from "../components/Layout.jsx";
import { Field, Input, Select } from "../components/Form.jsx";
import Modal from "../components/Modal.jsx";
import { useData, useSession } from "../data/hooks.js";
import { pageUrl, ONBOARDING } from "../routes.js";
import { STATE_DOM, Tag, offerUrl, rupees, useDo } from "./rec-parts.jsx";

export function OfferDialog({ candidate, requisitionId, onClose, onSaved }) {
  const { userId } = useSession();
  const run = useDo();
  const d = useData(() => ({ r: requisitionFor(userId, requisitionId), departments: getAllDepartments(), offices: getOffices(), templates: offerTemplates() }), [userId, requisitionId]);
  const [f, setF] = useState({ designation: d.r?.designation ?? "", department: d.r?.department ?? "", officeId: d.r?.officeId ?? "", joiningDate: "", ctc: "", ctcNote: "", templateId: d.templates[0]?.id ?? "" }), [error, setError] = useState(null);
  const set = (k) => (e) => { const v = e.target.value; setF((s) => ({ ...s, [k]: v })); setError(null); };
  const err = (k) => (error?.field === k ? error.error : null);
  const save = (e) => {
    e.preventDefault();
    const r = prepareOffer(userId, candidate.id, requisitionId, f);
    if (!r.ok) { setError(r); document.getElementById(`of-${r.field ?? "designation"}`)?.focus(); return; }
    run(r, "Offer sent for approval."); onClose(); onSaved?.(r.record.id);
  };
  const pick = (k, label, options) => <Field id={`of-${k}`} label={label} required error={err(k)}><Select id={`of-${k}`} value={f[k]} placeholder="Choose" options={options} onChange={set(k)} error={err(k)} /></Field>;
  const band = d.r?.budget, hint = band ? `The budget is ${rupees(band.min)} to ${rupees(band.max)}.` : undefined;
  return (
    <Modal open onClose={onClose} id="offer-modal" title={`Offer for ${candidate.name}`} desc="HR approves it, then Finance. After that you can send it."
      footer={<><button type="button" className="ds-btn" onClick={onClose}>Cancel</button><button type="submit" form="offer-form" className="ds-btn ds-btn--primary" id="offer-save">Send for approval</button></>}>
      <form id="offer-form" className="ds-stack" noValidate onSubmit={save}>
        {error && !error.field && <p className="ds-note ds-note--danger" role="alert">{error.error}</p>}
        <div className="ds-form-grid">
          {pick("designation", "Designation", designationChoices())}
          {pick("department", "Department", d.departments.map((x) => [x.code, x.name]))}
          {pick("officeId", "Office", d.offices.map((o) => [o.id, o.name]))}
          <Field id="of-joiningDate" label="Joining date" required error={err("joiningDate")}><Input id="of-joiningDate" type="date" min={todayLocal()} value={f.joiningDate} onChange={set("joiningDate")} error={err("joiningDate")} /></Field>
          <Field id="of-ctc" label="Yearly pay (₹)" required error={err("ctc")} hint={hint}><Input id="of-ctc" type="number" min={1} inputMode="numeric" value={f.ctc} onChange={set("ctc")} error={err("ctc")} hint={hint} /></Field>
          <Field id="of-ctcNote" label="About the pay" error={err("ctcNote")}><Input id="of-ctcNote" maxLength={300} value={f.ctcNote} onChange={set("ctcNote")} error={err("ctcNote")} /></Field>
          {pick("templateId", "Letter", d.templates.map((t) => [t.id, t.name]))}
        </div>
        <p className="ds-hint">Only recruiters and Finance see the pay. It isn't printed in the letter, and the hiring manager doesn't see it.</p>
      </form>
    </Modal>
  );
}

export function OfferRow({ o, i = 0 }) {
  return (
    <li className="rc-row" data-offer={o.id} data-dom={STATE_DOM[o.status]} style={{ "--i": i }}>
      <div className="rc-row__main"><Link className="rc-link" to={offerUrl(o.id)}>{o.candidate}</Link><small>{`${o.id}, ${o.designation}, joins ${formatDay(o.joiningDate, true)}`}</small></div>
      <span className="rc-row__tags">{o.late && <Tag dom="alert">Late</Tag>}<Tag dom={STATE_DOM[o.status]}>{OFFER_STATUS[o.status]}</Tag></span>
    </li>
  );
}

// the Onboarding page's card (onboarding:manage): people who accepted an offer. It isn't drawn while there are none.
const DOM = { waiting: "leave", created: "money", cancelled: "neutral" };
export function JoinerDrafts() {
  const { userId } = useSession();
  const list = useData(() => { const plans = onboardingPlans(userId) ?? []; return (joinerDrafts(userId) ?? []).map((d) => ({ ...d, planned: plans.some((p) => p.userId === d.userId) })); }, [userId]);
  if (!list.length) return null;
  const waiting = list.filter((d) => d.state === "waiting");
  return (
    <Card id="joiner-drafts" title="Accepted offers" meta={waiting.length ? `${waiting.length} waiting for you` : "All done"}>
      <ul className="rc-list">
        {list.map((d) => (
          <li key={d.id} className="rc-row" data-joiner={d.id} data-state={d.state} data-dom={DOM[d.state]}>
            <div className="rc-row__main"><strong>{d.name}</strong><small>{`${d.designation}, ${d.departmentName}, ${d.office}. Joins ${formatDay(d.joiningDate, true)}. Manager: ${d.hiringManager}`}</small></div>
            <span className="rc-row__tags">
              <Tag dom={DOM[d.state]}>{JOINER_STATE[d.state]}</Tag>
              {d.state === "waiting" && <Link className="ds-btn ds-btn--sm ds-btn--primary" to={`${pageUrl("users/user-form.html")}?joiner=${d.id}`}>Create employee<span className="visually-hidden">{`, ${d.name}`}</span></Link>}
              {d.state === "created" && !d.planned && <Link className="ds-btn ds-btn--sm" to={`${pageUrl(ONBOARDING)}?start=${d.userId}`}>Start onboarding<span className="visually-hidden">{`, ${d.name}`}</span></Link>}
            </span>
          </li>
        ))}
      </ul>
    </Card>
  );
}