// data/surveys.js (EN1, 2026-12-14): pulse surveys (docs/engagement.md).
//   "officeos:engagement-surveys"                  { version: 1, next, list: [{ id "SV-n", title, intro, questions [{ id "q1", type, text, required,
//                                                    options? }], audience, openOn, closeOn, anonymous, status draft | open | closed, week,
//                                                    createdBy, closedOn, closeLoop, hidden [{ q, text }] }] }
//   "officeos:engagement-answers:<surveyId>"       { version: 1, list: [{ id (random), week, dept, office, values { q1: ... }, userId (only when the
//                                                    survey is not anonymous) }] }   kept sorted by id: no order of arrival
//   "officeos:engagement-participation:<surveyId>" { version: 1, users: [userId] }   who has answered; NEVER joined to an answer
// An answer keeps its department or office only when at least MIN_GROUP people of that group are in the audience, so storage can't name a
// small team. Results are for engagement:manage, only once the survey is closed, and only for groups of MIN_GROUP answers or more (the rest
// fold into "Other"; see groupsFor). A comment is shown unordered, without a time, and is hidden by its words, never by an answer id.
import { save } from "../core/storage.js";
import { getAllDepartments } from "./store.js";
import { officeIdOf, getOffice } from "./offices-store.js";
import { inAudience, audiencePeople, audienceProblem, audienceWords } from "./audience.js";
import { todayLocal } from "./approvers.js";
import { isValidDate } from "./holidays.js";
import { logEvent } from "./audit-trail.js";
import { SAVE_FAILED, fail, active, mayManageEngagement, boxOf, cleanText, badText, randomCode, weekOf } from "./engagement-common.js";

export const MIN_GROUP = 5;
export const QUESTION_TYPES = { rating: "Rating 1 to 5", enps: "Recommend score 0 to 10 (eNPS)", yesno: "Yes or no", single: "One choice", multi: "Several choices", text: "Free text" };
export const SURVEY_STATE = { draft: "Draft", scheduled: "Opens later", open: "Open", closed: "Closed" };
export const QUESTIONS_MAX = 20, OPTIONS_MAX = 8, COMMENT_MAX = 500, LOOP_MAX = 1500;
const KEY = "engagement-surveys";
const answersKey = (id) => `engagement-answers:${id}`, partKey = (id) => `engagement-participation:${id}`;
const box = boxOf(KEY, () => ({ next: 1, list: [] }));
const answersOf = (id) => boxOf(answersKey(id), () => ({ list: [] }))().list;
const answeredBy = (id) => boxOf(partKey(id), () => ({ users: [] }))().users;
const hasAnswered = (id, userId) => answeredBy(id).includes(userId);
const copy = (x) => JSON.parse(JSON.stringify(x));

export const stateOf = (s, today = todayLocal()) => (s.status === "draft" ? "draft" : s.status === "closed" || today > s.closeOn ? "closed" : today < s.openOn ? "scheduled" : "open");
const view = (s, today) => ({ ...copy(s), state: stateOf(s, today), audienceName: audienceWords(s.audience) });

// ---------- HR: making one ----------
function cleanQuestions(list) {
  if (!Array.isArray(list) || !list.length || list.length > QUESTIONS_MAX) return fail(`Add 1 to ${QUESTIONS_MAX} questions.`, "questions");
  const out = [];
  for (const [i, q] of list.entries()) {
    const text = cleanText(q?.text), type = q?.type;
    if (!Object.hasOwn(QUESTION_TYPES, type)) return fail(`Question ${i + 1}: choose a type.`, "questions");
    if (badText(text, 3, 300)) return fail(`Question ${i + 1}: write 3 to 300 characters, no < or >.`, "questions");
    const row = { id: `q${i + 1}`, type, text, required: q.required === true };
    if (type === "single" || type === "multi") {
      const options = (q.options ?? []).map(cleanText).filter(Boolean);
      if (options.length < 2 || options.length > OPTIONS_MAX || options.some((o) => badText(o, 1, 80)) || new Set(options.map((o) => o.toLowerCase())).size !== options.length)
        return fail(`Question ${i + 1}: give 2 to ${OPTIONS_MAX} different choices.`, "questions");
      row.options = options;
    }
    out.push(row);
  }
  return { ok: true, questions: out };
}
// fields { title, intro, questions, audience, openOn, closeOn, anonymous }; a draft only
export function saveSurvey(actorId, f = {}, id = null) {
  if (!mayManageEngagement(actorId)) return fail("Only HR or an Admin can run surveys.");
  const b = box(), old = id ? b.list.find((s) => s.id === id) : null;
  if (id && (!old || old.status !== "draft")) return fail("Only a draft can be changed.");
  const title = cleanText(f.title), intro = cleanText(f.intro);
  if (badText(title, 3, 120)) return fail("Give it a title of 3 to 120 characters, no < or >.", "title");
  if (badText(intro, 0, 1000)) return fail("The introduction has at most 1,000 characters, no < or >.", "intro");
  const q = cleanQuestions(f.questions);
  if (!q.ok) return q;
  const problem = audienceProblem(f.audience);
  if (problem) return fail(problem, "audience");
  if (!isValidDate(f.openOn) || !isValidDate(f.closeOn) || f.closeOn < f.openOn) return fail("Choose an opening day and a closing day on or after it.", "closeOn");
  const fields = { title, intro, questions: q.questions, audience: f.audience, openOn: f.openOn, closeOn: f.closeOn, anonymous: f.anonymous !== false };
  const row = old ? Object.assign(old, fields) : { id: `SV-${b.next}`, ...fields, status: "draft", week: null, createdBy: actorId, closedOn: null, closeLoop: null, hidden: [] };
  if (!old) { b.list.push(row); b.next += 1; }
  if (!save(KEY, b)) return fail(SAVE_FAILED);
  logEvent({ actorId, userId: null, kind: "engagement-survey-saved", detail: `${row.id}: draft` });
  return { ok: true, id: row.id };
}
const step = (actorId, id, check, change, kind, detail) => {
  if (!mayManageEngagement(actorId)) return fail("Only HR or an Admin can run surveys.");
  const b = box(), s = b.list.find((x) => x.id === id);
  if (!s) return fail("There is no such survey.");
  const problem = check(s);
  if (problem) return fail(problem);
  change(s);
  if (!save(KEY, b)) return fail(SAVE_FAILED);
  logEvent({ actorId, userId: null, kind, detail: `${id}: ${detail}` });
  return { ok: true };
};
export const openSurvey = (actorId, id, today = todayLocal()) => step(actorId, id, (s) => (s.status !== "draft" ? "It is open or closed already." : s.closeOn < today ? "Its closing day has passed: change the dates first." : null),
  (s) => { s.status = "open"; s.week = weekOf(s.closeOn); }, "engagement-survey-opened", "open");
export const closeSurvey = (actorId, id, today = todayLocal()) => step(actorId, id, (s) => (stateOf(s, today) !== "open" && stateOf(s, today) !== "scheduled" ? "It isn't open." : null),
  (s) => { s.status = "closed"; s.closedOn = today; }, "engagement-survey-closed", "closed");
export function deleteSurvey(actorId, id) {
  if (!mayManageEngagement(actorId)) return fail("Only HR or an Admin can run surveys.");
  const b = box(), i = b.list.findIndex((s) => s.id === id);
  if (i < 0 || b.list[i].status !== "draft") return fail("Only a draft can be deleted.");
  b.list.splice(i, 1);
  if (!save(KEY, b)) return fail(SAVE_FAILED);
  logEvent({ actorId, userId: null, kind: "engagement-survey-saved", detail: `${id}: deleted` });
  return { ok: true };
}
export function setCloseLoop(actorId, id, words, today = todayLocal()) {
  const text = cleanText(words);
  if (badText(text, 0, LOOP_MAX)) return fail(`At most ${LOOP_MAX} characters, no < or >.`, "closeLoop");
  return step(actorId, id, (s) => (stateOf(s, today) !== "closed" ? "Write it once the survey has closed." : null), (s) => { s.closeLoop = text || null; }, "engagement-survey-loop", "close the loop");
}
export function hideComment(actorId, id, questionId, words, today = todayLocal()) {
  return step(actorId, id, (s) => (stateOf(s, today) !== "closed" || !s.questions.some((q) => q.id === questionId && q.type === "text") ? "There is no such comment." : null),
    (s) => { if (!s.hidden.some((h) => h.q === questionId && h.text === words)) s.hidden.push({ q: questionId, text: words }); }, "engagement-comment-hidden", "a comment");
}

export const allSurveys = (actorId, today = todayLocal()) => (mayManageEngagement(actorId) ? box().list.map((s) => view(s, today)).reverse() : null);
// how many have answered, overall: never who
export function participationOf(actorId, id, today = todayLocal()) {
  const s = box().list.find((x) => x.id === id);
  if (!mayManageEngagement(actorId) || !s) return null;
  const people = audiencePeople(s.audience).length, answered = answeredBy(id).length;
  return { answered, people, rate: people ? Math.round((answered / people) * 100) : 0, state: stateOf(s, today) };
}

// ---------- the person ----------
const forMe = (s, user) => s.status !== "draft" && inAudience(user, s.audience);
const card = (s, userId, today) => ({ id: s.id, title: s.title, intro: s.intro, closeOn: s.closeOn, anonymous: s.anonymous, state: stateOf(s, today), answered: hasAnswered(s.id, userId), questions: s.questions.length, closeLoop: stateOf(s, today) === "closed" ? s.closeLoop : null });
export function mySurveys(userId, today = todayLocal()) {
  const user = active(userId);
  return user ? box().list.filter((s) => forMe(s, user) && stateOf(s, today) !== "scheduled").map((s) => card(s, userId, today)).reverse() : [];
}
export const surveysWaiting = (userId, today = todayLocal()) => mySurveys(userId, today).filter((s) => s.state === "open" && !s.answered).length;
// the form: only while it is open, to someone in its audience who hasn't answered
export function surveyForm(userId, id, today = todayLocal()) {
  const user = active(userId), s = box().list.find((x) => x.id === id);
  if (!user || !s || !forMe(s, user) || stateOf(s, today) !== "open" || hasAnswered(id, userId)) return null;
  return { id: s.id, title: s.title, intro: s.intro, closeOn: s.closeOn, anonymous: s.anonymous, questions: copy(s.questions) };
}
function cleanValue(q, v) {
  if (v === undefined || v === null || v === "" || (Array.isArray(v) && !v.length)) return q.required ? fail(`Answer "${q.text}".`, q.id) : { ok: true, skip: true };
  const bad = () => fail(`Check the answer to "${q.text}".`, q.id);
  if (q.type === "rating") return Number.isInteger(v) && v >= 1 && v <= 5 ? { ok: true, value: v } : bad();
  if (q.type === "enps") return Number.isInteger(v) && v >= 0 && v <= 10 ? { ok: true, value: v } : bad();
  if (q.type === "yesno") return v === "yes" || v === "no" ? { ok: true, value: v } : bad();
  if (q.type === "single") return q.options.includes(v) ? { ok: true, value: v } : bad();
  if (q.type === "multi") return Array.isArray(v) && v.every((x) => q.options.includes(x)) && new Set(v).size === v.length ? { ok: true, value: q.options.filter((o) => v.includes(o)) } : bad();
  const text = cleanText(v);
  if (!text) return q.required ? fail(`Answer "${q.text}".`, q.id) : { ok: true, skip: true };
  return badText(text, 2, COMMENT_MAX) ? fail(`"${q.text}": 2 to ${COMMENT_MAX} characters, no < or >.`, q.id) : { ok: true, value: text };
}
export function answerSurvey(userId, id, answers = {}, today = todayLocal()) {
  const user = active(userId), s = box().list.find((x) => x.id === id);
  if (!user || !s || !forMe(s, user) || stateOf(s, today) !== "open") return fail("That survey isn't open for you.");
  if (hasAnswered(id, userId)) return fail("You have already answered.");
  const values = {};
  for (const q of s.questions) {
    const c = cleanValue(q, answers[q.id]);
    if (!c.ok) return c;
    if (!c.skip) values[q.id] = c.value;
  }
  if (!Object.keys(values).length) return fail("Answer at least one question.");
  const people = audiencePeople(s.audience), big = (of, v) => (v && people.filter((u) => of(u) === v).length >= MIN_GROUP ? v : null);
  const list = answersOf(id), row = { id: randomCode(10), week: s.week ?? weekOf(s.closeOn), dept: big((u) => u.department, user.department), office: big((u) => officeIdOf(u.id), officeIdOf(userId)), values, ...(s.anonymous ? {} : { userId }) };
  const users = [...answeredBy(id), userId].sort();
  if (!save(answersKey(id), { version: 1, list: [...list, row].sort((a, b) => a.id.localeCompare(b.id)) })) return fail(SAVE_FAILED);
  if (!save(partKey(id), { version: 1, users })) { save(answersKey(id), { version: 1, list }); return fail(SAVE_FAILED); }
  return { ok: true };   // no audit row: its time next to who was signed in could point at the person
}

// ---------- results ----------
const OTHER = "other";
// rows -> [{ id, name, list }] each of MIN_GROUP or more, "Other" holding the rest; "Other" never 1 to 4 (the smallest named group joins it)
function groupsFor(rows, keyOf, nameFor) {
  const by = new Map();
  for (const r of rows) by.set(keyOf(r) ?? OTHER, [...(by.get(keyOf(r) ?? OTHER) ?? []), r]);
  const named = [...by].filter(([k, list]) => k !== OTHER && list.length >= MIN_GROUP).sort((a, b) => b[1].length - a[1].length || String(a[0]).localeCompare(String(b[0])));
  const rest = () => rows.length - named.reduce((n, [, list]) => n + list.length, 0);
  while (named.length && rest() > 0 && rest() < MIN_GROUP) named.pop();
  const shown = new Set(named.map(([k]) => k)), other = rows.filter((r) => !shown.has(keyOf(r) ?? OTHER));
  const out = named.map(([k, list]) => ({ id: k, name: nameFor(k), list })).sort((a, b) => a.name.localeCompare(b.name));
  if (other.length >= MIN_GROUP && named.length) out.push({ id: OTHER, name: "Other", list: other });
  return out;
}
// which groups may show this question: each with MIN_GROUP answers to it, and what is left after them is none or MIN_GROUP or more
function shownFor(q, all, groups) {
  const has = (list) => list.filter((r) => r.values[q.id] !== undefined).length;
  const total = has(all), open = groups.map((g) => ({ id: g.id, n: has(g.list) })).filter((g) => g.n >= MIN_GROUP).sort((a, b) => b.n - a.n);
  const left = () => total - open.reduce((sum, g) => sum + g.n, 0);
  while (open.length && left() > 0 && left() < MIN_GROUP) open.pop();
  return new Set(open.map((g) => g.id));
}
const round = (n) => Math.round(n * 10) / 10;
function summary(s, q, list) {
  const values = list.map((r) => r.values[q.id]).filter((v) => v !== undefined), n = values.length;
  if (n < MIN_GROUP) return { id: q.id, type: q.type, text: q.text, few: true };
  const out = { id: q.id, type: q.type, text: q.text, few: false, answers: n };
  const tally = (labels) => labels.map((label) => ({ label: String(label), count: values.filter((v) => (Array.isArray(v) ? v.includes(label) : v === label)).length }));
  if (q.type === "rating") return { ...out, average: round(values.reduce((a, b) => a + b, 0) / n), counts: tally([1, 2, 3, 4, 5]) };
  if (q.type === "enps") {
    const p = values.filter((v) => v >= 9).length, d = values.filter((v) => v <= 6).length;
    return { ...out, score: Math.round(((p - d) / n) * 100), promoters: p, passives: n - p - d, detractors: d, counts: tally([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]) };
  }
  if (q.type === "yesno") return { ...out, yes: Math.round((values.filter((v) => v === "yes").length / n) * 100), counts: tally(["yes", "no"]).map((c) => ({ ...c, label: c.label === "yes" ? "Yes" : "No" })) };
  if (q.type === "single" || q.type === "multi") return { ...out, counts: tally(q.options) };
  const hidden = new Set(s.hidden.filter((h) => h.q === q.id).map((h) => h.text));
  return { ...out, comments: values.filter((v) => !hidden.has(v)).sort((a, b) => a.localeCompare(b)) };
}
const DIMS = {
  department: { keyOf: (r) => r.dept, nameFor: (k) => getAllDepartments().find((d) => d.code === k)?.name ?? "A department" },
  office: { keyOf: (r) => r.office, nameFor: (k) => getOffice(k)?.name ?? "An office" },
};
// offices are offered only when no department x office cell is 1 to 4, so the two breakdowns can't be subtracted from each other
const cellsSafe = (rows) => {
  const m = new Map();
  for (const r of rows) m.set(`${r.dept}|${r.office}`, (m.get(`${r.dept}|${r.office}`) ?? 0) + 1);
  return [...m.values()].every((n) => n >= MIN_GROUP);
};
function breakdown(s, rows, dim) {
  const groups = groupsFor(rows, DIMS[dim].keyOf, DIMS[dim].nameFor);
  const shown = new Map(s.questions.map((q) => [q.id, shownFor(q, rows, groups)]));
  return groups.map((g) => ({ id: g.id, name: g.name, answers: g.list.length, questions: s.questions.map((q) => (shown.get(q.id).has(g.id) ? summary(s, q, g.list) : { id: q.id, type: q.type, text: q.text, few: true })) }));
}
const everyone = (s, rows) => s.questions.map((q) => summary(s, q, rows));
function previousOf(all, s, today) {
  const key = s.title.toLowerCase(), num = (x) => Number(x.id.slice(3));
  return all.filter((x) => x.id !== s.id && x.title.toLowerCase() === key && stateOf(x, today) === "closed" && (x.closeOn < s.closeOn || (x.closeOn === s.closeOn && num(x) < num(s))))
    .sort((a, b) => b.closeOn.localeCompare(a.closeOn) || num(b) - num(a))[0] ?? null;
}
function compared(all, s, now, today) {
  const old = previousOf(all, s, today);
  if (!old) return null;
  const before = everyone(old, answersOf(old.id));
  const measure = (r) => (r.type === "rating" ? r.average : r.type === "enps" ? r.score : r.type === "yesno" ? r.yes : null);
  const rows = now.map((r) => { const o = before.find((x) => x.type === r.type && x.text === r.text); return o && !r.few && !o.few && measure(r) !== null ? { id: r.id, was: measure(o), now: measure(r) } : null; }).filter(Boolean);
  return rows.length ? { id: old.id, closeOn: old.closeOn, rows } : null;
}
// null unless the viewer manages engagement and the survey has closed
export function surveyResults(actorId, id, today = todayLocal()) {
  const all = box().list, s = all.find((x) => x.id === id);
  if (!mayManageEngagement(actorId) || !s || stateOf(s, today) !== "closed") return null;
  const rows = answersOf(id), base = { id, title: s.title, closeOn: s.closeOn, anonymous: s.anonymous, closeLoop: s.closeLoop, ...participationOf(actorId, id, today) };
  if (rows.length < MIN_GROUP) return { ...base, few: true };
  const questions = everyone(s, rows);
  return { ...base, few: false, questions, departments: breakdown(s, rows, "department"), offices: cellsSafe(rows) ? breakdown(s, rows, "office") : [], previous: compared(all, s, questions, today) };
}

// ---------- the reports' rows ----------
export function participationByDepartment(actorId, today = todayLocal()) {
  if (!mayManageEngagement(actorId)) return [];
  return box().list.filter((s) => s.status !== "draft").flatMap((s) => {
    const people = audiencePeople(s.audience), done = new Set(answeredBy(s.id));
    const row = (dept, list) => ({ survey: s.title, department: dept, people: list.length, answered: list.filter((u) => done.has(u.id)).length });
    if (stateOf(s, today) !== "closed") return [row("Everyone", people)];   // while it is open: the overall count only
    const groups = groupsFor(people.map((u) => ({ u, dept: u.department })), (r) => r.dept, DIMS.department.nameFor);
    return groups.length ? groups.map((g) => row(g.name, g.list.map((r) => r.u))) : [row("Everyone", people)];
  });
}
export function resultRows(actorId, today = todayLocal()) {
  if (!mayManageEngagement(actorId)) return [];
  return box().list.filter((s) => stateOf(s, today) === "closed").flatMap((s) => {
    const r = surveyResults(actorId, s.id, today);
    if (!r || r.few) return [];
    return [{ name: "Everyone", questions: r.questions }, ...r.departments].flatMap((g) => g.questions.filter((q) => !q.few && q.type !== "text" && q.type !== "single" && q.type !== "multi")
      .map((q) => ({ survey: s.title, group: g.name, question: q.text, answers: q.answers, score: q.type === "rating" ? `${q.average} of 5` : q.type === "enps" ? `eNPS ${q.score}` : `${q.yes}% yes` })));
  });
}