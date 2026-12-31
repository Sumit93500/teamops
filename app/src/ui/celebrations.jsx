// CE1 (Round B, 2026-12-24): birthdays and anniversaries on every role's dashboard (data/celebrations.js decides who and what).
//   CelebrationsCard   ONE card in the dashboard grid: today's tiles (the face on the person's colour, the name, "Birthday today",
//                      "3 years at work", "Anniversary today"; birthday violet, work blue, wedding rose), each with Send wishes; then
//                      "Coming up" for the next 7 days; and, on the person's own day and 3 days after, "Wishes for you". Not drawn at all
//                      when there is nothing today, nothing coming and no wishes to read. Never a year, never an age.
//   WishSheet          the quick wishes (emoji chips) and an optional note (200 at most, counted); a bottom sheet on a phone. After
//                      sending: "Wished" with Edit and Delete (the sender's own only).
//   CelebrationBanner  the person's own day: "Happy Birthday, Arjun!" (or the anniversary words), dismissible for the day.
//   Confetti           the first dashboard open of a day with a celebration: one CSS burst (48 shapes, transform and opacity, 2.2 s,
//                      no pointer events, paused while the tab is hidden); under reduced motion a still sparkle instead; never twice a day
//                      ("officeos:celebrated:<employeeId>").
//   CelebrationPrefs   My Profile's card: the wedding anniversary (optional, personal), share it, hide my celebrations.
import { useEffect, useId, useState } from "react";
import { celebrationsFor, myOccasionsToday, wallFor, sendWish, editWish, deleteWish, myWish, quickWishesFor, quickText, MAX_NOTE, WALL_DAYS,
  celebratedOn, markCelebrated, celebrationProfile, setCelebrationProfile } from "../../../assets/js/data/celebrations.js";
import { calendarSettings } from "../../../assets/js/data/calendar.js";
import { load, save } from "../../../assets/js/core/storage.js";
import { avatarClass, formatDay, todayIso, localDateOf } from "../../../assets/js/ui/leave-view.js";
import { useData, useSession } from "../data/hooks.js";
import { bump } from "../data/bus.js";
import { useToast } from "./Toast.jsx";
import { useConfirm } from "../components/Confirm.jsx";
import Modal from "../components/Modal.jsx";
import { initialsFrom } from "../shell/media.js";
import { motionOn } from "./motion.js";   // design/roundb.css draws it (imported last by main.jsx)
import DateInput from "./DateInput.jsx";   // POLISH-1 (D13): the one date field

const first = (name) => String(name ?? "").trim().split(/\s+/)[0] ?? "";
const WEEKDAY = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
// "Tomorrow" or "Sat, 26 Dec": the day and month only
const whenWords = (item) => (item.inDays === 1 ? "Tomorrow" : `${WEEKDAY[new Date(`${item.day}T12:00:00`).getDay()]}, ${formatDay(item.day)}`);
const clock = (iso) => { const d = new Date(iso); const h = d.getHours(), m = d.getMinutes(); return `${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`; };
const sentWhen = (iso, today) => { const day = localDateOf(iso); return day === today ? `Today, ${clock(iso)}` : `${formatDay(day)}, ${clock(iso)}`; };
const OCC_EMOJI = { birthday: "🎂", work: "🏅", marriage: "💐" };
const Face = ({ id, name, size = "" }) => <span className={`${avatarClass(id)} cb-face${size ? ` cb-face--${size}` : ""}`} aria-hidden="true">{initialsFrom(name)}</span>;

// ---------- the wish sheet ----------
function WishSheet({ item, wish, onClose }) {
  const { userId } = useSession();
  const toast = useToast();
  const quick = quickWishesFor(item.occasion);
  const [pick, setPick] = useState(wish?.quick ?? null);
  const [note, setNote] = useState(wish?.text ?? "");
  const noteId = useId();
  const send = () => {
    const r = wish ? editWish(userId, wish.id, { text: note, quick: pick }) : sendWish(userId, { toId: item.personId, occasion: item.occasion, day: item.day, text: note, quick: pick }, todayIso());
    if (!r.ok) { toast(r.error, r.duplicate ? "info" : "danger"); if (r.duplicate) onClose(); return; }
    bump();
    toast(wish ? (r.changed ? "Wishes updated." : "Nothing changed.") : `Wishes sent to ${first(item.name)}.`, "success");
    onClose();
  };
  return (
    <Modal open onClose={onClose} id="wish-sheet" phoneSheet title={wish ? `Edit your wishes for ${first(item.name)}` : `Send wishes to ${first(item.name)}`} desc={item.todayLabel}
      footer={<><button type="button" className="btn" onClick={onClose}>Cancel</button><button type="button" className="btn btn--primary" id="wish-send" onClick={send} disabled={!pick && !note.trim()}>{wish ? "Save" : "Send"}</button></>}>
      <div className="cb-quick" role="group" aria-label="Quick wishes">
        {quick.map((q) => (
          <button key={q.id} type="button" className={`cb-quick__chip${pick === q.id ? " is-on" : ""}`} aria-pressed={pick === q.id} data-quick={q.id} onClick={() => setPick(pick === q.id ? null : q.id)}>
            <span aria-hidden="true">{q.emoji}</span>{q.text}
          </button>
        ))}
      </div>
      <div className="cb-note">
        <label className="form-label" htmlFor={noteId}>Add a note (optional)</label>
        <textarea className="textarea" id={noteId} data-wish-note="" rows={3} maxLength={MAX_NOTE} value={note} onChange={(e) => setNote(e.target.value)} aria-describedby={`${noteId}-n`} />
        <span className="cb-note__n" id={`${noteId}-n`} aria-live="polite">{`${note.length} / ${MAX_NOTE}`}</span>
      </div>
    </Modal>
  );
}

// ---------- a tile for today ----------
function Tile({ item, today, onWish }) {
  const { userId } = useSession();
  const toast = useToast();
  const confirm = useConfirm();
  const mine = useData(() => myWish(userId, item.personId, item.occasion, item.day), [userId, item.key]);
  const remove = async () => {
    if (!(await confirm({ message: `Delete your wishes for ${first(item.name)}?`, confirmLabel: "Delete", cancelLabel: "Keep", danger: true }))) return;
    const r = deleteWish(userId, mine.id);
    if (!r.ok) { toast(r.error, "danger"); return; }
    bump();
    toast("Wishes deleted.", "success");
  };
  return (
    <li className="cb-tile" data-occasion={item.occasion} data-person={item.personId}>
      <Face id={item.personId} name={item.name} />
      <span className="cb-tile__text">
        <span className="cb-tile__name">{item.name}</span>
        <span className="cb-tile__what"><span aria-hidden="true">{OCC_EMOJI[item.occasion]} </span>{item.todayLabel}</span>
      </span>
      <span className="cb-tile__act">
        {mine ? (
          <>
            <span className="cb-wished" data-wished=""><span aria-hidden="true">✓ </span>Wished</span>
            <button type="button" className="cb-link" data-wish-edit="" onClick={() => onWish(item, mine)} aria-label={`Edit your wishes for ${item.name}`}>Edit</button>
            <button type="button" className="cb-link cb-link--danger" data-wish-delete="" onClick={remove} aria-label={`Delete your wishes for ${item.name}`}>Delete</button>
          </>
        ) : <button type="button" className="cb-send" data-wish-open="" onClick={() => onWish(item, null)} disabled={item.day !== today}>Send wishes</button>}
      </span>
    </li>
  );
}

// ---------- the card ----------
export function CelebrationsCard({ today = todayIso(), sparkle = false }) {
  const { userId } = useSession();
  const d = useData(() => ({ c: celebrationsFor(userId, today), wall: wallFor(userId, today), me: myOccasionsToday(userId, today) }), [userId, today]);
  const [sheet, setSheet] = useState(null);   // { item, wish }
  const { today: now, coming } = d.c;
  if (!now.length && !coming.length && !d.wall.length) return null;
  return (
    <section className="dh-panel cb-card" id="dash-celebrations" aria-labelledby="dash-celebrations-title">
      <header className="dh-panel__head">
        <h2 className="dh-h2" id="dash-celebrations-title">Celebrations</h2>
        {now.length > 0 && <span className="dh-panel__count" aria-hidden="true">{now.length}</span>}
        {sparkle && <Confetti mode="sparkle" />}
      </header>
      {d.wall.length > 0 && (
        <div className="cb-wall" id="cb-wall" aria-labelledby="cb-wall-title" role="region">
          <h3 className="cb-h3" id="cb-wall-title">Wishes for you <span className="cb-h3__n" data-wall-count={d.wall.length}>{d.wall.length}</span></h3>
          <ul className="cb-wall__list">
            {d.wall.map((w) => (
              <li key={w.id} className="cb-wish" data-wish={w.id}>
                <Face id={w.fromId} name={w.fromName} size="sm" />
                <span className="cb-wish__body">
                  <span className="cb-wish__head"><span className="cb-wish__name">{w.fromName}</span><span className="cb-wish__when">{sentWhen(w.at, today)}</span></span>
                  {w.quick && <span className="cb-wish__quick">{quickText(w)}</span>}
                  {w.text && <span className="cb-wish__text">{w.text}</span>}
                </span>
              </li>
            ))}
          </ul>
          <p className="cb-hint">{`Wishes stay here for ${WALL_DAYS} days after your day.`}</p>
        </div>
      )}
      {now.length > 0 && (
        <ul className="cb-today" aria-label="Today">
          {now.map((item) => <Tile key={item.key} item={item} today={today} onWish={(it, wish) => setSheet({ item: it, wish })} />)}
        </ul>
      )}
      {coming.length > 0 && (
        <>
          <h3 className="cb-h3" id="cb-coming-title">Coming up</h3>
          <ul className="cb-coming" aria-labelledby="cb-coming-title">
            {coming.map((item) => (
              <li key={item.key} className="cb-soon" data-occasion={item.occasion} data-person={item.personId}>
                <Face id={item.personId} name={item.name} size="sm" />
                <span className="cb-soon__name">{item.name}</span>
                <span className="cb-soon__what">{item.label}</span>
                <span className="cb-soon__when">{whenWords(item)}</span>
              </li>
            ))}
          </ul>
        </>
      )}
      {sheet && <WishSheet item={sheet.item} wish={sheet.wish} onClose={() => setSheet(null)} />}
    </section>
  );
}

// ---------- the once-a-day burst ----------
const SHAPES = 48;
const PIECES = Array.from({ length: SHAPES }, (_, i) => {
  const r = (n) => ((Math.sin((i + 1) * 9301 + n * 49297) + 1) / 2);   // steady per piece, no Math.random (the same burst every time)
  return { x: Math.round(r(1) * 100), dx: Math.round((r(2) - 0.5) * 160), delay: Math.round(r(3) * 360), rot: Math.round((r(4) - 0.5) * 1080), c: i % 6, s: i % 3, dur: 1700 + Math.round(r(5) * 500) };
});
export function Confetti({ mode }) {
  if (mode === "sparkle") return <span className="cb-sparkle" aria-hidden="true" data-sparkle="">✨</span>;
  return (
    <div className="cb-confetti" aria-hidden="true" data-confetti="">
      {PIECES.map((p, i) => <span key={i} className={`cb-bit cb-bit--${p.s}`} style={{ "--x": `${p.x}vw`, "--dx": `${p.dx}px`, "--d": `${p.delay}ms`, "--rot": `${p.rot}deg`, "--t": `${p.dur}ms`, "--c": `var(--cb-c${p.c})` }} />)}
    </div>
  );
}
// once a day per person: the burst (or, with motion off, the still sparkle) when today has a celebration to show
export function useCelebrationBurst(active, today = todayIso()) {
  const { userId } = useSession();
  const [burst, setBurst] = useState(null);
  useEffect(() => {
    if (!active || !userId || celebratedOn(userId) === today) return;
    markCelebrated(userId, today);
    setBurst(motionOn() ? "confetti" : "sparkle");
  }, [active, userId, today]);
  useEffect(() => {
    if (burst !== "confetti") return undefined;
    const t = window.setTimeout(() => setBurst(null), 2400);
    return () => window.clearTimeout(t);
  }, [burst]);
  return burst;
}
// for the dashboard: is there a celebration today (a colleague's, or their own), and is there anything for the card at all?
export function useCelebrationState(today = todayIso()) {
  const { userId } = useSession();
  return useData(() => {
    const c = celebrationsFor(userId, today), wall = wallFor(userId, today).length, mine = myOccasionsToday(userId, today).length;
    return { today: c.today.length > 0 || mine > 0, card: c.today.length + c.coming.length + wall > 0 };
  }, [userId, today]);
}

// ---------- the person's own day ----------
const hiddenKey = (id) => `celebration-banner:${id}`;
const BANNER = {
  birthday: (n) => [`Happy Birthday, ${n}!`, "Wishing you a wonderful year ahead."],
  work: (n, item) => [`Happy work anniversary, ${n}!`, `${item.label}. Thank you for all you bring.`],
  marriage: (n) => [`Happy anniversary, ${n}!`, "Wishing you both a lovely day."],
};
export function CelebrationBanner({ today = todayIso() }) {
  const { userId, user } = useSession();
  const d = useData(() => ({ mine: myOccasionsToday(userId, today), wall: wallFor(userId, today).length, hidden: load(hiddenKey(userId)) === today }), [userId, today]);
  if (!d.mine.length || d.hidden) return null;
  const item = d.mine[0];
  const [title, line] = BANNER[item.occasion](first(user?.name), item);
  const dismiss = () => { save(hiddenKey(userId), today); bump(); };
  return (
    <section className="cb-banner" id="cb-banner" data-occasion={item.occasion} aria-labelledby="cb-banner-title">
      <span className="cb-banner__emoji" aria-hidden="true">{OCC_EMOJI[item.occasion]}</span>
      <div className="cb-banner__text">
        <h2 className="cb-banner__title" id="cb-banner-title">{title}</h2>
        <p className="cb-banner__line">{line}{d.wall > 0 && <> <a className="cb-banner__link" href="#cb-wall">{`${d.wall} ${d.wall === 1 ? "wish" : "wishes"} for you`}</a></>}</p>
      </div>
      <button type="button" className="cb-banner__close" aria-label="Dismiss for today" onClick={dismiss}><svg className="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg></button>
    </section>
  );
}

// ---------- My Profile: the person's own choices ----------
export function CelebrationPrefs({ userId: personId }) {
  const { userId } = useSession();
  const toast = useToast();
  const p0 = useData(() => celebrationProfile(personId), [personId]);
  const on = useData(() => calendarSettings().showBirthdays, []);
  const [f, setF] = useState(p0);
  useEffect(() => setF(p0), [p0.marriageDate, p0.shareMarriage, p0.hideCelebrations]);   // eslint-disable-line react-hooks/exhaustive-deps
  const changed = f.marriageDate !== p0.marriageDate || f.shareMarriage !== p0.shareMarriage || f.hideCelebrations !== p0.hideCelebrations;
  const saveIt = (e) => {
    e.preventDefault();
    const r = setCelebrationProfile(userId, personId, f);
    if (!r.ok) { toast(r.error, "danger"); return; }
    bump();
    toast("Saved.", "success");
  };
  return (
    <section className="card" id="my-celebrations">
      <div className="card__header"><h3 className="card__title">Celebrations</h3><span className="card__meta">Personal</span></div>
      <form className="card__body stack cb-prefs" onSubmit={saveIt}>
        {!on && <p className="text-sm text-muted" id="cb-prefs-off">Birthdays and anniversaries are turned off for the company.</p>}
        <div className="form-field">
          <label className="form-label" htmlFor="cb-marriage">Wedding anniversary (optional)</label>
          <DateInput className="input" id="cb-marriage" type="date" max={todayIso()} value={f.marriageDate} onChange={(e) => setF({ ...f, marriageDate: e.target.value })} aria-describedby="cb-marriage-hint" />
          <span className="form-hint" id="cb-marriage-hint">Only the day and month are ever shown, and only if you share it.</span>
        </div>
        <label className="cb-check"><input type="checkbox" id="cb-share" checked={f.shareMarriage} onChange={(e) => setF({ ...f, shareMarriage: e.target.checked })} />Share my wedding anniversary with colleagues</label>
        <label className="cb-check"><input type="checkbox" id="cb-hide" checked={f.hideCelebrations} onChange={(e) => setF({ ...f, hideCelebrations: e.target.checked })} />Hide my birthday and anniversaries</label>
        <div><button type="submit" className="btn btn--primary btn--sm" id="cb-prefs-save" disabled={!changed}>Save</button></div>
      </form>
    </section>
  );
}