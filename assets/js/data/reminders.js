// data/reminders.js (CH1, 2026-12-09): HR's reminder rules and the reminders worked out from them (docs/core-hr.md).
//   "officeos:reminder-rules"      { version: 1, rules: { probationEnding: { on, days }, contractEnding: { on, days }, confirmationDue: { on, days },
//                                    birthday: { on }, workAnniversary: { on } }, setBy, setAt }   (unset: probation, contract and confirmation on, the rest off)
//   "officeos:reminder-dismissed"  { version: 1, map: { "<viewerId>": { "<reminder key>": at } } }
// Nothing is stored per reminder: each is worked out when read from the user records (a reminder's key is rule:userId:date, so next
// year's birthday is a new one). A rule reads one field of the employee record; a rule whose field the record doesn't have is skipped and
// the rules card says so (OX1 added the probation, contract and confirmation dates, so none is today). Birthdays (date of birth) and work anniversaries
// (date of joining) look WINDOW days ahead; the others their own days. Inactive people are left out. Who sees what:
//   reminders:manage (HR, the Admin)  every active person's reminders, from every rule that is on
//   a manager                         their direct reports' probation and contract reminders only
//   anyone else                       none
// OX1, besides the rules: a person's own document (data/my-documents.js) that expires within 30 days, for that person and for
// reminders:manage (key documentExpiring:userId:date:documentId); it has no rule to switch and no manager sees it.
// HD1, besides the rules too: a course with a validity that lapses within 30 days (data/learning.js), for that person and reminders:manage
// (key trainingRenewal:userId:date:recordId).
// PM1, besides the rules too, neither has a rule to switch (docs/performance-1.md):
//   oneOnOneDue:<report>:<date>    for the manager: the last 1:1 with that direct report is older than the pair's cadence (date: the day it was due)
//   selfReviewDue:<user>:<date>    for the person: their self-review isn't submitted and the phase ends within 7 days
// Dismissing hides one reminder for the person who dismissed it (the only write besides the rules). Reads never write.
import { load, save } from "../core/storage.js";
import { getUser, getAllUsers, joiningDate } from "./store.js";
import { hasPermission } from "../config/roles.js";
import { managerOf } from "./reporting.js";
import { FIELD } from "../config/employee-fields.js";
import { dayNumber, isValidDate } from "./holidays.js";
import { expiringDocuments } from "./my-documents.js";
import { expiringTraining } from "./learning.js";   // HD1
import { oneOnOnesDue } from "./one-on-ones.js";   // PM1
import { selfReviewDue } from "./self-reviews.js";
import { logEvent } from "./audit-trail.js";

const RKEY = "reminder-rules", DKEY = "reminder-dismissed";
export const WINDOW = 7, DAYS_MAX = 90;
// rule -> { label, field (the employee record's), words, days (has a days setting) }
export const REMINDER_RULES = {
  probationEnding: { label: "Probation ending", field: "probationEnd", fieldWords: "probation end date", days: true },
  contractEnding: { label: "Contract ending", field: "contractEnd", fieldWords: "contract end date", days: true },
  confirmationDue: { label: "Confirmation due", field: "confirmationDate", fieldWords: "confirmation date", days: true },
  birthday: { label: "Birthday", field: "dob", fieldWords: "date of birth", days: false },
  workAnniversary: { label: "Work anniversary", field: "dateOfJoining", fieldWords: "date of joining", days: false },
};
export const MANAGER_RULES = ["probationEnding", "contractEnding"];
export const DEFAULT_RULES = { probationEnding: { on: true, days: 15 }, contractEnding: { on: true, days: 30 }, confirmationDue: { on: true, days: 7 }, birthday: { on: false }, workAnniversary: { on: false } };
const SAVE_FAILED = "Couldn't save. Browser storage may be full or disabled.";
/** @returns {import("./types.js").Fail} */
const fail = (error, field) => ({ ok: false, error, ...(field ? { field } : {}) });
const copy = (v) => JSON.parse(JSON.stringify(v));
const iso = () => new Date().toISOString();
const pad = (n) => String(n).padStart(2, "0");
export const todayLocal = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
const active = (id) => { const u = id ? getUser(id) : null; return u && u.status !== "inactive" ? u : null; };

// Does the employee record have this rule's field? (config/employee-fields.js, the one list of fields)
export const ruleFieldExists = (rule) => Boolean(REMINDER_RULES[rule] && FIELD[REMINDER_RULES[rule].field]);

// ---------- the rules ----------
const rStored = () => { const b = load(RKEY); return b && b.version === 1 && b.rules && typeof b.rules === "object" ? b : null; };
export function reminderRules() {
  const stored = rStored()?.rules ?? {};
  return Object.fromEntries(Object.keys(REMINDER_RULES).map((k) => {
    const s = stored[k] ?? {}, d = DEFAULT_RULES[k];
    const on = typeof s.on === "boolean" ? s.on : d.on;
    return [k, REMINDER_RULES[k].days ? { on, days: Number.isInteger(s.days) && s.days >= 0 && s.days <= DAYS_MAX ? s.days : d.days } : { on }];
  }));
}
export const rulesSetBy = () => { const b = rStored(); return b ? { by: b.setBy ?? null, at: b.setAt ?? null } : null; };
export const mayManageReminders = (actorId) => { const a = active(actorId); return Boolean(a) && hasPermission(a, "reminders:manage"); };
// rules: { rule: { on, days? } } (any subset). -> { ok, rules }
export function setReminderRules(actorId, rules = {}) {
  if (!mayManageReminders(actorId)) return fail("You can't change the reminder rules.");
  const next = reminderRules();
  for (const [k, v] of Object.entries(rules ?? {})) {
    if (!REMINDER_RULES[k]) return fail(`"${k}" isn't a reminder rule.`, k);
    if ("on" in v) next[k].on = Boolean(v.on);
    if (REMINDER_RULES[k].days && "days" in v) {
      const n = Number(v.days);
      if (!Number.isInteger(n) || n < 0 || n > DAYS_MAX) return fail(`${REMINDER_RULES[k].label}: enter a whole number of days from 0 to ${DAYS_MAX}.`, k);
      next[k].days = n;
    }
  }
  if (!save(RKEY, { version: 1, rules: next, setBy: actorId, setAt: iso() })) return fail(SAVE_FAILED);
  logEvent({ actorId, userId: null, kind: "reminder-rules-changed", detail: Object.entries(next).map(([k, v]) => `${REMINDER_RULES[k].label} ${v.on ? `on${REMINDER_RULES[k].days ? ` (${v.days} days)` : ""}` : "off"}`).join(", ") });
  return { ok: true, rules: copy(next) };
}

// ---------- working them out (pure: no clock, no storage) ----------
const dateOf = (v) => (isValidDate(String(v ?? "")) ? String(v) : joiningDate(v));
// The next time a yearly date (month and day of `date`) comes round, on or after today; 29 Feb is 28 Feb in other years.
function nextYearly(date, today) {
  const y = Number(today.slice(0, 4));
  for (const year of [y, y + 1]) {
    let d = `${year}-${date.slice(5)}`;
    if (!isValidDate(d)) d = `${year}-02-28`;
    if (d >= today) return d;
  }
  return null;
}
// users: user records; rules: reminderRules(); exists: (rule) -> has the field. -> [{ key, rule, userId, date, days, years? }] by date
export function remindersOn(users, rules, today, exists = ruleFieldExists) {
  const t = dayNumber(today), out = [];
  for (const u of users ?? []) {
    if (!u || u.status === "inactive") continue;
    for (const [rule, def] of Object.entries(REMINDER_RULES)) {
      const r = rules?.[rule];
      if (!r?.on || !exists(rule)) continue;
      const raw = dateOf(u[def.field]);
      if (!raw) continue;
      let date = raw, years;
      if (rule === "birthday" || rule === "workAnniversary") {
        date = nextYearly(raw, today);
        if (!date) continue;
        years = Number(date.slice(0, 4)) - Number(raw.slice(0, 4));
        if (rule === "workAnniversary" && years < 1) continue;
      }
      const days = dayNumber(date) - t;
      const ahead = def.days ? r.days : WINDOW;
      if (days < 0 || days > ahead) continue;
      out.push({ key: `${rule}:${u.id}:${date}`, rule, userId: u.id, date, days, ...(years !== undefined ? { years } : {}) });
    }
  }
  return out.sort((a, b) => a.date.localeCompare(b.date) || a.userId.localeCompare(b.userId) || a.rule.localeCompare(b.rule));
}
// Keeps what this viewer may see of a list: everything for reminders:manage; a manager their direct reports' probation and contract ones.
export function scopeReminders(viewerId, list) {
  const v = active(viewerId);
  if (!v) return [];
  if (hasPermission(v, "reminders:manage")) return list;
  return list.filter((r) => MANAGER_RULES.includes(r.rule) && managerOf(r.userId) === v.id);
}

// OX1: the documents about to expire that this viewer should hear of: their own; reminders:manage: every active person's
export const DOC_RULE = "documentExpiring", DOC_LABEL = "Document expiring";
function documentReminders(v, today) {
  const ids = hasPermission(v, "reminders:manage") ? getAllUsers().filter((u) => u.status !== "inactive").map((u) => u.id) : [v.id];
  return expiringDocuments(ids, today).map((d) => ({ key: `${DOC_RULE}:${d.userId}:${d.date}:${d.id}`, rule: DOC_RULE, userId: d.userId, date: d.date, days: d.days, docType: d.type, own: d.userId === v.id }));
}

export const TRAINING_RULE = "trainingRenewal", TRAINING_LABEL = "Training renewal";   // HD1
function trainingReminders(v, today) {
  const ids = hasPermission(v, "reminders:manage") ? getAllUsers().filter((u) => u.status !== "inactive").map((u) => u.id) : [v.id];
  return expiringTraining(ids, today).map((t) => ({ key: `${TRAINING_RULE}:${t.userId}:${t.date}:${t.id}`, rule: TRAINING_RULE, userId: t.userId, date: t.date, days: t.days, course: t.title, own: t.userId === v.id }));
}

export const ONE_RULE = "oneOnOneDue", REVIEW_RULE = "selfReviewDue";   // PM1
const EXTRA_LABELS = { [DOC_RULE]: DOC_LABEL, [TRAINING_RULE]: TRAINING_LABEL, [ONE_RULE]: "1:1 due", [REVIEW_RULE]: "Self-review due" };
function performanceReminders(v, today) {
  const due = selfReviewDue(v.id, today);
  return [...oneOnOnesDue(v.id, today).map((o) => ({ key: `${ONE_RULE}:${o.reportId}:${o.date}`, rule: ONE_RULE, userId: o.reportId, date: o.date, days: -o.days })),
    ...(due ? [{ key: `${REVIEW_RULE}:${v.id}:${due.date}`, rule: REVIEW_RULE, userId: v.id, date: due.date, days: due.days, own: true }] : [])];
}

// ---------- dismissing ----------
const dBox = () => { const b = load(DKEY); return b && b.version === 1 && b.map && typeof b.map === "object" ? b : { version: 1, map: {} }; };
export const dismissedBy = (viewerId) => ({ ...(dBox().map[viewerId] ?? {}) });
export function dismissReminder(viewerId, key) {
  if (!active(viewerId)) return fail("You can't dismiss reminders.");
  const [rule, userId, date] = String(key ?? "").split(":");
  if (!(REMINDER_RULES[rule] || EXTRA_LABELS[rule]) || !userId || !isValidDate(date ?? "")) return fail("That reminder wasn't found.");
  const b = dBox();
  b.map[viewerId] = { ...(b.map[viewerId] ?? {}), [key]: iso() };
  if (!save(DKEY, b)) return fail(SAVE_FAILED);
  return { ok: true };
}

// ---------- what a person sees ----------
// This viewer's reminders today, not dismissed by them: [{ key, rule, label, userId, name, date, days, years?, text }]
export function remindersFor(viewerId, today = todayLocal()) {
  const v = active(viewerId);
  if (!v) return [];
  const mine = scopeReminders(viewerId, remindersOn(getAllUsers(), reminderRules(), today));
  const gone = dismissedBy(viewerId);
  const docs = [...documentReminders(v, today), ...trainingReminders(v, today), ...performanceReminders(v, today)];   // OX1; HD1; PM1
  return (docs.length ? [...mine, ...docs].sort((a, b) => a.date.localeCompare(b.date)) : mine).filter((r) => !gone[r.key]).map((r) => ({ ...r, label: REMINDER_RULES[r.rule]?.label ?? EXTRA_LABELS[r.rule], name: getUser(r.userId)?.name ?? r.userId, text: reminderText(r) }));
}
const when = (days) => (days === 0 ? "today" : days === 1 ? "tomorrow" : `in ${days} days`);
export function reminderText(r) {
  const name = getUser(r.userId)?.name ?? r.userId;
  switch (r.rule) {
    case "birthday": return `${name}'s birthday is ${when(r.days)}`;
    case "workAnniversary": return `${name} completes ${r.years} ${r.years === 1 ? "year" : "years"} ${when(r.days)}`;
    case DOC_RULE: return `${r.own ? "Your" : `${name}'s`} document (${r.docType.toLowerCase()}) expires ${when(r.days)}`;   // OX1
    case TRAINING_RULE: return `${r.own ? "Your" : `${name}'s`} training "${r.course}" lapses ${when(r.days)}`;   // HD1
    case ONE_RULE: return `1:1 with ${name} is due`;   // PM1
    case REVIEW_RULE: return `Your self-review is due ${when(r.days)}`;
    case "probationEnding": return `${name}'s probation ends ${when(r.days)}`;
    case "contractEnding": return `${name}'s contract ends ${when(r.days)}`;
    default: return `${name}'s confirmation is due ${when(r.days)}`;
  }
}
// Does this viewer get a Reminders card at all: HR and the Admin always; a manager only when there is something for them.
export const seesReminderCard = (viewerId) => mayManageReminders(viewerId);