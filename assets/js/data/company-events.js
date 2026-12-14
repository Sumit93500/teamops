// data/company-events.js (EN1, 2026-12-14): company events and RSVP (docs/engagement.md). The calendar draws them as its "Events" layer.
//   "officeos:engagement-events"  { version: 1, next, list: [{ id "EV-n", title, description, date, start "HH:MM", endDate, end, location,
//                                   audience, rsvp, capacity | null, status draft | published | cancelled, createdBy }] }
//   "officeos:engagement-rsvps"   { version: 1, map: { <eventId>: { <userId>: yes | maybe | no } } }
import { save } from "../core/storage.js";
import { inAudience, audienceProblem, audienceWords } from "./audience.js";
import { todayLocal } from "./approvers.js";
import { isValidDate } from "./holidays.js";
import { logEvent } from "./audit-trail.js";
import { SAVE_FAILED, fail, active, mayManageEngagement, boxOf, cleanText, badText, nameOf } from "./engagement-common.js";

export const RSVP_ANSWERS = { yes: "Going", maybe: "Maybe", no: "Not going" };
export const EVENT_STATUS = { draft: "Draft", published: "Published", cancelled: "Cancelled" };
const KEY = "engagement-events", RKEY = "engagement-rsvps";
const box = boxOf(KEY, () => ({ next: 1, list: [] }));
const rBox = boxOf(RKEY, () => ({ map: {} }));
const answersFor = (id) => rBox().map[id] ?? {};
const going = (id, except) => Object.entries(answersFor(id)).filter(([u, a]) => a === "yes" && u !== except && active(u)).length;
export const hasStarted = (e, now = Date.now()) => new Date(`${e.date}T${e.start}:00`).getTime() <= now;
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

// fields { title, description, date, start, endDate, end, location, audience, rsvp, capacity }
export function saveEvent(actorId, f = {}, id = null) {
  if (!mayManageEngagement(actorId)) return fail("Only HR or an Admin can create events.");
  const b = box(), old = id ? b.list.find((e) => e.id === id) : null;
  if (id && (!old || old.status === "cancelled")) return fail("A cancelled event can't be changed.");
  const title = cleanText(f.title), description = cleanText(f.description), location = cleanText(f.location), endDate = f.endDate || f.date;
  if (badText(title, 3, 120)) return fail("Give it a title of 3 to 120 characters, no < or >.", "title");
  if (badText(description, 0, 1000)) return fail("The description has at most 1,000 characters, no < or >.", "description");
  if (!isValidDate(f.date) || !TIME.test(f.start ?? "")) return fail("Choose the day and the start time.", "date");
  if (!isValidDate(endDate) || !TIME.test(f.end ?? "") || `${endDate}T${f.end}` <= `${f.date}T${f.start}`) return fail("The end is after the start.", "end");
  if (badText(location, 0, 120)) return fail("The place has at most 120 characters.", "location");
  const problem = audienceProblem(f.audience);
  if (problem) return fail(problem, "audience");
  const capacity = f.capacity === "" || f.capacity === null || f.capacity === undefined ? null : Number(f.capacity);
  if (capacity !== null && (!Number.isInteger(capacity) || capacity < 1 || capacity > 10000)) return fail("The number of places is 1 to 10,000, or empty.", "capacity");
  const fields = { title, description, date: f.date, start: f.start, endDate, end: f.end, location, audience: f.audience, rsvp: f.rsvp === true, capacity };
  const row = old ? Object.assign(old, fields) : { id: `EV-${b.next}`, ...fields, status: "draft", createdBy: actorId };
  if (!old) { b.list.push(row); b.next += 1; }
  if (!save(KEY, b)) return fail(SAVE_FAILED);
  logEvent({ actorId, userId: null, kind: "engagement-event-saved", detail: `${row.id}: ${row.status}` });
  return { ok: true, id: row.id };
}
function move(actorId, id, from, to, kind) {
  if (!mayManageEngagement(actorId)) return fail("Only HR or an Admin can do that.");
  const b = box(), e = b.list.find((x) => x.id === id);
  if (!e || e.status !== from) return fail("It can't be done to this event now.");
  e.status = to;
  if (!save(KEY, b)) return fail(SAVE_FAILED);
  logEvent({ actorId, userId: null, kind, detail: `${id}: ${to}` });
  return { ok: true };
}
export const publishEvent = (actorId, id) => move(actorId, id, "draft", "published", "engagement-event-published");
export const cancelEvent = (actorId, id) => move(actorId, id, "published", "cancelled", "engagement-event-cancelled");
export function deleteEvent(actorId, id) {
  if (!mayManageEngagement(actorId)) return fail("Only HR or an Admin can do that.");
  const b = box(), i = b.list.findIndex((e) => e.id === id);
  if (i < 0 || b.list[i].status !== "draft") return fail("Only a draft can be deleted.");
  b.list.splice(i, 1);
  if (!save(KEY, b)) return fail(SAVE_FAILED);
  logEvent({ actorId, userId: null, kind: "engagement-event-saved", detail: `${id}: deleted` });
  return { ok: true };
}

// who it is for sees it once published; a cancelled one stays for those who said yes
const visibleTo = (e, user) => inAudience(user, e.audience) && (e.status === "published" || (e.status === "cancelled" && answersFor(e.id)[user.id] === "yes"));
function view(e, userId, now) {
  const mine = answersFor(e.id)[userId] ?? null, yes = going(e.id);
  return { ...e, audienceName: audienceWords(e.audience), mine, going: yes, full: e.capacity !== null && yes >= e.capacity, started: hasStarted(e, now), mayAnswer: e.status === "published" && e.rsvp && !hasStarted(e, now) };
}
export function eventsFor(userId, now = Date.now()) {
  const user = active(userId);
  return user ? box().list.filter((e) => visibleTo(e, user)).map((e) => view(e, userId, now)).sort((a, b) => `${a.date}T${a.start}`.localeCompare(`${b.date}T${b.start}`)) : [];
}
export function rsvp(userId, id, answer, now = Date.now()) {
  const user = active(userId), e = box().list.find((x) => x.id === id);
  if (!user || !e || !inAudience(user, e.audience) || e.status !== "published" || !e.rsvp) return fail("You can't answer for this event.");
  if (!Object.hasOwn(RSVP_ANSWERS, answer)) return fail("Choose going, maybe or not going.");
  if (hasStarted(e, now)) return fail("It has started: answers are closed.");
  if (answer === "yes" && e.capacity !== null && going(id, userId) >= e.capacity) return fail("Every place is taken.");
  const b = rBox();
  b.map[id] = { ...(b.map[id] ?? {}), [userId]: answer };
  if (!save(RKEY, b)) return fail(SAVE_FAILED);
  logEvent({ actorId: userId, userId: null, kind: "engagement-rsvp", detail: `${id}: ${answer}` });
  return { ok: true };
}
// HR and the organiser: every event with its counts
export function allEvents(actorId, now = Date.now()) {
  if (!mayManageEngagement(actorId)) return null;
  return box().list.map((e) => {
    const a = Object.values(answersFor(e.id));
    return { ...view(e, actorId, now), organiser: nameOf(e.createdBy), counts: Object.fromEntries(Object.keys(RSVP_ANSWERS).map((k) => [k, a.filter((x) => x === k).length])) };
  }).sort((a, b) => `${b.date}T${b.start}`.localeCompare(`${a.date}T${a.start}`));
}
// the calendar's items (data/calendar.js): one for each day the event covers, inside the range
export function calendarEvents(viewerId, from = todayLocal(), to = from) {
  return eventsFor(viewerId).flatMap((e) => {
    const out = [];
    for (let d = new Date(`${e.date}T00:00:00Z`); ; d.setUTCDate(d.getUTCDate() + 1)) {
      const day = d.toISOString().slice(0, 10);
      if (day > e.endDate) break;
      if (day >= from && day <= to) out.push({ date: day, title: e.title, detail: `${e.start} to ${e.end}${e.location ? `, ${e.location}` : ""}`, cancelled: e.status === "cancelled" });
    }
    return out;
  });
}