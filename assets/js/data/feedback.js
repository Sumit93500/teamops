// data/feedback.js (PM1, 2026-12-12): continuous feedback and public praise (docs/performance-1.md).
//   "officeos:perf-feedback"           { version: 1, next, list: [{ id "FB-n", from, to, kind praise | constructive, tag, text, visibility person | manager | public,
//                                        managerId (the receiver's manager that day, only for "manager"), at, readAt, hidden, requestId }] }
//   "officeos:perf-feedback-requests"  { version: 1, next, list: [{ id "FR-n", from (who asks), to (the colleague asked), about, at, status open | answered |
//                                        declined, feedbackId, answeredAt }] }
// Who reads a piece: the giver, the receiver; "manager": also the receiver's manager at that time, while they still manage them; "public" (praise only):
// everyone, unless the receiver hid it. Nobody else: performance:manage reads no private feedback. The receiver always sees who gave it.
// The audit rows carry ids and the visibility and never name the receiver, so the trail doesn't show who wrote to whom.
//   reads  feedbackFor(userId)  feedbackGivenBy(userId)  teamFeedback(managerId)  getFeedback(viewerId, id)  recognition(viewerId)  requestsFor(userId)
//          unreadFeedback(userId)  feedbackTags(userId)  colleagues(userId)
//   writes giveFeedback  markFeedbackRead  setPraiseHidden  askForFeedback  declineRequest
import { load, save } from "../core/storage.js";
import { getUser, getAllUsers } from "./store.js";
import { managerOf } from "./reporting.js";
import { todayLocal } from "./approvers.js";
import { cycleFor, DEFAULT_COMPETENCIES, SAVE_FAILED } from "./perf-cycles.js";
import { logEvent } from "./audit-trail.js";
import { companyValues } from "./company-values.js";   // EN1

const KEY = "perf-feedback", RKEY = "perf-feedback-requests";
export const FEEDBACK_KINDS = { praise: "Praise", constructive: "Constructive" };
export const VISIBILITIES = ["person", "manager", "public"];
export const TEXT_MIN = 5, TEXT_MAX = 1000, ABOUT_MAX = 200, RECOGNITION_MAX = 3;
/** @returns {import("./types.js").Fail} */
const fail = (error, field) => ({ ok: false, error, ...(field ? { field } : {}) });
const copy = (v) => JSON.parse(JSON.stringify(v));
const iso = () => new Date().toISOString();
const active = (id) => { const u = id ? getUser(id) : null; return u && u.status !== "inactive" ? u : null; };
const nameOf = (id) => getUser(id)?.name ?? id;
const store = (key) => () => { const b = load(key); return b && b.version === 1 && Array.isArray(b.list) && Number.isInteger(b.next) ? b : { version: 1, next: 1, list: [] }; };
const box = store(KEY), rBox = store(RKEY);
const newest = (a, b) => b.at.localeCompare(a.at) || b.id.localeCompare(a.id, "en", { numeric: true });

export function visibilityWords(visibility, toId) {
  const name = nameOf(toId);
  return visibility === "public" ? "Public praise, for everyone" : visibility === "manager" ? `${name} and their manager` : `Only ${name}`;
}
// the tags to choose from: the receiver's cycle's competencies, else the shipped ones
export const feedbackTags = (userId, today = todayLocal()) => (cycleFor(userId, today)?.competencies ?? DEFAULT_COMPETENCIES).map((c) => c.name);
export const colleagues = (userId) => getAllUsers().filter((u) => u.status !== "inactive" && u.id !== userId).sort((a, b) => a.name.localeCompare(b.name)).map((u) => [u.id, u.name]);
export const maySeeFeedback = (viewerId, f) => Boolean(active(viewerId)) && Boolean(f) && (f.from === viewerId || f.to === viewerId || (f.visibility === "public" && !f.hidden)
  || (f.visibility === "manager" && f.managerId === viewerId && managerOf(f.to) === viewerId));
const view = (f) => { const { managerId, requestId, ...rest } = copy(f); return { ...rest, fromName: nameOf(f.from), toName: nameOf(f.to) }; };

// ---------- reads ----------
export function getFeedback(viewerId, id) { const f = box().list.find((x) => x.id === id); return f && maySeeFeedback(viewerId, f) ? view(f) : null; }
export const feedbackFor = (userId) => (active(userId) ? box().list.filter((f) => f.to === userId).sort(newest).map(view) : []);
export const feedbackGivenBy = (userId) => (active(userId) ? box().list.filter((f) => f.from === userId).sort(newest).map(view) : []);
// what people chose to share with this manager about their direct reports
export const teamFeedback = (managerId) => box().list.filter((f) => f.visibility === "manager" && f.from !== managerId && f.to !== managerId && maySeeFeedback(managerId, f)).sort(newest).map(view);
export const unreadFeedback = (userId) => box().list.filter((f) => f.to === userId && !f.readAt).length;
// The dashboard's Recognition card: the latest public praise, unless the person it is about hid it.
export const recognition = (viewerId, limit = RECOGNITION_MAX) => (active(viewerId) ? box().list.filter((f) => f.visibility === "public" && !f.hidden && active(f.to)).sort(newest).slice(0, limit)
  .map((f) => ({ id: f.id, to: f.to, toName: nameOf(f.to), fromName: nameOf(f.from), tag: f.tag, text: f.text, at: f.at, mine: f.to === viewerId })) : []);

// ---------- writes ----------
// fields { to, kind, tag, text, visibility, requestId? }
export function giveFeedback(actorId, f = {}, today = todayLocal()) {
  const me = active(actorId), req = f.requestId ? rBox().list.find((r) => r.id === f.requestId) : null;
  if (!me) return fail("You can't give feedback.");
  if (f.requestId && (!req || req.to !== actorId || req.status !== "open")) return fail("That request isn't waiting for you any more.");
  const to = active(req ? req.from : f.to), text = String(f.text ?? "").trim();
  if (!to || to.id === me.id) return fail("Choose a colleague.", "to");
  if (!Object.hasOwn(FEEDBACK_KINDS, f.kind)) return fail("Choose praise or constructive.", "kind");
  const value = f.kind === "praise" ? companyValues().find((v) => v.name === f.tag) ?? null : null;   // EN1: praise may name a company value
  if (!value && !feedbackTags(to.id, today).includes(f.tag)) return fail("Choose what it is about.", "tag");
  if (!VISIBILITIES.includes(f.visibility)) return fail("Choose who can read it.", "visibility");
  if (f.visibility === "public" && f.kind !== "praise") return fail("Constructive feedback is never public.", "visibility");
  const managerId = f.visibility === "manager" ? managerOf(to.id) : null;
  if (f.visibility === "manager" && !managerId) return fail(`${to.name} has no manager who could read it now.`, "visibility");
  if (text.length < TEXT_MIN || text.length > TEXT_MAX || /[<>]/.test(text)) return fail(`Write ${TEXT_MIN} to ${TEXT_MAX} characters, no < or >.`, "text");
  const b = box(), row = { id: `FB-${b.next}`, from: me.id, to: to.id, kind: f.kind, tag: f.tag, text, visibility: f.visibility, managerId, at: iso(), readAt: null, hidden: false, requestId: req?.id ?? null, ...(value ? { valueId: value.id } : {}) };
  b.list.push(row);
  b.next += 1;
  if (!save(KEY, b)) return fail(SAVE_FAILED);
  if (req) {
    const r = rBox();
    Object.assign(r.list.find((y) => y.id === req.id), { status: "answered", feedbackId: row.id, answeredAt: iso() });
    if (!save(RKEY, r)) return fail(SAVE_FAILED);
  }
  logEvent({ actorId: me.id, userId: null, kind: "feedback-given", detail: `${row.id}: ${row.visibility === "public" ? "public" : "private"}` });
  return { ok: true, id: row.id };
}
// The person has the list open: everything to them is read. Only a change is written.
export function markFeedbackRead(userId) {
  if (!active(userId) || !unreadFeedback(userId)) return false;
  const b = box(), at = iso();
  for (const f of b.list) if (f.to === userId && !f.readAt) f.readAt = at;
  return save(KEY, b);
}
// EN1: every public praise the person it is about hasn't hidden, newest first (the Recognition wall)
export const publicPraise = (viewerId) => (active(viewerId) ? box().list.filter((f) => f.visibility === "public" && !f.hidden && active(f.to)).sort(newest).map(view) : []);
// EN1: who has ever hidden a public praise (they are left out of "Most appreciated")
export const praiseHiders = () => new Set(box().list.filter((f) => f.visibility === "public" && f.hidden).map((f) => f.to));
// only the person a public praise is about
export function setPraiseHidden(userId, id, hidden) {
  const b = box(), f = b.list.find((x) => x.id === id);
  if (!f || f.to !== userId || !active(userId) || f.visibility !== "public") return fail("Only the person it is about can hide it.");
  f.hidden = Boolean(hidden);
  if (!save(KEY, b)) return fail(SAVE_FAILED);
  logEvent({ actorId: userId, userId: null, kind: "feedback-hidden", detail: `${id}: ${hidden ? "hidden" : "shown"}` });
  return { ok: true };
}

// ---------- asking for it ----------
const rView = (r) => ({ ...copy(r), fromName: nameOf(r.from), toName: nameOf(r.to) });
// { asked: the person's own requests, waiting: those they are asked to answer }
export function requestsFor(userId) {
  const list = active(userId) ? rBox().list : [];
  return { asked: list.filter((r) => r.from === userId).sort(newest).map(rView), waiting: list.filter((r) => r.to === userId && r.status === "open" && active(r.from)).sort(newest).map(rView) };
}
export function askForFeedback(userId, f = {}) {
  const me = active(userId), to = active(f.to), about = String(f.about ?? "").replace(/\s+/g, " ").trim();
  if (!me || !to || to.id === me.id) return fail("Choose a colleague.", "to");
  if (about.length < 3 || about.length > ABOUT_MAX || /[<>]/.test(about)) return fail(`Say what you'd like feedback on (3 to ${ABOUT_MAX} characters, no < or >).`, "about");
  const b = rBox();
  if (b.list.some((r) => r.from === me.id && r.to === to.id && r.status === "open")) return fail(`You have already asked ${to.name}.`, "to");
  const r = { id: `FR-${b.next}`, from: me.id, to: to.id, about, at: iso(), status: "open", feedbackId: null, answeredAt: null };
  b.list.push(r);
  b.next += 1;
  if (!save(RKEY, b)) return fail(SAVE_FAILED);
  logEvent({ actorId: me.id, userId: null, kind: "feedback-requested", detail: `${r.id}: open` });
  return { ok: true, id: r.id };
}
export function declineRequest(userId, id) {
  const b = rBox(), r = b.list.find((x) => x.id === id);
  if (!r || r.to !== userId || r.status !== "open" || !active(userId)) return fail("That request isn't waiting for you any more.");
  Object.assign(r, { status: "declined", answeredAt: iso() });
  if (!save(RKEY, b)) return fail(SAVE_FAILED);
  logEvent({ actorId: userId, userId: null, kind: "feedback-declined", detail: `${id}: declined` });
  return { ok: true };
}