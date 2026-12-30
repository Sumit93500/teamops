// Settings' sections restored from the old site (AD2, docs/admin-settings.md): Company details, Formats, Security, Data kept, About this app.
// Data: data/company-settings.js (a key per section). Formats and security are settings only: each card says what uses them today.
import { useState } from "react";
import { Link } from "react-router-dom";
import { sectionSettings, saveSection, mayEditSection, checkLogo, OPTIONS } from "../../../assets/js/data/company-settings.js";
import { getUser } from "../../../assets/js/data/store.js";
import { localDay } from "../../../assets/js/data/approvers.js";
import { formatDay } from "../../../assets/js/ui/leave-view.js";
import { Card } from "../components/Layout.jsx";
import { Field, Input, Select, TextArea, Switch, Kv } from "../components/Form.jsx";
import { useToast } from "../ui/Toast.jsx";
import { useData, useSession } from "../data/hooks.js";
import { bump } from "../data/bus.js";
import { pageUrl, ABOUT, EXPORT_DATA } from "../routes.js";
import { PRODUCT } from "../data/company.js";
import { version } from "../../package.json";
import "../design/ad2.css";

const changedWords = (s) => (s.setAt ? `Last changed ${formatDay(localDay(s.setAt), true)} by ${getUser(s.setBy)?.name ?? s.setBy}.` : "Not changed yet: the default values.");

// one section: its saved values, the draft, and Save. fields: the keys it edits
function useSection(section) {
  const { userId } = useSession();
  const toast = useToast();
  const saved = useData(() => sectionSettings(section), [section]);
  const can = useData(() => mayEditSection(userId, section), [userId, section]);
  const [draft, setDraft] = useState({});
  const [error, setError] = useState(null);
  const value = (k) => (k in draft ? draft[k] : saved[k]);
  const changed = Object.keys(draft).filter((k) => JSON.stringify(draft[k]) !== JSON.stringify(saved[k]));
  const set = (k, v) => { setDraft((d) => ({ ...d, [k]: v })); setError(null); };
  const save = (words) => (e) => {
    e.preventDefault();
    if (!changed.length) { toast("Nothing to change.", "info"); return; }
    const r = saveSection(userId, section, Object.fromEntries(changed.map((k) => [k, draft[k]])));
    if (!r.ok) { if (r.field) { setError(r); document.getElementById(`st-${r.field}`)?.focus(); } else toast(r.error, "danger"); return; }
    setDraft({}); bump(); toast(words, "success");
  };
  return { saved, can, value, changed, set, save, error, setError, undo: () => { setDraft({}); setError(null); }, err: (k) => (error?.field === k ? error.error : null) };
}
function Buttons({ s, label }) {
  if (!s.can) return null;
  return (
    <div className="ds-form-actions">
      <span className="ds-hint">{s.changed.length ? `${s.changed.length} unsaved ${s.changed.length === 1 ? "change" : "changes"}` : "No unsaved changes"}</span>
      <div className="ds-form-actions__buttons">
        <button type="button" className="ds-btn" disabled={!s.changed.length} onClick={s.undo}>Undo changes</button>
        <button type="submit" className="ds-btn ds-btn--primary">{label}</button>
      </div>
    </div>
  );
}
function Pick({ s, name, label, hint, number = false }) {
  return (
    <Field id={`st-${name}`} label={label} error={s.err(name)} hint={hint}>
      <Select id={`st-${name}`} options={OPTIONS[name]} value={s.value(name)} disabled={!s.can} error={s.err(name)} hint={hint} onChange={(e) => s.set(name, number ? Number(e.target.value) : e.target.value)} />
    </Field>
  );
}

export function CompanyDetails() {
  const s = useSection("details");
  const [reading, setReading] = useState(false);
  const logo = s.value("logo");
  const pick = async (e) => {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    setReading(true);
    const r = checkLogo(f.name, new Uint8Array(await f.arrayBuffer()));
    setReading(false);
    if (!r.ok) { s.setError(r); return; }
    s.set("logo", r.logo);
  };
  return (
    <Card id="company-details" title="Company details" meta="Shown on the About page, payslips and the sign-in page" footer={changedWords(s.saved)}>
      <form className="ds-stack" id="company-details-form" noValidate onSubmit={s.save("Company details saved.")}>
        <div className="a2-two">
          <Field id="st-shortName" label="Short name" error={s.err("shortName")} hint="For small places. Empty: the company name is used.">
            <Input id="st-shortName" value={s.value("shortName")} maxLength={40} disabled={!s.can} error={s.err("shortName")} hint="x" onChange={(e) => s.set("shortName", e.target.value)} />
          </Field>
          <Field id="st-idPrefix" label="Employee ID prefix" error={s.err("idPrefix")} hint="Kept for the server. IDs already given don't change.">
            <Input id="st-idPrefix" value={s.value("idPrefix")} maxLength={12} disabled={!s.can} error={s.err("idPrefix")} hint="x" onChange={(e) => s.set("idPrefix", e.target.value)} />
          </Field>
        </div>
        <Field id="st-address" label="Registered address" error={s.err("address")}>
          <TextArea id="st-address" rows={2} value={s.value("address")} maxLength={320} disabled={!s.can} error={s.err("address")} onChange={(e) => s.set("address", e.target.value)} />
        </Field>
        <div className="a2-logo">
          <span className="a2-logo__box" id="st-logo-box">{logo ? <img src={logo.data} alt="The company logo" /> : <span>No logo</span>}</span>
          <div className="a2-logo__text">
            <Field id="st-logo" label="Logo" error={s.err("logo")} hint="JPG or PNG, at most 1 MB. It replaces the letter in the sidebar.">
              <div className="ds-control"><input id="st-logo" type="file" accept=".jpg,.jpeg,.png" disabled={!s.can || reading} aria-describedby="st-logo-hint" onChange={pick} /></div>
            </Field>
            {logo && s.can && <button type="button" className="ds-btn ds-btn--sm" id="st-logo-remove" onClick={() => s.set("logo", null)}>Remove logo</button>}
          </div>
        </div>
        <Buttons s={s} label="Save company details" />
      </form>
    </Card>
  );
}

export function FormatSettings() {
  const s = useSection("formats");
  return (
    <Card id="format-settings" title="Working week, dates and money" footer={changedWords(s.saved)}>
      <p className="ds-note">Saved for the server. Pages keep today's date and rupee formats for now; the About page shows the time zone, currency and financial year.</p>
      <form className="ds-stack a2-after" id="format-settings-form" noValidate onSubmit={s.save("Formats saved.")}>
        <div className="a2-two">
          <Pick s={s} name="weekStart" label="Week starts on" />
          <Pick s={s} name="fyStart" label="Financial year starts in" />
          <Pick s={s} name="dateFormat" label="Date format" />
          <Pick s={s} name="numberFormat" label="Number format" />
          <Pick s={s} name="currency" label="Currency" />
          <Pick s={s} name="timeZone" label="Time zone" />
        </div>
        <Buttons s={s} label="Save formats" />
      </form>
      <p className="a2-help a2-foot">Working days and holidays by region are set with the shifts, under Region settings.</p>
    </Card>
  );
}

export function SecuritySettings() {
  const s = useSection("security");
  return (
    <Card id="security-settings" title="Sign-in and passwords" footer={changedWords(s.saved)}>
      <p className="ds-note ds-note--warning">"Sign out when idle for" works now, in every tab. The others take effect when real sign-in comes with the server; until then sign-in keeps its own rules.</p>
      <form className="ds-stack a2-after" id="security-settings-form" noValidate onSubmit={s.save("Sign-in settings saved.")}>
        <div className="a2-two">
          <Field id="st-minPassword" label="Shortest password" error={s.err("minPassword")} hint="8 to 64 characters">
            <Input id="st-minPassword" type="number" inputMode="numeric" min={8} max={64} value={s.value("minPassword")} disabled={!s.can} error={s.err("minPassword")} hint="x" onChange={(e) => s.set("minPassword", e.target.value === "" ? "" : Number(e.target.value))} />
          </Field>
          <Pick s={s} name="passwordDays" label="Ask for a new password" number />
          <Pick s={s} name="idleMinutes" label="Sign out when idle for" number />
          <Pick s={s} name="lockAfter" label="Lock the account after" number />
        </div>
        <Switch id="st-twoFactor" label="Two-step sign-in for Admin, HR and Finance" checked={s.value("twoFactor")} disabled={!s.can} onChange={(v) => s.set("twoFactor", v)} />
        <Buttons s={s} label="Save sign-in settings" />
      </form>
    </Card>
  );
}

// read only: what this build keeps, and where (docs/admin-settings.md)
export function DataKept() {
  return (
    <Card id="data-kept" title="Data kept" meta="For reading only">
      <Kv id="data-kept-list" rows={[
        ["Where it is", "In this browser only. The server will keep it for everyone."],
        ["Employee records, attendance, leave and payroll", "Kept until someone clears this browser's data"],
        ["Audit log", "Never edited or removed from the app"],
        ["Someone who left", "Their record stays, marked inactive"],
      ]} />
      <p className="a2-help a2-foot">To keep a copy, use <Link to={pageUrl(EXPORT_DATA)}>Export data</Link>.</p>
    </Card>
  );
}
export function AboutApp() {
  return (
    <Card id="about-app" title="About this app">
      <Kv id="about-app-list" rows={[["App", PRODUCT], ["Version", version], ["Kind", "Demo with sample data"]]} />
      <p className="a2-help a2-foot">The company's own page is <Link to={pageUrl(ABOUT)}>About</Link>.</p>
    </Card>
  );
}