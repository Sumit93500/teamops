// data/pf-applicability.js (PY1, 2026-12-16): PF and ESI applicability, per person and from a month (docs/payroll-inputs.md).
//   automatic   the rules decide, exactly as before PY1 (nobody has an entry until HR sets one)
//   none        no PF and no ESI, employee's or employer's share. A reason is required: a code, with words for "other"
//   voluntary   cover for someone the rules skip (an intern): PF on their wages by the ordinary rule; ESI by the ordinary rule, its ceiling included
// HR (payroll:settings) sets it, never for themselves; Finance (payroll:create) reads it with the reason. The person reads one plain line on the payslip, never the
// reason. An entry is added, never changed: the last one with from <= the month counts, and from can't be in a prepared month.
//   reads  pfModeOn(userId, month)   pfSetting(viewerId, userId)   pfSettingsList(viewerId)        writes  setPfMode(actorId, userId, { mode, reason, words, from })
import { getAllUsers } from "./store.js";
import { logEvent } from "./audit-trail.js";
import { boxOf, keep, lastEntry, firstOpenMonth, monthProblem, maySetPay, isPayFinance, active, nameOf, badReason, clean, copy, iso, fail, SAVE_FAILED } from "./pay-inputs-store.js";

const KEY = "payroll-pf-settings";
export const PF_MODES = { automatic: "Automatic", none: "Not applicable", voluntary: "Covered voluntarily" };
export const PF_REASONS = { "not-eligible": "Not eligible by law", "foreign-worker": "Foreign worker", "exempt-establishment": "Exempt establishment", other: "Other" };
export const PF_ADVICE = "PF and ESI are set by law. Confirm with your compliance advisor before turning them off.";
export const PF_LINE = { none: "PF: not applicable", voluntary: "PF: voluntary" };
export const maySeePf = (viewerId) => maySetPay(viewerId) || isPayFinance(viewerId);

const entriesOf = (userId) => boxOf(KEY).list.filter((e) => e.userId === userId);
export const pfModeOn = (userId, month) => lastEntry(entriesOf(userId), month)?.mode ?? "automatic";
export const reasonWords = (reason) => (!reason ? "" : reason.code === "other" ? reason.words : PF_REASONS[reason.code] ?? "");

// { userId, mode (in the first open month), reason, next (an entry that starts later) | null, history (newest first) } for HR and Finance, else null
export function pfSetting(viewerId, userId) {
  if (!maySeePf(viewerId)) return null;
  const list = entriesOf(userId), open = firstOpenMonth(), now = lastEntry(list, open), newest = list.at(-1);
  return { userId, name: nameOf(userId), mode: now?.mode ?? "automatic", reason: reasonWords(now?.reason), from: now?.from ?? null,
    next: newest && newest.from > open ? { ...copy(newest), reason: reasonWords(newest.reason) } : null, history: copy(list).reverse().map((e) => ({ ...e, reason: reasonWords(e.reason), byName: nameOf(e.setBy) })), mayChange: maySetPay(viewerId) && viewerId !== userId };
}
export const pfSettingsList = (viewerId) => (maySeePf(viewerId) ? getAllUsers().filter((u) => u.status !== "inactive").map((u) => ({ ...pfSetting(viewerId, u.id), department: u.department, employmentType: u.employmentType ?? null })).sort((a, b) => a.name.localeCompare(b.name)) : null);

export function setPfMode(actorId, userId, f = {}) {
  if (!maySetPay(actorId)) return fail("Only HR can change this.");
  if (actorId === userId) return fail("Someone else in HR changes your own.");
  if (!active(userId)) return fail("That person wasn't found.");
  if (!Object.hasOwn(PF_MODES, f.mode ?? "")) return fail("Choose what applies.", "mode");
  let reason = null;
  if (f.mode === "none") {
    if (!Object.hasOwn(PF_REASONS, f.reason ?? "")) return fail("Choose why it doesn't apply.", "reason");
    const words = f.reason === "other" ? clean(f.words) : "";
    if (f.reason === "other" && badReason(words)) return fail(badReason(words), "words");
    reason = { code: f.reason, words };
  }
  const from = f.from ?? firstOpenMonth(), bad = monthProblem(from, "from");
  if (bad) return bad;
  const last = entriesOf(userId).at(-1);
  if ((last?.mode ?? "automatic") === f.mode && reasonWords(last?.reason) === reasonWords(reason) && (!last || last.from <= from)) return fail("That is how it is set already.", "mode");
  const b = boxOf(KEY), row = { userId, mode: f.mode, reason, from, setBy: actorId, setAt: iso() };
  b.list.push(row);
  if (!keep(KEY, b)) return fail(SAVE_FAILED);
  logEvent({ actorId, userId, kind: "payroll-pf-set", detail: `${f.mode} from ${from}` });
  return { ok: true, record: copy(row) };
}