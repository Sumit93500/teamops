// data/rec-offers.js (RC1, 2026-12-15): offers and the joiner draft an accepted one makes (docs/recruitment.md).
//   rec-offers  { id "OFR-n", candidateId, requisitionId, designation, department, officeId, joiningDate, templateId, status, preparedBy, preparedAt, appliedOn, readyOn, sentOn,
//                 answeredOn, letterId | null, workflow?, history [{ at, by, what, note }] }
//     status  waiting-hr -> waiting-finance -> ready -> sent -> accepted | declined | expired; or rejected, or cancelled
//   "officeos:rec-offer-comp:<offerId>"  { version: 1, ctc (rupees a year), note, setBy, setAt }: read ONLY through offerPay()
//   rec-joiner-drafts  { id "JD-n", offerId, candidateId, requisitionId, name, designation, department, officeId, joiningDate, hiringManagerId, state waiting | created | cancelled,
//                        userId | null, createdAt, doneBy | null, doneAt | null }
// Who decides: HR (recruitment:manage, never whoever prepared it), then Finance (budgets:manage); kind "offer" in data/approvers.js. Nobody hands one on.
// WHO SEES: recruiters all of it; Finance the offer with the candidate's NUMBER in place of the name, and the pay; the opening's hiring manager the offer without the pay.
// Accepting makes a joiner draft and nothing else: no account, no employee ID, data/users.js untouched. Drafts are for onboarding:manage only.
//   reads   offerFor(viewerId, id)  offersFor(viewerId, { candidateId })  offersWaitingFor(viewerId)  offerPay(viewerId, id)  joinerDrafts(viewerId)  joinerPrefill(viewerId, id)
//   writes  prepareOffer(actorId, candidateId, requisitionId, fields)  decideOffer(id, deciderId, decision, note)  sendOffer(actorId, id)  answerOffer(actorId, id, answer, reason)
//           cancelOffer(actorId, id, reason)  issueOffer(actorId, id)  linkJoiner(actorId, draftId, userId)
import { load, save } from "../core/storage.js";
import { hasPermission } from "../config/roles.js";
import { getAllDepartments } from "./store.js";
import { getOffice } from "./offices-store.js";
import { companyName } from "./company-store.js";
import { isValidDate } from "./holidays.js";
import { todayLocal, hrRoute } from "./approvers.js";
import { workflowStamp, needsRejectNote } from "./workflow-settings.js";
import { letterTemplates, issueCandidateLetter } from "./letters.js";
import { logEvent } from "./audit-trail.js";
import { boxOf, keep, rowsOf, rowOf, active, isRecruiter, isFinance, isHiringManager, isOpen, fail, copy, clean, iso, badText, nameOf, SAVE_FAILED } from "./rec-store.js";
import { designationChoices, openingTitle } from "./rec-requisitions.js";

const KIND = "offer", PAY = (id) => `rec-offer-comp:${id}`;
export const OFFER_STATUS = { "waiting-hr": "Waiting for HR", "waiting-finance": "Waiting for Finance", ready: "Ready to send", sent: "Sent", accepted: "Accepted", declined: "Declined", expired: "Expired", rejected: "Not approved", cancelled: "Cancelled" };
export const JOINER_STATE = { waiting: "Waiting for HR", created: "Employee created", cancelled: "Cancelled" };
export const CTC_MAX = 1000000000;
const LIVE = ["waiting-hr", "waiting-finance", "ready", "sent", "accepted"];
const note = (row, by, what, text = "") => row.history.push({ at: iso(), by, what, note: text });
const log = (actorId, kind, detail) => logEvent({ actorId, kind, detail });
export const offerTemplates = () => letterTemplates({ activeOnly: true }).filter((t) => t.kind === "offer").map((t) => ({ id: t.id, name: t.name }));

// ---------- who ----------
export function mayDecideOffer(deciderId, o) {
  if (!active(deciderId) || !o) return false;
  if (o.status === "waiting-hr") return isRecruiter(deciderId) && deciderId !== o.preparedBy;
  return o.status === "waiting-finance" && isFinance(deciderId);
}
// "all" (a recruiter), "finance" (the number, not the name), "manager" (no pay) or null
const relation = (viewerId, o) => (!active(viewerId) || !o ? null : isRecruiter(viewerId) ? "all" : isHiringManager(viewerId, o.requisitionId) ? "manager" : isFinance(viewerId) ? "finance" : null);
export const seesPay = (viewerId, o) => Boolean(active(viewerId) && o) && (isRecruiter(viewerId) || isFinance(viewerId));

// ---------- reading ----------
const deptName = (code) => getAllDepartments().find((d) => d.code === code)?.name ?? code;
function view(viewerId, o, rel) {
  const named = rel !== "finance", route = ["waiting-hr", "waiting-finance"].includes(o.status) ? hrRoute({ kind: KIND, sentOn: o.appliedOn }) : null;
  const history = o.history.map((h) => ({ ...h, byName: nameOf(h.by), ...(rel === "all" ? {} : { note: "" }) }));   // why someone declined stays with the recruiters
  return { ...copy(o), history, candidate: named ? rowOf("candidates", o.candidateId)?.name ?? o.candidateId : `Candidate ${o.candidateId}`, departmentName: deptName(o.department), office: getOffice(o.officeId)?.name ?? "", opening: openingTitle(o.requisitionId),
    preparedByName: nameOf(o.preparedBy), relation: rel, late: Boolean(route?.late), mayDecide: mayDecideOffer(viewerId, o), seesPay: seesPay(viewerId, o) };
}
export function offerFor(viewerId, id) { const o = rowOf("offers", id), rel = relation(viewerId, o); return rel ? view(viewerId, o, rel) : null; }
export const offersFor = (viewerId, { candidateId = null } = {}) => rowsOf("offers").filter((o) => !candidateId || o.candidateId === candidateId).map((o) => [o, relation(viewerId, o)]).filter(([, rel]) => rel).map(([o, rel]) => view(viewerId, o, rel)).reverse();
export const offersWaitingFor = (viewerId) => rowsOf("offers").filter((o) => mayDecideOffer(viewerId, o)).map((o) => ({ ...view(viewerId, o, relation(viewerId, o)), userId: o.preparedBy, requestedAt: o.history.filter((h) => ["prepared", "approved-hr"].includes(h.what)).at(-1)?.at ?? o.preparedAt }));
// the pay of an offer, the one way to it: { ctc, note, overBand } for recruiters and Finance, else null
export function offerPay(viewerId, id) {
  const o = rowOf("offers", id), b = seesPay(viewerId, o) ? load(PAY(id)) : null;
  if (b?.version !== 1) return null;
  const band = rowOf("requisitions", o.requisitionId)?.budget;
  return { ctc: b.ctc, note: b.note, overBand: Boolean(band && b.ctc > band.max) };
}

// ---------- the offer ----------
export function prepareOffer(actorId, candidateId, requisitionId, f = {}, today = todayLocal()) {
  if (!isRecruiter(actorId)) return fail("Only recruiters can prepare an offer.");
  const c = rowOf("candidates", candidateId), a = c?.applications.find((x) => x.requisitionId === requisitionId);
  if (!a) return fail("Choose the candidate and the opening.");
  if (a.stage !== "offer") return fail("Move them to the offer stage first.");
  if (!isOpen(rowOf("requisitions", requisitionId))) return fail("This opening isn't open now.");
  const b = boxOf("offers");
  if (b.list.some((o) => o.candidateId === candidateId && o.requisitionId === requisitionId && LIVE.includes(o.status))) return fail("They already have an offer for this opening.");
  const row = { designation: clean(f.designation), department: String(f.department ?? ""), officeId: String(f.officeId ?? ""), joiningDate: String(f.joiningDate ?? ""), templateId: String(f.templateId ?? "") };
  const ctc = String(f.ctc ?? "").trim() === "" ? NaN : Number(f.ctc), words = clean(f.ctcNote);
  if (!designationChoices().includes(row.designation)) return fail("Choose the designation.", "designation");
  if (!getAllDepartments().some((d) => d.code === row.department)) return fail("Choose the department.", "department");
  if (!getOffice(row.officeId)) return fail("Choose the office.", "officeId");
  if (!isValidDate(row.joiningDate) || row.joiningDate < today) return fail("Pick a joining date that is still to come.", "joiningDate");
  if (!Number.isInteger(ctc) || ctc < 1 || ctc > CTC_MAX) return fail("Enter the yearly pay in whole rupees.", "ctc");
  if (badText(words, 300)) return fail("Keep the pay note to 300 characters, without < or >.", "ctcNote");
  if (!offerTemplates().some((t) => t.id === row.templateId)) return fail("Choose an offer letter template.", "templateId");
  const id = `OFR-${b.next}`;
  if (!save(PAY(id), { version: 1, ctc, note: words, setBy: actorId, setAt: iso() })) return fail(SAVE_FAILED);
  const full = { id, candidateId, requisitionId, ...row, status: "waiting-hr", preparedBy: actorId, preparedAt: iso(), appliedOn: today, readyOn: null, sentOn: null, answeredOn: null, letterId: null, history: [], ...workflowStamp(KIND) };
  note(full, actorId, "prepared");
  b.list.push(full);
  b.next += 1;
  if (!keep("offers", b)) return fail(SAVE_FAILED);
  log(actorId, "rec-offer-prepared", `${id} for ${candidateId}: waiting-hr`);
  return { ok: true, record: offerFor(actorId, id) };
}
export function decideOffer(id, deciderId, decision, noteText = "", today = todayLocal()) {
  const b = boxOf("offers"), row = b.list.find((o) => o.id === id);
  if (!row || !mayDecideOffer(deciderId, row)) return fail("You can't decide this offer.");
  if (decision !== "approve" && decision !== "reject") return fail("Approve or reject it.");
  const text = clean(noteText), from = row.status;
  if (badText(text, 1000)) return fail("Keep the comment to 1000 characters, without < or >.", "note");
  if (decision === "reject" && text.length < 3 && (text || needsRejectNote(row))) return fail("Say why it is rejected (3 characters or more).", "note");
  row.status = decision === "reject" ? "rejected" : from === "waiting-hr" ? "waiting-finance" : "ready";
  if (row.status === "ready") row.readyOn = today;
  note(row, deciderId, decision === "reject" ? "rejected" : from === "waiting-hr" ? "approved-hr" : "approved", text);
  if (!keep("offers", b)) return fail(SAVE_FAILED);
  log(deciderId, decision === "reject" ? "rec-offer-rejected" : "rec-offer-approved", `${id}: ${from} to ${row.status}`);
  return { ok: true, record: offerFor(deciderId, id) };
}
function step(actorId, id, from, to, what, text, more = {}) {
  const b = boxOf("offers"), row = b.list.find((o) => o.id === id);
  if (!row || !isRecruiter(actorId) || !from.includes(row.status)) return fail("That can't be done now.");
  const was = row.status;
  Object.assign(row, { status: to, ...more });
  note(row, actorId, what, text);
  if (!keep("offers", b)) return fail(SAVE_FAILED);
  log(actorId, `rec-offer-${what}`, `${id}: ${was} to ${to}`);
  return { ok: true, row };
}
const result = (actorId, r) => (r.ok ? { ok: true, record: offerFor(actorId, r.row.id) } : r);
export const sendOffer = (actorId, id, today = todayLocal()) => result(actorId, step(actorId, id, ["ready"], "sent", "sent", "", { sentOn: today }));
export function cancelOffer(actorId, id, reason = "") {
  const text = clean(reason);
  if (text.length < 3 || badText(text, 500)) return fail("Say why (3 to 500 characters).", "note");
  return result(actorId, step(actorId, id, ["waiting-hr", "waiting-finance", "ready", "sent"], "cancelled", "cancelled", text));
}
// answer "accepted" | "declined" (a reason) | "expired"; only a sent offer. Accepting makes the joiner draft. -> { ok, record, joiner? }
export function answerOffer(actorId, id, answer, reason = "", today = todayLocal()) {
  if (!["accepted", "declined", "expired"].includes(answer)) return fail("Choose their answer.", "answer");
  const text = clean(reason);
  if (answer === "declined" && text.length < 3) return fail("Say why they declined (3 characters or more).", "note");
  if (badText(text, 500)) return fail("Keep the reason to 500 characters, without < or >.", "note");
  const r = step(actorId, id, ["sent"], answer, answer, text, { answeredOn: today });
  if (!r.ok || answer !== "accepted") return result(actorId, r);
  const o = r.row, j = boxOf("joiners");
  const draft = { id: `JD-${j.next}`, offerId: o.id, candidateId: o.candidateId, requisitionId: o.requisitionId, name: rowOf("candidates", o.candidateId).name, designation: o.designation, department: o.department, officeId: o.officeId, joiningDate: o.joiningDate,
    hiringManagerId: rowOf("requisitions", o.requisitionId).hiringManagerId, state: "waiting", userId: null, createdAt: iso(), doneBy: null, doneAt: null };
  j.list.push(draft);
  j.next += 1;
  if (!keep("joiners", j)) return fail(SAVE_FAILED);
  log(actorId, "rec-joiner-drafted", `${draft.id} from ${o.id}`);
  return { ok: true, record: offerFor(actorId, id), joiner: draft.id };
}
// the offer letter, through the letters machinery (data/letters.js), once the offer is approved; the pay is never in it
export function issueOffer(actorId, id, today = todayLocal()) {
  const b = boxOf("offers"), o = b.list.find((x) => x.id === id);
  if (!o || !isRecruiter(actorId) || !["ready", "sent", "accepted"].includes(o.status)) return fail("The letter can be issued once the offer is approved.");
  if (o.letterId) return fail("The letter is already issued.");
  const r = rowOf("requisitions", o.requisitionId);
  const l = issueCandidateLetter(actorId, o.candidateId, o.templateId, { name: rowOf("candidates", o.candidateId).name, designation: o.designation, department: deptName(o.department), office: getOffice(o.officeId)?.name ?? "", manager: nameOf(r.hiringManagerId), joiningDate: o.joiningDate, company: companyName() ?? "" }, `Offer ${id}`, today);
  if (!l.ok) return l;
  o.letterId = l.record.id;
  note(o, actorId, "letter-issued");
  if (!keep("offers", b)) return fail(SAVE_FAILED);
  return { ok: true, letter: l.record, record: offerFor(actorId, id) };
}

// ---------- joiner drafts (onboarding:manage) ----------
const mayJoiners = (viewerId) => { const u = active(viewerId); return Boolean(u && hasPermission(u, "onboarding:manage")); };
const joinerView = (d) => ({ ...copy(d), departmentName: deptName(d.department), office: getOffice(d.officeId)?.name ?? "", hiringManager: nameOf(d.hiringManagerId) });
export const joinerDrafts = (viewerId) => (mayJoiners(viewerId) ? rowsOf("joiners").map(joinerView).reverse() : null);
// what the employee form is filled in with; null when it isn't theirs or is already used
export function joinerPrefill(viewerId, id) { const d = rowOf("joiners", id); return mayJoiners(viewerId) && d?.state === "waiting" ? joinerView(d) : null; }
// HR saved the employee form: the draft remembers who they became
export function linkJoiner(actorId, id, userId) {
  if (!mayJoiners(actorId)) return fail("You can't do this.");
  const b = boxOf("joiners"), row = b.list.find((d) => d.id === id);
  if (!row || row.state !== "waiting") return fail("That joiner was already used.");
  if (!active(userId) || b.list.some((d) => d.userId === userId)) return fail("Choose the employee that was just created.");
  Object.assign(row, { state: "created", userId, doneBy: actorId, doneAt: iso() });
  if (!keep("joiners", b)) return fail(SAVE_FAILED);
  logEvent({ actorId, userId, kind: "rec-joiner-created", detail: `${id}: waiting to created` });
  return { ok: true, record: joinerView(row) };
}