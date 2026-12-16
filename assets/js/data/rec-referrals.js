// data/rec-referrals.js (RC1, 2026-12-15): an employee refers someone for an open opening (docs/recruitment.md).
//   rec-referrals  { id "RF-n", candidateId, requisitionId, referredBy, givenName (as the referrer typed it), relationship, at }
// It makes a candidate with the source "referral". The referrer reads four words about it and nothing else: applied, in process, hired, not moving forward. Never a
// stage's name, a score, a note, a reason or the offer; and if the person is already on file they are not told (the recruiter sees the duplicate).
// The bonus is a record only: HR's amount for the opening's level (data/rec-settings.js), worked out when read. It waits from the joining date, is due BONUS_DAYS later
// if the person is still active, and is lost when they have left. PY1: Finance adds
// a due one to a payroll run (data/pay-items.js), and it reads paid once that run is approved.
//   reads  myReferrals(userId)   referralsFor(viewerId) (recruiters)        writes  refer(userId, requisitionId, fields, file)
import { joiningDate, leavingDate, getUser } from "./store.js";
import { todayLocal } from "./approvers.js";
import { logEvent } from "./audit-trail.js";
import { boxOf, keep, rowsOf, rowOf, active, isRecruiter, isOpen, addDays, fail, clean, iso, badText, nameOf, SAVE_FAILED } from "./rec-store.js";
import { recSettings } from "./rec-settings.js";
import { openingTitle } from "./rec-requisitions.js";
import { addRow, checkPerson, sameEmail } from "./rec-candidates.js";
import { itemOfSource } from "./pay-inputs-store.js";   // PY1

export const REFERRAL_STATUS = { applied: "Applied", "in-process": "In process", hired: "Hired", ended: "Not moving forward" };
export const BONUS_STATE = { none: "No bonus", waiting: "Waiting", due: "Due", lost: "Not payable", paid: "Paid" };   // PY1: paid
export const BONUS_DAYS = 90;
const applicationOf = (f) => rowOf("candidates", f.candidateId)?.applications.find((a) => a.requisitionId === f.requisitionId) ?? null;
export function referralStatus(f) {
  const stage = applicationOf(f)?.stage;
  return stage === "hired" ? "hired" : stage === "rejected" || stage === "withdrawn" || !stage ? "ended" : stage === "applied" ? "applied" : "in-process";
}
// { state, amount, dueOn } (recruiters; worked out from the employee HR created from the joiner draft)
export function bonusEarned(f, today = todayLocal()) {
  const amount = recSettings().referralBonus[rowOf("requisitions", f.requisitionId)?.level] ?? null;
  if (!amount || applicationOf(f)?.stage !== "hired") return { state: "none", amount: null, dueOn: null };
  const person = getUser(rowsOf("joiners").find((d) => d.candidateId === f.candidateId && d.requisitionId === f.requisitionId && d.state === "created")?.userId);
  const joined = person ? joiningDate(person.dateOfJoining) : null;
  if (!joined) return { state: "waiting", amount, dueOn: null };
  const dueOn = addDays(joined, BONUS_DAYS), left = leavingDate(person);
  if (person.status === "inactive" && !(left && left >= dueOn)) return { state: "lost", amount, dueOn };
  return { state: today >= dueOn ? "due" : "waiting", amount, dueOn };
}
// PY1: the same, and paid (at the amount paid) once a payroll run with it was approved
export function bonusOf(f, today = todayLocal()) {
  const b = bonusEarned(f, today), item = itemOfSource(`referral:${f.id}`);
  return item?.status === "paid" ? { ...b, state: "paid", amount: item.amount } : b;
}

export const myReferrals = (userId) => (active(userId) ? rowsOf("referrals").filter((f) => f.referredBy === userId).map((f) => ({ id: f.id, name: f.givenName, opening: openingTitle(f.requisitionId), on: f.at, status: referralStatus(f) })).reverse() : []);
export const referralsFor = (viewerId) => (isRecruiter(viewerId) ? rowsOf("referrals").map((f) => ({ ...f, name: rowOf("candidates", f.candidateId)?.name ?? f.givenName, referrer: nameOf(f.referredBy), opening: openingTitle(f.requisitionId), status: referralStatus(f), bonus: bonusOf(f) })).reverse() : null);

// fields { name, email, phone, relationship }   file: { name, bytes } | null
export function refer(userId, requisitionId, fields = {}, file = null) {
  const u = active(userId);
  if (!u) return fail("Sign in again.");
  if (!isOpen(rowOf("requisitions", requisitionId))) return fail("Choose an opening that is open.", "requisitionId");
  const p = checkPerson(fields, { needBoth: false }), words = clean(fields.relationship);
  if (!p.ok) return p;
  if ([u.email, u.personalEmail].some((e) => e && sameEmail(e, p.row.email))) return fail("You can't refer yourself.", "email");
  if (words.length < 3 || badText(words, 300)) return fail("Say how you know them (3 to 300 characters).", "relationship");
  if (rowsOf("referrals").some((f) => f.referredBy === u.id && f.requisitionId === requisitionId && clean(f.givenName).toLowerCase() === p.row.name.toLowerCase())) return fail("You have already referred them for this opening.", "name");
  const r = addRow({ ...p.row, company: "", currentRole: "", experience: null, source: "referral", notes: "", tags: [], referredBy: u.id, mergeNotes: [] }, file, requisitionId, u.id);
  if (!r.ok) return r;
  const b = boxOf("referrals"), row = { id: `RF-${b.next}`, candidateId: r.row.id, requisitionId, referredBy: u.id, givenName: p.row.name, relationship: words, at: iso() };
  b.list.push(row);
  b.next += 1;
  if (!keep("referrals", b)) return fail(SAVE_FAILED);
  logEvent({ actorId: u.id, kind: "rec-referral-made", detail: `${row.id}: ${row.candidateId} for ${requisitionId}` });
  return { ok: true, record: myReferrals(u.id).find((x) => x.id === row.id) };
}