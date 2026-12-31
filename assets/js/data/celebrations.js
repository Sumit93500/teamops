// data/celebrations.js (CE1, Round B, 2026-12-24): birthdays and anniversaries for the dashboard's Celebrations card, and the wishes people send.
//   "officeos:celebration-profile"  { version: 1, people: { [employeeId]: { marriageDate, shareMarriage, hideCelebrations, setBy, setAt } } }
//       kept apart from the user records, so no stored record is rewritten; a person missing here has none of it: no marriage date,
//       not shared, not hidden. Set by the person themself (My Profile) or by HR (users:edit, the employee form).
//   "officeos:wishes"  { version: 1, nextNum, list: [{ id "WS-n", toId, fromId, occasion, day (YYYY-MM-DD), text (0-200), quick | null, at (ISO) }] }
//   "officeos:celebrated:<employeeId>"  "YYYY-MM-DD"  the last day the confetti played for this person (once a day, never replayed)
//
// Occasions, read from the person's own data:
//   birthday   the date of birth (dob), from the year after it
//   work       the date of joining, from the first full year: "N years at work"
//   marriage   marriageDate, ONLY when it is entered AND shareMarriage is true (default false)
// 29 February falls on 28 February in a year that isn't a leap year. A birth year, a marriage year or an age is never given out.
// The company switch calendarSettings().showBirthdays (HR) governs everything: off = nothing anywhere. A person with hideCelebrations
// is never shown, not even to themself. Only people the viewer can see in the directory are shown, and only they can be wished.
// Wishes: never to oneself; one per sender, person, occasion and day (a repeat changes nothing and says so); seen only by the person
// wished and the sender; on the person's wall until 3 days after the day; the sender may edit or delete their own. Audit: wish-sent,
// never the note's words. No permission of its own.
//
//   OCCASIONS  QUICK_WISHES  quickWishesFor(occasion)  WALL_DAYS  COMING_DAYS
//   celebrationProfile(id)  setCelebrationProfile(actorId, id, fields)  mayEditCelebrationProfile(actorId, id)
//   occasionsOn(person, iso)  celebrationsFor(viewerId, date) -> { on, today: [item], coming: [item] }   myOccasionsToday(viewerId, date) -> [item]
//   item { key, personId, name, occasion, day, label, todayLabel, inDays }
//   sendWish(fromId, { toId, occasion, day, text, quick }, today)  editWish(actorId, id, { text, quick })  deleteWish(actorId, id)
//   myWish(fromId, toId, occasion, day)  wallFor(viewerId, date) -> [wish]   wishesSentBy(fromId)
//   celebratedOn(employeeId)  markCelebrated(employeeId, day)
import { load, save } from "../core/storage.js";
import { getUser, joiningDate } from "./store.js";
import { hasPermission } from "../config/roles.js";
import { dayNumber, isoFromDayNumber, isValidDate } from "./holidays.js";
import { calendarSettings } from "./calendar.js";
import { directoryRows } from "./directory.js";
import { logEvent } from "./audit-trail.js";

const PROFILE_KEY = "celebration-profile";
const WISH_KEY = "wishes";
const celebratedKey = (id) => `celebrated:${id}`;
export const WALL_DAYS = 3;
export const COMING_DAYS = 7;
export const MAX_NOTE = 200;
export const OCCASIONS = ["birthday", "work", "marriage"];
const OCCASION_WORDS = { birthday: "Birthday", work: "Work anniversary", marriage: "Wedding anniversary" };
export const occasionWord = (o) => OCCASION_WORDS[o] ?? "Celebration";

// 8 quick wishes; each occasion offers the ones that fit it (6 or 7).
export const QUICK_WISHES = [
  { id: "hbd", emoji: "🎂", text: "Happy birthday!", for: ["birthday"] },
  { id: "anniv", emoji: "💐", text: "Happy anniversary!", for: ["work", "marriage"] },
  { id: "great-day", emoji: "🥳", text: "Have a great day!", for: OCCASIONS },
  { id: "best", emoji: "🌟", text: "Wishing you the very best", for: OCCASIONS },
  { id: "many-more", emoji: "🙌", text: "Cheers to many more!", for: OCCASIONS },
  { id: "congrats", emoji: "🎉", text: "Congratulations!", for: OCCASIONS },
  { id: "thanks", emoji: "🤝", text: "Thank you for all you do", for: ["work"] },
  { id: "treat", emoji: "🍰", text: "Treat's on you!", for: ["birthday", "marriage"] },
];
export const quickWishesFor = (occasion) => QUICK_WISHES.filter((q) => q.for.includes(occasion));
const quickById = (id) => QUICK_WISHES.find((q) => q.id === id) ?? null;

/** @returns {import("./types.js").Fail} */
const fail = (error) => ({ ok: false, error });
const active = (id) => { const u = id ? getUser(id) : null; return u && u.status !== "inactive" ? u : null; };
const isLeap = (y) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
const onDay = (iso, year) => (iso.slice(5) === "02-29" && !isLeap(year) ? `${year}-02-28` : `${year}-${iso.slice(5)}`);
const plusDays = (iso, n) => isoFromDayNumber(dayNumber(iso) + n);
const officeToday = () => new Date(Date.now() + 330 * 60000).toISOString().slice(0, 10);

// ---------- the profile fields ----------
const profileBox = () => { const b = load(PROFILE_KEY); return b && b.version === 1 && b.people && typeof b.people === "object" ? b : { version: 1, people: {} }; };
export function celebrationProfile(id) {
  const p = profileBox().people[id] ?? {};
  return { marriageDate: isValidDate(p.marriageDate) ? p.marriageDate : "", shareMarriage: p.shareMarriage === true, hideCelebrations: p.hideCelebrations === true };
}
export const mayEditCelebrationProfile = (actorId, id) => { const a = active(actorId); return Boolean(a) && Boolean(getUser(id)) && (a.id === id || hasPermission(a, "users:edit")); };
export function setCelebrationProfile(actorId, id, fields = {}) {
  if (!mayEditCelebrationProfile(actorId, id)) return fail("You can't change these details.");
  const was = celebrationProfile(id);
  const next = { ...was };
  if ("marriageDate" in fields) {
    const d = String(fields.marriageDate ?? "").trim();
    if (d && !isValidDate(d)) return fail("Enter the anniversary as a date.");
    if (d && d > officeToday()) return fail("The anniversary date can't be in the future.");
    next.marriageDate = d;
  }
  if ("shareMarriage" in fields) next.shareMarriage = fields.shareMarriage === true;
  if ("hideCelebrations" in fields) next.hideCelebrations = fields.hideCelebrations === true;
  if (next.marriageDate === was.marriageDate && next.shareMarriage === was.shareMarriage && next.hideCelebrations === was.hideCelebrations) return { ok: true, changed: false, profile: was };
  const box = profileBox();
  box.people[id] = { ...next, setBy: actorId, setAt: new Date().toISOString() };
  if (!save(PROFILE_KEY, box)) return fail("Couldn't save. Browser storage may be full or disabled.");
  return { ok: true, changed: true, profile: next };
}

// ---------- the occasions ----------
// A person's occasions that fall on `iso` (YYYY-MM-DD), the company switch and the person's own choices applied.
export function occasionsOn(person, iso) {
  if (!person || !isValidDate(iso) || !calendarSettings().showBirthdays) return [];
  const prof = celebrationProfile(person.id);
  if (prof.hideCelebrations) return [];
  const y = Number(iso.slice(0, 4)), out = [];
  const add = (occasion, label, todayLabel) => out.push({ key: `${person.id}|${occasion}|${iso}`, personId: person.id, name: person.name, occasion, day: iso, label, todayLabel });
  const born = joiningDate(person.dob);
  if (born && y > Number(born.slice(0, 4)) && onDay(born, y) === iso) add("birthday", "Birthday", "Birthday today");
  const joined = joiningDate(person.dateOfJoining);
  if (joined) {
    const n = y - Number(joined.slice(0, 4));
    const words = `${n} ${n === 1 ? "year" : "years"} at work`;
    if (n >= 1 && onDay(joined, y) === iso) add("work", words, words);
  }
  const married = prof.shareMarriage ? prof.marriageDate : "";
  if (married && y > Number(married.slice(0, 4)) && onDay(married, y) === iso) add("marriage", "Wedding anniversary", "Anniversary today");
  return out;
}

const visibleTo = (viewerId) => new Map((directoryRows(viewerId) ?? []).map((r) => [r.id, r]));

// Today's and the next COMING_DAYS days' occasions of the people the viewer can see, the viewer left out (their own day has its banner).
export function celebrationsFor(viewerId, date = officeToday()) {
  const none = { on: false, today: [], coming: [] };
  if (!active(viewerId) || !isValidDate(date)) return none;
  if (!calendarSettings().showBirthdays) return none;
  const people = [...visibleTo(viewerId).keys()].filter((id) => id !== viewerId).map(getUser).filter(Boolean);
  const today = [], coming = [];
  for (let i = 0; i <= COMING_DAYS; i++) {
    const day = plusDays(date, i);
    for (const p of people) for (const item of occasionsOn(p, day)) (i === 0 ? today : coming).push({ ...item, inDays: i });
  }
  const byName = (a, b) => a.inDays - b.inDays || a.name.localeCompare(b.name) || OCCASIONS.indexOf(a.occasion) - OCCASIONS.indexOf(b.occasion);
  return { on: true, today: today.sort(byName), coming: coming.sort(byName) };
}
export function myOccasionsToday(viewerId, date = officeToday()) {
  const me = active(viewerId);
  return me ? occasionsOn(me, date).map((i) => ({ ...i, inDays: 0 })) : [];
}

// ---------- wishes ----------
const wishBox = () => { const b = load(WISH_KEY); return b && b.version === 1 && Array.isArray(b.list) && Number.isInteger(b.nextNum) ? b : { version: 1, nextNum: 1, list: [] }; };
const clean = (text) => String(text ?? "").replace(/\s+/g, " ").trim();
const checkNote = (text, quick) => {
  if (text.length > MAX_NOTE) return `Keep the note to ${MAX_NOTE} characters.`;
  if (quick !== null && !quickById(quick)) return "Pick one of the quick wishes.";
  if (!text && quick === null) return "Pick a quick wish or write a note.";
  return null;
};
export const myWish = (fromId, toId, occasion, day) => { const w = wishBox().list.find((x) => x.fromId === fromId && x.toId === toId && x.occasion === occasion && x.day === day); return w ? { ...w } : null; };

export function sendWish(fromId, { toId, occasion, day, text = "", quick = null } = {}, today = officeToday()) {
  if (!active(fromId)) return fail("Sign in to send wishes.");
  if (fromId === toId) return fail("You can't send wishes to yourself.");
  const to = active(toId);
  if (!to || !visibleTo(fromId).has(toId)) return fail("You can only send wishes to colleagues in your directory.");
  if (day !== today || !occasionsOn(to, day).some((o) => o.occasion === occasion)) return fail("Wishes can be sent on the day itself.");
  const note = clean(text), q = quick ? String(quick) : null;
  const bad = checkNote(note, q);
  if (bad) return fail(bad);
  if (myWish(fromId, toId, occasion, day)) return { ok: false, duplicate: true, error: "You've already sent wishes for this. Nothing was changed; edit your wishes instead." };
  const box = wishBox();
  const wish = { id: `WS-${box.nextNum}`, toId, fromId, occasion, day, text: note, quick: q, at: new Date().toISOString() };
  box.list.push(wish);
  box.nextNum += 1;
  if (!save(WISH_KEY, box)) return fail("Couldn't save. Browser storage may be full or disabled.");
  logEvent({ actorId: fromId, userId: toId, kind: "wish-sent", detail: `${occasionWord(occasion)} wishes sent (${wish.id}).` });
  return { ok: true, wish: { ...wish } };
}
export function editWish(actorId, id, { text = "", quick = null } = {}) {
  const box = wishBox();
  const w = box.list.find((x) => x.id === id);
  if (!w || w.fromId !== actorId) return fail("You can only change your own wishes.");
  const note = clean(text), q = quick ? String(quick) : null;
  const bad = checkNote(note, q);
  if (bad) return fail(bad);
  if (w.text === note && w.quick === q) return { ok: true, changed: false, wish: { ...w } };
  Object.assign(w, { text: note, quick: q });
  if (!save(WISH_KEY, box)) return fail("Couldn't save. Browser storage may be full or disabled.");
  return { ok: true, changed: true, wish: { ...w } };
}
export function deleteWish(actorId, id) {
  const box = wishBox();
  const w = box.list.find((x) => x.id === id);
  if (!w || w.fromId !== actorId) return fail("You can only delete your own wishes.");
  box.list = box.list.filter((x) => x.id !== id);
  if (!save(WISH_KEY, box)) return fail("Couldn't save. Browser storage may be full or disabled.");
  return { ok: true };
}
export const quickText = (w) => { const q = w?.quick ? quickById(w.quick) : null; return q ? `${q.emoji} ${q.text}` : ""; };

// The wishes for the viewer, on their wall from the day until WALL_DAYS days after it; newest first. Never who did not wish.
export function wallFor(viewerId, date = officeToday()) {
  if (!active(viewerId) || !isValidDate(date) || !calendarSettings().showBirthdays || celebrationProfile(viewerId).hideCelebrations) return [];
  return wishBox().list
    .filter((w) => w.toId === viewerId && w.day <= date && date <= plusDays(w.day, WALL_DAYS))
    .map((w) => ({ ...w, fromName: getUser(w.fromId)?.name ?? "A colleague" }))
    .sort((a, b) => b.at.localeCompare(a.at) || b.id.localeCompare(a.id));
}
export const wishesSentBy = (fromId) => wishBox().list.filter((w) => w.fromId === fromId).map((w) => ({ ...w }));

// ---------- the once-a-day confetti ----------
export const celebratedOn = (employeeId) => { const v = load(celebratedKey(employeeId)); return typeof v === "string" ? v : ""; };
export const markCelebrated = (employeeId, day = officeToday()) => save(celebratedKey(employeeId), day);