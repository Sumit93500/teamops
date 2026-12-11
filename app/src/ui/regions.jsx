// RS1 (2026-12-11): the "Regions and overtime" card on the Shifts page (HR and the Admin: shifts:manage). Each office's region pack, each
// pack's numbers (Edit, Reset to default) and the longest session before "Forgot to check out" (data/region-settings.js). The packs are
// editable defaults, not legal advice: the card says so. Every save is audited by the store.
import { useState } from "react";
import { getOffices } from "../../../assets/js/data/offices-store.js";
import { regionSettingsRead, setOfficePack, setPack, resetPack, setMaxSessionHours, packProblems, PACK_IDS, MINUTE_FIELDS, RATE_KINDS, MAX_SESSION_HOURS } from "../../../assets/js/data/region-settings.js";
import { WEEKDAYS } from "../../../assets/js/data/shifts-store.js";
import { useData, useSession } from "../data/hooks.js";
import { bump } from "../data/bus.js";
import { Card, Pill } from "../components/Layout.jsx";
import { Field, Input, Select } from "../components/Form.jsx";
import Modal from "../components/Modal.jsx";
import { useConfirm } from "../components/Confirm.jsx";
import { useToast } from "./Toast.jsx";
import "../design/rs1.css";

const MON_FIRST = [1, 2, 3, 4, 5, 6, 0];
const RATE_LABEL = { weekday: "Working day", weeklyOff: "Weekly off", holiday: "Holiday" };
const hrs = (m) => (m % 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${m / 60} h`);
const dayList = (days) => (days.length ? MON_FIRST.filter((d) => days.includes(d)).map((d) => WEEKDAYS[d]).join(", ") : "none");

// The pack's rules in plain words, one line each.
export function packWords(p) {
  const ot = p.weeklyOtAfterMin != null && p.dailyOtAfterMin == null ? `Overtime after ${hrs(p.weeklyOtAfterMin)} in a week (Monday to Sunday)`
    : p.dailyOtAfterMin != null ? `Overtime after ${hrs(p.dailyOtAfterMin)} in a day` : "Overtime after the shift's own length";
  return [
    `Weekly off: ${dayList(p.weeklyOff)}.`,
    `${ot}${p.minOtMin ? `, counted from ${p.minOtMin} min` : ""}.`,
    `Rates: working day ×${p.otRate.weekday}, weekly off ×${p.otRate.weeklyOff}, holiday ×${p.otRate.holiday}.`,
    ...(p.dailyRestMin != null ? [`At least ${hrs(p.dailyRestMin)} of rest between shifts.`] : []),
    ...(p.breakAfterMin != null && p.breakMin != null ? [`A ${p.breakMin} min break after ${hrs(p.breakAfterMin)}.`] : []),
    ...(p.maxDailyMin != null ? [`At most ${hrs(p.maxDailyMin)} a day (a flag).`] : []),
    ...(p.weeklyMaxMin != null ? [`At most ${hrs(p.weeklyMaxMin)} a week (a flag).`] : []),
  ];
}

const asForm = (p) => ({ name: p.name, weeklyOff: [...p.weeklyOff], ...Object.fromEntries(MINUTE_FIELDS.map(([k]) => [k, p[k] == null ? "" : String(p[k])])), ...Object.fromEntries(RATE_KINDS.map((k) => [`rate-${k}`, String(p.otRate[k])])) });
const asFields = (f) => ({
  name: f.name, weeklyOff: f.weeklyOff, ...Object.fromEntries(MINUTE_FIELDS.map(([k]) => [k, f[k].trim() === "" ? null : Number(f[k])])),
  otRate: Object.fromEntries(RATE_KINDS.map((k) => [k, f[`rate-${k}`].trim() === "" ? NaN : Number(f[`rate-${k}`])])),
});

function PackForm({ pack, onClose }) {
  const { userId } = useSession();
  const toast = useToast();
  const [f, setF] = useState(asForm(pack));
  const [tried, setTried] = useState(false);
  const [err, setErr] = useState(null);
  const problems = packProblems(asFields(f));
  const set = (k) => (e) => { setF((s) => ({ ...s, [k]: e.target.value })); setErr(null); };
  const toggle = (d) => setF((s) => ({ ...s, weeklyOff: s.weeklyOff.includes(d) ? s.weeklyOff.filter((x) => x !== d) : [...s.weeklyOff, d] }));
  const e = (k) => (err?.field === k ? err.text : tried ? problems[k] : undefined);
  const save = (x) => {
    x.preventDefault();
    setTried(true);
    const first = Object.keys(problems)[0];
    if (first) { document.getElementById(`pack-${first}`)?.focus(); return; }
    const r = setPack(userId, pack.id, asFields(f));
    if (!r.ok) { setErr({ field: r.field, text: r.error }); document.getElementById(`pack-${r.field}`)?.focus(); return; }
    toast(`${r.pack.name} rules saved.`, "success");
    bump(); onClose();
  };
  return (
    <Modal open onClose={onClose} id="pack-modal" size="lg" title={`Edit the ${pack.name} rules`}
      desc="Whole minutes; leave a box empty for no rule. Rates from 1 to 4. These are editable defaults, not legal advice."
      footer={<><button className="ds-btn" type="button" onClick={onClose}>Cancel</button><button className="ds-btn ds-btn--primary" type="submit" form="pack-form">Save rules</button></>}>
      <form id="pack-form" noValidate onSubmit={save}>
        <div className="region-form">
          <Field id="pack-name" label="Name" required error={e("name")}><Input id="pack-name" maxLength={40} value={f.name} onChange={set("name")} /></Field>
          <fieldset className="region-form__days" id="pack-weeklyOff" tabIndex={-1} aria-describedby={e("weeklyOff") ? "pack-weeklyOff-error" : undefined}>
            <legend>Weekly off</legend>
            <div className="shift-days__row">
              {MON_FIRST.map((d) => <label className="ds-check" key={d}><input type="checkbox" checked={f.weeklyOff.includes(d)} onChange={() => toggle(d)} />{WEEKDAYS[d]}</label>)}
            </div>
            {e("weeklyOff") && <span className="ds-field__error" id="pack-weeklyOff-error" role="alert">{e("weeklyOff")}</span>}
          </fieldset>
          {MINUTE_FIELDS.map(([k, label, min, max, nullable]) => (
            <Field key={k} id={`pack-${k}`} label={`${label} (minutes)`} required={!nullable} error={e(k)} hint={`${min} to ${max}${nullable ? ", or empty" : ""}`}>
              <Input id={`pack-${k}`} type="number" inputMode="numeric" step="1" min={min} max={max} value={f[k]} onChange={set(k)} />
            </Field>
          ))}
          {RATE_KINDS.map((k) => (
            <Field key={k} id={`pack-rate-${k}`} label={`${RATE_LABEL[k]} rate`} required error={e(`rate-${k}`)} hint="1 to 4, e.g. 1.5">
              <Input id={`pack-rate-${k}`} type="number" inputMode="decimal" step="0.25" min="1" max="4" value={f[`rate-${k}`]} onChange={set(`rate-${k}`)} />
            </Field>
          ))}
        </div>
      </form>
    </Modal>
  );
}

export default function RegionsCard() {
  const { userId } = useSession();
  const toast = useToast();
  const confirm = useConfirm();
  const s = useData(() => ({ ...regionSettingsRead(), offices: getOffices({ includeInactive: false }), map: regionSettingsRead().offices }), []);
  const [editing, setEditing] = useState(null);
  const [hours, setHours] = useState(String(s.maxSessionMin / 60));
  const [err, setErr] = useState(null);
  const packOptions = PACK_IDS.map((id) => [id, s.packs.find((p) => p.id === id).name]);
  const choose = (office, packId) => {
    const r = setOfficePack(userId, office.id, packId);
    if (!r.ok) { toast(r.error, "danger"); return; }
    toast(`${office.name} uses the ${s.packs.find((p) => p.id === packId).name} rules.`, "success"); bump();
  };
  const reset = async (p) => {
    if (!(await confirm({ message: `Reset the ${p.name} rules to the default?\nEvery office on ${p.name} reads the default numbers again.`, confirmLabel: "Reset to default" }))) return;
    const r = resetPack(userId, p.id);
    if (!r.ok) { toast(r.error, "danger"); return; }
    toast(`${r.pack.name} rules are the default again.`, "success"); bump();
  };
  const saveHours = (x) => {
    x.preventDefault();
    const r = setMaxSessionHours(userId, hours.trim() === "" ? "" : Number(hours));
    if (!r.ok) { setErr(r.error); return; }
    setErr(null); toast(`A session open ${r.hours} hours or more reads "Forgot to check out".`, "success"); bump();
  };
  return (
    <Card id="regions" title="Regions and overtime" meta="HR and the Admin">
      <div className="ds-note ds-note--warning region-note" role="note"><strong>Editable defaults, not legal advice.</strong> Check each region's numbers against your contracts and the local law. Overtime is shown on attendance; pay doesn't use it yet.</div>
      <h3 className="ds-section-title">Offices</h3>
      <ul className="region-offices" aria-label="Each office's region">
        {s.offices.map((o) => (
          <li className="region-offices__row" key={o.id} data-office={o.id}>
            <span className="region-offices__name">{o.name}<span className="region-offices__sub">{o.type === "head" ? "Head office" : "Branch"}{s.map[o.id] ? "" : ", India by default"}</span></span>
            <Select id={`region-${o.id}`} aria-label={`Region rules for ${o.name}`} options={packOptions} value={s.map[o.id] ?? "india"} onChange={(x) => choose(o, x.target.value)} />
          </li>
        ))}
      </ul>
      <h3 className="ds-section-title">Region rules</h3>
      <div className="region-packs">
        {s.packs.map((p) => (
          <article className="region-pack" key={p.id} data-pack={p.id} aria-labelledby={`pack-title-${p.id}`}>
            <div className="region-pack__head"><span className="region-pack__name" id={`pack-title-${p.id}`}>{p.name}</span>{p.edited ? <Pill tone="info">Edited</Pill> : <Pill>Default</Pill>}</div>
            <ul className="region-pack__rules">{packWords(p).map((w) => <li key={w}>{w}</li>)}</ul>
            <div className="region-pack__actions">
              <button className="ds-btn ds-btn--sm" type="button" data-edit-pack={p.id} onClick={() => setEditing(p)} aria-label={`Edit the ${p.name} rules`}>Edit</button>
              {p.edited && <button className="ds-btn ds-btn--sm ds-btn--ghost" type="button" data-reset-pack={p.id} onClick={() => reset(p)} aria-label={`Reset the ${p.name} rules to the default`}>Reset to default</button>}
            </div>
          </article>
        ))}
      </div>
      <form className="shift-settings__row region-session" noValidate onSubmit={saveHours}>
        <Field id="set-max-session" label="Longest session (hours)" error={err ?? undefined} hint={`A check-in still open this long reads "Forgot to check out" (${MAX_SESSION_HOURS.min} to ${MAX_SESSION_HOURS.max}; 16 by default). Nothing is closed: HR fixes it with a correction.`}>
          <Input id="set-max-session" type="number" min={MAX_SESSION_HOURS.min} max={MAX_SESSION_HOURS.max} step="1" inputMode="numeric" value={hours} onChange={(x) => { setHours(x.target.value); setErr(null); }} />
        </Field>
        <button className="ds-btn" type="submit" id="save-max-session">Save</button>
      </form>
      {editing && <PackForm pack={editing} onClose={() => setEditing(null)} />}
    </Card>
  );
}