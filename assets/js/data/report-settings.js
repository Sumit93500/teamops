// data/report-settings.js (AD1, 2026-12-15): the Admin's report catalog settings, read by data/reports.js and changed by data/report-catalog.js
// (docs/admin-reports-audit.md). Kept apart from both so the engine and the catalog don't import each other.
//   "officeos:report-catalog-settings" { version: 1, disabled: [report ids], groupNames: { <group>: label }, recommended: [report ids],
//                                        setBy, setAt }
// Only these four settings exist: the definitions in data/reports.js are never changed, and nothing here can widen who runs a report or over
// whom (permission and scope stay in code).
import { load, save } from "../core/storage.js";

const KEY = "report-catalog-settings";
const textList = (x) => (Array.isArray(x) ? x.filter((v) => typeof v === "string") : []);

export function catalogSettings() {
  const b = load(KEY);
  const ok = b && b.version === 1;
  const names = ok && b.groupNames && typeof b.groupNames === "object" ? b.groupNames : {};
  return {
    disabled: ok ? textList(b.disabled) : [],
    groupNames: Object.fromEntries(Object.entries(names).filter(([, v]) => typeof v === "string" && v)),
    recommended: ok ? textList(b.recommended) : [],
    setBy: ok ? b.setBy ?? null : null,
    setAt: ok ? b.setAt ?? null : null,
  };
}
export const isDisabled = (id) => catalogSettings().disabled.includes(id);
export const groupLabel = (group) => catalogSettings().groupNames[group] ?? group;

// writes the four settings and who changed them when (the caller checks the permission)
export function writeCatalog({ disabled, groupNames, recommended }, actorId, now = Date.now()) {
  return save(KEY, { version: 1, disabled: [...disabled].sort(), groupNames, recommended: [...recommended].sort(), setBy: actorId, setAt: new Date(now).toISOString() });
}