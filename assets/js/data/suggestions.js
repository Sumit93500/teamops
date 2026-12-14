// data/suggestions.js (EN1, 2026-12-14): the suggestion box (docs/engagement.md).
//   "officeos:engagement-suggestions"          { version: 1, next, list: [{ id "SG-n", category, text, file | null, status open | planned | done |
//                                                declined, reply, repliedOn, shared, by (named only), sentOn | sentWeek, code (hash, anonymous only) }] }
//   "officeos:engagement-receipts:<userId>"    { version: 1, codes: [code] }   the sender's own; read only for that person
// An anonymous one stores no user id: only the week it was sent, its attachment renamed, and a hash of the receipt code. Who may read: HR
// (engagement:manage) everything, the sender their own (by id, or by the codes in their own key). "Share with everyone" puts its words and
// the reply on "You said, we did", never the sender.
import { load, save } from "../core/storage.js";
import { toStored, fileMeta, FULL } from "./stored-file.js";
import { extensionOf } from "./file-rules.js";
import { todayLocal } from "./approvers.js";
import { logEvent } from "./audit-trail.js";
import { SAVE_FAILED, fail, active, mayManageEngagement, boxOf, cleanText, badText, randomCode, weekOf, nameOf } from "./engagement-common.js";

export const CATEGORIES = { idea: "Idea", workplace: "Workplace", safety: "Safety", other: "Other" };
export const SUGGESTION_STATUS = { open: "Open", planned: "Planned", done: "Done", declined: "Declined" };
export const TEXT_MIN = 10, TEXT_MAX = 2000, REPLY_MAX = 1500;
const KEY = "engagement-suggestions";
const receiptsKey = (userId) => `engagement-receipts:${userId}`;
const box = boxOf(KEY, () => ({ next: 1, list: [] }));
const myCodes = (userId) => { const b = load(receiptsKey(userId)); return b?.version === 1 ? b.codes : []; };
// FNV-1a, twice with different seeds: enough to match a code without keeping it beside the suggestion
function hashOf(code) {
  const fnv = (seed) => [...code].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, seed).toString(16).padStart(8, "0");
  return fnv(2166136261) + fnv(84696351);
}

// fields { category, text, anonymous, file?: { name, bytes } }
export function sendSuggestion(actorId, f = {}, today = todayLocal()) {
  const me = active(actorId);
  if (!me) return fail("You can't send this.");
  const text = cleanText(f.text);
  if (!Object.hasOwn(CATEGORIES, f.category)) return fail("Choose what it is about.", "category");
  if (badText(text, TEXT_MIN, TEXT_MAX)) return fail(`Write ${TEXT_MIN} to ${TEXT_MAX} characters, no < or >.`, "text");
  let file = null;
  if (f.file) {
    const s = toStored("helpdesk-attachment", f.anonymous ? { ...f.file, name: `attachment.${extensionOf(f.file.name)}` } : f.file);
    if (!s.ok) return s;
    file = s.file;
  }
  const b = box(), code = f.anonymous ? randomCode(12) : null;
  const row = { id: `SG-${b.next}`, category: f.category, text, file, status: "open", reply: "", repliedOn: null, shared: false,
    ...(f.anonymous ? { sentWeek: weekOf(today), code: hashOf(code) } : { by: me.id, sentOn: today }) };
  const before = load(receiptsKey(me.id));
  if (code && !save(receiptsKey(me.id), { version: 1, codes: [...myCodes(me.id), code] })) return fail(SAVE_FAILED);
  b.list.push(row);
  b.next += 1;
  if (!save(KEY, b)) {
    if (code) save(receiptsKey(me.id), before ?? { version: 1, codes: [] });
    return fail(file ? FULL : SAVE_FAILED);
  }
  if (!f.anonymous) logEvent({ actorId: me.id, userId: null, kind: "engagement-suggestion-sent", detail: `${row.id}: open` });   // an anonymous one leaves no row
  return { ok: true, id: row.id, ...(code ? { code } : {}) };
}
const view = (s) => ({ id: s.id, category: s.category, text: s.text, status: s.status, reply: s.reply, repliedOn: s.repliedOn, shared: s.shared,
  anonymous: !s.by, sent: s.sentOn ?? s.sentWeek, file: s.file ? fileMeta(s.file) : null });
// the viewer's own only: by their id, and by the codes in their own key
export function mySuggestions(viewerId) {
  if (!active(viewerId)) return [];
  const codes = new Map(myCodes(viewerId).map((c) => [hashOf(c), c]));
  return box().list.filter((s) => s.by === viewerId || (s.code && codes.has(s.code))).map((s) => ({ ...view(s), receipt: s.code ? codes.get(s.code) : null })).reverse();
}
export const allSuggestions = (actorId) => (mayManageEngagement(actorId) ? box().list.map((s) => ({ ...view(s), from: s.by ? nameOf(s.by) : null })).reverse() : null);
export function suggestionFile(viewerId, id) {
  const s = box().list.find((x) => x.id === id);
  if (!s?.file || !(mayManageEngagement(viewerId) || mySuggestions(viewerId).some((x) => x.id === id))) return null;
  return { ...s.file };
}
// HR's answer: { status, reply, shared }
export function answerSuggestion(actorId, id, f = {}, today = todayLocal()) {
  if (!mayManageEngagement(actorId)) return fail("Only HR or an Admin can answer suggestions.");
  const b = box(), s = b.list.find((x) => x.id === id);
  if (!s) return fail("There is no such suggestion.");
  const reply = cleanText(f.reply ?? s.reply), status = f.status ?? s.status, shared = f.shared ?? s.shared;
  if (!Object.hasOwn(SUGGESTION_STATUS, status)) return fail("Choose where it stands.", "status");
  if (badText(reply, 0, REPLY_MAX)) return fail(`The reply has at most ${REPLY_MAX} characters, no < or >.`, "reply");
  if (status === "declined" && reply.length < 3) return fail("Say why it is declined.", "reply");
  if (shared && reply.length < 3) return fail("Reply before sharing it with everyone.", "reply");
  if (reply !== s.reply) s.repliedOn = today;
  Object.assign(s, { reply, status, shared: Boolean(shared) });
  if (!save(KEY, b)) return fail(SAVE_FAILED);
  logEvent({ actorId, userId: null, kind: "engagement-suggestion-answered", detail: `${id}: ${status}${s.shared ? ", shared" : ""}` });
  return { ok: true };
}
// "You said, we did": words only, never the sender
export const sharedSuggestions = (viewerId) => (active(viewerId) ? box().list.filter((s) => s.shared).map((s) => ({ id: s.id, category: s.category, text: s.text, reply: s.reply, status: s.status })).reverse() : []);