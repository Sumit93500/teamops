// data/perf-cycles.js (PM1, 2026-12-12): review cycles (docs/performance-1.md), the frame goals and self-reviews live in.
//   "officeos:perf-cycles"  { version: 1, next, list: [{ id "PC-n", name, start, end, phases: { goals, self, manager, results: { from, to } },
//                             scale: [{ value, label }], competencies: [{ id, name, description }], audience (data/audience.js's text),
//                             step? 0.5 | 0.1 (PM2: the overall rating's step; absent: whole numbers), status draft | open | closed, createdBy, createdAt, openedAt, closedAt, history: [{ at, by, what }] }] }
// The rating scale and the competencies below are shipped as data: they are stored only inside a cycle HR saves.
// draft -> open -> closed. Only performance:manage (HR, the Admin) writes. A closed cycle, and everything inside it, is read only.
// Who is in a cycle is worked out when read: active, in the audience, and joined by that day (a later joiner is in from their joining day).
// Two open cycles whose periods overlap can't share a person: opening, or changing an open one, is refused.
//   reads  allCycles(viewerId)  getCycle(id)  cycleFor(userId, today)  cyclesOf(userId)  participantsOf(cycle, today)  isIncluded(cycle, user, today)
//          phaseOn(cycle, today)  goalWindow(cycle, user)  goalSettingOpen(cycle, userId, today)  periodFor(cycle, user)
//   writes saveCycle  openCycle  closeCycle  deleteCycle (a draft only)
import { load, save } from "../core/storage.js";
import { getUser, getAllUsers, joiningDate } from "./store.js";
import { hasPermission } from "../config/roles.js";
import { isValidDate, addDays } from "./holidays.js";
import { todayLocal } from "./approvers.js";
import { inAudience, audienceProblem, audienceWords } from "./audience.js";
import { logEvent } from "./audit-trail.js";

const KEY = "perf-cycles";
export const PHASES = [["goals", "Goal setting"], ["self", "Self-review"], ["manager", "Manager review"], ["results", "Results"]];
export const CYCLE_STATUS = { draft: "Draft", open: "Open", closed: "Closed" };
export const DEFAULT_SCALE = [{ value: 1, label: "Needs improvement" }, { value: 2, label: "Partly meets expectations" }, { value: 3, label: "Meets expectations" }, { value: 4, label: "Exceeds expectations" }, { value: 5, label: "Outstanding" }];
export const DEFAULT_COMPETENCIES = [
  { id: "quality", name: "Quality of work", description: "Work is careful, complete and can be relied on." },
  { id: "ownership", name: "Ownership", description: "Takes responsibility and sees things through." },
  { id: "teamwork", name: "Teamwork", description: "Helps others and shares what they know." },
  { id: "communication", name: "Communication", description: "Clear, timely and respectful, in writing and in person." },
  { id: "problem-solving", name: "Problem solving", description: "Finds the cause and a workable answer." },
  { id: "learning", name: "Learning", description: "Picks up new skills and acts on feedback." },
];
export const RATING_STEPS = [1, 0.5, 0.1];   // PM2: whole numbers, halves or tenths
export const NAME_MAX = 80, COMPETENCY_MAX = 12, LABEL_MAX = 40, DESC_MAX = 200, JOINER_DAYS = 30;
export const SAVE_FAILED = "Couldn't save. Browser storage may be full or disabled.";
/** @returns {import("./types.js").Fail} */
const fail = (error, field) => ({ ok: false, error, ...(field ? { field } : {}) });
const copy = (v) => JSON.parse(JSON.stringify(v));
const iso = () => new Date().toISOString();
const line = (s) => String(s ?? "").replace(/\s+/g, " ").trim();
const active = (id) => { const u = id ? getUser(id) : null; return u && u.status !== "inactive" ? u : null; };
const box = () => { const b = load(KEY); return b && b.version === 1 && Array.isArray(b.list) && Number.isInteger(b.next) ? b : { version: 1, next: 1, list: [] }; };
export const mayManagePerformance = (id) => { const u = active(id); return Boolean(u) && hasPermission(u, "performance:manage"); };

// ---------- reads ----------
export const getCycle = (id) => { const c = box().list.find((x) => x.id === id); return c ? copy(c) : null; };
// PM2: the open ones, for the review modules (nothing in a cycle's frame is secret; who reads what is inside is decided there)
export const openCycles = () => copy(box().list.filter((c) => c.status === "open"));
// HR's list, newest first; null for anyone else (a person reads their own with cyclesOf)
export const allCycles = (viewerId) => (mayManagePerformance(viewerId) ? copy(box().list).reverse() : null);
const joined = (user) => joiningDate(user?.dateOfJoining) ?? null;
// active, in the audience and joined by `today`
export const isIncluded = (cycle, user, today = todayLocal()) => Boolean(cycle) && inAudience(user, cycle.audience) && !(joined(user) && joined(user) > today);
export const participantsOf = (cycle, today = todayLocal()) => getAllUsers().filter((u) => isIncluded(cycle, u, today)).sort((a, b) => a.name.localeCompare(b.name) || a.id.localeCompare(b.id));
// the part of the cycle that is this person's: from the start, or from the day they joined when that is later
export const periodFor = (cycle, user) => ({ from: joined(user) && joined(user) > cycle.start ? joined(user) : cycle.start, to: cycle.end });
// Every open or closed cycle this person is in, newest period first.
export function cyclesOf(userId, today = todayLocal()) {
  const u = active(userId);
  return u ? copy(box().list.filter((c) => c.status !== "draft" && isIncluded(c, u, today))).sort((a, b) => b.start.localeCompare(a.start) || b.id.localeCompare(a.id, "en", { numeric: true })) : [];
}
// The one cycle a person works in today: the open one running now, else the next to start, else the open one that ended last.
export function cycleFor(userId, today = todayLocal()) {
  const open = cyclesOf(userId, today).filter((c) => c.status === "open");
  const running = open.filter((c) => c.start <= today && today <= c.end).sort((a, b) => a.openedAt.localeCompare(b.openedAt) || a.id.localeCompare(b.id, "en", { numeric: true }));
  return running[0] ?? open.filter((c) => c.start > today).at(-1) ?? open[0] ?? null;
}
// "goals" | "self" | "manager" | "results" | null (before, between or after the phases)
export const phaseOn = (cycle, today = todayLocal()) => PHASES.map(([k]) => k).find((k) => cycle.phases[k].from <= today && today <= cycle.phases[k].to) ?? null;
// Goal setting for one person: the phase; someone who joins after it began gets JOINER_DAYS days from joining, inside the cycle.
export function goalWindow(cycle, user) {
  const { from, to } = cycle.phases.goals, j = joined(user);
  if (!j || j <= from) return { from, to };
  const own = addDays(j, JOINER_DAYS - 1);
  return { from: j, to: [own > to ? own : to, cycle.end].sort()[0] };
}
export function goalSettingOpen(cycle, userId, today = todayLocal()) {
  const u = active(userId);
  if (!u || cycle?.status !== "open") return false;
  const w = goalWindow(cycle, u);
  return w.from <= today && today <= w.to;
}
export const goalSettingClosed = (cycle, userId, today = todayLocal()) => cycle?.status === "open" && today > goalWindow(cycle, getUser(userId)).to;
export const scaleLabel = (cycle, value) => cycle.scale.find((s) => s.value === value)?.label ?? "";

// ---------- writes ----------
// Two cycles that can't both be open: their periods overlap and somebody is in both audiences (everyone always shares people).
function clash(c, others) {
  for (const o of others) {
    if (o.id === c.id || o.status !== "open" || o.start > c.end || c.start > o.end) continue;
    const shared = getAllUsers().find((u) => inAudience(u, c.audience) && inAudience(u, o.audience));
    if (shared || c.audience === "everyone" || o.audience === "everyone" || c.audience === o.audience) return { other: o, person: shared ?? null };
  }
  return null;
}
const clashWords = ({ other, person }) => `"${other.name}" is already open for ${person ? `${person.name} and others in` : ""} ${audienceWords(other.audience)} in this period. Close it first, or change the dates or who is included.`.replace(/\s+/g, " ");
export function cycleProblem(f = {}) {
  const name = line(f.name);
  if (name.length < 3 || name.length > NAME_MAX || /[<>]/.test(name)) return fail(`Give it a name (3 to ${NAME_MAX} characters, no < or >).`, "name");
  if (!isValidDate(String(f.start ?? ""))) return fail("Pick the first day.", "start");
  if (!isValidDate(String(f.end ?? "")) || f.end <= f.start) return fail("The last day comes after the first.", "end");
  let prev = null;
  for (const [k, label] of PHASES) {
    const p = f.phases?.[k] ?? {};
    if (!isValidDate(String(p.from ?? ""))) return fail(`${label}: pick the first day.`, `${k}-from`);
    if (!isValidDate(String(p.to ?? "")) || p.to < p.from) return fail(`${label}: the last day can't be before the first.`, `${k}-to`);
    if (!prev && p.from < f.start) return fail(`${label} can't start before the cycle does.`, `${k}-from`);
    if (prev && p.from <= prev.to) return fail(`${label} starts after ${prev.label.toLowerCase()} ends.`, `${k}-from`);
    prev = { to: p.to, label };
  }
  if (f.phases.goals.to > f.end) return fail("Goal setting ends inside the cycle.", "goals-to");
  if (audienceProblem(f.audience)) return fail(audienceProblem(f.audience), "audience");
  const labels = (f.scale ?? []).map((s) => line(s.label));
  if (labels.length !== DEFAULT_SCALE.length) return fail("The rating scale has five steps.", "scale");
  const bad = labels.findIndex((l) => l.length < 2 || l.length > LABEL_MAX || /[<>]/.test(l));
  if (bad >= 0) return fail(`Rating ${bad + 1}: 2 to ${LABEL_MAX} characters, no < or >.`, `scale-${bad + 1}`);
  if (f.step != null && !RATING_STEPS.includes(Number(f.step))) return fail("Choose whole numbers, halves or tenths.", "step");
  const list = f.competencies ?? [];
  if (!list.length || list.length > COMPETENCY_MAX) return fail(`Keep 1 to ${COMPETENCY_MAX} competencies.`, "competencies");
  const seen = new Set();
  for (const [i, c] of list.entries()) {
    const n = line(c.name);
    if (n.length < 2 || n.length > LABEL_MAX || /[<>]/.test(n)) return fail(`Competency ${i + 1}: a name of 2 to ${LABEL_MAX} characters, no < or >.`, `competency-${i}`);
    if (seen.has(n.toLowerCase())) return fail(`"${n}" is there twice.`, `competency-${i}`);
    if (line(c.description).length > DESC_MAX || /[<>]/.test(c.description ?? "")) return fail(`${n}: keep the description to ${DESC_MAX} characters, no < or >.`, `competency-${i}`);
    seen.add(n.toLowerCase());
  }
  return null;
}
function cleanCompetencies(list) {
  const used = new Set(list.map((c) => c.id).filter(Boolean));
  return list.map((c) => {
    let id = c.id;
    if (!id) {
      const base = line(c.name).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "competency";
      for (let n = 1; !id; n += 1) { const t = n === 1 ? base : `${base}-${n}`; if (!used.has(t)) id = t; }
      used.add(id);
    }
    return { id, name: line(c.name), description: line(c.description) };
  });
}
// fields { id?, name, start, end, phases, audience, scale, competencies }. A draft or an open cycle; a closed one is read only. Once a cycle is
// open its competencies and who is included stay as they are (self-reviews and goals are built on them); names of the ratings and dates may move.
export function saveCycle(actorId, f = {}) {
  if (!mayManagePerformance(actorId)) return fail("You can't change review cycles.");
  const b = box(), was = f.id ? b.list.find((x) => x.id === f.id) : null;
  if (f.id && !was) return fail("That cycle wasn't found.");
  if (was?.status === "closed") return fail("This cycle is closed: it can only be read.");
  const bad = cycleProblem(f);
  if (bad) return bad;
  const values = { name: line(f.name), start: f.start, end: f.end, phases: Object.fromEntries(PHASES.map(([k]) => [k, { from: f.phases[k].from, to: f.phases[k].to }])),
    scale: DEFAULT_SCALE.map((s, i) => ({ value: s.value, label: line(f.scale[i].label) })), competencies: cleanCompetencies(f.competencies), audience: f.audience };
  const step = Number(f.step ?? 1);
  if (was?.status === "open") {
    if (values.audience !== was.audience) return fail("Who is included can't change once the cycle is open.", "audience");
    if (JSON.stringify(values.competencies) !== JSON.stringify(was.competencies)) return fail("The competencies can't change once the cycle is open.", "competencies");
    if (step !== (was.step ?? 1)) return fail("The rating step can't change once the cycle is open.", "step");
    const c = clash({ ...was, ...values }, b.list);
    if (c) return fail(clashWords(c), "start");
  }
  const at = iso();
  let row = was;
  if (row) Object.assign(row, values);
  else {
    row = { id: `PC-${b.next}`, ...values, status: "draft", createdBy: actorId, createdAt: at, openedAt: null, closedAt: null, history: [] };
    b.list.push(row);
    b.next += 1;
  }
  if (step !== 1) row.step = step; else delete row.step;
  row.history.push({ at, by: actorId, what: was ? "changed" : "created" });
  if (!save(KEY, b)) return fail(SAVE_FAILED);
  logEvent({ actorId, userId: null, kind: "perf-cycle-saved", detail: `${row.id}: ${row.status}` });
  return { ok: true, id: row.id, record: copy(row) };
}
function setStatus(actorId, id, from, to) {
  if (!mayManagePerformance(actorId)) return fail("You can't change review cycles.");
  const b = box(), row = b.list.find((x) => x.id === id);
  if (!row) return fail("That cycle wasn't found.");
  if (row.status !== from) return fail(to === "open" ? "Only a draft can be opened." : "Only an open cycle can be closed.");
  if (to === "open") { const c = clash(row, b.list); if (c) return fail(clashWords(c)); }
  const at = iso();
  row.status = to;
  row[to === "open" ? "openedAt" : "closedAt"] = at;
  row.history.push({ at, by: actorId, what: to });
  if (!save(KEY, b)) return fail(SAVE_FAILED);
  logEvent({ actorId, userId: null, kind: to === "open" ? "perf-cycle-opened" : "perf-cycle-closed", detail: row.id });
  return { ok: true, record: copy(row) };
}
export const openCycle = (actorId, id) => setStatus(actorId, id, "draft", "open");
export const closeCycle = (actorId, id) => setStatus(actorId, id, "open", "closed");
export function deleteCycle(actorId, id) {
  if (!mayManagePerformance(actorId)) return fail("You can't change review cycles.");
  const b = box(), row = b.list.find((x) => x.id === id);
  if (!row || row.status !== "draft") return fail("Only a draft can be deleted.");
  b.list = b.list.filter((x) => x !== row);
  if (!save(KEY, b)) return fail(SAVE_FAILED);
  logEvent({ actorId, userId: null, kind: "perf-cycle-saved", detail: `${id}: deleted` });
  return { ok: true };
}