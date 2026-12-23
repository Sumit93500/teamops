// data/reports-rt4b.js (RT4b, 2026-12-23): the reports that close the last REPORT_COVERAGE exceptions (data/reports-ft1.js), so every module
// has at least one report (data/reports.js appends them to its definitions). Each is counts or settings only, for a permission that already
// exists, and reads through its module's own reads with the viewer where the module has them: the audit log's rows are auditRows(viewer)
// (its own rules on who sees what); a module's settings are its own read (workflowTable, depreciationDefaults, leavePolicy, allRules).
// Never a person's name where a count is enough, never a password, a token, a device id, a bank account or a PAN.
import { getAllUsers, getAllDepartments } from "./store.js";
import { ROLES, ROLE_KEYS, hasPermission } from "../config/roles.js";
import { allEvents, AUDIT_LABEL } from "./audit-trail.js";
import { auditRows, areaOf, AREAS } from "./audit-log.js";
import { stockItems } from "./stock-ledger.js";
import { workflowTable } from "./workflow-settings.js";
import { depreciationDefaults } from "./asset-register.js";
import { ASSET_CATEGORIES } from "./asset-rules.js";
import { leavePolicy, LEAVE_BANDS, BAND_LABEL, POLICY_TYPES } from "./leave-policy.js";
import { allRules, ruleStatus } from "./pay-rules.js";
import { devicesFor } from "./devices-store.js";
import { localDay } from "./approvers.js";

const col = (key, label, type = "text") => ({ key, label, type });
const dateFilters = [{ key: "from", label: "From", type: "date" }, { key: "to", label: "To", type: "date" }];
const yes = (b) => (b ? "Yes" : "No");
const words = (s) => String(s ?? "").replace(/[-_.]/g, " ").replace(/^./, (c) => c.toUpperCase());
const deptName = (code) => getAllDepartments().find((d) => d.code === code)?.name ?? code ?? "";
const activeUsers = () => getAllUsers().filter((u) => u.status !== "inactive");
const inRange = (f) => (e) => { const d = localDay(e.at); return (!f.from || d >= f.from) && (!f.to || d <= f.to); };
const monthOf = (e) => localDay(e.at).slice(0, 7);
const monthWords = (ym) => { const [y, m] = ym.split("-").map(Number); return `${["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"][m - 1]} ${y}`; };
// counts of event kinds per month, newest month first: [{ month, <key>: n }]
function byMonth(events, columns) {
  const months = [...new Set(events.map(monthOf))].sort().reverse();
  return months.map((m) => ({ month: monthWords(m), ...Object.fromEntries(columns.map(([k, kinds]) => [k, events.filter((e) => monthOf(e) === m && kinds.includes(e.kind)).length])) }));
}
const LANDING_WORDS = { "dashboard/admin.html": "Admin dashboard", "dashboard/hr.html": "HR dashboard", "dashboard/finance.html": "Finance dashboard", "dashboard/employee.html": "Employee dashboard" };
// the kinds that record a change to a setting or a rule (the Admin's, a module's or a person's own choices)
const SETTING_KIND = /-(settings?|rules|prefs|policy|sla)-changed$|^workflow-(changed|reset)$|^(depreciation|nova-voice)-changed$/;
const REQUEST_KIND = /-requested$|^helpdesk-ticket-raised$|^it-request-created$|^exit-requested$|^mileage-claimed$|^petty-voucher$/;
const PASSWORD = [["set", ["password-set", "link-used"]], ["changed", ["password-changed"]], ["issued", ["reset-issued"]], ["used", ["reset-used"]], ["temp", ["temp-issued"]]];
const SIGNIN = [["signins", ["signin"]], ["failed", ["signin-failed"]], ["locked", ["locked"]], ["unlocked", ["unlocked"]], ["disabled", ["disabled"]]];
const FILES = [["added", ["file-added"]], ["viewed", ["file-viewed"]], ["replaced", ["file-replaced"]], ["removed", ["file-removed"]], ["purged", ["file-purged"]]];

export const RT4B_DEFS = [
  { id: "dashboards-by-role", title: "Dashboards by role", group: "Admin", permission: "roles:manage",
    about: "Each role: how many people hold it, the dashboard they land on and whether it shows the finance numbers. Counts only.",
    columns: [col("role", "Role"), col("people", "People", "number"), col("home", "Lands on"), col("finance", "Finance numbers")], filters: [],
    run: () => ROLE_KEYS.map((k) => ({ role: ROLES[k].label, people: activeUsers().filter((u) => u.role === k).length, home: LANDING_WORDS[ROLES[k].landing] ?? words(ROLES[k].landing),
      finance: yes(ROLES[k].permissions.includes("dashboard:finance")) })) },
  { id: "pii-access", title: "Who may see bank and PAN", group: "Admin", permission: "roles:manage",
    about: "Each role: whether it shows bank accounts and PAN in full, and how many people may (the role or a change made for one person). Counts only; the numbers themselves are never listed.",
    columns: [col("role", "Role"), col("people", "People", "number"), col("byRole", "Role shows them"), col("may", "People who may see them", "number")], filters: [],
    run: () => ROLE_KEYS.map((k) => { const list = activeUsers().filter((u) => u.role === k);
      return { role: ROLES[k].label, people: list.length, byRole: yes(ROLES[k].permissions.includes("pii:view")), may: list.filter((u) => hasPermission(u, "pii:view")).length }; }) },
  { id: "stock-by-category", title: "Stock by category", group: "Assets and IT", permission: "stock:view",
    about: "Stock items by category: how many items, the units on hand and how many are at or below their reorder level.",
    columns: [col("category", "Category"), col("items", "Items", "number"), col("onHand", "Units on hand", "number"), col("low", "At or below reorder level", "number")], filters: [],
    run: (f, v) => { const list = stockItems(v.id).filter((i) => i.active !== false); const cats = [...new Set(list.map((i) => i.category))].sort();
      return cats.map((c) => { const mine = list.filter((i) => i.category === c);
        return { category: words(c), items: mine.length, onHand: mine.reduce((s, i) => s + (Number(i.onHand) || 0), 0), low: mine.filter((i) => Number.isFinite(i.reorderLevel) && i.onHand <= i.reorderLevel).length }; }); } },
  { id: "requests-raised", title: "Requests raised by kind", group: "People", permission: "audit:view",
    about: "How many requests of each kind were raised in the period, from the audit log as you may see it. Counts only.",
    columns: [col("kind", "Request"), col("area", "Area"), col("count", "Raised", "number"), col("people", "People who raised them", "number")], filters: dateFilters,
    run: (f, v) => { const r = auditRows(v.id, { from: f.from, to: f.to, kind: "" }); if (!r.ok) return [];
      const list = r.rows.filter((x) => REQUEST_KIND.test(x.kind)); const kinds = [...new Set(list.map((x) => x.kind))];
      return kinds.map((k) => { const mine = list.filter((x) => x.kind === k); return { kind: AUDIT_LABEL[k] ?? words(k), area: areaOf(k), count: mine.length, people: new Set(mine.map((x) => x.actorId ?? x.userId).filter(Boolean)).size }; })
        .sort((a, b) => b.count - a.count || a.kind.localeCompare(b.kind)); } },
  { id: "workflow-rules", title: "Approval workflow rules", group: "Admin", permission: "settings:edit",
    about: "Each kind of request: the working days to answer, whether it can be handed on, whether a rejection needs a comment, and whether it differs from the default.",
    columns: [col("kind", "Request"), col("days", "Working days to answer", "number"), col("handOn", "Can be handed on"), col("comment", "Comment when rejecting"), col("changed", "Changed from the default"), col("on", "Last changed", "date")], filters: [],
    run: (f, v) => (workflowTable(v.id) ?? []).map((w) => ({ kind: w.name, days: w.rules.slaDays ?? "", handOn: yes(w.rules.delegation), comment: yes(w.rules.rejectNeedsComment), changed: yes(!w.isDefault),
      on: w.history[0]?.at ? localDay(w.history[0].at) : "" })) },
  { id: "report-usage", title: "Report and table exports", group: "Admin", permission: "reports:export",
    about: "How often each report or table was exported in the period, and when last. Counts only: an export's audit row never holds its data.",
    columns: [col("what", "Report or table"), col("count", "Exports", "number"), col("last", "Last exported", "date")], filters: dateFilters,
    run: (f) => { const list = allEvents().filter(inRange(f)).filter((e) => e.kind === "report-exported" || e.kind === "export-created");
      const name = (e) => (e.kind === "report-exported" ? /^report ([\w-]+):/.exec(e.detail)?.[1] : /^([\w-]+):/.exec(e.detail)?.[1]) ?? "unknown";
      const m = new Map(); for (const e of list) { const k = name(e), d = localDay(e.at), x = m.get(k) ?? { what: k, count: 0, last: "" }; x.count += 1; if (d > x.last) x.last = d; m.set(k, x); }
      return [...m.values()].sort((a, b) => b.count - a.count || a.what.localeCompare(b.what)); } },
  { id: "audit-by-area", title: "Audit log by area", group: "Admin", permission: "audit:view",
    about: "The audit log as you may see it, area by area: how many entries, about how many people, by how many people.",
    columns: [col("area", "Area"), col("events", "Entries", "number"), col("about", "People it concerns", "number"), col("by", "Done by", "number")], filters: dateFilters,
    run: (f, v) => { const r = auditRows(v.id, { from: f.from, to: f.to, kind: "" }); if (!r.ok) return [];
      return AREAS.map((a) => { const mine = r.rows.filter((x) => x.area === a); return { area: a, events: mine.length, about: new Set(mine.map((x) => x.userId).filter(Boolean)).size, by: new Set(mine.map((x) => x.actorId).filter(Boolean)).size }; })
        .filter((x) => x.events > 0); } },
  { id: "settings-changes", title: "Settings and rules changed", group: "Admin", permission: "settings:edit",
    about: "Every kind of change to a setting or a rule (the company's, a module's, a person's own choices) in the period: how many times and when last.",
    columns: [col("change", "Change"), col("area", "Area"), col("count", "Times", "number"), col("last", "Last changed", "date")], filters: dateFilters,
    run: (f) => { const list = allEvents().filter(inRange(f)).filter((e) => SETTING_KIND.test(e.kind)); const kinds = [...new Set(list.map((e) => e.kind))];
      return kinds.map((k) => { const mine = list.filter((e) => e.kind === k); return { change: AUDIT_LABEL[k] ?? words(k), area: areaOf(k), count: mine.length, last: mine.map((e) => localDay(e.at)).sort().at(-1) ?? "" }; })
        .sort((a, b) => b.last.localeCompare(a.last) || a.change.localeCompare(b.change)); } },
  { id: "backup-contents", title: "What a backup holds", group: "Admin", permission: "backup:manage",
    about: "The kept records a backup of this browser would hold, store by store: how many and how big. Sizes only, never the records.",
    columns: [col("store", "Store"), col("keys", "Kept items", "number"), col("size", "Size (KB)", "number")], filters: [],
    run: () => { const ls = globalThis.localStorage; if (!ls) return []; const m = new Map();
      for (let i = 0; i < ls.length; i += 1) { const k = ls.key(i); if (!k || !k.startsWith("officeos:")) continue; const store = k.slice(9).split(":")[0]; const x = m.get(store) ?? { store, keys: 0, size: 0 };
        x.keys += 1; x.size += ((ls.getItem(k) ?? "").length + k.length) * 2; m.set(store, x); }
      return [...m.values()].map((x) => ({ ...x, store: words(x.store), size: Math.round(x.size / 102.4) / 10 })).sort((a, b) => b.size - a.size); } },
  { id: "profile-completeness", title: "Profile completeness", group: "People", permission: "users:view",
    about: "Department by department: how many people have a phone, an emergency contact, an address and a date of joining on file. Counts only.",
    columns: [col("department", "Department"), col("people", "People", "number"), col("phone", "Phone", "number"), col("emergency", "Emergency contact", "number"), col("address", "Address", "number"), col("joined", "Date of joining", "number")], filters: [],
    run: () => { const list = activeUsers(); const depts = [...new Set(list.map((u) => u.department))].sort();
      return depts.map((d) => { const mine = list.filter((u) => u.department === d), n = (k) => mine.filter((u) => String(u[k] ?? "").trim() !== "").length;
        return { department: deptName(d), people: mine.length, phone: n("phone"), emergency: n("emergencyContactName"), address: n("address"), joined: n("dateOfJoining") }; }); } },
  { id: "password-activity", title: "Password activity by month", group: "Admin", permission: "accounts:reset",
    about: "Month by month: passwords set, changed, reset links issued and used, temporary passwords issued. Counts only; never a password.",
    columns: [col("month", "Month"), col("set", "Set", "number"), col("changed", "Changed", "number"), col("issued", "Reset links issued", "number"), col("used", "Reset links used", "number"), col("temp", "Temporary passwords", "number")], filters: dateFilters,
    run: (f) => byMonth(allEvents().filter(inRange(f)).filter((e) => PASSWORD.some(([, k]) => k.includes(e.kind))), PASSWORD) },
  { id: "sign-in-activity", title: "Sign-in activity by month", group: "Admin", permission: "accounts:reset",
    about: "Month by month: sign-ins, failed sign-ins, accounts locked, unlocked and turned off. Counts only.",
    columns: [col("month", "Month"), col("signins", "Sign-ins", "number"), col("failed", "Failed sign-ins", "number"), col("locked", "Locked", "number"), col("unlocked", "Unlocked", "number"), col("disabled", "Turned off", "number")], filters: dateFilters,
    run: (f) => byMonth(allEvents().filter(inRange(f)).filter((e) => SIGNIN.some(([, k]) => k.includes(e.kind))), SIGNIN) },
  { id: "device-registrations", title: "Devices registered by role", group: "Admin", permission: "devices:reset",
    about: "Role by role: how many people have a device registered and how many are at the limit of two. Counts only; never a device.",
    columns: [col("role", "Role"), col("people", "People", "number"), col("withDevice", "With a device", "number"), col("atLimit", "At the limit", "number")], filters: [],
    run: (f, v) => ROLE_KEYS.map((k) => { const list = activeUsers().filter((u) => u.role === k), n = (u) => (devicesFor(v.id, u.id).records ?? []).length;
      return { role: ROLES[k].label, people: list.length, withDevice: list.filter((u) => n(u) > 0).length, atLimit: list.filter((u) => n(u) >= 2).length }; }) },
  { id: "statutory-rates", title: "Statutory pay rates", group: "Money", permission: "payroll-rules:verify",
    about: "Every dated statutory rule: where it applies, from when, the employee's and the employer's share, and whether it has been verified.",
    columns: [col("rule", "Rule"), col("scope", "Applies in"), col("from", "In force from", "date"), col("employee", "Employee share (%)", "number"), col("employer", "Employer share (%)", "number"), col("status", "Status")], filters: [],
    run: () => allRules().map((r) => ({ rule: words(r.key), scope: r.scope === "all" ? "All of India" : r.scope, from: r.effectiveFrom, employee: r.employeeRate == null ? "" : Math.round(r.employeeRate * 10000) / 100,
      employer: r.employerRate == null ? "" : Math.round(r.employerRate * 10000) / 100, status: words(ruleStatus(r)) })) },
  { id: "leave-entitlements", title: "Leave entitlements", group: "Leave", permission: "leave-policy:edit",
    about: "What each leave type gives, band by band: how it builds up, how many days, the carry-forward limit and what is paid out above.",
    columns: [col("band", "Band"), col("type", "Leave type"), col("accrual", "How it builds up"), col("amount", "Days", "number"), col("carry", "Carry forward up to", "number"), col("encash", "Paid out above", "number")], filters: [],
    run: () => { const p = leavePolicy(), HOW = { perMonth: "Each month", perYear: "Each year", per20Days: "1 day per 20 days worked", perMonthReset: "Each month, not carried", none: "None", unlimited: "Unlimited" };
      return LEAVE_BANDS.flatMap((b) => POLICY_TYPES.map((t) => { const x = p[b][t] ?? {};
        return { band: BAND_LABEL[b], type: words(t), accrual: HOW[x.accrual] ?? words(x.accrual), amount: x.amount ?? "", carry: x.carryForwardMax ?? "", encash: x.encashAbove ?? "" }; })); } },
  { id: "file-activity", title: "Stored files by month", group: "Documents", permission: "files:manage-documents",
    about: "Month by month: files added, opened, replaced, removed and deleted for good. Counts only; never a file or its name.",
    columns: [col("month", "Month"), col("added", "Added", "number"), col("viewed", "Opened", "number"), col("replaced", "Replaced", "number"), col("removed", "Removed", "number"), col("purged", "Deleted for good", "number")], filters: dateFilters,
    run: (f) => byMonth(allEvents().filter(inRange(f)).filter((e) => FILES.some(([, k]) => k.includes(e.kind))), FILES) },
  { id: "depreciation-defaults", title: "Depreciation defaults", group: "Assets and IT", permission: "depreciation:configure",
    about: "Each asset category's default method, useful life, written-down rate and salvage share.",
    columns: [col("category", "Category"), col("method", "Method"), col("life", "Useful life (years)", "number"), col("wdv", "Written-down rate (%)", "number"), col("salvage", "Salvage (%)", "number")], filters: [],
    run: (f, v) => { const d = depreciationDefaults(v.id) ?? {}; const M = { slm: "Straight line", wdv: "Written-down value" };
      return Object.entries(d).map(([k, x]) => ({ category: ASSET_CATEGORIES[k]?.label ?? words(k), method: M[x.method] ?? words(x.method), life: x.usefulLifeYears ?? "", wdv: x.wdvRatePercent ?? "", salvage: x.salvagePercent ?? "" })); } },
];