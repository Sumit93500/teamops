// data/rec-store.js (RC1, 2026-12-15): the recruitment stores and who is who to a record (docs/recruitment.md). The other rec-*.js modules build on
// this one. The raw rows here carry everything (budgets, notes): a page never reads them, only the scoped reads of the modules below.
//   "officeos:rec-requisitions" "rec-candidates" "rec-interviews" "rec-scorecards" "rec-offers" "rec-joiner-drafts" "rec-referrals"
//        { version: 1, next, list: [row] }
//   "officeos:rec-resume:<candidateId>"  { version: 1, file: { name, mime, size, data } }     a list never carries the file
//   "officeos:rec-offer-comp:<offerId>"  { version: 1, ctc, note, setBy, setAt }              a normal read of an offer never carries the pay
//   "officeos:rec-settings"              data/rec-settings.js        "officeos:rec-notices"   data/rec-notices.js
// WHO: a recruiter holds recruitment:manage (HR, the Admin). Finance is budgets:manage. A hiring manager, an interviewer and a referrer are that by the
// record, not by a permission.
import { load, save } from "../core/storage.js";
import { getUser } from "./store.js";
import { hasPermission } from "../config/roles.js";
import { dayNumber, isoFromDayNumber } from "./holidays.js";

const KEYS = { requisitions: "rec-requisitions", candidates: "rec-candidates", interviews: "rec-interviews", scorecards: "rec-scorecards", offers: "rec-offers", joiners: "rec-joiner-drafts", referrals: "rec-referrals" };
export const SAVE_FAILED = "Couldn't save. Browser storage may be full or disabled.";
/** @returns {import("./types.js").Fail} */
export const fail = (error, field) => ({ ok: false, error, ...(field ? { field } : {}) });
export const copy = (v) => JSON.parse(JSON.stringify(v));
export const clean = (s) => String(s ?? "").replace(/\s+/g, " ").trim();
export const textOf = (s) => String(s ?? "").replace(/\r\n/g, "\n").trim();   // keeps line breaks
export const iso = (now = Date.now()) => new Date(now).toISOString();
export const active = (id) => { const u = id ? getUser(id) : null; return u && u.status !== "inactive" ? u : null; };
export const nameOf = (id) => getUser(id)?.name ?? id;

export function boxOf(name) {
  const b = load(KEYS[name]);
  return b && b.version === 1 && Array.isArray(b.list) && Number.isInteger(b.next) ? b : { version: 1, next: 1, list: [] };
}
export const keep = (name, box) => save(KEYS[name], box);
export const rowsOf = (name) => boxOf(name).list;
export const rowOf = (name, id) => rowsOf(name).find((r) => r.id === id) ?? null;

export const isRecruiter = (userId) => { const u = active(userId); return Boolean(u && hasPermission(u, "recruitment:manage")); };
export const isFinance = (userId) => { const u = active(userId); return Boolean(u && hasPermission(u, "budgets:manage")); };
export const isHiringManager = (userId, requisitionId) => Boolean(active(userId)) && rowOf("requisitions", requisitionId)?.hiringManagerId === userId;
// the interviews a person is on now (a cancelled one gives nothing)
export const panelInterviews = (userId, candidateId = null) => (active(userId) ? rowsOf("interviews").filter((i) => i.status !== "cancelled" && i.panel.includes(userId) && (!candidateId || i.candidateId === candidateId)) : []);

// THE ONE SCOPE RULE for a candidate: "recruiter" | "manager" (of an opening they applied to) | "interviewer" (on one of their interviews) | null
export function relationTo(viewerId, c) {
  if (!c || !active(viewerId)) return null;
  if (isRecruiter(viewerId)) return "recruiter";
  if (c.applications.some((a) => isHiringManager(viewerId, a.requisitionId))) return "manager";
  return panelInterviews(viewerId, c.id).length ? "interviewer" : null;
}

// the people hired for an opening, and whether it is filled (worked out, never stored)
export const hiresOf = (requisitionId) => rowsOf("candidates").reduce((n, c) => n + c.applications.filter((a) => a.requisitionId === requisitionId && a.stage === "hired").length, 0);
export const statusOf = (r) => (["approved", "on-hold"].includes(r.status) && hiresOf(r.id) >= r.headcount ? "filled" : r.status);
export const isOpen = (r) => Boolean(r) && statusOf(r) === "approved";

// `months` calendar months after a day (31 Jan + 1 month = the last of February)
export function addMonths(day, months) {
  const [y, m, d] = day.split("-").map(Number), n = y * 12 + (m - 1) + months, year = Math.floor(n / 12), month = (n % 12) + 1;
  const last = new Date(Date.UTC(year, month, 0)).getUTCDate();
  return `${year}-${String(month).padStart(2, "0")}-${String(Math.min(d, last)).padStart(2, "0")}`;
}
export const addDays = (day, n) => isoFromDayNumber(dayNumber(day) + n);
export const badText = (t, max) => t.length > max || /[<>]/.test(t);