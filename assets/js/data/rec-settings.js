// data/rec-settings.js (RC1, 2026-12-15): HR's recruitment settings (docs/recruitment.md).
//   "officeos:rec-settings"  { version: 1, stageLabels: { [stage]: label }, criteria: [{ id, label }], retentionMonths, referralBonus: { [level]: rupees },
//                              setBy, setAt }      nothing is stored until someone saves
// The stages and their order are fixed in code; only their labels change. A scorecard keeps the labels it was filled in with.
//   recSettings()   saveRecSettings(actorId, patch)      recruitment:manage. Audited: rec-settings-changed (which settings, never their values)
import { load, save } from "../core/storage.js";
import { logEvent } from "./audit-trail.js";
import { isRecruiter, fail, copy, clean, iso, SAVE_FAILED } from "./rec-store.js";

const KEY = "rec-settings";
export const STAGES = ["applied", "screening", "interview", "offer", "hired"];
export const STAGE_LABELS = { applied: "Applied", screening: "Screening", interview: "Interview", offer: "Offer", hired: "Hired" };
export const CLOSED_LABELS = { rejected: "Rejected", withdrawn: "Withdrawn" };
export const LEVELS = ["Entry", "Mid", "Senior", "Lead"];
export const DEFAULT_CRITERIA = [{ id: "skills", label: "Skills" }, { id: "communication", label: "Communication" }, { id: "culture", label: "Culture" }, { id: "problem-solving", label: "Problem solving" }];
export const RETENTION_DEFAULT = 12, RETENTION = [1, 60], MAX_CRITERIA = 10, BONUS_MAX = 1000000;

export function recSettings() {
  const b = load(KEY), s = b && b.version === 1 ? b : {};
  return {
    stageLabels: { ...STAGE_LABELS, ...(s.stageLabels ?? {}) },
    criteria: copy(Array.isArray(s.criteria) && s.criteria.length ? s.criteria : DEFAULT_CRITERIA),
    retentionMonths: Number.isInteger(s.retentionMonths) ? s.retentionMonths : RETENTION_DEFAULT,
    referralBonus: { ...(s.referralBonus ?? {}) },
    setBy: s.setBy ?? null, setAt: s.setAt ?? null,
  };
}
export const stageLabel = (stage) => CLOSED_LABELS[stage] ?? recSettings().stageLabels[stage] ?? stage;

function problem(p) {
  if (p.stageLabels) {
    const seen = new Set();
    for (const k of STAGES) {
      const v = p.stageLabels[k];
      if (!v || v.length > 24 || /[<>]/.test(v)) return fail("Name each stage (24 characters or less).", `stage-${k}`);
      if (seen.has(v.toLowerCase())) return fail("Two stages can't have the same name.", `stage-${k}`);
      seen.add(v.toLowerCase());
    }
  }
  if (p.criteria) {
    if (!p.criteria.length || p.criteria.length > MAX_CRITERIA) return fail(`Keep 1 to ${MAX_CRITERIA} criteria.`, "criteria");
    const seen = new Set();
    for (const c of p.criteria) {
      if (!c.label || c.label.length > 40 || /[<>]/.test(c.label)) return fail("Name each criterion (40 characters or less).", "criteria");
      if (seen.has(c.label.toLowerCase())) return fail("Two criteria can't have the same name.", "criteria");
      seen.add(c.label.toLowerCase());
    }
  }
  if (p.retentionMonths !== undefined && (!Number.isInteger(p.retentionMonths) || p.retentionMonths < RETENTION[0] || p.retentionMonths > RETENTION[1])) return fail(`Enter whole months from ${RETENTION[0]} to ${RETENTION[1]}.`, "retentionMonths");
  if (p.referralBonus) for (const k of LEVELS) { const n = p.referralBonus[k]; if (n !== undefined && (!Number.isInteger(n) || n < 1 || n > BONUS_MAX)) return fail("Enter whole rupees, or leave it empty for no bonus.", `bonus-${k}`); }
  return null;
}
const number = (v) => (String(v ?? "").trim() === "" ? undefined : Number(v));
// patch: any of { stageLabels, criteria: [{ id?, label }], retentionMonths, referralBonus: { [level]: rupees | "" } }
export function saveRecSettings(actorId, patch = {}, now = Date.now()) {
  if (!isRecruiter(actorId)) return fail("Only HR can change the recruitment settings.");
  const was = recSettings(), next = {};
  if (patch.stageLabels) next.stageLabels = Object.fromEntries(STAGES.map((k) => [k, clean(patch.stageLabels[k] ?? was.stageLabels[k])]));
  if (patch.criteria) {
    let n = Math.max(0, ...was.criteria.map((c) => Number(/^c(\d+)$/.exec(c.id)?.[1] ?? 0)));
    next.criteria = patch.criteria.map((c) => ({ id: was.criteria.some((x) => x.id === c.id) ? c.id : `c${(n += 1)}`, label: clean(c.label) }));
  }
  if (patch.retentionMonths !== undefined) next.retentionMonths = number(patch.retentionMonths) ?? NaN;
  if (patch.referralBonus) next.referralBonus = Object.fromEntries(LEVELS.map((k) => [k, number(patch.referralBonus[k])]).filter(([, v]) => v !== undefined));
  const bad = problem(next);
  if (bad) return bad;
  const changed = Object.keys(next).filter((k) => JSON.stringify(next[k]) !== JSON.stringify(was[k]));
  if (!changed.length) return { ok: true, changed: false };
  const { setBy, setAt, ...keepOld } = was;
  if (!save(KEY, { version: 1, ...keepOld, ...next, setBy: actorId, setAt: iso(now) })) return fail(SAVE_FAILED);
  logEvent({ actorId, kind: "rec-settings-changed", detail: changed.join(", ") }, now);
  return { ok: true, changed: true };
}