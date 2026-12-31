// data/error-log.js (POLISH-2, step E): what went wrong in this browser, for the Admin's Error log page. The app writes a row when a page fails to
// draw, a script error reaches the window or a promise is left rejected (app/src/data/reportError.js); nothing is sent anywhere from here.
//
// "officeos:error-log": a collection (data/collection.js) of { id "ER-n", at (ISO), route, message, stack, userId, build, source }, the newest
// MAX kept. No personal data beyond the user id: the route loses its query (it can name someone), and an email address or a long number in a
// message or a stack is blanked. The stack is its first STACK_LINES lines with the site's address taken off.
//
//   recordError({ error | message, stack, route, userId, build, source }, now) -> { ok, record } or { ok: false }: never throws; the same message
//                              on the same page within REPEAT_MS is written once (a loop would fill the log)
//   errorRows(actorId, { q, source, route }) -> { ok, rows (newest first), total, routes }   clearErrors(actorId) -> { ok, removed }
//   mayOpenErrorLog(actorId)   who sees the whole audit log: the audit log's own permission (audit:view), Admins only; no permission of its own
import { createCollection } from "./collection.js";
import { load } from "../core/storage.js";
import { seesWholeLog } from "./audit-log.js";

export const MAX = 200, STACK_LINES = 6, MESSAGE_MAX = 300, REPEAT_MS = 5000;
export const SOURCES = Object.freeze({ page: "A page failed to draw", window: "Script error", promise: "Unhandled rejection", report: "Reported" });
const KEY = "error-log";
const log = createCollection({ key: KEY, version: 1, seed: () => [], idPrefix: "ER-" });
/** @returns {import("./types.js").Fail} */
const fail = (error) => ({ ok: false, error });

const scrub = (text) => String(text ?? "").replace(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g, "[email]").replace(/\+?\d[\d -]{8,}\d/g, "[number]");
const shortStack = (stack, message) => String(stack ?? "").split("\n").map((l) => l.trim()).filter((l) => l && !(message && l.endsWith(message))).slice(0, STACK_LINES)
  .map((l) => scrub(l.replace(/https?:\/\/[^/\s)]+/g, "").replace(/\?[^\s:)]*/g, "")).slice(0, 200)).join("\n");
export const cleanRoute = (route) => String(route ?? "").replace(/[?#].*$/, "").slice(0, 200);

let last = { key: "", at: 0 };
/**
 * Writes one row. It is called while something is already going wrong, so it never throws.
 * @param {{ error?: any, message?: string, stack?: string, route?: string, userId?: string|null, build?: string, source?: string }} given
 * @returns {import("./types.js").Result}
 */
export function recordError(given = {}, now = Date.now()) {
  try {
    const raw = given.message ?? given.error?.message ?? given.error ?? "Unknown error";
    const message = (scrub(typeof raw === "string" ? raw : String(raw)).replace(/\s+/g, " ").trim() || "Unknown error").slice(0, MESSAGE_MAX);
    const route = cleanRoute(given.route), key = `${message} ${route}`;
    if (key === last.key && now - last.at >= 0 && now - last.at < REPEAT_MS) return fail("Written a moment ago.");
    last = { key, at: now };
    const r = log.add({ at: new Date(now).toISOString(), route, message, stack: shortStack(given.stack ?? given.error?.stack, message), userId: given.userId ?? null, build: String(given.build ?? "").slice(0, 40), source: Object.hasOwn(SOURCES, given.source) ? given.source : "report" });
    if (r.ok) for (const old of log.getAll().slice(0, -MAX)) log.remove(old.id);
    return r;
  } catch {
    return fail("Couldn't write the error down.");
  }
}

export const mayOpenErrorLog = (actorId) => seesWholeLog(actorId);
const all = () => (load(KEY) ? log.getAll() : []);   // a read with nothing recorded writes nothing

export function errorRows(actorId, { q = "", source = "", route = "" } = {}) {
  if (!mayOpenErrorLog(actorId)) return fail("Only an Admin can see the error log.");
  const rows = all().reverse(), words = String(q).trim().toLowerCase();
  return {
    ok: true, total: rows.length, routes: [...new Set(rows.map((r) => r.route))].sort(),
    rows: rows.filter((r) => (!source || r.source === source) && (!route || r.route === route) && (!words || `${r.message} ${r.stack} ${r.route} ${r.userId ?? ""} ${r.id}`.toLowerCase().includes(words))),
  };
}
export function clearErrors(actorId) {
  if (!mayOpenErrorLog(actorId)) return fail("Only an Admin can clear the error log.");
  const removed = all().length;
  log.reset();
  last = { key: "", at: 0 };
  return { ok: true, removed };
}
