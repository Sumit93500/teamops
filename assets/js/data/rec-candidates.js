// data/rec-candidates.js (RC1, 2026-12-15): candidates and the pipeline (docs/recruitment.md).
//   row { id "CN-n", name, email, phone, company, currentRole, experience (years), source, referredBy | null, resume null | { name, mime, size }, notes, tags [text],
//         mergeNotes [{ at, by, note }], addedBy, addedAt, applications [{ requisitionId, stage, reason | null, at (the last move), history [{ at, by, from, to, reason }] }] }
//   stage  applied -> screening -> interview -> offer -> hired, or rejected (a reason) or withdrawn
// WHO SEES ONE (rec-store.js relationTo): recruiters everything; the hiring manager of an opening they applied to, that opening's application only; an interviewer on
// one of their interviews the card (no contact details, notes, tags or applications) and the resume. Nobody else, anywhere.
// Moving a stage is the recruiters'. Offer -> Hired needs an accepted offer. A candidate whose applications all ended without a hire is kept for the months HR set,
// then reads `toPurge`: worked out when read, nothing is deleted here (the backend will).
//   reads   candidateFor(viewerId, id)  candidatesFor(viewerId, { requisitionId })  searchCandidates(viewerId, q)  resumeFor(viewerId, id)  duplicatesOf(email, exceptId)
//   writes  saveCandidate(actorId, fields, { id, requisitionId, file, allowDuplicate, mergeNote })  linkOpening(actorId, id, requisitionId)
//           moveStage(actorId, id, requisitionId, to, { reason, note })
import { load, save, remove } from "../core/storage.js";
import { todayLocal, localDay } from "./approvers.js";
import { toStored, fileMeta, FULL } from "./stored-file.js";
import { logEvent } from "./audit-trail.js";
import { boxOf, keep, rowsOf, rowOf, active, isRecruiter, isHiringManager, relationTo, hiresOf, isOpen, addMonths, fail, copy, clean, textOf, iso, badText, nameOf, SAVE_FAILED } from "./rec-store.js";
import { STAGES, recSettings } from "./rec-settings.js";
import { openingTitle } from "./rec-requisitions.js";

export const SOURCES = { portal: "Job portal", referral: "Referral", agency: "Agency", "walk-in": "Walk-in", other: "Other" };
export const REJECT_REASONS = ["Skills don't match", "Not enough experience", "Expected pay too high", "Failed an interview", "Not available in time", "The opening was filled", "No answer", "Other"];
export const ENDED = ["rejected", "withdrawn"];
const RESUME = (id) => `rec-resume:${id}`;
const EMAIL = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]{2,}$/;
const log = (actorId, kind, detail) => logEvent({ actorId, kind, detail });
export const sameEmail = (a, b) => clean(a).toLowerCase() === clean(b).toLowerCase();

// ---------- retention ----------
// { endedOn, purgeOn, toPurge } for a candidate with nothing open and no hire, else null
export function retentionOf(c, today = todayLocal()) {
  if (!c.applications.length || c.applications.some((a) => !ENDED.includes(a.stage))) return null;
  const endedOn = c.applications.map((a) => localDay(a.at)).sort().at(-1), purgeOn = addMonths(endedOn, recSettings().retentionMonths);
  return { endedOn, purgeOn, toPurge: today >= purgeOn };
}

// ---------- reading ----------
const application = (a) => ({ ...copy(a), opening: openingTitle(a.requisitionId) });
// the one view of a candidate for this viewer: what each relation may read, and nothing else
function view(viewerId, c, relation) {
  const card = { id: c.id, name: c.name, company: c.company, currentRole: c.currentRole, experience: c.experience, resume: c.resume ? { ...c.resume } : null, relation };
  if (relation === "interviewer") return card;
  const full = { ...card, email: c.email, phone: c.phone, source: c.source, notes: c.notes, tags: [...c.tags], addedAt: c.addedAt };
  if (relation === "manager") return { ...full, applications: c.applications.filter((a) => isHiringManager(viewerId, a.requisitionId)).map(application) };
  return { ...full, referredBy: c.referredBy, referrer: c.referredBy ? nameOf(c.referredBy) : null, mergeNotes: copy(c.mergeNotes), applications: c.applications.map(application), duplicates: duplicatesOf(c.email, c.id), retention: retentionOf(c) };
}
export function candidateFor(viewerId, id) {
  const c = rowOf("candidates", id), relation = relationTo(viewerId, c);
  return relation ? view(viewerId, c, relation) : null;
}
export function candidatesFor(viewerId, { requisitionId = null } = {}) {
  if (!active(viewerId)) return [];
  return rowsOf("candidates").map((c) => [c, relationTo(viewerId, c)])
    .filter(([c, rel]) => rel && (!requisitionId || ((rel === "recruiter" || isHiringManager(viewerId, requisitionId)) && c.applications.some((a) => a.requisitionId === requisitionId))))
    .map(([c, rel]) => view(viewerId, c, rel)).reverse();
}
export function searchCandidates(viewerId, query) {
  const q = clean(query).toLowerCase();
  return q ? candidatesFor(viewerId).filter((c) => [c.name, c.email, c.currentRole, c.company, c.id, ...(c.tags ?? [])].some((t) => String(t ?? "").toLowerCase().includes(q))) : [];
}
export const resumeFor = (viewerId, id) => { const c = rowOf("candidates", id), b = relationTo(viewerId, c) && c.resume ? load(RESUME(id)) : null; return b?.version === 1 ? copy(b.file) : null; };
// other records with the same e-mail: [{ id, name }] (recruiters' eyes only: the callers check)
export const duplicatesOf = (email, exceptId = null) => (clean(email) ? rowsOf("candidates").filter((c) => c.id !== exceptId && sameEmail(c.email, email)).map((c) => ({ id: c.id, name: c.name })) : []);
export const rawCandidate = (id) => copy(rowOf("candidates", id));   // data modules only

// ---------- writing ----------
export function checkPerson(f, { needBoth = true } = {}) {
  const row = { name: clean(f.name), email: clean(f.email).toLowerCase(), phone: clean(f.phone) };
  if (row.name.length < 2 || badText(row.name, 80)) return fail("Enter their full name.", "name");
  if ((needBoth || row.email) && !EMAIL.test(row.email)) return fail("Enter a valid e-mail address.", "email");
  if (row.phone && !/^[+\d][\d\s()-]{6,19}$/.test(row.phone)) return fail("Enter a valid phone number.", "phone");
  if (!row.email && !row.phone) return fail("Enter an e-mail address or a phone number.", "email");
  return { ok: true, row };
}
function check(f) {
  const p = checkPerson(f);
  if (!p.ok) return p;
  const years = String(f.experience ?? "").trim() === "" ? null : Number(f.experience);
  const row = { ...p.row, company: clean(f.company), currentRole: clean(f.currentRole), experience: years, source: f.source, notes: textOf(f.notes), tags: [...new Set((Array.isArray(f.tags) ? f.tags : String(f.tags ?? "").split(",")).map(clean).filter(Boolean))] };
  if (badText(row.company, 80)) return fail("Keep the company to 80 characters.", "company");
  if (badText(row.currentRole, 80)) return fail("Keep the role to 80 characters.", "currentRole");
  if (years !== null && (!Number.isFinite(years) || years < 0 || years > 60 || !Number.isInteger(years * 2))) return fail("Enter years of experience, from 0 to 60 (halves are fine).", "experience");
  if (!Object.hasOwn(SOURCES, row.source)) return fail("Choose where they came from.", "source");
  if (badText(row.notes, 4000)) return fail("Keep the notes to 4000 characters, without < or >.", "notes");
  if (row.tags.length > 10 || row.tags.some((t) => badText(t, 30))) return fail("Use at most 10 tags, 30 characters each.", "tags");
  return { ok: true, row };
}
export const newApplication = (requisitionId, by, now = iso()) => ({ requisitionId, stage: "applied", reason: null, at: now, history: [{ at: now, by, from: null, to: "applied", reason: null }] });
const openingProblem = (id) => (isOpen(rowOf("requisitions", id)) ? null : fail("Choose an opening that is open.", "requisitionId"));
// adds one candidate row; used here and by rec-referrals.js. file: { name, bytes } | null
export function addRow(row, file, requisitionId, by) {
  const stored = file ? toStored("candidate-resume", file) : null;
  if (stored && !stored.ok) return { ...stored, field: "resume" };
  const b = boxOf("candidates"), id = `CN-${b.next}`;
  if (stored && !save(RESUME(id), { version: 1, file: stored.file })) return fail(FULL, "resume");
  const full = { id, ...row, resume: stored ? fileMeta(stored.file) : null, addedBy: by, addedAt: iso(), applications: requisitionId ? [newApplication(requisitionId, by)] : [] };
  b.list.push(full);
  b.next += 1;
  if (!keep("candidates", b)) { if (stored) remove(RESUME(id)); return fail(SAVE_FAILED); }
  return { ok: true, row: full };
}
// A new candidate (no id) or a change of their details (id). The same e-mail on another record is refused with `duplicates`, until allowDuplicate.
export function saveCandidate(actorId, fields = {}, { id = null, requisitionId = null, file = null, allowDuplicate = false, mergeNote = "" } = {}) {
  if (!isRecruiter(actorId)) return fail("Only recruiters can add or change a candidate.");
  const c = check(fields);
  if (!c.ok) return c;
  const same = duplicatesOf(c.row.email, id), words = clean(mergeNote);
  if (same.length && !allowDuplicate) return { ...fail(`${same[0].id} has the same e-mail address.`, "email"), duplicates: same };
  if (badText(words, 500)) return fail("Keep the note to 500 characters, without < or >.", "mergeNote");
  const merged = same.length && words ? [{ at: iso(), by: actorId, note: words }] : [];
  if (!id) {
    const p = requisitionId ? openingProblem(requisitionId) : null;
    if (p) return p;
    const r = addRow({ ...c.row, referredBy: null, mergeNotes: merged }, file, requisitionId, actorId);
    if (!r.ok) return r;
    log(actorId, "rec-candidate-added", `${r.row.id}${requisitionId ? ` for ${requisitionId}` : ""}`);
    return { ok: true, record: candidateFor(actorId, r.row.id) };
  }
  const b = boxOf("candidates"), row = b.list.find((x) => x.id === id);
  if (!row) return fail("That candidate wasn't found.");
  if (row.referredBy) c.row.source = "referral";
  const stored = file ? toStored("candidate-resume", file) : null;
  if (stored && !stored.ok) return { ...stored, field: "resume" };
  if (stored && !save(RESUME(id), { version: 1, file: stored.file })) return fail(FULL, "resume");
  Object.assign(row, c.row, stored ? { resume: fileMeta(stored.file) } : {});
  row.mergeNotes.push(...merged);
  if (!keep("candidates", b)) return fail(SAVE_FAILED);
  log(actorId, "rec-candidate-changed", id);
  return { ok: true, record: candidateFor(actorId, id) };
}
export function linkOpening(actorId, id, requisitionId) {
  if (!isRecruiter(actorId)) return fail("Only recruiters can do this.");
  const b = boxOf("candidates"), row = b.list.find((x) => x.id === id);
  if (!row) return fail("That candidate wasn't found.");
  const p = openingProblem(requisitionId);
  if (p) return p;
  if (row.applications.some((a) => a.requisitionId === requisitionId)) return fail("They are already on that opening.", "requisitionId");
  row.applications.push(newApplication(requisitionId, actorId));
  if (!keep("candidates", b)) return fail(SAVE_FAILED);
  log(actorId, "rec-candidate-linked", `${id} to ${requisitionId}`);
  return { ok: true, record: candidateFor(actorId, id) };
}

const LIVE_OFFER = ["waiting-hr", "waiting-finance", "ready", "sent"];
const offersOf = (id, requisitionId) => rowsOf("offers").filter((o) => o.candidateId === id && o.requisitionId === requisitionId);
// null when this move may be made now, else the refusal (a missing reason is checked by moveStage)
export function moveProblem(actorId, id, requisitionId, to) {
  if (!isRecruiter(actorId)) return fail("Only recruiters can move a candidate.");
  const c = rowOf("candidates", id), a = c?.applications.find((x) => x.requisitionId === requisitionId), r = rowOf("requisitions", requisitionId);
  if (!a || !r) return fail("That candidate isn't on this opening.");
  if (![...STAGES, ...ENDED].includes(to)) return fail("Choose a stage.");
  if (a.stage === to) return fail("They are already there.");
  if (a.stage === "hired") return fail("They are hired: this can't be changed here.");
  const offers = offersOf(id, requisitionId), accepted = offers.some((o) => o.status === "accepted");
  if (offers.some((o) => LIVE_OFFER.includes(o.status))) return fail("There is an offer in progress. Finish or cancel it first.");
  if (to === "hired") {
    if (a.stage !== "offer" || !accepted) return fail("They can be marked as hired once they have accepted an offer.");
    if (hiresOf(requisitionId) >= r.headcount) return fail("Every place on this opening is filled.");
    return null;
  }
  if (accepted && to !== "withdrawn") return fail("They accepted the offer: mark them as hired, or as withdrawn.");
  if (!ENDED.includes(to) && !isOpen(r)) return fail("This opening isn't open now.");
  return null;
}
export function moveStage(actorId, id, requisitionId, to, { reason = "", note = "" } = {}) {
  const no = moveProblem(actorId, id, requisitionId, to);
  if (no) return no;
  const b = boxOf("candidates"), a = b.list.find((x) => x.id === id).applications.find((x) => x.requisitionId === requisitionId);
  const words = clean(note);
  if (to === "rejected" && !REJECT_REASONS.includes(reason)) return fail("Choose why they are rejected.", "reason");
  if (to === "rejected" && reason === "Other" && words.length < 3) return fail("Say what the reason is.", "note");
  if (badText(words, 500)) return fail("Keep the note to 500 characters, without < or >.", "note");
  const from = a.stage, at = iso(), why = to === "rejected" ? (words ? `${reason}: ${words}` : reason) : words || null;
  Object.assign(a, { stage: to, reason: ENDED.includes(to) ? why : null, at });
  a.history.push({ at, by: actorId, from, to, reason: why });
  if (!keep("candidates", b)) return fail(SAVE_FAILED);
  if (to === "withdrawn") {   // an accepted offer they went back on: the joiner draft HR hasn't used yet is closed
    const jb = boxOf("joiners"), draft = jb.list.find((x) => x.candidateId === id && x.requisitionId === requisitionId && x.state === "waiting");
    if (draft) { draft.state = "cancelled"; if (!keep("joiners", jb)) return fail(SAVE_FAILED); log(actorId, "rec-joiner-cancelled", draft.id); }
  }
  log(actorId, "rec-candidate-moved", `${id} on ${requisitionId}: ${from} to ${to}`);
  return { ok: true, record: candidateFor(actorId, id) };
}