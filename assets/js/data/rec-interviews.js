// data/rec-interviews.js (RC1, 2026-12-15): interviews and blind scorecards (docs/recruitment.md).
//   rec-interviews  { id "IV-n", candidateId, requisitionId, round (1, 2 ...), name, mode in-person | video | phone, date, time "HH:MM", minutes, place, panel [userId],
//                     status scheduled | cancelled, outcome null | { decision advance | hold | reject, reason, by, at }, scheduledBy, history [{ at, by, what, reason }] }
//   rec-scorecards  { id "SC-n", interviewId, panelistId, revisions [{ at, ratings { [criterion id]: 1..5 }, labels { [criterion id]: label }, recommendation, comment, why }] }
//                   the last revision is the one that counts; an earlier one is never changed
// BLIND: a panelist reads nobody's scorecard until their own is in, whoever else they are (a recruiter or the hiring manager on the panel waits too). After that,
// and for recruiters and the hiring manager who aren't on the panel, every submitted one is readable. Who has submitted is not a secret.
// Scheduling is the recruiters'. The outcome is recorded by a recruiter or the opening's hiring manager; moving the candidate stays a separate step.
//   reads   interviewsOf(viewerId, candidateId)  myInterviews(userId)  interviewsFor(viewerId)  scorecardsOf(viewerId, interviewId)  calendarInterviews(viewerId, from, to)
//   writes  scheduleInterview(actorId, fields)  rescheduleInterview(actorId, id, fields, reason)  cancelInterview(actorId, id, reason)
//           submitScorecard(actorId, interviewId, fields)  reviseScorecard(actorId, interviewId, fields, why)  recordOutcome(actorId, id, decision, reason)
import { getAllUsers } from "./store.js";
import { isValidDate } from "./holidays.js";
import { todayLocal } from "./approvers.js";
import { logEvent } from "./audit-trail.js";
import { boxOf, keep, rowsOf, rowOf, active, isRecruiter, isHiringManager, fail, copy, clean, textOf, iso, badText, nameOf, SAVE_FAILED } from "./rec-store.js";
import { recSettings } from "./rec-settings.js";
import { openingTitle } from "./rec-requisitions.js";

export const MODES = { "in-person": "In person", video: "Video call", phone: "Phone call" };
export const RECOMMENDATIONS = { "strong-hire": "Strong hire", hire: "Hire", hold: "Hold", "no-hire": "No hire" };
export const OUTCOMES = { advance: "Goes forward", hold: "On hold", reject: "Doesn't go forward" };
export const PANEL_MAX = 5, MINUTES = [15, 30, 45, 60, 90, 120];
const log = (actorId, kind, detail) => logEvent({ actorId, kind, detail });

// the local clock, like the rest of the demo reads "today"
export const startsAt = (i) => { const [y, m, d] = i.date.split("-").map(Number), [h, mi] = i.time.split(":").map(Number); return new Date(y, m - 1, d, h, mi).getTime(); };
export const hasBegun = (i, now = Date.now()) => startsAt(i) <= now;
export const endTime = (i) => { const [h, m] = i.time.split(":").map(Number), n = h * 60 + m + i.minutes; return `${String(Math.floor(n / 60) % 24).padStart(2, "0")}:${String(n % 60).padStart(2, "0")}`; };

// ---------- scorecards ----------
const cardOf = (interviewId, userId) => rowsOf("scorecards").find((s) => s.interviewId === interviewId && s.panelistId === userId) ?? null;
const cardView = (s) => { const last = s.revisions.at(-1); return { id: s.id, panelistId: s.panelistId, panelist: nameOf(s.panelistId), ...copy(last), revised: s.revisions.length - 1, history: copy(s.revisions) }; };
export const maySeeInterview = (viewerId, i) => Boolean(active(viewerId) && i) && (isRecruiter(viewerId) || isHiringManager(viewerId, i.requisitionId) || (i.status !== "cancelled" && i.panel.includes(viewerId)));
// may this viewer read the OTHER panelists' scorecards now?
export const seesScorecards = (viewerId, i) => maySeeInterview(viewerId, i) && (!i.panel.includes(viewerId) || Boolean(cardOf(i.id, viewerId)));
// { submitted, of, waiting [names], blind, mine | null, cards } or null
export function scorecardsOf(viewerId, interviewId) {
  const i = rowOf("interviews", interviewId);
  if (!maySeeInterview(viewerId, i)) return null;
  const all = rowsOf("scorecards").filter((s) => s.interviewId === interviewId), open = seesScorecards(viewerId, i), mine = all.find((s) => s.panelistId === viewerId);
  return { submitted: all.length, of: i.panel.length, waiting: i.panel.filter((p) => !all.some((s) => s.panelistId === p)).map((p) => (p === viewerId ? "you" : nameOf(p))), blind: !open, mine: mine ? cardView(mine) : null, cards: open ? all.filter((s) => s !== mine).map(cardView) : [] };
}
const onPanel = (userId, interviewId) => { const i = rowOf("interviews", interviewId); return active(userId) && i && i.status !== "cancelled" && i.panel.includes(userId) ? i : null; };
function checkCard(f) {
  const ratings = {}, labels = {};
  for (const c of recSettings().criteria) {
    const n = Number(f.ratings?.[c.id]);
    if (!Number.isInteger(n) || n < 1 || n > 5) return fail(`${c.label}: choose 1 to 5.`, `rating-${c.id}`);
    ratings[c.id] = n; labels[c.id] = c.label;
  }
  if (!Object.hasOwn(RECOMMENDATIONS, f.recommendation)) return fail("Choose what you recommend.", "recommendation");
  const comment = textOf(f.comment);
  if (comment.length < 3 || badText(comment, 2000)) return fail("Write a comment (3 to 2000 characters, without < or >).", "comment");
  return { ok: true, row: { ratings, labels, recommendation: f.recommendation, comment } };
}
export function submitScorecard(actorId, interviewId, fields = {}, now = Date.now()) {
  const i = onPanel(actorId, interviewId);
  if (!i) return fail("You aren't on this interview.");
  if (!hasBegun(i, now)) return fail("The scorecard opens when the interview starts.");
  if (cardOf(interviewId, actorId)) return fail("You have already submitted this scorecard. Add a correction instead.");
  const c = checkCard(fields);
  if (!c.ok) return c;
  const b = boxOf("scorecards"), row = { id: `SC-${b.next}`, interviewId, panelistId: actorId, revisions: [{ at: iso(now), ...c.row, why: null }] };
  b.list.push(row);
  b.next += 1;
  if (!keep("scorecards", b)) return fail(SAVE_FAILED);
  log(actorId, "rec-scorecard-submitted", `${row.id} for ${interviewId}`);
  return { ok: true, record: cardView(row) };
}
// a submitted scorecard is locked: a correction is a new revision, with why, and the earlier one stays
export function reviseScorecard(actorId, interviewId, fields = {}, why = "", now = Date.now()) {
  if (!onPanel(actorId, interviewId)) return fail("You aren't on this interview.");
  const b = boxOf("scorecards"), row = b.list.find((s) => s.interviewId === interviewId && s.panelistId === actorId);
  if (!row) return fail("Submit the scorecard first.");
  const c = checkCard(fields), words = clean(why);
  if (!c.ok) return c;
  if (words.length < 3 || badText(words, 500)) return fail("Say why you are correcting it (3 to 500 characters).", "why");
  row.revisions.push({ at: iso(now), ...c.row, why: words });
  if (!keep("scorecards", b)) return fail(SAVE_FAILED);
  log(actorId, "rec-scorecard-corrected", `${row.id} for ${interviewId}: revision ${row.revisions.length}`);
  return { ok: true, record: cardView(row) };
}

// ---------- reading interviews ----------
// an interviewer never reads the outcome or the history's words; recruiters and the hiring manager read all of it
function view(viewerId, i) {
  const runs = isRecruiter(viewerId) || isHiringManager(viewerId, i.requisitionId), cards = scorecardsOf(viewerId, i.id);
  const out = { id: i.id, candidateId: i.candidateId, candidate: rowOf("candidates", i.candidateId)?.name ?? i.candidateId, requisitionId: i.requisitionId, opening: openingTitle(i.requisitionId), round: i.round, name: i.name, mode: i.mode, date: i.date, time: i.time, end: endTime(i),
    minutes: i.minutes, place: i.place, panel: i.panel.map((id) => ({ id, name: nameOf(id) })), status: i.status, begun: hasBegun(i), onPanel: i.panel.includes(viewerId), submitted: cards.submitted, mineIn: Boolean(cards.mine), runs };
  return runs ? { ...out, outcome: copy(i.outcome), history: copy(i.history) } : out;
}
const byTime = (a, b) => `${a.date}T${a.time}`.localeCompare(`${b.date}T${b.time}`) || a.id.localeCompare(b.id, "en", { numeric: true });
export const interviewsOf = (viewerId, candidateId) => rowsOf("interviews").filter((i) => i.candidateId === candidateId && maySeeInterview(viewerId, i)).sort(byTime).map((i) => view(viewerId, i));
export const myInterviews = (userId) => rowsOf("interviews").filter((i) => i.status !== "cancelled" && i.panel.includes(userId) && active(userId)).sort(byTime).map((i) => view(userId, i));
// recruiters every one, a hiring manager their openings'
export const interviewsFor = (viewerId) => rowsOf("interviews").filter((i) => maySeeInterview(viewerId, i) && (isRecruiter(viewerId) || isHiringManager(viewerId, i.requisitionId))).sort(byTime).map((i) => view(viewerId, i));
export const scorecardsDue = (userId, now = Date.now()) => rowsOf("interviews").filter((i) => onPanel(userId, i.id) && hasBegun(i, now) && !cardOf(i.id, userId)).sort(byTime).map((i) => view(userId, i));
// the calendar's items (data/calendar.js): for a panelist and for recruiters only, with the candidate's name
export const calendarInterviews = (viewerId, from, to) => rowsOf("interviews").filter((i) => i.status !== "cancelled" && i.date >= from && i.date <= to && active(viewerId) && (i.panel.includes(viewerId) || isRecruiter(viewerId)))
  .sort(byTime).map((i) => ({ id: i.id, candidateId: i.candidateId, date: i.date, title: `Interview: ${rowOf("candidates", i.candidateId)?.name ?? i.candidateId}`, detail: `${i.time} to ${endTime(i)}, ${MODES[i.mode].toLowerCase()}${i.place ? `, ${i.place}` : ""}` }));

// ---------- scheduling ----------
// who may be on a panel for this candidate: active people, never the one who referred them
export const panelChoices = (candidateId) => { const ref = rowOf("candidates", candidateId)?.referredBy; return getAllUsers().filter((u) => u.status !== "inactive" && u.id !== ref).map((u) => ({ id: u.id, name: u.name, designation: u.designation ?? "" })).sort((a, b) => a.name.localeCompare(b.name)); };
function check(candidateId, f, now) {
  const row = { name: clean(f.name), mode: f.mode, date: String(f.date ?? ""), time: String(f.time ?? ""), minutes: Number(f.minutes), place: clean(f.place), panel: [...new Set(f.panel ?? [])] };
  if (row.name.length < 2 || badText(row.name, 60)) return fail("Name the round (60 characters or less).", "name");
  if (!Object.hasOwn(MODES, row.mode)) return fail("Choose how it is held.", "mode");
  if (!isValidDate(row.date)) return fail("Pick the day.", "date");
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(row.time)) return fail("Pick the time.", "time");
  if (startsAt(row) <= now) return fail("Pick a time that is still to come.", row.date < todayLocal() ? "date" : "time");
  if (!MINUTES.includes(row.minutes)) return fail("Choose how long it takes.", "minutes");
  if (badText(row.place, 200)) return fail("Keep the place or link to 200 characters.", "place");
  if (!row.panel.length || row.panel.length > PANEL_MAX) return fail(`Choose 1 to ${PANEL_MAX} interviewers.`, "panel");
  const ref = rowOf("candidates", candidateId)?.referredBy;
  if (row.panel.some((p) => !active(p))) return fail("Everyone on the panel has to be active.", "panel");
  if (ref && row.panel.includes(ref)) return fail(`${nameOf(ref)} referred them, so they can't be on the panel.`, "panel");
  return { ok: true, row };
}
// fields { candidateId, requisitionId, name, mode, date, time, minutes, place, panel }
export function scheduleInterview(actorId, f = {}, now = Date.now()) {
  if (!isRecruiter(actorId)) return fail("Only recruiters can schedule an interview.");
  const a = rowOf("candidates", f.candidateId)?.applications.find((x) => x.requisitionId === f.requisitionId);
  if (!a) return fail("Choose the candidate and the opening.");
  if (a.stage !== "interview") return fail("Move them to the interview stage first.");
  const c = check(f.candidateId, f, now);
  if (!c.ok) return c;
  const b = boxOf("interviews"), round = b.list.filter((i) => i.candidateId === f.candidateId && i.requisitionId === f.requisitionId && i.status !== "cancelled").length + 1;
  const row = { id: `IV-${b.next}`, candidateId: f.candidateId, requisitionId: f.requisitionId, round, ...c.row, status: "scheduled", outcome: null, scheduledBy: actorId, history: [{ at: iso(now), by: actorId, what: "scheduled", reason: null }] };
  b.list.push(row);
  b.next += 1;
  if (!keep("interviews", b)) return fail(SAVE_FAILED);
  log(actorId, "rec-interview-scheduled", `${row.id} for ${f.candidateId}, round ${round}`);
  return { ok: true, record: view(actorId, row) };
}
const scored = (id) => rowsOf("scorecards").some((s) => s.interviewId === id);
function change(actorId, id, reason, run) {
  if (!isRecruiter(actorId)) return fail("Only recruiters can change an interview.");
  const b = boxOf("interviews"), row = b.list.find((i) => i.id === id), words = clean(reason);
  if (!row || row.status !== "scheduled") return fail("That interview can't be changed.");
  if (scored(id) || row.outcome) return fail("A scorecard or an outcome is already recorded, so it can't be changed.");
  if (words.length < 3 || badText(words, 500)) return fail("Say why (3 to 500 characters).", "reason");
  const r = run(row);
  if (r && !r.ok) return r;
  const what = row.status === "cancelled" ? "cancelled" : "rescheduled";
  row.history.push({ at: iso(), by: actorId, what, reason: words });
  if (!keep("interviews", b)) return fail(SAVE_FAILED);
  log(actorId, `rec-interview-${what}`, id);
  return { ok: true, record: view(actorId, row) };
}
export const rescheduleInterview = (actorId, id, fields, reason, now = Date.now()) => change(actorId, id, reason, (row) => {
  const c = check(row.candidateId, { ...row, ...fields }, now);
  if (!c.ok) return c;
  // somebody taken off the panel still hears about it (data/rec-notices.js)
  const left = row.panel.filter((p) => !c.row.panel.includes(p));
  Object.assign(row, c.row, { formerPanel: [...new Set([...(row.formerPanel ?? []), ...left])].filter((p) => !c.row.panel.includes(p)) });
  return null;
});
export const cancelInterview = (actorId, id, reason) => change(actorId, id, reason, (row) => { row.status = "cancelled"; return null; });

export const mayRecordOutcome = (actorId, i) => Boolean(active(actorId) && i) && (isRecruiter(actorId) || isHiringManager(actorId, i.requisitionId));
export function recordOutcome(actorId, id, decision, reason = "", now = Date.now()) {
  const b = boxOf("interviews"), row = b.list.find((i) => i.id === id), words = clean(reason);
  if (!mayRecordOutcome(actorId, row)) return fail("Only the hiring manager or a recruiter can record the outcome.");
  if (row.status === "cancelled") return fail("This interview was cancelled.");
  if (!hasBegun(row, now)) return fail("The interview hasn't taken place yet.");
  if (!Object.hasOwn(OUTCOMES, decision)) return fail("Choose the outcome.", "decision");
  if (words.length < 3 || badText(words, 1000)) return fail("Say why (3 to 1000 characters, without < or >).", "reason");
  if (!seesScorecards(actorId, row)) return fail("Submit your own scorecard first.");
  row.outcome = { decision, reason: words, by: actorId, at: iso(now) };
  row.history.push({ at: iso(now), by: actorId, what: `outcome-${decision}`, reason: words });
  if (!keep("interviews", b)) return fail(SAVE_FAILED);
  log(actorId, "rec-interview-outcome", `${id}: ${decision}`);
  return { ok: true, record: view(actorId, row) };
}