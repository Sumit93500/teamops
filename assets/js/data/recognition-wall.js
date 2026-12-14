// data/recognition-wall.js (EN1, 2026-12-14): the Recognition page's reads (docs/engagement.md). Praise is given in one place only, PM1's
// "Give feedback" (data/feedback.js): nothing here writes. The wall is public praise the person it is about hasn't hidden.
import { publicPraise, praiseHiders, feedbackFor, feedbackGivenBy } from "./feedback.js";
import { companyValues } from "./company-values.js";
import { active } from "./engagement-common.js";

export const TOP = 5;
const pad = (n) => String(n).padStart(2, "0");
export const monthOf = (at) => { const d = new Date(at); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`; };
const withValue = (values) => (f) => ({ ...f, value: values.find((v) => v.id === f.valueId) ?? values.find((v) => v.name === f.tag) ?? null });

export function wallPraise(viewerId, { valueId = "", month = "" } = {}) {
  return publicPraise(viewerId).map(withValue(companyValues())).filter((f) => (!valueId || f.value?.id === valueId) && (!month || monthOf(f.at) === month));
}
export const wallMonths = (viewerId) => [...new Set(publicPraise(viewerId).map((f) => monthOf(f.at)))].sort().reverse();
// the most public praise received in the month; anyone who has hidden a praise is left out
export function mostAppreciated(viewerId, month) {
  const hiders = praiseHiders(), counts = new Map();
  for (const f of wallPraise(viewerId, { month })) if (!hiders.has(f.to)) counts.set(f.to, { id: f.to, name: f.toName, count: (counts.get(f.to)?.count ?? 0) + 1 });
  return [...counts.values()].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name)).slice(0, TOP);
}
// the person's own praise, received and given
export function myPraise(userId) {
  const values = companyValues(), praise = (list) => (active(userId) ? list.filter((f) => f.kind === "praise").map(withValue(values)) : []);
  return { received: praise(feedbackFor(userId)), given: praise(feedbackGivenBy(userId)) };
}