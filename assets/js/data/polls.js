// data/polls.js (EN1, 2026-12-14): quick polls (docs/engagement.md).
//   "officeos:engagement-polls"             { version: 1, next, list: [{ id "PL-n", question, options [{ id "o1", text }], multiple, closeOn,
//                                             audience "everyone" | dept | "office:<id>" | "team:<managerId>", createdBy, createdOn, closedOn }] }
//   "officeos:engagement-poll-votes:<id>"   { version: 1, votes: { <userId>: ["o1"] } }   the person can change theirs until it closes
// A read gives counts only: never who voted for what, not to the creator either. Counts show once you have voted and MIN_VOTES people have,
// or once the poll has closed. "team:<managerId>" is that manager's direct reports.
import { save } from "../core/storage.js";
import { inAudience, audienceProblem, audienceWords } from "./audience.js";
import { managerOf, directReportsOf } from "./reporting.js";
import { todayLocal } from "./approvers.js";
import { isValidDate } from "./holidays.js";
import { logEvent } from "./audit-trail.js";
import { SAVE_FAILED, fail, active, mayManageEngagement, boxOf, cleanText, badText, nameOf } from "./engagement-common.js";

export const MIN_VOTES = 5, POLL_OPTIONS_MAX = 8;
const KEY = "engagement-polls";
const votesKey = (id) => `engagement-poll-votes:${id}`;
const box = boxOf(KEY, () => ({ next: 1, list: [] }));
const votesOf = (id) => boxOf(votesKey(id), () => ({ votes: {} }))().votes;
const teamOf = (audience) => (String(audience).startsWith("team:") ? audience.slice(5) : null);
export const isOpenPoll = (p, today = todayLocal()) => !p.closedOn && today <= p.closeOn;
export const inPollAudience = (user, audience) => (teamOf(audience) ? Boolean(user) && user.status !== "inactive" && managerOf(user.id) === teamOf(audience) : inAudience(user, audience));
export const pollAudienceWords = (audience) => (teamOf(audience) ? `${nameOf(teamOf(audience))}'s team` : audienceWords(audience));
// who may create: HR and the Admin for anyone, a manager for their own team
export const mayCreatePoll = (actorId) => mayManageEngagement(actorId) || directReportsOf(actorId).some((u) => u.status !== "inactive");
const mayClose = (actorId, p) => mayManageEngagement(actorId) || p.createdBy === actorId;

// fields { question, options: [text], multiple, closeOn, audience ("team" for the creator's own) }
export function createPoll(actorId, f = {}, today = todayLocal()) {
  const a = active(actorId);
  if (!a || !mayCreatePoll(actorId)) return fail("Only HR, an Admin or a manager can start a poll.");
  const question = cleanText(f.question), options = (f.options ?? []).map(cleanText).filter(Boolean);
  if (badText(question, 3, 200)) return fail("Ask a question of 3 to 200 characters, no < or >.", "question");
  if (options.length < 2 || options.length > POLL_OPTIONS_MAX || options.some((o) => badText(o, 1, 80)) || new Set(options.map((o) => o.toLowerCase())).size !== options.length)
    return fail(`Give 2 to ${POLL_OPTIONS_MAX} different choices.`, "options");
  if (!isValidDate(f.closeOn) || f.closeOn < today) return fail("Choose a closing day, today or later.", "closeOn");
  let audience = f.audience;
  if (audience === "team") {
    if (!directReportsOf(actorId).some((u) => u.status !== "inactive")) return fail("Nobody reports to you.", "audience");
    audience = `team:${actorId}`;
  } else {
    if (!mayManageEngagement(actorId)) return fail("A manager's poll is for their own team.", "audience");
    const problem = audienceProblem(audience);
    if (problem) return fail(problem, "audience");
  }
  const b = box(), row = { id: `PL-${b.next}`, question, options: options.map((text, i) => ({ id: `o${i + 1}`, text })), multiple: f.multiple === true, closeOn: f.closeOn, audience, createdBy: actorId, createdOn: today, closedOn: null };
  b.list.push(row);
  b.next += 1;
  if (!save(KEY, b)) return fail(SAVE_FAILED);
  logEvent({ actorId, userId: null, kind: "engagement-poll-created", detail: `${row.id}: open` });
  return { ok: true, id: row.id };
}
export function closePoll(actorId, id, today = todayLocal()) {
  const b = box(), p = b.list.find((x) => x.id === id);
  if (!p || !active(actorId) || !mayClose(actorId, p)) return fail("Only HR or whoever started it can close a poll.");
  if (!isOpenPoll(p, today)) return fail("It is closed already.");
  p.closedOn = today;
  if (!save(KEY, b)) return fail(SAVE_FAILED);
  logEvent({ actorId, userId: null, kind: "engagement-poll-closed", detail: `${id}: closed` });
  return { ok: true };
}
export function votePoll(userId, id, chosen, today = todayLocal()) {
  const user = active(userId), p = box().list.find((x) => x.id === id);
  if (!user || !p || !inPollAudience(user, p.audience)) return fail("That poll isn't for you.");
  if (!isOpenPoll(p, today)) return fail("That poll has closed.");
  const ids = [...new Set(Array.isArray(chosen) ? chosen : [chosen])].filter((o) => p.options.some((x) => x.id === o));
  if (!ids.length || (!p.multiple && ids.length > 1)) return fail(p.multiple ? "Choose one or more." : "Choose one.");
  const votes = { ...votesOf(id), [userId]: ids.sort() };
  if (!save(votesKey(id), { version: 1, votes })) return fail(SAVE_FAILED);
  logEvent({ actorId: null, userId: null, kind: "engagement-poll-voted", detail: `${id}: a vote` });
  return { ok: true };
}
// the one view of a poll: nothing here says who chose what
function view(p, viewerId, today) {
  const votes = votesOf(p.id), mine = votes[viewerId] ?? null, total = Object.keys(votes).length, open = isOpenPoll(p, today);
  const show = !open || (Boolean(mine) && total >= MIN_VOTES);
  const user = active(viewerId);
  return { id: p.id, question: p.question, multiple: p.multiple, closeOn: p.closeOn, audienceName: pollAudienceWords(p.audience), open, mine,
    canVote: open && inPollAudience(user, p.audience), mayClose: open && mayClose(viewerId, p), total: show ? total : null,
    options: p.options.map((o) => ({ id: o.id, text: o.text, ...(show ? { count: Object.values(votes).filter((v) => v.includes(o.id)).length } : {}) })),
    waitingFor: !show && open && mine ? MIN_VOTES : null };
}
const sees = (user, p) => inPollAudience(user, p.audience) || p.createdBy === user.id || (!teamOf(p.audience) && mayManageEngagement(user.id));
export function pollsFor(viewerId, today = todayLocal()) {
  const user = active(viewerId);
  return user ? box().list.filter((p) => sees(user, p)).map((p) => view(p, viewerId, today)).reverse() : [];
}
// the dashboard's one card: the latest open poll the person has not answered
export function dashboardPoll(userId, today = todayLocal()) {
  return pollsFor(userId, today).find((p) => p.canVote && !p.mine) ?? null;
}