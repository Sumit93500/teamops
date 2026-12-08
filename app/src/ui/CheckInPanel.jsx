// CI1: the dashboard hero's ONE Check in / Check out button, in one place (Do next doesn't repeat it). CI2: a day holds several sessions.
//   Your shift     the shift card (name, hours, the check-in window) and an inline late note, inside the hero
//   Check in from  the place picker (ui/Select.jsx): Head office, Branch office (own and HR-added extra offices), Home (only when HR turned it
//                  on), an approved Temporary place (inside its dates), Client visit (a client from the list, today's own visit, or a new name
//                  typed: saved as provisional and flagged for review). Each with its icon, area colour and a hint ("Saved, 100 m radius").
//   The button     Check in or Check out, for the state the day is in; after a Check out the same button is Check in again (another session),
//                  until the day's most sessions.
//   Today          the sessions as a timeline: time, place icon and name, duration, the open one pulsing; flags; the day's total.
//   Location: read once, when the button is pressed (ui/readLocation.js), never in the background; a denied or missing reading never
//   blocks the punch (it is stored as "location not captured"). The short notice is on screen next to the button.
//   A missing check-out (an earlier day) and a wrong check-out are answered with the existing correction flow (Attendance requests).
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ICONS } from "../../../assets/js/ui/icons.js";
import { officeNow } from "../../../assets/js/data/shift-engine.js";
import { shiftDayFor } from "../../../assets/js/data/shift-days.js";
import { checkInChoices, checkInFrom, checkOutNow, choiceRefusal, punchStatus, todaySessions, soFar, NOTICE } from "../../../assets/js/data/check-in.js";
import { clientsList } from "../../../assets/js/data/clients.js";
import { formatDay } from "../../../assets/js/ui/leave-view.js";
import { useData, useCan } from "../data/hooks.js";
import { bump } from "../data/bus.js";
import { pageUrl, ATT_REQUESTS, PLACE_REQUEST } from "../routes.js";
import { useToast } from "./Toast.jsx";
import { readLocationOnce } from "./readLocation.js";
import Select from "./Select.jsx";
import { ShiftLine } from "./shifts.jsx";
import { lookOf, duration, twelve, flagWords } from "./placeLook.js";
import "../design/checkin.css";

const OTHER = "__other";
const CLIENT_ICON = lookOf("client").icon;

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

// The shift card and the late note, in the hero (CI2: back from the old Mark attendance page). The card is the shift line (ui/shifts.jsx,
// the hero's own while the panel doesn't show: the same id, the same words); late is judged on the day's FIRST check-in.
function ShiftCard({ userId, day, during }) {
  const late = day?.checkIn && day.minutesLate > 0;
  const lateSoon = day && !day.checkIn && day.overdue;
  return (
    <div className="ci-shift" id="checkin-shift">
      <ShiftLine userId={userId} id="dash-shift" compact during={during} />
      {late && <p className="ci-late" id="checkin-late" role="note">{`Late today: first check-in at ${twelve(day.checkIn)}, ${duration(day.minutesLate)} after the start.`}</p>}
      {lateSoon && <p className="ci-late" id="checkin-late" role="note">{`It's past ${twelve(day.lateAfter ?? day.shiftStart)}: a check-in now is marked late.`}</p>}
    </div>
  );
}

// The day's sessions as a timeline; the open one pulses.
function Timeline({ today }) {
  if (!today.count) return null;
  return (
    <section className="ci-today" id="checkin-today" aria-labelledby="checkin-today-title">
      <header className="ci-today__head">
        <h2 className="ci-today__title" id="checkin-today-title">Today</h2>
        <span className="ci-today__total" id="checkin-total">{`${duration(today.workedMinutes)} worked`}</span>
      </header>
      <ol className="ci-sessions">
        {today.sessions.map((s, i) => {
          const look = lookOf(s.type);
          const flags = flagWords(s);
          return (
            <li key={`${s.in}-${i}`} className={`ci-session${s.out ? "" : " is-open"}`} data-dom={look.dom} data-session={i}>
              <span className="ci-session__rail" aria-hidden="true"><span className={`ci-session__dot${s.out ? "" : " m-live-dot"}`} /></span>
              <span className="ci-session__icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d={look.icon} /></svg></span>
              <span className="ci-session__text">
                <span className="ci-session__place">{s.name}</span>
                <span className="ci-session__time">{s.out ? `${twelve(s.in)} to ${twelve(s.out)}` : `${twelve(s.in)}, still in`}</span>
                {flags.length > 0 && <span className="ci-session__flags">{flags.map((f) => <span key={f} className="dom-chip" data-dom="alert">{f}</span>)}</span>}
              </span>
              <span className="ci-session__dur">{duration(s.minutes)}</span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

export default function CheckInPanel({ userId }) {
  const toast = useToast();
  const askPlace = useCan("places:request");   // MG1: the picker's footer link
  const tick = useMinute();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [picked, setPicked] = useState(null);      // the choice key the person picked
  const [client, setClient] = useState("");        // a client id, or OTHER
  const [typed, setTyped] = useState("");          // a new client's name
  const d = useData(() => {
    const now = officeNow();
    return { status: punchStatus(userId, now), choices: checkInChoices(userId, now.date), clients: clientsList(), now, today: todaySessions(userId, now), day: shiftDayFor(userId, now.date, now) };
  }, [userId, tick]);
  const { status, choices, clients, today } = d;
  const visitToday = status.action === "check-in" ? status.visitToday : null;
  const usableKeys = choices.filter((c) => !c.disabled).map((c) => c.key);
  const key = choices.some((c) => c.key === picked) ? picked : (visitToday ? "client" : usableKeys[0] ?? choices[0]?.key ?? null);
  const choice = choices.find((c) => c.key === key) ?? null;
  const asClient = choice?.kind === "client";
  const out = status.action === "check-out";
  const why = !out && choice ? choiceRefusal(userId, choice, d.now) : null;
  const canPress = !busy && (out || (choice && !why));
  const pickOptions = choices.map((c) => ({ value: c.key, label: c.label, hint: c.hint, ...lookOf(c.type), disabled: c.disabled }));
  const clientOptions = [...clients.map((c) => ({ value: c.id, label: c.name, hint: c.provisional ? "New, to be reviewed" : "On the client list", icon: CLIENT_ICON, dom: "tasks" })),
    { value: OTHER, label: "Another client…", hint: "Type the name: your manager or HR reviews it", icon: CLIENT_ICON, dom: "neutral" }];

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
      const notes = [r.captured ? `${choice.label}'s location is saved. HR checks it.` : "", r.outsideByM ? `You are ${r.outsideByM} m outside ${choice.label}: your manager sees a flag.` : "",
        r.newClient ? "The new client is flagged for your manager or HR to review." : "", r.record?.flagReasons?.includes("shared-device") && !out ? "Flagged for HR: this device is registered to someone else too." : ""].filter(Boolean).join(" ");
      toast(out ? `Checked out.${loc}${r.flagged ? " Flagged for HR." : ""}` : `Checked in${where}.${loc}${notes ? ` ${notes}` : ""}`, "success");
      setTyped(""); setClient("");
    } finally { setBusy(false); }
  };

  if (status.action === "none") return null;
  return (
    <div className="ci-panel" id="checkin-panel" data-state={status.action}>
      <ShiftCard userId={userId} day={d.day} during={status.action === "check-out" || (status.action === "check-in" && status.again)} />
      {status.action === "done" ? (
        <p className="ci-line" id="checkin-done">{`Checked out at ${twelve(status.checkOut)}. That's the most check-ins a day allows. Wrong time? `}<Link className="link" to={pageUrl(ATT_REQUESTS)} id="checkin-fix">Ask for a fix</Link></p>
      ) : (
        <>
          {out ? (
            <p className="ci-line ci-line--strong" id="checkin-since">
              {`Checked in at ${twelve(status.since)}${status.via === "visit" ? ` at ${status.siteName}` : status.placeName ? ` from ${status.placeName}` : ""}`}
              <span className="ci-time" id="checkin-sofar">{soFar(status.minutes)} so far</span>
            </p>
          ) : (
            <>
              {status.lastOut && <p className="ci-line" id="checkin-last">{`Checked out at ${twelve(status.lastOut)}. Wrong time? `}<Link className="link" to={pageUrl(ATT_REQUESTS)} id="checkin-fix">Ask for a fix</Link></p>}
              <Select id="checkin-from" label="Check in from" value={key ?? ""} options={pickOptions} disabled={busy || !choices.length} placeholder="No place set"
                footer={askPlace ? <Link className="link" id="checkin-ask-place" to={pageUrl(PLACE_REQUEST)}>Need another place? Ask for a temporary place</Link> : null}
                onChange={(v) => { setPicked(v); setError(""); }} />
              {asClient && !visitToday && (
                <div className="ci-field">
                  <Select id="checkin-client" label="Client" value={client} options={clientOptions} disabled={busy} placeholder="Choose a client"
                    onChange={(v) => { setClient(v); setError(""); }} />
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
      <Timeline today={today} />
      {status.missed && (
        <p className="ci-line ci-line--warn" id="checkin-missed">{`You didn't check out on ${formatDay(status.missed.date)}. `}<Link className="link" to={pageUrl(ATT_REQUESTS)}>Ask for a fix</Link></p>
      )}
    </div>
  );
}