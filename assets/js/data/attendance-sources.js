// data/attendance-sources.js (AD2, 2026-12-15): where attendance can come from (docs/admin-settings.md). A SCREEN AND A DATA SHAPE: nothing in
// this build talks to a device. "Devices connect when the server is running": the server's ingest step reads these records.
//   "officeos:attendance-sources" { version: 1, next, list: [{ id "AS-n", name, kind, enabled, officeId | null (every office), keyHash | null,
//       mapping { by: "employee-id" | "code", note }, lastSyncAt null, lastError "", createdAt, createdBy, removedAt null | ISO,
//       imports: [{ at, by, days, people }] }] }
//   kinds: mobile, kiosk, biometric (a device, with a key), network (an office network, known by its address: no key), file (a CSV, loaded here).
//   Web check-in is the app itself: always on, shown first by the page, never stored.
// KEYS: 32 random bytes, shown once when the source is made or its key is changed; only the SHA-256 is stored. Never in the audit trail.
// IDS are never used twice: a removed source stays in the list (removedAt) so the days tagged with it can still be named.
// THE FILE IMPORT: Employee, Date, Time, In/Out; one In and at most one Out for a person's day. previewImport() is the dry run: it writes nothing
//   and gives a token; applyImport() writes only with that token, works everything out again first, and goes through the same writers the app's own
//   check-in uses (data/attendance-store.js writeShiftCheckIn / writeShiftCheckOut), tagged checkInSource / checkOutSource "import:<id>".
//   Refused, row by row: an unknown or inactive person, the importer themself, a day already recorded (nothing is ever overwritten), the future,
//   an approved payroll month, a visit, leave, a day off, a correction waiting. A source that is off or removed takes nothing.
//   sourcesFor(actorId, now?)   addSource(actorId, fields)   changeSource(actorId, id, fields)   newKey(actorId, id)   removeSource(actorId, id)
//   previewImport(actorId, id, { name, bytes })   applyImport(actorId, id, { name, bytes }, token)   IMPORT_TEMPLATE
// Everything needs settings:edit (the Admin).
import { load, save } from "../core/storage.js";
import { getUser, getAllUsers, approvedMonthCovering } from "./store.js";
import { hasPermission } from "../config/roles.js";
import { logEvent } from "./audit-trail.js";
import { getOffice, officeIdOf } from "./offices-store.js";
import { readUpload, sha256Hex } from "./import-engine.js";
import { readDate, displayDate, lower } from "./import-common.js";
import { readTime } from "./import-attendance.js";
import { isEmployedOn } from "./employment-period.js";
import { dayFor, storedRecord, openCorrectionFor, recordsOn, writeShiftCheckIn, writeShiftCheckOut } from "./attendance-store.js";
import { shiftDayFor } from "./shift-days.js";
import { shiftRulesApply } from "./shift-settings.js";
import { visitOnDate } from "./visits-store.js";
import { officeNow, toMin } from "./shift-engine.js";

export const SOURCE_KINDS = { mobile: "Mobile app", kiosk: "QR kiosk", biometric: "Biometric device", network: "Office network", file: "Import file (CSV)" };
export const KEYED_KINDS = ["mobile", "kiosk", "biometric"];
export const MAPPINGS = { "employee-id": "Employee ID", code: "Employee code" };
export const IMPORT_TEMPLATE = "Employee,Date,Time,In/Out\r\nEMP-1042,2026-12-14,09:28,In\r\nEMP-1042,2026-12-14,18:35,Out\r\n";
export const WEB = Object.freeze({ id: "web", name: "Web check-in", kind: "web" });

const KEY = "attendance-sources", SAVE_FAILED = "Couldn't save. Browser storage may be full or disabled.";
/** @returns {import("./types.js").Fail} */
const fail = (error, field) => (field ? { ok: false, error, field } : { ok: false, error });
const copy = (v) => JSON.parse(JSON.stringify(v));
const clean = (s) => String(s ?? "").replace(/\s+/g, " ").trim();
const active = (id) => { const u = id ? getUser(id) : null; return u && u.status !== "inactive" ? u : null; };
export const mayManageSources = (actorId) => { const a = active(actorId); return Boolean(a && hasPermission(a, "settings:edit")); };
const box = () => { const b = load(KEY); return b && b.version === 1 && Number.isInteger(b.next) && Array.isArray(b.list) ? b : { version: 1, next: 1, list: [] }; };
const REFUSED = "Only an Admin can change the attendance sources.", GONE = "That source wasn't found.";
const tagOf = (id) => `import:${id}`;
const shown = ({ keyHash, ...s }) => ({ ...copy(s), hasKey: Boolean(keyHash) });   // the hash stays in the store

// [web, ...the stored ones still there]: { ..., hasKey, today: { in, out } } | null
export function sourcesFor(actorId, now = Date.now()) {
  if (!mayManageSources(actorId)) return null;
  const rows = recordsOn(officeNow(now).date);
  const count = (is) => ({ in: rows.filter((r) => r.checkIn && is(r.checkInSource)).length, out: rows.filter((r) => r.checkOut && is(r.checkOutSource)).length });
  return [{ ...WEB, enabled: true, builtIn: true, officeId: null, hasKey: false, mapping: null, lastSyncAt: null, lastError: "", imports: [], today: count((s) => !String(s ?? "").startsWith("import:")) },
    ...box().list.filter((s) => !s.removedAt).map((s) => ({ ...shown(s), today: count((t) => t === tagOf(s.id)) }))];
}
const random = () => { const b = crypto.getRandomValues(new Uint8Array(32)); return [...b].map((x) => x.toString(16).padStart(2, "0")).join(""); };
const hashOf = (key) => sha256Hex(new TextEncoder().encode(key));

function fieldsOf(f, list, self = null) {
  const name = clean(f.name ?? self?.name), kind = self?.kind ?? f.kind, officeId = (f.officeId === undefined ? self?.officeId : f.officeId) || null;
  if (name.length < 2 || name.length > 60 || /[<>]/.test(name)) return fail("Give it a name of 2 to 60 characters, without < or >.", "name");
  if (!Object.hasOwn(SOURCE_KINDS, kind ?? "")) return fail("Choose what kind of source it is.", "kind");
  if (list.some((s) => !s.removedAt && s.id !== self?.id && lower(s.name) === lower(name))) return fail("Another source already has this name.", "name");
  if (officeId && officeId !== self?.officeId && !getOffice(officeId)?.active) return fail("Choose an office from the list.", "officeId");
  const by = f.mappingBy ?? self?.mapping.by ?? "employee-id", note = clean(f.mappingNote ?? self?.mapping.note);
  if (!Object.hasOwn(MAPPINGS, by)) return fail("Choose how people are matched.", "mappingBy");
  if (note.length > 200 || /[<>]/.test(note)) return fail("Keep the note to 200 characters, without < or >.", "mappingNote");
  return { ok: true, values: { name, kind, officeId, mapping: { by, note } } };
}
// fields { name, kind, officeId, mappingBy, mappingNote } -> { ok, record, key? }: the key is given here once and never again
export async function addSource(actorId, fields = {}, now = Date.now()) {
  if (!mayManageSources(actorId)) return fail(REFUSED);
  const v = fieldsOf(fields, box().list);
  if (!v.ok) return v;
  const key = KEYED_KINDS.includes(v.values.kind) ? random() : null, keyHash = key ? await hashOf(key) : null;
  const b = box();   // read after the wait: nothing made meanwhile is lost
  const row = { id: `AS-${b.next}`, ...v.values, enabled: true, keyHash, lastSyncAt: null, lastError: "", createdAt: new Date(now).toISOString(), createdBy: actorId, removedAt: null, imports: [] };
  b.next += 1;
  b.list.push(row);
  if (!save(KEY, b)) return fail(SAVE_FAILED);
  logEvent({ actorId, kind: "attendance-source-added", detail: `${row.id} ${row.name}, ${SOURCE_KINDS[row.kind]}` }, now);
  return { ok: true, record: shown(row), ...(key ? { key } : {}) };
}
function edit(actorId, id, work) {
  if (!mayManageSources(actorId)) return fail(REFUSED);
  const b = box(), row = b.list.find((s) => s.id === id && !s.removedAt);
  if (!row) return fail(id === WEB.id ? "Web check-in is the app itself: it can't be changed here." : GONE);
  const r = work(row, b);
  if (r.ok === false || r.changed === false) return r;
  if (!save(KEY, b)) return fail(SAVE_FAILED);
  logEvent({ actorId, kind: r.kind, detail: `${row.id} ${row.name}: ${r.words}` });
  return { ok: true, changed: true, record: shown(row) };
}
// fields: any of { name, officeId, mappingBy, mappingNote, enabled } (the kind stays)
export const changeSource = (actorId, id, fields = {}) => edit(actorId, id, (row, b) => {
  const v = fieldsOf(fields, b.list, row);
  if (!v.ok) return v;
  if (fields.enabled !== undefined && typeof fields.enabled !== "boolean") return fail("Choose on or off.", "enabled");
  const next = { ...v.values, enabled: fields.enabled ?? row.enabled };
  const changed = Object.keys(next).filter((k) => JSON.stringify(next[k]) !== JSON.stringify(row[k]));
  if (!changed.length) return { ok: true, changed: false };
  Object.assign(row, next);
  return { kind: "attendance-source-changed", words: changed.map((k) => (k === "enabled" ? (row.enabled ? "turned on" : "turned off") : k)).join(", ") };
});
// the old key stops working at once
export async function newKey(actorId, id) {
  const key = random(), keyHash = await hashOf(key);
  const r = edit(actorId, id, (row) => {
    if (!KEYED_KINDS.includes(row.kind)) return fail("This kind of source has no key.");
    row.keyHash = keyHash;
    return { kind: "attendance-source-key-changed", words: "new key" };
  });
  return r.ok ? { ...r, key } : r;
}
export const removeSource = (actorId, id) => edit(actorId, id, (row) => {
  Object.assign(row, { enabled: false, keyHash: null, removedAt: new Date().toISOString() });
  return { kind: "attendance-source-removed", words: "removed" };
});

// ---------- the file import ----------
const HEADERS = { employee: ["employee", "employee id", "employee code"], date: ["date"], time: ["time"], way: ["in/out", "in / out", "in or out"] };
function sourceToUse(actorId, id) {
  if (!mayManageSources(actorId)) return fail(REFUSED);
  const s = box().list.find((x) => x.id === id && !x.removedAt);
  if (!s) return fail(GONE);
  if (s.kind !== "file") return fail("Only an import file source takes a file.");
  if (!s.enabled) return fail(`${s.name} is turned off. Turn it on to import.`);
  return { ok: true, source: s };
}
// why this person's day can't be written, or null. rec { in, out }
function dayProblem(actorId, u, date, rec, now) {
  if (u.status === "inactive") return `${u.name} is inactive`;
  if (u.id === actorId) return "your own attendance: another Admin imports it";
  if (date > now.date) return "the day hasn't happened yet";
  if (!isEmployedOn(u, date)) return `${u.name} wasn't working here that day`;
  if (approvedMonthCovering(date)) return "that payroll month is already approved";
  if (!rec.in) return "there is an Out but no In for that day";
  if (storedRecord(u.id, date)) return "attendance is already recorded for that day: it is never overwritten";
  const day = dayFor(u.id, date), judged = (shiftRulesApply(date) ? shiftDayFor(u.id, date) : null) ?? day;
  if (!day || day.checkIn) return "that day already has times";
  if (visitOnDate(u.id, date)) return "a visit day: the visit's own check-in counts";
  if (openCorrectionFor(u.id, date)) return "a correction is waiting for that day";
  if (judged.status === "on-leave") return `${u.name} was on leave that day`;
  if (["holiday", "weekend", "weekly-off"].includes(judged.status)) return "a day off: no attendance is needed";
  const start = toMin(judged.shiftStart ?? ""), end = toMin(judged.shiftEnd ?? ""), night = start !== null && end !== null && end <= start;
  if (rec.out && toMin(rec.out) <= toMin(rec.in) && !night) return "the Out is before the In";
  const nowMin = now.minutes;
  if (date === now.date && (toMin(rec.in) > nowMin || (rec.out && (toMin(rec.out) <= toMin(rec.in) || toMin(rec.out) > nowMin)))) return "that time hasn't happened yet";
  return null;
}
async function plan(actorId, id, file, ms) {
  const s = sourceToUse(actorId, id);
  if (!s.ok) return s;
  const up = await readUpload(file ?? {});
  if (!up.ok) return fail(up.error, "file");
  if (up.kind !== "csv") return fail("Save the sheet as \"CSV UTF-8\" and choose that file.", "file");
  const [head, ...rows] = up.records;
  const cols = (head?.cells ?? []).map(lower), at = {};
  for (const [k, names] of Object.entries(HEADERS)) at[k] = cols.findIndex((c) => names.includes(c));
  const missing = Object.keys(HEADERS).filter((k) => at[k] < 0);
  if (missing.length) return fail(`The first row needs these columns: Employee, Date, Time, In/Out. Missing: ${missing.map((k) => ({ employee: "Employee", date: "Date", time: "Time", way: "In/Out" })[k]).join(", ")}.`, "file");
  if (!rows.length) return fail("The file has no rows below its headings.", "file");
  const by = s.source.mapping.by, people = new Map(getAllUsers().filter((u) => (by === "code" ? u.employeeCode : u.id)).map((u) => [lower(by === "code" ? u.employeeCode : u.id), u]));
  const now = officeNow(ms), problems = [], days = new Map();
  const cell = (r, k) => clean(r.cells[at[k]]);
  for (const r of rows) {
    const bad = (text) => problems.push({ row: r.row, text });
    const u = people.get(lower(cell(r, "employee"))), date = readDate(cell(r, "date")), time = readTime(cell(r, "time")), way = lower(cell(r, "way"));
    if (!u) { bad(`no employee has this ${by === "code" ? "code" : "ID"}`); continue; }
    if (!date) { bad("the date isn't a date: write it like 2026-12-14"); continue; }
    if (!time) { bad("the time isn't a time: write it like 09:28"); continue; }
    if (way !== "in" && way !== "out") { bad("In/Out must say In or Out"); continue; }
    const k = `${u.id}|${date}`, d = days.get(k) ?? { user: u, date, in: null, out: null, rows: [] };
    if (d[way]) { bad(`a second ${way === "in" ? "In" : "Out"} for ${u.name} that day`); continue; }
    d[way] = time; d.rows.push(r.row);
    days.set(k, d);
  }
  const ready = [];
  for (const d of days.values()) {
    const why = dayProblem(actorId, d.user, d.date, d, now);
    if (why) d.rows.forEach((row) => problems.push({ row, text: why }));
    else ready.push({ userId: d.user.id, name: d.user.name, date: d.date, day: displayDate(d.date), in: d.in, out: d.out, rows: d.rows });
  }
  problems.sort((a, b) => a.row - b.row);
  const token = (await hashOf(JSON.stringify([id, actorId, ready, problems]))).slice(0, 32);   // what was shown: a change since is refused
  return { ok: true, source: s.source, rows: rows.length, days: ready, problems, token };
}
// the dry run: what the file would add and what it wouldn't. Writes nothing.
export async function previewImport(actorId, id, file, now = Date.now()) {
  const p = await plan(actorId, id, file, now);
  return p.ok ? { ok: true, rows: p.rows, days: p.days, problems: p.problems, token: p.token } : p;
}
// -> { ok, added (days), failed: [{ name, day, error }], skipped (rows) }
export async function applyImport(actorId, id, file, token, now = Date.now()) {
  if (!token) return fail("Check the file first: nothing is added without a check.", "preview");
  const p = await plan(actorId, id, file, now);
  if (!p.ok) return p;
  if (p.token !== token) return fail("Something changed since the check: check the file again.", "preview");
  if (!p.days.length) return fail("There is nothing to add from this file.", "preview");
  let added = 0;
  const failed = [], people = new Set();
  for (const d of p.days) {
    const office = getOffice(p.source.officeId ?? officeIdOf(d.userId));
    const stamp = { source: tagOf(id), place: office ? (office.id === officeIdOf(d.userId) ? office.type : `office:${office.id}`) : null, placeName: office?.name ?? null, distanceM: null, deviceId: null, flagReasons: [], byUserId: actorId, note: `Imported from ${p.source.name}` };
    const i = writeShiftCheckIn(d.userId, d.date, d.in, "office", stamp);
    const o = i.ok && d.out ? writeShiftCheckOut(d.userId, d.date, d.out, stamp) : i;
    if (o.ok) { added += 1; people.add(d.userId); } else failed.push({ name: d.name, day: d.day, error: o.error });
  }
  const b = box(), row = b.list.find((s) => s.id === id);
  if (row && added) { row.imports = [...(row.imports ?? []), { at: new Date(now).toISOString(), by: actorId, days: added, people: people.size }].slice(-50); save(KEY, b); }
  logEvent({ actorId, kind: "attendance-source-imported", detail: `${id} ${p.source.name}: ${added} ${added === 1 ? "day" : "days"} for ${people.size} ${people.size === 1 ? "person" : "people"}, ${p.problems.length} rows left out${failed.length ? `, ${failed.length} not saved` : ""}` }, now);
  return { ok: true, added, failed, skipped: p.problems.length };
}