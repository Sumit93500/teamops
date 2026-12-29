// ui/leaveRules.jsx (FIN, C12): the Leave rules card on the Leave policy page: half days on or off, short leave (how many a month, how many
// hours) and how far back an expense claim may go (data/leave-rules.js, "officeos:leave-rules"). The Admin edits (leave-policy:edit); HR reads.
import { useState } from "react";
import { Card } from "../components/Layout.jsx";
import { Field, Input, Switch } from "../components/Form.jsx";
import { useToast } from "./Toast.jsx";
import { useData, useSession, useCan } from "../data/hooks.js";
import { bump } from "../data/bus.js";
import { leaveRules, saveLeaveRules } from "../../../assets/js/data/leave-rules.js";

export function LeaveRulesCard() {
  const { userId } = useSession();
  const canEdit = useCan("leave-policy:edit");
  const toast = useToast();
  const rules = useData(() => leaveRules());
  const [draft, setDraft] = useState(null);
  const [error, setError] = useState(null);   // { field, message }
  const v = draft ?? { halfDay: rules.halfDay, perMonth: String(rules.shortLeave.perMonth), hours: String(rules.shortLeave.hours), claimBackDays: String(rules.claimBackDays) };
  const set = (k) => (val) => { setDraft({ ...v, [k]: val }); setError(null); };
  const err = (f) => (error?.field === f ? error.message : undefined);
  const save = (e) => {
    e.preventDefault();
    const res = saveLeaveRules(userId, { halfDay: v.halfDay, shortLeave: { perMonth: Number(v.perMonth), hours: Number(v.hours) }, claimBackDays: Number(v.claimBackDays) });
    if (!res.ok) { setError({ field: res.field ?? "perMonth", message: res.error }); return; }
    setDraft(null); bump();
    toast(res.changed.length ? "Leave rules saved." : "Nothing changed.", "success");
  };
  return (
    <Card id="leave-rules" title="Leave rules" meta={canEdit ? "The Admin sets these" : "Read only"}>
      <form onSubmit={save} noValidate className="fin-form">
        <fieldset className="fin-form__section">
          <legend className="fin-form__legend">Half days</legend>
          <Switch id="lr-half" label="Allow half-day leave (first or second half)" checked={v.halfDay} disabled={!canEdit} onChange={set("halfDay")} describedBy="lr-half-hint" />
          <span className="ds-field__helper" id="lr-half-hint">Off: the leave form offers full days only. Half days already asked for still show as they are.</span>
        </fieldset>
        <fieldset className="fin-form__section">
          <legend className="fin-form__legend">Short leave</legend>
          <div className="fin-form__grid">
            <Field id="lr-per-month" label="Short leaves a month" hint="0 turns short leave off." error={err("perMonth")}>
              <Input id="lr-per-month" type="number" min="0" max="4" step="1" value={v.perMonth} disabled={!canEdit} hint="0 turns short leave off." error={err("perMonth")} onChange={(e) => set("perMonth")(e.target.value)} />
            </Field>
            <Field id="lr-hours" label="Hours each" hint="At the start or the end of the shift; no pay deducted, no balance used." error={err("hours")}>
              <Input id="lr-hours" type="number" min="1" max="4" step="1" value={v.hours} disabled={!canEdit} hint="x" error={err("hours")} onChange={(e) => set("hours")(e.target.value)} />
            </Field>
          </div>
        </fieldset>
        <fieldset className="fin-form__section">
          <legend className="fin-form__legend">Expense claims</legend>
          <Field id="lr-back" label="Claims may go back (days)" hint="Older spending can't be claimed. A claim older than 30 days is marked Late claim for the approver." error={err("claimBackDays")}>
            <Input id="lr-back" type="number" min="1" max="365" step="1" value={v.claimBackDays} disabled={!canEdit} hint="x" error={err("claimBackDays")} onChange={(e) => set("claimBackDays")(e.target.value)} />
          </Field>
        </fieldset>
        {canEdit && <div className="fin-form__footer"><button className="ds-btn ds-btn--primary" type="submit" id="lr-save" disabled={!draft || undefined}>Save leave rules</button></div>}
      </form>
    </Card>
  );
}