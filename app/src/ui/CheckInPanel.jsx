// CI1: the dashboard hero's ONE Check in / Check out button, in one place (Do next doesn't repeat it). CI2: a day holds several sessions.
// TE1 (CI3): the compact card, three lines at most:
//   1  the shift on one line ("General 09:30 to 18:30, check-in open until 18:30", cut short with its whole sentence as the title), and a
//      late note as a small chip on the same line
//   2  Check in from (ui/Select.jsx) and the Check in / Check out button SIDE BY SIDE; while checked in, "Checked in at 9:12 AM from Head
//      office, 2h 10m so far" takes the picker's place. Head office, Branch office, Home (only when HR turned it on), a temporary home or an
//      approved temporary place (inside its dates), Client visit. Each with its icon, area colour and hint ("Saved, 100 m radius").
//   3  only when the day has sessions: ONE summary line, "2 sessions, 6h 45m so far", with a chevron that opens the Today timeline
//      (collapsed at first, animated, a button with aria-expanded: Enter and Space work; reduced motion: no animation)
//   The button is Check in or Check out for the state the day is in; after a Check out the same button is Check in again (another session),
//   until the day's most sessions. Location: read once, when the button is pressed (ui/readLocation.js), never in the background. RD2-D: a
//   denied or missing reading, or one outside the place, refuses the punch (data/check-in.js), with the link to ask for a regularisation.
//   The short notice stays under the row.
// RD2-D: the punch window. Before it the button is disabled with "Check-in opens at HH:MM."; after the shift's end it is disabled with
//   "Your shift ended at HH:MM. If you missed a check-out, ask for a fix." (the link opens Attendance requests). An open session is not closed.
//   A missing check-out (an earlier day) and a wrong check-out are answered with the existing correction flow (Attendance requests).
// RT4a: "Check where I am", a pin button in the row between the picker and Check in: pressed by the person (never on its own), it reads
//   the location once and says, in the place's colour, on a line above the row, where they are against the chosen place: "Inside Head
//   office, 40 m", "320 m outside Head office", or location off / not available (the card keeps TE1's compact height until then).
//   A Check in or Check out press within 2 minutes (WHERE_FRESH_MS) uses that reading; later it reads again. In "block" mode a
//   check-in with no usable location is refused, with the link to ask for a regularisation (Attendance requests).
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ICONS } from "../../../assets/js/ui/icons.js";
import { officeNow } from "../../../assets/js/data/shift-engine.js";
import { shiftDayFor } from "../../../assets/js/data/shift-days.js";
import { checkInChoices, checkInFrom, checkOutNow, choiceRefusal, punchStatus, todaySessions, soFar, placeCheck, NOTICE_WHERE, WHERE_FRESH_MS } from "../../../assets/js/data/check-in.js";
import { maySetTemporaryHome } from "../../../assets/js/data/saved-places.js";
import { clientsList } from "../../../assets/js/data/clients.js";
import { formatDay } from "../../../assets/js/ui/leave-view.js";
import { useData } from "../data/hooks.js";
import { bump } from "../data/bus.js";
import { pageUrl, ATT_REQUESTS, MY_LOCATIONS } from "../routes.js";
import { useToast } from "./Toast.jsx";
import { readLocationOnce } from "./readLocation.js";
import Select from "./Select.jsx";
import { ShiftLine } from "./shifts.jsx";
import { lookOf, duration, twelve, flagWords } from "./placeLook.js";
import "../design/checkin.css";

const OTHER = "__other";
const PIN = "M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11zM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z";
// RT4a: Check where I am, in words and a tone (success / warning / danger / neutral)
export function whereWords(w) {
  if (!w) return null;
  if (w.state === "inside") return { tone: "success", text: `Inside ${w.name}, ${w.distanceM} m` };
  // RD2-D (R2): outside the place or with no location a punch is refused in every place mode
  if (w.state === "outside") return { tone: "danger", text: `${w.outsideByM} m outside ${w.name}`, sub: "A check-in here is refused." };
  if (w.state === "off") return { tone: "danger", text: "Location off or not available", sub: "Turn it on to check in here." };
  if (w.state === "unsaved") return { tone: "neutral", text: `${w.name} has no saved location yet`, sub: "Your check-in saves it." };
  if (w.state === "client") return { tone: "neutral", text: "A client visit has no fixed place to check" };
  return { tone: "neutral", text: "That place can't be checked" };
}
const CLIENT_ICON = lookOf("client").icon;
const CHEVRON = "M6 9l6 6 6-6";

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

// Line 1: the shift on one line, and the late note as a chip on the same line (late is judged on the day's FIRST check-in).
function ShiftTop({ userId, day, during }) {
  const late = day?.checkIn && day.minutesLate > 0;
  const lateSoon = day && !day.checkIn && day.overdue;
  const lateFull = late ? `Late today: first check-in at ${twelve(day.checkIn)}, ${duration(day.minutesLate)} after the start.` : lateSoon ? `It's past ${twelve(day.lateAfter ?? day.shiftStart)}: a check-in now is marked late.` : "";
  return (
    <div className="ci-shift" id="checkin-shift">
      <ShiftLine userId={userId} id="dash-shift" oneLine during={during} />
      {lateFull && <span className="ci-late" id="checkin-late" role="note" title={lateFull} aria-label={lateFull}>{late ? `Late ${duration(day.minutesLate)}` : "Late if now"}</span>}
    </div>
  );
}

// The day's sessions as a timeline; the open one pulses.
function Timeline({ today }) {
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

// Line 3: the day's sessions in one line; the chevron opens the timeline (collapsed at first)
function Summary({ today, done, children }) {
  const [open, setOpen] = useState(false);
  const words = `${today.count} ${today.count === 1 ? "session" : "sessions"}, ${duration(today.workedMinutes)} ${done ? "worked" : "so far"}`;
  return (
    <div className="ci-sum" data-open={open ? "true" : "false"}>
      <button type="button" className="ci-sum__toggle m-ring" id="checkin-summary" aria-expanded={open} aria-controls="checkin-more" onClick={() => setOpen((o) => !o)}>
        <span className="ci-sum__dot" aria-hidden="true" />
        <span className="ci-sum__words">{words}</span>
        <span className="ci-sum__hint">{open ? "Hide" : "Show"}</span>
        <svg className="ci-sum__chev" viewBox="0 0 24 24" aria-hidden="true"><path d={CHEVRON} /></svg>
      </button>
      <div className="ci-more" id="checkin-more" inert={!open} aria-hidden={!open}>
        <div className="ci-more__inner">{children}</div>
      </div>
    </div>
  );
}

export default function CheckInPanel({ userId }) {
  const toast = useToast();
  const tick = useMinute();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [errorCode, setErrorCode] = useState("");   // RT4a: "no-location" adds the regularisation link
  const [spot, setSpot] = useState(null);           // RT4a: { reading, at } from Check where I am
  const [locating, setLocating] = useState(false);
  const [picked, setPicked] = useState(null);      // the choice key the person picked
  const [client, setClient] = useState("");        // a client id, or OTHER
  const [typed, setTyped] = useState("");          // a new client's name
  const d = useData(() => {
    const now = officeNow();
    return { status: punchStatus(userId, now), choices: checkInChoices(userId, now.date), clients: clientsList(), now, today: todaySessions(userId, now), day: shiftDayFor(userId, now.date, now),
      setTemp: maySetTemporaryHome(userId) };
  }, [userId, tick]);
  const { status, choices, clients, today } = d;
  const visitToday = status.action === "check-in" ? status.visitToday : null;
  const usableKeys = choices.filter((c) => !c.disabled).map((c) => c.key);
  const key = choices.some((c) => c.key === picked) ? picked : (visitToday ? "client" : usableKeys[0] ?? choices[0]?.key ?? null);
  const choice = choices.find((c) => c.key === key) ?? null;
  const asClient = choice?.kind === "client";
  const closed = status.action === "closed";   // RD2-D: the shift's window has closed
  const out = status.action === "check-out" || (closed && status.open);
  const done = status.action === "done";
  const why = !out && !closed && choice ? choiceRefusal(userId, choice, d.now) : null;
  const canPress = !busy && !closed && (out || (choice && !why));
  const pickOptions = choices.map((c) => ({ value: c.key, label: c.label, hint: c.hint, ...lookOf(c.type), disabled: c.disabled }));
  const clientOptions = [...clients.map((c) => ({ value: c.id, label: c.name, hint: c.provisional ? "New, to be reviewed" : "On the client list", icon: CLIENT_ICON, dom: "tasks" })),
    { value: OTHER, label: "Another client…", hint: "Type the name: your manager or HR reviews it", icon: CLIENT_ICON, dom: "neutral" }];

  // RT4a: read once, on this press; the status shows before the Check in button is pressed
  const checkWhere = async () => {
    if (busy || locating) return;
    setLocating(true);
    try { setSpot({ reading: await readLocationOnce(), at: Date.now() }); } finally { setLocating(false); }
  };
  const whereNow = spot && !out && choice ? whereWords(placeCheck(userId, choice, spot.reading, d.now)) : null;
  const press = async () => {
    if (busy) return;
    setBusy(true); setError(""); setErrorCode("");
    try {
      // RT4a: a Check where I am reading under 2 minutes old is used; otherwise read once, now, on this press
      const fresh = spot?.reading && Date.now() - spot.at < WHERE_FRESH_MS;
      const reading = fresh ? spot.reading : await readLocationOnce();
      if (!fresh) setSpot({ reading, at: Date.now() });
      let r;
      if (out) r = checkOutNow(userId, reading);
      else r = checkInFrom(userId, asClient ? { kind: "client", clientId: client && client !== OTHER ? client : undefined, clientName: client === OTHER ? typed : undefined } : { kind: "place", place: choice.place }, reading);
      if (!r.ok) { setError(r.error ?? "That didn't work."); setErrorCode(r.code ?? ""); return; }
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
  const fixLink = <Link className="link" to={pageUrl(ATT_REQUESTS)} id="checkin-fix">Ask for a fix</Link>;
  return (
    <div className="ci-panel" id="checkin-panel" data-state={status.action}>
      <ShiftTop userId={userId} day={d.day} during={out || (status.action === "check-in" && status.again)} />
      {done ? (
        <p className="ci-line" id="checkin-done">{`Checked out at ${twelve(status.checkOut)}. That's the most check-ins a day allows. Wrong time? `}{fixLink}</p>
      ) : (
        <>
          {!out && (
            <p className="ci-where" id="checkin-where-line" hidden={!whereNow || undefined}>{/* RT4a: the status, above the row, once there is one (the card keeps its height until then) */}
              <span className="ci-where__status" id="checkin-where" role="status" data-tone={whereNow?.tone ?? undefined} hidden={!whereNow || undefined}>
                {whereNow && <><span className="ci-where__dot" aria-hidden="true" /><span className="ci-where__text">{whereNow.text}</span>{whereNow.sub && <span className="ci-where__sub">{whereNow.sub}</span>}</>}
              </span>
            </p>
          )}
          <div className="ci-row">
            {out ? (
              <p className="ci-since" id="checkin-since">
                <span className="ci-since__where">{`Checked in at ${twelve(status.since)}${status.via === "visit" ? ` at ${status.siteName}` : status.placeName ? ` from ${status.placeName}` : ""}`}</span>
                {!closed && <span className="ci-time" id="checkin-sofar">{soFar(status.minutes)} so far</span>}
              </p>
            ) : (
              <Select id="checkin-from" label="Check in from" className="ci-pick" value={key ?? ""} options={pickOptions} disabled={busy || closed || !choices.length} placeholder="No place set"
                footer={d.setTemp ? <Link className="link" id="checkin-ask-place" to={`${pageUrl(MY_LOCATIONS)}#set-temporary-home`}>Need a PG or another place? Set a temporary home</Link> : null}
                onChange={(v) => { setPicked(v); setError(""); setErrorCode(""); }} />
            )}
            {!out && (   /* RT4a: Check where I am, a pin button in the row (its name for screen readers and as its tooltip) */
              <button type="button" className="ds-btn ci-where__btn m-press" id="checkin-where-btn" title="Check where I am" onClick={checkWhere} disabled={busy || locating || closed || !choice} aria-busy={locating || undefined}>
                <svg className="icon" viewBox="0 0 24 24" aria-hidden="true"><path d={PIN} /></svg><span className="visually-hidden">{locating ? "Checking…" : "Check where I am"}</span>
              </button>
            )}
            <button type="button" className="ds-btn ds-btn--primary dh-mark m-press ci-button" id={out ? "check-out-btn" : "check-in-btn"} disabled={!canPress || (asClient && !out && !visitToday && !(client && (client !== OTHER || typed.trim().length >= 2)))} onClick={press} aria-busy={busy || undefined}>
              <svg className="icon" viewBox="0 0 24 24" aria-hidden="true"><path d={ICONS.clock} /></svg>{busy ? (out ? "Checking out…" : "Checking in…") : (out ? "Check out" : "Check in")}
            </button>
          </div>
          {!out && asClient && !visitToday && (
            <div className="ci-field">
              <Select id="checkin-client" label="Client" value={client} options={clientOptions} disabled={busy} placeholder="Choose a client"
                onChange={(v) => { setClient(v); setError(""); }} />
              {client === OTHER && (
                <div className="ds-control"><input id="checkin-client-name" type="text" maxLength={80} placeholder="Client's name" aria-label="New client's name" value={typed} disabled={busy}
                  onChange={(e) => { setTyped(e.target.value); setError(""); }} /></div>
              )}
            </div>
          )}
          {!out && asClient && visitToday && <p className="ci-line" id="checkin-visit">{`Today's visit: ${visitToday.siteName}`}</p>}
          {why && <p className="ci-line ci-line--warn" id="checkin-why">{why}</p>}
          {closed && <p className="ci-line ci-line--warn" id="checkin-closed" data-open={status.open ? "true" : "false"}>{`Your shift ended at ${status.ended}. If you missed a check-out, `}<Link className="link" to={pageUrl(ATT_REQUESTS)} id="checkin-closed-fix">ask for a fix</Link>.</p>}
          <p className="ci-notice" id="checkin-notice">{NOTICE_WHERE}</p>
          {error && <p className="ds-field__error" id="checkin-error" role="alert">{error}{errorCode === "no-location" && <> <Link className="link" to={pageUrl(ATT_REQUESTS)} id="checkin-regularise">Ask for a regularisation</Link></>}</p>}
        </>
      )}
      {today.count > 0 && (
        <Summary today={today} done={done || (!out && Boolean(status.lastOut))}>
          <Timeline today={today} />
          {!done && !out && status.lastOut && <p className="ci-line" id="checkin-last">{`Checked out at ${twelve(status.lastOut)}. Wrong time? `}{fixLink}</p>}
        </Summary>
      )}
      {status.missed && (
        <p className="ci-line ci-line--warn" id="checkin-missed">{`You didn't check out on ${formatDay(status.missed.date)}. `}<Link className="link" to={pageUrl(ATT_REQUESTS)}>Ask for a fix</Link></p>
      )}
    </div>
  );
}