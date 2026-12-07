// CI1: the dashboard hero's ONE Check in / Check out button, in one place (Do next doesn't repeat it). Replaces the Mark attendance page.
//   Check in from   Head office / Branch office (the person's places: data/locations-store.js placesFor), Temporary home and Permanent
//                   home (only when HR has approved working from home for them and they have set it), and Client visit (a client from the
//                   list, today's own visit, or a new name typed: saved as provisional and flagged for review).
//   After checking in the same button is Check out, with the working time so far.
//   Location: read once, when the button is pressed (ui/readLocation.js), never in the background; a denied or missing reading never
//   blocks the punch (it is stored as "location not captured"). The short notice is on screen next to the button.
//   A missing check-out (an earlier day) and a wrong check-out are answered with the existing correction flow (Attendance requests).
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ICONS } from "../../../assets/js/ui/icons.js";
import { officeNow } from "../../../assets/js/data/shift-engine.js";
import { checkInChoices, checkInFrom, checkOutNow, choiceRefusal, punchStatus, soFar, NOTICE } from "../../../assets/js/data/check-in.js";
import { clientsList } from "../../../assets/js/data/clients.js";
import { formatDay } from "../../../assets/js/ui/leave-view.js";
import { useSession, useData } from "../data/hooks.js";
import { bump } from "../data/bus.js";
import { pageUrl, ATT_REQUESTS } from "../routes.js";
import { useToast } from "./Toast.jsx";
import { readLocationOnce } from "./readLocation.js";
import { placeLabel } from "../data/stamps.js";
import "../design/checkin.css";

const OTHER = "__other";
const twelve = (hm) => { const [h, m] = String(hm ?? "").split(":").map(Number); return Number.isFinite(h) ? `${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}` : hm; };

// a minute tick, from the start of the next minute (the working time so far moves)
function useMinute() {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    let interval = 0;
    const now = new Date();
    const timer = setTimeout(() => { setTick((t) => t + 1); interval = setInterval(() => setTick((t) => t + 1), 60000); }, (60 - now.getSeconds()) * 1000 - now.getMilliseconds());
    return () => { clearTimeout(timer); clearInterval(interval); };
  }, []);
  return tick;
}

export default function CheckInPanel({ userId }) {
  const toast = useToast();
  const tick = useMinute();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [picked, setPicked] = useState(null);      // the choice key the person picked
  const [client, setClient] = useState("");        // a client id, or OTHER
  const [typed, setTyped] = useState("");          // a new client's name
  const d = useData(() => ({ status: punchStatus(userId), choices: checkInChoices(userId), clients: clientsList(), now: officeNow() }), [userId, tick]);
  const { status, choices, clients } = d;
  const visitToday = status.action === "check-in" ? status.visitToday : null;
  const key = choices.some((c) => c.key === picked) ? picked : (visitToday ? "client" : choices[0]?.key ?? null);
  const choice = choices.find((c) => c.key === key) ?? null;
  const asClient = choice?.kind === "client";
  const out = status.action === "check-out";
  const why = !out && choice ? choiceRefusal(userId, choice, d.now) : null;
  const canPress = !busy && (out || (choice && !why));

  const press = async () => {
    if (busy) return;
    setBusy(true); setError("");
    try {
      const reading = await readLocationOnce();   // once, now, on this press
      let r;
      if (out) r = checkOutNow(userId, reading);
      else r = checkInFrom(userId, asClient ? { kind: "client", clientId: client && client !== OTHER ? client : undefined, clientName: client === OTHER ? typed : undefined } : { kind: "place", place: choice.place }, reading);
      if (!r.ok) { setError(r.error ?? "That didn't work."); return; }
      bump();
      const where = r.via === "visit" ? ` for ${r.siteName ?? "the visit"}` : "";
      const loc = r.located ? "" : " Location not captured.";
      toast(out ? `Checked out.${loc}${r.flagged ? " Flagged for HR." : ""}` : `Checked in${where}.${loc}${r.newClient ? " The new client is flagged for your manager or HR to review." : ""}${r.record?.flagged ? " Flagged for HR: this device is registered to someone else too." : ""}`, "success");
      setTyped(""); setClient("");
    } finally { setBusy(false); }
  };

  if (status.action === "none") return null;
  return (
    <div className="ci-panel" id="checkin-panel" data-state={status.action}>
      {status.action === "done" ? (
        <p className="ci-line" id="checkin-done">{`Checked out at ${twelve(status.checkOut)}. Wrong time? `}<Link className="link" to={pageUrl(ATT_REQUESTS)} id="checkin-fix">Ask for a fix</Link></p>
      ) : (
        <>
          {out ? (
            <p className="ci-line ci-line--strong" id="checkin-since">
              {`Checked in at ${twelve(status.since)}${status.via === "visit" ? ` at ${status.siteName}` : status.place ? ` from ${placeLabel(status.place)}` : ""}`}
              <span className="ci-time" id="checkin-sofar">{soFar(status.minutes)} so far</span>
            </p>
          ) : (
            <>
              <div className="ci-field">
                <label htmlFor="checkin-from" className="ci-label">Check in from</label>
                <div className="ds-control ds-control--select">
                  <select id="checkin-from" value={key ?? ""} disabled={busy || !choices.length} onChange={(e) => { setPicked(e.target.value); setError(""); }}>
                    {choices.length ? choices.map((c) => <option key={c.key} value={c.key}>{c.label}</option>) : <option value="">No place set</option>}
                  </select>
                </div>
              </div>
              {asClient && !visitToday && (
                <div className="ci-field">
                  <label htmlFor="checkin-client" className="ci-label">Client</label>
                  <div className="ds-control ds-control--select">
                    <select id="checkin-client" value={client} disabled={busy} onChange={(e) => { setClient(e.target.value); setError(""); }}>
                      <option value="">Choose a client</option>
                      {clients.map((c) => <option key={c.id} value={c.id}>{c.name}{c.provisional ? " (new, to be reviewed)" : ""}</option>)}
                      <option value={OTHER}>Another client…</option>
                    </select>
                  </div>
                  {client === OTHER && (
                    <div className="ds-control"><input id="checkin-client-name" type="text" maxLength={80} placeholder="Client's name" aria-label="New client's name" value={typed} disabled={busy}
                      onChange={(e) => { setTyped(e.target.value); setError(""); }} /></div>
                  )}
                </div>
              )}
              {asClient && visitToday && <p className="ci-line" id="checkin-visit">{`Today's visit: ${visitToday.siteName}`}</p>}
              {why && <p className="ci-line ci-line--warn" id="checkin-why">{why}</p>}
            </>
          )}
          <button type="button" className="ds-btn ds-btn--primary dh-mark m-press ci-button" id={out ? "check-out-btn" : "check-in-btn"} disabled={!canPress || (asClient && !out && !visitToday && !(client && (client !== OTHER || typed.trim().length >= 2)))} onClick={press} aria-busy={busy || undefined}>
            <svg className="icon" viewBox="0 0 24 24" aria-hidden="true"><path d={ICONS.clock} /></svg>{busy ? (out ? "Checking out…" : "Checking in…") : (out ? "Check out" : "Check in")}
          </button>
          <p className="ci-notice" id="checkin-notice">{NOTICE}</p>
          {error && <p className="ds-field__error" id="checkin-error" role="alert">{error}</p>}
        </>
      )}
      {status.missed && (
        <p className="ci-line ci-line--warn" id="checkin-missed">{`You didn't check out on ${formatDay(status.missed.date)}. `}<Link className="link" to={pageUrl(ATT_REQUESTS)}>Ask for a fix</Link></p>
      )}
    </div>
  );
}