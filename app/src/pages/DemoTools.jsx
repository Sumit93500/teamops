// POLISH-1 (D10): Settings -> Demo tools. "Reset demo data" moved here from the Users header: behind a typed confirmation (type RESET),
// drawn only while demo mode is on (config/demo.js, the one build-time switch: vite.config.js demoSwitch). The reset itself is PY2's
// resetEverything (data/demo-reset.js): every store, then a reload.
import { useState } from "react";
import { DEMO } from "../../../assets/js/config/demo.js";
import { resetEverything } from "../../../assets/js/data/demo-reset.js";
import { RESET_CONFIRM } from "./UsersList.jsx";

export const RESET_WORD = "RESET";

export default function DemoTools() {
  const [typed, setTyped] = useState("");
  const [busy, setBusy] = useState(false);
  if (!DEMO.mode) return null;
  const ready = typed.trim() === RESET_WORD && !busy;
  const run = async (e) => {
    e.preventDefault();
    if (!ready) return;
    setBusy(true);
    await resetEverything();
    window.location.reload();
  };
  return (
    <section className="card" id="demo-tools" aria-labelledby="demo-tools-title">
      <div className="card__header"><h3 className="card__title" id="demo-tools-title">Demo tools</h3></div>
      <form className="card__body stack" onSubmit={run}>
        <p className="ds-hint">{RESET_CONFIRM}</p>
        <div className="ds-field">
          <label className="ds-field__label" htmlFor="demo-reset-word">Type {RESET_WORD} to confirm</label>
          <input className="input" id="demo-reset-word" autoComplete="off" spellCheck={false} value={typed} onChange={(e) => setTyped(e.target.value)} aria-describedby="demo-reset-note" />
        </div>
        <p className="ds-hint" id="demo-reset-note">Only in this demo: it has no effect on a real workspace.</p>
        <div><button type="submit" className="ds-btn ds-btn--danger" id="demo-reset" disabled={!ready}>{busy ? "Resetting..." : "Reset demo data"}</button></div>
      </form>
    </section>
  );
}