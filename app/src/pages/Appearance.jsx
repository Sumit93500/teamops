// Appearance (A1): the app's own page at /pages/account/appearance.html, for everyone signed in (ruled 2026-11-13: Settings
// is Admins' only), linked from the header's Appearance menu and found by search. AppearancePanel is also Settings >
// Appearance. Every choice applies at once (data/prefs.js: the one store the header menu uses too) and says "Saved";
// Reset to default puts every choice back. Plain words under each choice; on a phone each row stacks.
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Navigate } from "react-router-dom";
import { useSession, signOutNow } from "../data/hooks.js";
import { tabTitle } from "../data/company.js";
import { pageUrl, APPEARANCE } from "../routes.js";
import Shell from "../shell/Shell.jsx";
import { PageHeader, Card } from "../components/Layout.jsx";
import { Segmented } from "../components/Controls.jsx";
import { usePrefs, setPref, resetPrefs, DEFAULTS, THEMES, DENSITIES, TEXT_SIZES, SIDEBAR_DEFAULTS, MOTIONS } from "../data/prefs.js";
import { AccentChooser } from "../ui/AccentChooser.jsx";   // RT2: the same chooser as the header's dropdown

const options = (list) => list.map(([value, label]) => ({ value, label }));

function Row({ id, label, help, children }) {
  return (
    <div className="ap-row" id={id}>
      <div>
        <p className="ap-row__label" id={`${id}-label`}>{label}</p>
        <p className="ap-row__help" id={`${id}-help`}>{help}</p>
      </div>
      <div>{children}</div>
    </div>
  );
}

// Round C: the Motion option's effect in one line: this setting first, then the device's reduced-motion setting (followed as it changes)
const REDUCE_QUERY = "(prefers-reduced-motion: reduce)";
const motionWords =(choice, device) => (choice === "reduce" ? "Animations: Off by this setting" : device ? "Animations: Off by your device" : "Animations: On");
function useDeviceReduce() {
  const [on, setOn] = useState(() => Boolean(window.matchMedia?.(REDUCE_QUERY)?.matches));
  useEffect(() => {
    const mq = window.matchMedia?.(REDUCE_QUERY);
    if (!mq) return undefined;
    const follow = () => setOn(mq.matches);
    mq.addEventListener?.("change", follow);
    return () => mq.removeEventListener?.("change", follow);
  }, []);
  return on;
}

export function AppearancePanel({ idPrefix = "ap" }) {
  const prefs = usePrefs();
  const deviceReduce = useDeviceReduce();
  const [status, setStatus] = useState(null);
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const say = (ok, text = "Saved") => {
    window.clearTimeout(timer.current);
    setStatus(ok ? { text } : { text: "Applied for this visit only: this browser doesn't allow saving.", warn: true });
    timer.current = window.setTimeout(() => setStatus(null), ok ? 2500 : 8000);
  };
  const choose = (name) => (value) => { if (value !== prefs[name]) say(setPref(name, value)); };
  const atDefault = Object.keys(DEFAULTS).every((k) => prefs[k] === DEFAULTS[k]);
  const seg = (name, list, label) => <Segmented label={label} options={options(list)} value={prefs[name]} onChange={choose(name)} />;
  const id = (s) => `${idPrefix}-${s}`;
  return (
    <div className="ap-panel" data-appearance-panel="">
      <Row id={id("theme")} label="Theme" help="Light, dark, or match your device's setting (it follows a change at once).">{seg("theme", THEMES, "Theme")}</Row>
      <Row id={id("accent")} label="Accent colour" help="Colours the header, buttons and links. Charts keep their own colours.">
        <AccentChooser idPrefix={id("acc")} labelledBy={`${id("accent")}-label`} onSaved={(ok) => say(ok)} />
      </Row>
      <Row id={id("density")} label="Density" help="Compact fits more rows and fields on the screen.">{seg("density", DENSITIES, "Density")}</Row>
      <Row id={id("text")} label="Text size" help="The size of text across OfficeOS.">{seg("text", TEXT_SIZES, "Text size")}</Row>
      <Row id={id("sidebar")} label="Sidebar on a computer" help="How the sidebar opens. Remember keeps it as you last left it. On a phone it's always the menu.">{seg("sidebar", SIDEBAR_DEFAULTS, "Sidebar on a computer")}</Row>
      <Row id={id("motion")} label="Motion" help="Always reduce stops movement such as the sidebar sliding, whatever your device says.">
        {seg("motion", MOTIONS, "Motion")}
        <p className="ap-motion-state" id={id("motion-state")}>{motionWords(prefs.motion, deviceReduce)}</p>{/* Round C: what is in effect */}
      </Row>
      <div className="ap-foot">
        <button type="button" className="ds-btn" id={id("reset")} disabled={atDefault} onClick={() => say(resetPrefs(), "Back to the default look")}>Reset to default</button>
        <span className={`ap-saved${status?.warn ? " ap-saved--warn" : ""}`} role="status" aria-live="polite">{status?.text ?? ""}</span>
      </div>
    </div>
  );
}

export default function Appearance() {
  const { session, user, role } = useSession();
  const stale = session && !user;
  useLayoutEffect(() => { if (stale) signOutNow(); }, [stale]);
  useLayoutEffect(() => { document.documentElement.dataset.role = role?.key ?? "admin"; }, [role]);
  useLayoutEffect(() => { document.title = tabTitle("Appearance"); window.scrollTo(0, 0); }, []);
  if (!session || !user) return <Navigate to={pageUrl("auth/login.html")} replace />;
  return (
    <Shell page={APPEARANCE} title="Appearance">
      <PageHeader title="Appearance" subtitle="How OfficeOS looks for you. Saved for your sign-in in this browser." />
      <Card id="appearance-card" title="Your appearance"><AppearancePanel /></Card>
    </Shell>
  );
}