// ui/requestCats.jsx (FIN, B6): the category tabs over the Approvals inbox and My requests: All, Leave, Claims, Assets, Attendance, Other, each
// with its count of the rows below the status tab in use. Built on the shared Tabs (pill). Nothing is remembered: the page starts on All.
//   REQUEST_CATS                    [[key, label]]
//   categoryOf(type, record?)       the category of a row from its type ("leave", "expense", "asset", "it" ...); an IT row is Assets only when
//                                   its request is an asset request or return
//   CategoryTabs({ rows, value, onChange, typeOf })
import { Tabs } from "../components/Basics.jsx";

export const IT_GROUP = { "new-account": "Accounts", "password-reset": "Accounts", "account-unlock": "Accounts", "access-request": "Accounts", offboarding: "Accounts", "asset-request": "Assets", "asset-return": "Assets", "software-request": "Software", "it-issue": "Issues" };   // FIN 6: the tabs' kinds (anything else: Other)
export const itGroup = (r) => IT_GROUP[r.type] ?? "Other";
export const REQUEST_CATS = [["all", "All"], ["leave", "Leave"], ["claims", "Claims"], ["assets", "Assets"], ["attendance", "Attendance"], ["other", "Other"]];
const BY_TYPE = {
  leave: "leave", wfh: "leave", "comp-off": "leave",
  expense: "claims", claim: "claims", advance: "claims", trip: "claims", "petty-cash": "claims",
  asset: "assets",
  attendance: "attendance", shift: "attendance", overtime: "attendance", regularization: "attendance",
};
export function categoryOf(type, record = null) {
  const t = String(type ?? "").toLowerCase();
  if (t === "it") return /^asset-/.test(String(record?.type ?? record?.request?.type ?? "asset-request")) ? "assets" : "other";
  return BY_TYPE[t] ?? "other";
}

export function CategoryTabs({ rows, value, onChange, typeOf = (r) => categoryOf(r.type, r.record) }) {
  const counts = Object.fromEntries(REQUEST_CATS.map(([k]) => [k, 0]));
  for (const r of rows) { counts.all += 1; counts[typeOf(r)] += 1; }
  const active = Math.max(0, REQUEST_CATS.findIndex(([k]) => k === value));
  return (
    <div className="fin-cats" data-cats="">
      <Tabs pill active={active} onChange={(i) => onChange(REQUEST_CATS[i][0])} tabs={REQUEST_CATS.map(([, label], i) => ({ label, count: String(counts[REQUEST_CATS[i][0]]) }))} />
    </div>
  );
}

// FIN (6, widened): the same tabs over any long mixed list whose rows have a natural category (helpdesk tickets by category, IT requests by
// kind, documents, courses): All first, then each category the rows have, with its count; drawn only when the rows have two kinds or more.
// Nothing is remembered: the page starts on All.
//   ListCats({ id, rows, catOf, labelOf, value, onChange })   value "" = All
export function ListCats({ id, rows, catOf, labelOf = (k) => k, value = "", onChange }) {
  const counts = new Map();
  for (const r of rows) { const k = catOf(r); if (k) counts.set(k, (counts.get(k) ?? 0) + 1); }
  const keys = [...counts.keys()].sort((a, b) => String(labelOf(a)).localeCompare(String(labelOf(b))));
  if (keys.length < 2) return null;
  const all = ["", ...keys];
  const active = Math.max(0, all.indexOf(value));
  return (
    <div className="fin-cats" data-cats={id}>
      <Tabs pill active={active} onChange={(i) => onChange(all[i])} tabs={all.map((k) => ({ label: k ? labelOf(k) : "All", count: String(k ? counts.get(k) : rows.length) }))} />
    </div>
  );
}