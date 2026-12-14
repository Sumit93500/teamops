// data/company-values.js (EN1, 2026-12-14): the company values a praise can carry (docs/engagement.md).
//   "officeos:engagement-values"  { version: 1, list: [{ id "v-n", name, color, meaning }], setBy }   nothing stored = the defaults below,
//                                 which are data: they are written only when HR saves. 3 to 8 values. color is a name, drawn by the theme.
import { save } from "../core/storage.js";
import { logEvent } from "./audit-trail.js";
import { SAVE_FAILED, fail, mayManageEngagement, boxOf, cleanText, badText } from "./engagement-common.js";

export const VALUE_COLORS = ["blue", "green", "amber", "violet", "rose", "teal"];
export const VALUES_MIN = 3, VALUES_MAX = 8;
export const DEFAULT_VALUES = [
  { id: "v-1", name: "Customer first", color: "blue", meaning: "Start from what the customer needs." },
  { id: "v-2", name: "Integrity", color: "violet", meaning: "Say what is true and keep your word." },
  { id: "v-3", name: "Respect", color: "rose", meaning: "Everyone is heard and treated well." },
  { id: "v-4", name: "Curiosity", color: "amber", meaning: "Ask why, and try a better way." },
  { id: "v-5", name: "Deliver together", color: "green", meaning: "Finish what we start, as one team." },
];
const KEY = "engagement-values";
const box = boxOf(KEY, () => ({ list: DEFAULT_VALUES, setBy: null }));
export const companyValues = () => box().list.map((v) => ({ ...v }));

export function saveValues(actorId, list) {
  if (!mayManageEngagement(actorId)) return fail("Only HR or an Admin can change the company values.");
  if (!Array.isArray(list) || list.length < VALUES_MIN || list.length > VALUES_MAX) return fail(`Keep ${VALUES_MIN} to ${VALUES_MAX} values.`, "values");
  const current = companyValues(), seen = new Set(), out = [];
  let next = Math.max(0, ...current.concat(DEFAULT_VALUES).map((v) => Number(v.id.slice(2)) || 0)) + 1;
  for (const [i, v] of list.entries()) {
    const name = cleanText(v?.name), meaning = cleanText(v?.meaning);
    if (badText(name, 2, 30)) return fail(`Value ${i + 1}: a name of 2 to 30 characters, no < or >.`, "values");
    if (badText(meaning, 0, 120)) return fail(`Value ${i + 1}: the meaning has at most 120 characters.`, "values");
    if (!VALUE_COLORS.includes(v.color)) return fail(`Value ${i + 1}: choose a colour.`, "values");
    if (seen.has(name.toLowerCase())) return fail("Two values have the same name.", "values");
    seen.add(name.toLowerCase());
    out.push({ id: current.some((c) => c.id === v.id) && !out.some((o) => o.id === v.id) ? v.id : `v-${next++}`, name, color: v.color, meaning });
  }
  if (!save(KEY, { version: 1, list: out, setBy: actorId })) return fail(SAVE_FAILED);
  logEvent({ actorId, userId: null, kind: "engagement-values-saved", detail: `${out.length} values` });
  return { ok: true };
}