// data/rec-reports.js (RC1, 2026-12-15): the counts behind data/reports.js's five hiring reports (docs/recruitment.md). Counts only: no candidate's name or number, no pay,
// no budget, no reason. scope: null = every opening (recruiters), else a Set of the opening ids a hiring manager asked for.
//   openingScope(userId) -> Set   hiringFunnel(scope, department)   timeToHire(scope)   sourceQuality(scope)   offerAcceptance(scope)   openPositions(scope, today)
import { dayNumber } from "./holidays.js";
import { todayLocal, localDay } from "./approvers.js";
import { rowsOf, active, statusOf, hiresOf } from "./rec-store.js";
import { STAGES } from "./rec-settings.js";
import { SOURCES } from "./rec-candidates.js";

const SENT = ["approved", "on-hold", "filled", "closed"];
// the openings (once approved) this person asked for
export const openingScope = (userId) => new Set(active(userId) ? rowsOf("requisitions").filter((r) => r.hiringManagerId === userId && r.approvedOn).map((r) => r.id) : []);
const openings = (scope, department = "") => rowsOf("requisitions").filter((r) => r.approvedOn && SENT.includes(statusOf(r)) && (!scope || scope.has(r.id)) && (!department || r.department === department));
const applications = () => rowsOf("candidates").flatMap((c) => c.applications.map((a) => ({ ...a, source: c.source })));
const base = (r) => ({ opening: r.id, designation: r.designation, department: r.department });

export function hiringFunnel(scope, department = "") {
  const all = applications();
  return openings(scope, department).map((r) => {
    const mine = all.filter((a) => a.requisitionId === r.id), n = (s) => mine.filter((a) => a.stage === s).length;
    return { ...base(r), ...Object.fromEntries(STAGES.map((s) => [s, n(s)])), rejected: n("rejected"), withdrawn: n("withdrawn"), total: mine.length };
  });
}
export function timeToHire(scope, department = "") {
  return openings(scope, department).map((r) => {
    const days = rowsOf("offers").filter((o) => o.requisitionId === r.id && o.status === "accepted").map((o) => dayNumber(o.answeredOn) - dayNumber(r.approvedOn));
    return days.length ? { ...base(r), accepted: days.length, days: Math.round((days.reduce((a, b) => a + b, 0) / days.length) * 10) / 10 } : null;
  }).filter(Boolean);
}
export function sourceQuality(scope) {
  const ids = new Set(openings(scope).map((r) => r.id)), all = applications().filter((a) => ids.has(a.requisitionId));
  return Object.keys(SOURCES).map((s) => { const list = all.filter((a) => a.source === s); return { source: SOURCES[s], candidates: list.length, interviewed: list.filter((a) => a.history.some((h) => h.to === "interview")).length, hires: list.filter((a) => a.stage === "hired").length }; }).filter((r) => r.candidates);
}
export function offerAcceptance(scope, department = "") {
  const m = new Map();
  for (const r of openings(scope, department)) for (const o of rowsOf("offers").filter((x) => x.requisitionId === r.id && x.sentOn)) {
    const row = m.get(r.department) ?? { department: r.department, sent: 0, accepted: 0, declined: 0, expired: 0, waiting: 0 };
    row.sent += 1;
    if (o.status === "sent") row.waiting += 1; else if (Object.hasOwn(row, o.status)) row[o.status] += 1;
    m.set(r.department, row);
  }
  return [...m.values()];
}
export function openPositions(scope, department = "", today = todayLocal()) {
  const all = applications();
  return openings(scope, department).filter((r) => ["approved", "on-hold"].includes(statusOf(r))).map((r) => {
    const hired = hiresOf(r.id);
    return { ...base(r), state: statusOf(r) === "approved" ? "Open" : "On hold", headcount: r.headcount, hired, left: r.headcount - hired, ageDays: dayNumber(today) - dayNumber(r.approvedOn), inProcess: all.filter((a) => a.requisitionId === r.id && ["applied", "screening", "interview", "offer"].includes(a.stage)).length };
  });
}
export const sentDay = (at) => localDay(at);