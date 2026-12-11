// data/org-chart.js (CD1, 2026-12-11): the org chart, built from each active person's reporting manager as it stands now (data/reporting.js
// managerOf: the manager must be active and not the person themself). Nothing is stored. Everyone may read it; a node holds only what the
// directory shows (name, designation, department) and a count of direct reports.
// Roots: people with no manager, or whose manager is inactive. Cycle-safe: a person is placed once; people left over once the roots are
// done (a manager loop, A to B to A, has no root) are made roots one at a time, the first by name, and flagged `loop` so the page can say so.
// At most MAX_LEVELS levels (12): a person below the last level is counted (`hidden`) but not drawn.
//
//   MAX_LEVELS  orgChart() -> { roots: [node], byId, total, hidden }   node { id, name, designation, department, level, loop, reports: [node], count }
//   orgPathTo(id) -> [ids from the root down to the person]   orgLineOf(id) -> Set of ids: the person, everyone above them, everyone under them
import { getAllUsers, getAllDepartments } from "./store.js";
import { managerOf } from "./reporting.js";

export const MAX_LEVELS = 12;
const byName = (a, b) => a.name.localeCompare(b.name) || a.id.localeCompare(b.id);

export function orgChart() {
  const people = getAllUsers().filter((u) => u.status !== "inactive").sort(byName);
  const depts = new Map(getAllDepartments().map((d) => [d.code, d.name]));
  const parent = new Map(people.map((u) => [u.id, managerOf(u.id)]));
  const ids = new Set(people.map((u) => u.id));
  const kids = new Map(people.map((u) => [u.id, []]));
  for (const u of people) { const p = parent.get(u.id); if (p && ids.has(p)) kids.get(p).push(u); }
  const placed = new Set(), byId = new Map();
  let hidden = 0;
  const node = (u, level, loop) => ({ id: u.id, name: u.name, designation: u.designation ?? "", department: depts.get(u.department) ?? u.department ?? "", level, loop, reports: [], count: 0 });
  // a person below the last level, with everyone under them: counted, placed (so they are never made roots), not drawn
  const sink = (u) => { placed.add(u.id); return 1 + kids.get(u.id).filter((k) => !placed.has(k.id)).reduce((n, k) => n + sink(k), 0); };
  const grow = (u, level, loop) => {
    placed.add(u.id);
    const n = node(u, level, loop);
    byId.set(u.id, n);
    const below = kids.get(u.id).filter((k) => !placed.has(k.id));
    n.count = below.length;
    for (const k of below) {
      if (placed.has(k.id)) continue;   // placed by an earlier sibling's branch (a loop)
      if (level >= MAX_LEVELS) { hidden += sink(k); continue; }
      n.reports.push(grow(k, level + 1, false));
    }
    return n;
  };
  const roots = [];
  for (const u of people) if (!parent.get(u.id) || !ids.has(parent.get(u.id))) roots.push(grow(u, 1, false));
  for (const u of people) if (!placed.has(u.id)) roots.push(grow(u, 1, true));   // what is left is in a loop: break it here
  return { roots, byId, total: people.length, hidden };
}

export function orgPathTo(id) {
  const { byId, roots } = orgChart();
  if (!byId.has(id)) return [];
  const find = (list, trail) => {
    for (const n of list) {
      const t = [...trail, n.id];
      if (n.id === id) return t;
      const r = find(n.reports, t);
      if (r) return r;
    }
    return null;
  };
  return find(roots, []) ?? [];
}

export function orgLineOf(id) {
  const { byId } = orgChart();
  const out = new Set();
  if (!byId.has(id)) return out;
  for (const a of orgPathTo(id)) out.add(a);
  const down = (n) => { out.add(n.id); n.reports.forEach(down); };
  down(byId.get(id));
  return out;
}