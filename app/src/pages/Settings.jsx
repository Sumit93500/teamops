// Settings (pages/system/settings.html + assets/js/pages/settings.js), ported as it is (round 23): a sample page apart from
// the Appearance card, as its notice says. Written as JSX from the old page (tools/react/html2jsx.py), with what app.js and
// settings.js gave it: controls the person may not use hidden (perm), "isn't available in this demo" on the placeholders
// (NotBuilt), the role colours as Table; "Always on" under the Payroll and Expenses modules (round 14E part 2, the Reason
// line); a section link scrolls to its card and is marked; Appearance (A1): the Appearance page's panel (data/prefs.js, the
// same store as the header's menu): every choice applies and saves at once.
// The inventory settings (round 17, a data round) aren't built, so the page is as it was.
import { useState } from "react";
import { FieldSelect } from "../ui/Select.jsx";   // POLISH-1 (D15): the phone's section dropdown
import { Link } from "react-router-dom";
import { AppearancePanel } from "./Appearance.jsx";
import Frame from "../ui/Frame.jsx";
import Table from "../components/Table.jsx";
import { NotBuilt, Reason } from "../components/Basics.jsx";
import { usePerm } from "../ui/perm.js";
import { pageUrl } from "../routes.js";
import { COMPANY } from "../data/company.js";   // D2a: the company's details live in one module, read by the shell and About too
import CompanyProfile from "./CompanyProfile.jsx";
import { CompanyDetails, FormatSettings, SecuritySettings, DataKept, AboutApp } from "./SettingsSections.jsx";   // AD2: the old site's sections, restored
import NovaSettings from "./NovaSettings.jsx";
import FestivalSettings from "./FestivalSettings.jsx";   // Round C, block 2: the festival themes of the dashboard banner   // FX1: the Admin's switch for Nova's voice
import TallySettings from "./TallySettings.jsx";   // TL1: Integrations: the Tally-compatible export
import DemoTools from "./DemoTools.jsx";   // POLISH-1 (D10)
import { DEMO } from "../../../assets/js/config/demo.js";
import PayrollSettings from "./PayrollSettings.jsx";   // P4a: when the new statutory rules start, PF on full wages   // L1: the company profile (name, overview, mission), saved

const PAGE = "system/settings.html";
// POLISH-1 (D15): the sections, in order ([id, label, shown])
const SECTIONS = [["company-profile", "Company profile"], ["company-details", "Company details"], ["format-settings", "Dates and money"], ["security-settings", "Sign-in"],
  ["payroll-settings", "Payroll"], ["nova-settings", "Nova"], ["festival-settings", "Festivals"], ["tally-settings", "Integrations"], ["appearance", "Appearance"], ["data-kept", "Data kept"],
  ["about-app", "About this app"], ["demo-tools", "Demo tools", DEMO.mode]];

export default function Settings() {
  const perm = usePerm();
  const [section, setSection] = useState("company");
  const go = (e) => {
    e.preventDefault();
    const id = e.currentTarget.getAttribute("href").slice(1);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    setSection(id);
  };
  const jump = (id) => { if (!id) return; document.getElementById(id)?.scrollIntoView({ behavior: "smooth" }); setSection(id); };
  return (
    <Frame page={PAGE}>
      <div className="page-header">
        <div>
          <h1>Settings</h1>
          <p className="page-header__subtitle">The company, payroll, sign-in and appearance</p>
        </div>
        
      </div>
      <div className="settings">
        {/* POLISH-1 (D15): one list of sections: a vertical list on a wide screen, wrapped (never a hidden sideways scroll) on a tablet, and a
            dropdown on a phone (the links stay, hidden there) */}
        <div className="settings__pick">
          <label className="ds-field__label" htmlFor="settings-section">Section</label>
          <div className="ds-control ds-control--select">
            <FieldSelect id="settings-section" value={SECTIONS.some(([id]) => id === section) ? section : "company-profile"} onChange={(e) => jump(e.target.value)}>
              {SECTIONS.filter(([, , on]) => on !== false).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
            </FieldSelect>
          </div>
        </div>
        <nav className="settings__nav" aria-label="Settings sections">
          {SECTIONS.filter(([, , on]) => on !== false).map(([id, label]) => (
            <a key={id} className={`settings__link${section === id ? " is-active" : ""}`} href={`#${id}`} onClick={go} aria-current={section === id ? "true" : undefined}>{label}</a>
          ))}
        </nav>
        <div className="stack">
          <CompanyProfile />
          <CompanyDetails />
          <FormatSettings />
          <SecuritySettings />
          <PayrollSettings />
          <NovaSettings />
          <FestivalSettings />
          <TallySettings />
          <section className="card" id="appearance">
            <div className="card__header"><h3 className="card__title">Appearance</h3></div>
            <div className="card__body">
              <AppearancePanel idPrefix="settings-ap" />
            </div>
            <Table bare pager={false} exportExempt="a fixed legend of the five role colours, not records" filterExempt="five fixed rows" columns={T1_COLUMNS} rows={T1_ROWS(perm)} rowKey={(r) => r.key} rowProps={(r) => r.r ?? {}} empty={null} />
            <div className="card__footer">
              <span className="card__meta">Each role's accent colour is set from its role, unless someone picks their own accent here or in the Appearance menu.</span>
            </div>
          </section>
          <DataKept />
          <AboutApp />
          <DemoTools />
        </div>
      </div>
    </Frame>
  );
}

// table 1
const T1_COLUMNS = [
  { key: "c0", label: "Role", render: (r) => r.c[0], cellProps: (r) => r.p[0] },
  { key: "c1", label: "Accent colour", render: (r) => r.c[1], cellProps: (r) => r.p[1] },
  { key: "c2", label: "Colour code", render: (r) => r.c[2], cellProps: (r) => r.p[2] },
];
const T1_ROWS = (perm) => [
  { key: 0, c: [<><span className="table__user-name">Admin</span></>, <><span className="swatch swatch--admin" />Indigo</>, <><code>#4F46E5</code></>], p: [{}, {}, {}] },
  { key: 1, c: [<><span className="table__user-name">HR</span></>, <><span className="swatch swatch--hr" />Teal</>, <><code>#0F766E</code></>], p: [{}, {}, {}] },
  { key: 2, c: [<><span className="table__user-name">Finance</span></>, <><span className="swatch swatch--fin" />Amber brown</>, <><code>#B45309</code></>], p: [{}, {}, {}] },
  { key: 3, c: [<><span className="table__user-name">Employee</span></>, <><span className="swatch swatch--emp" />Blue</>, <><code>#2563EB</code></>], p: [{}, {}, {}] },
];
