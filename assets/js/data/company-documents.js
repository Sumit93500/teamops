// data/company-documents.js (OX1, 2026-12-12): the company's documents and who has read them (docs/onboarding-exit-documents.md).
//   "officeos:company-documents"     { version: 1, next, list: [doc] }
//     doc { id "CD-n", title, category, audience (data/audience.js), ackRequired, archived, addedBy, addedAt,
//           versions [{ n, effective, note, file { name, mime, size, data }, addedBy, addedAt }] }   an old version is never removed
//   "officeos:doc-acknowledgements"  { version: 1, next, list: [{ docId, version, userId, at }], nudges: [{ id "DN-n", docId, version, userId, by, at, read }] }
// The current version is the newest one whose effective date has come. A reader sees the current version of the documents for their audience;
// an acknowledgement is for one person and one version, so a new version asks again. HR (documents:manage) adds, changes and archives, sees
// every version and who has not read, and may nudge them (a line in their bell, no email; one unread nudge a document at a time).
//   reads  companyDocumentsFor(viewerId, today)  allCompanyDocuments(viewerId, today)  companyFile(viewerId, id, n, today)
//          toAcknowledge(userId, today)  acknowledgementsOf(viewerId, id, today)  nudgesFor(userId, today)
//   writes saveCompanyDocument(actorId, fields, file)  addDocumentVersion(actorId, id, fields, file)  setDocumentArchived(actorId, id, on)
//          acknowledgeDocument(userId, id, n, today)  nudgeReaders(actorId, id, today)  markNudgeRead(userId, id)
import { dayText } from "./day-text.js";   // QA-FIX2 (#50): dates in messages and the audit trail as the pages write them (23 Dec 2026)
import { load, save } from "../core/storage.js";
import { getUser } from "./store.js";
import { hasPermission } from "../config/roles.js";
import { isValidDate } from "./holidays.js";
import { todayLocal } from "./approvers.js";
import { inAudience, audiencePeople, audienceProblem } from "./audience.js";
import { toStored, fileMeta, FULL } from "./stored-file.js";
import { logEvent } from "./audit-trail.js";

const KEY = "company-documents", AKEY = "doc-acknowledgements";
export const DOC_CATEGORIES = ["Policy", "Handbook", "Form", "Guide", "Other"];
/** @returns {import("./types.js").Fail} */
const fail = (error, field) => ({ ok: false, error, ...(field ? { field } : {}) });
const copy = (v) => JSON.parse(JSON.stringify(v));
const clean = (s) => String(s ?? "").replace(/\s+/g, " ").trim();
const iso = () => new Date().toISOString();
const active = (id) => { const u = id ? getUser(id) : null; return u && u.status !== "inactive" ? u : null; };
const box = () => { const b = load(KEY); return b && b.version === 1 && Array.isArray(b.list) && Number.isInteger(b.next) ? b : { version: 1, next: 1, list: [] }; };
const aBox = () => { const b = load(AKEY); return b && b.version === 1 && Array.isArray(b.list) && Array.isArray(b.nudges) && Number.isInteger(b.next) ? b : { version: 1, next: 1, list: [], nudges: [] }; };
export const mayManageDocuments = (id) => { const u = active(id); return Boolean(u) && hasPermission(u, "documents:manage"); };

const currentOf = (d, today) => d.versions.filter((v) => v.effective <= today).sort((a, b) => a.n - b.n).at(-1) ?? null;
const bare = (d) => copy({ ...d, versions: undefined });
const versionMeta = (v) => ({ n: v.n, effective: v.effective, note: v.note, addedBy: v.addedBy, addedAt: v.addedAt, file: fileMeta(v.file) });
const ackOf = (list, docId, n, userId) => list.find((a) => a.docId === docId && a.version === n && a.userId === userId)?.at ?? null;
// may this person open the document at all (as a reader)?
const readable = (u, d, today) => Boolean(u) && !d.archived && inAudience(u, d.audience) && Boolean(currentOf(d, today));

// The documents for this person: each with its current version (never the file's contents) and when they acknowledged that version.
export function companyDocumentsFor(viewerId, today = todayLocal()) {
  const u = active(viewerId), acks = aBox().list;
  return box().list.filter((d) => readable(u, d, today)).map((d) => { const v = currentOf(d, today); return { ...bare(d), current: versionMeta(v), acknowledgedAt: ackOf(acks, d.id, v.n, u.id) }; })
    .sort((a, b) => a.title.localeCompare(b.title) || a.id.localeCompare(b.id));
}
export const toAcknowledge = (userId, today = todayLocal()) => companyDocumentsFor(userId, today).filter((d) => d.ackRequired && !d.acknowledgedAt);
// documents:manage: every document with every version, newest first; else null
export const allCompanyDocuments = (viewerId, today = todayLocal()) => (mayManageDocuments(viewerId)
  ? box().list.map((d) => ({ ...bare(d), versions: d.versions.map(versionMeta).reverse(), current: currentOf(d, today)?.n ?? null })).reverse() : null);
// The file itself: { ok, file { name, mime, size, data } }. A reader only the current version of a document for them.
export function companyFile(viewerId, id, n = null, today = todayLocal()) {
  const d = box().list.find((x) => x.id === id), u = active(viewerId);
  const now = d ? currentOf(d, today) : null;
  const v = d?.versions.find((x) => x.n === (n ?? now?.n)), manages = mayManageDocuments(viewerId);
  if (!v || !(manages || (readable(u, d, today) && v.n === now.n))) return fail("You don't have access to this document.");
  return { ok: true, file: copy(v.file) };
}

// ---------- HR ----------
function problem(f) {
  const title = clean(f.title);
  if (title.length < 3 || title.length > 120 || /[<>]/.test(title)) return fail("Give it a title (3 to 120 characters, no < or >).", "title");
  if (!DOC_CATEGORIES.includes(f.category)) return fail("Choose a category.", "category");
  const a = audienceProblem(f.audience);
  return a ? fail(a, "audience") : null;
}
function versionProblem(f) {
  if (!isValidDate(String(f.effective ?? ""))) return fail("Pick the date it takes effect.", "effective");
  return clean(f.note).length > 200 || /[<>]/.test(clean(f.note)) ? fail("Keep the note to 200 characters, without < or >.", "note") : null;
}
// fields { id?, title, category, audience, ackRequired, effective, note }; a new document needs its file, a change of one takes none
export function saveCompanyDocument(actorId, f = {}, file = null) {
  if (!mayManageDocuments(actorId)) return fail("You can't change company documents.");
  const p = problem(f);
  if (p) return p;
  const b = box(), values = { title: clean(f.title), category: f.category, audience: f.audience, ackRequired: Boolean(f.ackRequired) };
  let d;
  if (f.id) {
    d = b.list.find((x) => x.id === f.id);
    if (!d) return fail("That document wasn't found.");
    Object.assign(d, values);
  } else {
    const vp = versionProblem(f);
    if (vp) return vp;
    const s = toStored("company-document", file);
    if (!s.ok) return s;
    d = { id: `CD-${b.next}`, ...values, archived: false, addedBy: actorId, addedAt: iso(), versions: [{ n: 1, effective: f.effective, note: clean(f.note), file: s.file, addedBy: actorId, addedAt: iso() }] };
    b.list.push(d);
    b.next += 1;
  }
  if (!save(KEY, b)) return fail(FULL, "file");
  logEvent({ actorId, userId: null, kind: f.id ? "company-document-changed" : "company-document-added", detail: `${d.id}: ${d.title}, for ${d.audience}` });
  return { ok: true, record: { ...bare(d), versions: d.versions.map(versionMeta) } };
}
export function addDocumentVersion(actorId, id, f = {}, file = null) {
  if (!mayManageDocuments(actorId)) return fail("You can't change company documents.");
  const b = box(), d = b.list.find((x) => x.id === id);
  if (!d || d.archived) return fail("That document wasn't found.");
  const vp = versionProblem(f);
  if (vp) return vp;
  if (f.effective < d.versions.at(-1).effective) return fail("A new version can't take effect before the one before it.", "effective");
  const s = toStored("company-document", file);
  if (!s.ok) return s;
  const n = d.versions.at(-1).n + 1;
  d.versions.push({ n, effective: f.effective, note: clean(f.note), file: s.file, addedBy: actorId, addedAt: iso() });
  if (!save(KEY, b)) return fail(FULL, "file");
  logEvent({ actorId, userId: null, kind: "company-document-version", detail: `${d.id}: version ${n} from ${dayText(f.effective)}` });
  return { ok: true, record: { ...bare(d), versions: d.versions.map(versionMeta) } };
}
export function setDocumentArchived(actorId, id, on) {
  if (!mayManageDocuments(actorId)) return fail("You can't change company documents.");
  const b = box(), d = b.list.find((x) => x.id === id);
  if (!d) return fail("That document wasn't found.");
  d.archived = Boolean(on);
  if (!save(KEY, b)) return fail(FULL);
  logEvent({ actorId, userId: null, kind: "company-document-archived", detail: `${d.id}: ${d.archived ? "archived" : "back in use"}` });
  return { ok: true };
}

// ---------- "I have read and understood" ----------
export function acknowledgeDocument(userId, id, n, today = todayLocal()) {
  const u = active(userId), d = box().list.find((x) => x.id === id);
  if (!d || !readable(u, d, today) || !d.ackRequired) return fail("There is nothing to acknowledge here.");
  if (currentOf(d, today).n !== n) return fail("A newer version is out: read that one.");
  const b = aBox(), at = ackOf(b.list, id, n, u.id);
  if (at) return { ok: true, at };
  const row = { docId: id, version: n, userId: u.id, at: iso() };
  b.list.push(row);
  if (!save(AKEY, b)) return fail(FULL);
  logEvent({ actorId: u.id, userId: u.id, kind: "document-acknowledged", detail: `${id} version ${n}` });
  return { ok: true, at: row.at };
}
// documents:manage: who has and who has not acknowledged the current version: { version, people [{ id, name, at | null }], done, total }
export function acknowledgementsOf(viewerId, id, today = todayLocal()) {
  const d = box().list.find((x) => x.id === id), v = d ? currentOf(d, today) : null;
  if (!mayManageDocuments(viewerId) || !v) return null;
  const acks = aBox().list, people = audiencePeople(d.audience).map((u) => ({ id: u.id, name: u.name, at: ackOf(acks, id, v.n, u.id) }));
  return { version: v.n, people, done: people.filter((p) => p.at).length, total: people.length };
}
export function nudgeReaders(actorId, id, today = todayLocal()) {
  const s = acknowledgementsOf(actorId, id, today), d = box().list.find((x) => x.id === id);
  if (!s || !d.ackRequired || d.archived) return fail("You can't nudge anyone about this document.");
  const b = aBox(), waiting = s.people.filter((p) => !p.at && !b.nudges.some((x) => x.docId === id && x.version === s.version && x.userId === p.id && !x.read));
  if (!waiting.length) return { ok: true, sent: 0 };
  for (const p of waiting) { b.nudges.push({ id: `DN-${b.next}`, docId: id, version: s.version, userId: p.id, by: actorId, at: iso(), read: false }); b.next += 1; }
  if (!save(AKEY, b)) return fail(FULL);
  logEvent({ actorId, userId: null, kind: "document-nudged", detail: `${id} version ${s.version}: ${waiting.length} people` });
  return { ok: true, sent: waiting.length };
}
// The person's unread nudges, only while that version still waits for them: [{ id, docId, title, at }]
export function nudgesFor(userId, today = todayLocal()) {
  const open = new Map(toAcknowledge(userId, today).map((d) => [`${d.id}:${d.current.n}`, d]));
  return aBox().nudges.filter((x) => x.userId === userId && !x.read && open.has(`${x.docId}:${x.version}`)).map((x) => ({ id: x.id, docId: x.docId, title: open.get(`${x.docId}:${x.version}`).title, at: x.at })).reverse();
}
export function markNudgeRead(userId, id) {
  const b = aBox(), x = b.nudges.find((y) => y.id === id && y.userId === userId);
  if (!x) return fail("That wasn't found.");
  x.read = true;
  return save(AKEY, b) ? { ok: true } : fail(FULL);
}