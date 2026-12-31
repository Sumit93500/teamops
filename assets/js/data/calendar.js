// data/calendar.js (CD1, 2026-12-11): the team calendar's items, scoped to who is looking (docs/calendar-directory-reports.md).
//   "officeos:calendar-settings"  { version: 1, showBirthdays: boolean, setBy, setAt }   (the company switch "Show birthdays and anniversaries";
//   nothing stored = off; only HR and the Admin, holidays:manage, change it; each change is audited: calendar-setting-changed)
// Nothing else is stored: every item is read from the stores that own it (leave, holidays, trips, visits, the user record, the region packs).
//
// Layers: leave (approved leave and work from home), holiday (company, national, optional), birthday (birthdays and work anniversaries; the
// company switch must be ON), trip (TE1 trips), visit (client, official and off-site visits), weekoff (the weekly off of the region pack of
// the offices the viewer can see).
//
// WHO SEES WHAT (the one rule, relationOf below), for each person on the calendar:
//   self    the viewer themself: everything, with the type, the reason's place (trip purpose, site) and their own pending / rejected requests
//   types   HR and the Admin (users:view) and the person's manager: the leave type, the trip purpose, the visit site
//   away    a teammate (same department, or the same manager, or the viewer's own manager): leave and visits only as "Away" / "Out of office",
//           a trip as "On a trip"; never a type, a reason, a purpose or a site; work from home is not shown at all
//   null    anyone else: nothing
// A pending or rejected request is shown only to its owner and its approvers (the person's manager, and holders of approvals:settings).
// Birthdays and anniversaries show the day, never the year of birth or the age.
//
//   LAYERS  LAYER_WORDS  calendarSettings()  mayChangeCalendar(actorId)  setShowBirthdays(actorId, on)
//   calendarScopes(viewerId) -> [{ id, label }]   calendarPeople(viewerId, scope) -> [user]   relationOf(viewer, subject)
//   calendarItems(viewerId, from, to, { layers, scope }) -> [item] | null   (null: unknown viewer or a bad range; at most 62 days)
//   item { key, layer, date, userId, who, title, detail, status, tone }
import { load, save } from "../core/storage.js";
import { getAllUsers, getUser, joiningDate } from "./store.js";
import { hasPermission } from "../config/roles.js";
import { managerOf } from "./reporting.js";
import { allRequests } from "./leave-store.js";
import { getAllHolidays, isDayOff, dayNumber, isoFromDayNumber, isValidDate } from "./holidays.js";
import { allTrips } from "./travel.js";
import { allVisits, COUNTING, KIND_LABEL } from "./visits-store.js";
import { packOn } from "./region-settings.js";
import { weekdayOf } from "./shift-engine.js";
import { logEvent } from "./audit-trail.js";
import { calendarEvents } from "./company-events.js";   // EN1
import { calendarInterviews } from "./rec-interviews.js";   // RC1: for a panelist and for recruiters, nobody else

const KEY = "calendar-settings";
export const LAYERS = ["leave", "holiday", "birthday", "trip", "visit", "weekoff", "events", "interview"];   // EN1: company events, by their audience; RC1: interviews
export const LAYER_WORDS = { leave: "Leave", holiday: "Holidays", birthday: "Birthdays and anniversaries", trip: "Trips", visit: "Client visits", weekoff: "Week off", events: "Events", interview: "Interviews" };
export const MAX_DAYS = 62;
const TYPE_WORDS = { casual: "Casual leave", sick: "Sick leave", earned: "Earned leave", wfh: "Work from home", unpaid: "Unpaid leave" };
const LAYER_ORDER = Object.fromEntries(LAYERS.map((l, i) => [l, i]));
/** @returns {import("./types.js").Fail} */
const fail = (error) => ({ ok: false, error });
const active = (id) => { const u = id ? getUser(id) : null; return u && u.status !== "inactive" ? u : null; };
const box = () => { const b = load(KEY); return b && b.version === 1 && typeof b.showBirthdays === "boolean" ? b : null; };

export const calendarSettings = () => ({ showBirthdays: box()?.showBirthdays === true, setBy: box()?.setBy ?? null, setAt: box()?.setAt ?? null });
export const mayChangeCalendar = (actorId) => { const a = active(actorId); return Boolean(a) && hasPermission(a, "holidays:manage"); };
export function setShowBirthdays(actorId, on) {
  if (!mayChangeCalendar(actorId)) return fail("Only HR or an Admin can change the calendar settings.");
  const value = on === true;
  if (calendarSettings().showBirthdays === value) return { ok: true, showBirthdays: value };
  if (!save(KEY, { version: 1, showBirthdays: value, setBy: actorId, setAt: new Date().toISOString() })) return fail("Couldn't save. Browser storage may be full or disabled.");
  logEvent({ actorId, kind: "calendar-setting-changed", detail: `Birthdays and anniversaries on the calendar: ${value ? "on" : "off"}.` });
  return { ok: true, showBirthdays: value };
}

// ---------- who is who ----------
const isApprover = (viewer, subjectId) => managerOf(subjectId) === viewer.id || hasPermission(viewer, "approvals:settings");
const teammates = (viewer, subject) => {
  const mine = managerOf(viewer.id), theirs = managerOf(subject.id);
  return (Boolean(viewer.department) && subject.department === viewer.department) || (Boolean(mine) && mine === theirs) || mine === subject.id;
};
export function relationOf(viewer, subject) {
  if (!viewer || !subject) return null;
  if (viewer.id === subject.id) return "self";
  if (hasPermission(viewer, "users:view") || managerOf(subject.id) === viewer.id) return "types";
  return teammates(viewer, subject) ? "away" : null;
}

export function calendarScopes(viewerId) {
  const v = active(viewerId);
  if (!v) return [];
  const out = [{ id: "team", label: "My team" }, { id: "department", label: "My department" }];
  if (hasPermission(v, "users:view")) out.push({ id: "everyone", label: "Everyone" });
  return out;
}
export function calendarPeople(viewerId, scope = "team") {
  const v = active(viewerId);
  if (!v) return [];
  const allowed = calendarScopes(viewerId).map((s) => s.id);
  const use = allowed.includes(scope) ? scope : "team";
  const everyone = getAllUsers().filter((u) => u.status !== "inactive");
  const pick = use === "everyone" ? everyone
    : use === "department" ? everyone.filter((u) => u.id === v.id || (Boolean(v.department) && u.department === v.department))
      : everyone.filter((u) => u.id === v.id || managerOf(u.id) === v.id || teammates(v, u));
  return pick.filter((u) => relationOf(v, u) !== null).sort((a, b) => a.name.localeCompare(b.name) || a.id.localeCompare(b.id));
}

// ---------- the items ----------
const dates = (from, to) => { const out = []; for (let n = dayNumber(from); n <= dayNumber(to); n++) out.push(isoFromDayNumber(n)); return out; };
const monthDay = (iso) => iso.slice(5);
const isLeap = (y) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
const onDay = (iso, year) => (monthDay(iso) === "02-29" && !isLeap(year) ? `${year}-02-28` : `${year}-${monthDay(iso)}`);

export function calendarItems(viewerId, from, to, { layers = LAYERS, scope = "team" } = {}) {
  const v = active(viewerId);
  if (!v || !isValidDate(from) || !isValidDate(to) || from > to || dayNumber(to) - dayNumber(from) + 1 > MAX_DAYS) return null;
  const on = new Set(layers.filter((l) => LAYERS.includes(l)));
  const people = calendarPeople(viewerId, scope);
  const rel = new Map(people.map((u) => [u.id, relationOf(v, u)]));
  const days = dates(from, to);
  const inRange = (d) => d >= from && d <= to;
  const out = [];
  const add = (layer, date, p, title, detail = "", status = "approved") => out.push({ key: `${layer}|${date}|${p?.id ?? ""}|${title}`, layer, date, userId: p?.id ?? null, who: p?.name ?? null, title, detail, status,
    tone: status === "approved" ? layer : status });
  // a request that isn't approved: only its owner and its approvers
  const mayShow = (p, status) => status === "approved" || rel.get(p.id) === "self" || isApprover(v, p.id);
  const byId = new Map(people.map((u) => [u.id, u]));

  if (on.has("events")) for (const e of calendarEvents(v.id, from, to)) add("events", e.date, null, e.title, e.detail, e.cancelled ? "cancelled" : "approved");   // EN1
  if (on.has("interview")) for (const i of calendarInterviews(v.id, from, to)) { add("interview", i.date, null, i.title, i.detail); out.at(-1).key += `|${i.id}`; out.at(-1).candidateId = i.candidateId; }   // RC1
  if (on.has("leave")) {
    for (const r of allRequests()) {
      const p = byId.get(r.userId);
      if (!p || !["approved", "pending", "rejected"].includes(r.status) || !mayShow(p, r.status)) continue;
      const relation = rel.get(p.id);
      if (relation === "away" && r.type === "wfh") continue;
      for (const d of dates(r.from, r.to)) {
        if (!inRange(d) || isDayOff(d)) continue;
        if (relation === "away") add("leave", d, p, "Away");
        else add("leave", d, p, TYPE_WORDS[r.type] ?? "Leave", r.duration && r.duration !== "full" ? "Half day" : "", r.status);
      }
    }
  }
  if (on.has("holiday")) {
    for (const h of getAllHolidays()) if (inRange(h.date)) add("holiday", h.date, null, h.name, h.kind === "national" ? "National holiday" : h.kind === "optional" ? "Optional holiday" : "Company holiday");
  }
  if (on.has("trip")) {
    for (const t of allTrips()) {
      const p = byId.get(t.userId);
      const status = ["approved", "closed"].includes(t.status) ? "approved" : t.status === "rejected" ? "rejected" : t.status === "cancelled" ? null : "pending";
      if (!p || !status || !mayShow(p, status)) continue;
      for (const d of dates(t.start, t.end)) {
        if (!inRange(d)) continue;
        if (rel.get(p.id) === "away") add("trip", d, p, "On a trip");
        else add("trip", d, p, `Trip to ${t.to}`, t.purpose, status);
      }
    }
  }
  if (on.has("visit")) {
    for (const x of allVisits()) {
      const p = byId.get(x.personId);
      const status = COUNTING.includes(x.status) ? "approved" : x.status === "pending" ? "pending" : x.status === "rejected" ? "rejected" : null;
      if (!p || !status || !mayShow(p, status)) continue;
      for (const d of x.dates) {
        if (!inRange(d)) continue;
        if (rel.get(p.id) === "away") add("visit", d, p, "Out of office");
        else add("visit", d, p, KIND_LABEL[x.kind] ?? "Visit", x.siteName ?? "", status);
      }
    }
  }
  if (on.has("birthday") && calendarSettings().showBirthdays) {
    const years = [...new Set(days.map((d) => Number(d.slice(0, 4))))];
    for (const p of people) {
      const born = joiningDate(p.dob), joined = joiningDate(p.dateOfJoining);
      for (const y of years) {
        if (born) { const d = onDay(born, y); if (inRange(d) && y > Number(born.slice(0, 4))) add("birthday", d, p, "Birthday"); }
        if (joined) {
          const n = y - Number(joined.slice(0, 4)), d = onDay(joined, y);
          if (n >= 1 && inRange(d)) add("birthday", d, p, `${n} ${n === 1 ? "year" : "years"} at work`);
        }
      }
    }
  }
  if (on.has("weekoff")) {
    for (const d of days) {
      const seen = new Set();
      for (const p of people) {
        const pack = packOn(p.id, d);
        if (!seen.has(pack.id) && (pack.weeklyOff ?? []).includes(weekdayOf(d))) { seen.add(pack.id); add("weekoff", d, null, "Weekly off", `${pack.name} rules`); }
      }
    }
  }
  return out.sort((a, b) => a.date.localeCompare(b.date) || LAYER_ORDER[a.layer] - LAYER_ORDER[b.layer] || (a.who ?? "").localeCompare(b.who ?? "") || a.title.localeCompare(b.title));
}