// data/my-documents.js (OX1, 2026-12-12): each person's own files (ID proof, certificates, offer letter), docs/onboarding-exit-documents.md.
//   "officeos:my-documents:<userId>"  { version: 1, next, list: [{ id "MD-n", type, title, expiresOn | null, file { name, mime, size, data }, addedAt }] }
// Only the person adds or removes one. Only the person and the people who may see everyone's records (users:view: HR, the Admin) may see
// them: a manager without users:view may not. Opening somebody else's file is in the audit trail. They are in no directory, search,
// calendar or report. One that expires within 30 days becomes a reminder for the person and HR (data/reminders.js).
//   myDocuments(viewerId, ownerId) -> [meta] | null   myDocumentFile(viewerId, ownerId, id) -> { ok, file }   peopleWithDocuments(viewerId)
//   addMyDocument(actorId, { type, title, expiresOn }, file)   removeMyDocument(actorId, id)   expiringDocuments(userIds, today, days)
import { load, save } from "../core/storage.js";
import { getUser, getAllUsers } from "./store.js";
import { hasPermission } from "../config/roles.js";
import { dayNumber, isValidDate } from "./holidays.js";
import { toStored, fileMeta, FULL } from "./stored-file.js";
import { logEvent } from "./audit-trail.js";

const key = (userId) => `my-documents:${userId}`;
export const MY_DOC_TYPES = ["ID proof", "Address proof", "Certificate", "Offer letter", "Bank proof", "Visa or work permit", "Other"];
export const EXPIRING_DAYS = 30, DOCS_MAX = 20;
/** @returns {import("./types.js").Fail} */
const fail = (error, field) => ({ ok: false, error, ...(field ? { field } : {}) });
const clean = (s) => String(s ?? "").replace(/\s+/g, " ").trim();
const active = (id) => { const u = id ? getUser(id) : null; return u && u.status !== "inactive" ? u : null; };
const box = (userId) => { const b = load(key(userId)); return b && b.version === 1 && Array.isArray(b.list) && Number.isInteger(b.next) ? b : { version: 1, next: 1, list: [] }; };
const meta = (d) => ({ id: d.id, type: d.type, title: d.title, expiresOn: d.expiresOn, addedAt: d.addedAt, file: fileMeta(d.file) });
export function mayViewMyDocuments(viewerId, ownerId) {
  const v = active(viewerId);
  return Boolean(v && getUser(ownerId)) && (v.id === ownerId || hasPermission(v, "users:view"));
}
export const myDocuments = (viewerId, ownerId) => (mayViewMyDocuments(viewerId, ownerId) ? box(ownerId).list.map(meta).reverse() : null);
export function myDocumentFile(viewerId, ownerId, id) {
  const d = mayViewMyDocuments(viewerId, ownerId) ? box(ownerId).list.find((x) => x.id === id) : null;
  if (!d) return fail("You don't have access to this document.");
  if (viewerId !== ownerId) logEvent({ actorId: viewerId, userId: ownerId, kind: "my-document-viewed", detail: `${d.id} (${d.type})` });
  return { ok: true, file: { ...d.file } };
}
// users:view: the people who have any, by name: [{ id, name, count }]; else null
export function peopleWithDocuments(viewerId) {
  const v = active(viewerId);
  if (!v || !hasPermission(v, "users:view")) return null;
  return getAllUsers().map((u) => ({ id: u.id, name: u.name, count: box(u.id).list.length })).filter((u) => u.count).sort((a, b) => a.name.localeCompare(b.name));
}
export function addMyDocument(actorId, f = {}, file = null) {
  const u = active(actorId);
  if (!u) return fail("You can't add documents.");
  const title = clean(f.title), expiresOn = String(f.expiresOn ?? "").trim() || null, b = box(u.id);
  if (!MY_DOC_TYPES.includes(f.type)) return fail("Choose what it is.", "type");
  if (title.length > 80 || /[<>]/.test(title)) return fail("Keep the name to 80 characters, without < or >.", "title");
  if (expiresOn && !isValidDate(expiresOn)) return fail("Pick a valid expiry date.", "expiresOn");
  if (b.list.length >= DOCS_MAX) return fail(`You can keep up to ${DOCS_MAX} documents: remove one first.`, "file");
  const s = toStored("my-document", file);
  if (!s.ok) return s;
  const row = { id: `MD-${b.next}`, type: f.type, title, expiresOn, file: s.file, addedAt: new Date().toISOString() };
  b.list.push(row);
  b.next += 1;
  if (!save(key(u.id), b)) return fail(FULL, "file");
  logEvent({ actorId: u.id, userId: u.id, kind: "my-document-added", detail: `${row.id} (${row.type})` });
  return { ok: true, record: meta(row) };
}
export function removeMyDocument(actorId, id) {
  const u = active(actorId), b = u ? box(u.id) : null, row = b?.list.find((x) => x.id === id);
  if (!row) return fail("That document wasn't found.");
  b.list = b.list.filter((x) => x.id !== id);
  if (!save(key(u.id), b)) return fail(FULL);
  logEvent({ actorId: u.id, userId: u.id, kind: "my-document-removed", detail: `${row.id} (${row.type})` });
  return { ok: true };
}
// For the reminders: the documents of these people that expire from today to `days` ahead (the caller decides whose to ask for)
export function expiringDocuments(userIds, today, days = EXPIRING_DAYS) {
  return userIds.flatMap((userId) => box(userId).list.filter((d) => d.expiresOn).map((d) => ({ userId, id: d.id, type: d.type, date: d.expiresOn, days: dayNumber(d.expiresOn) - dayNumber(today) })))
    .filter((d) => d.days >= 0 && d.days <= days);
}