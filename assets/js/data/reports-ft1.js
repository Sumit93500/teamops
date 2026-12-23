// data/reports-ft1.js (FT1, 2026-12-19): the reports FT1 adds to the catalog (data/reports.js appends them to its definitions), and the coverage
// table: every permission module with the reports that cover it, or the reason it has none (docs/ft1-gaps.md). The engine is reports.js's: who
// may run one (the permission, then the scope, then whether the Admin turned it off), filters, saved views and the CSV with its one audit row.
// Every report here reads through its module's own reads with the viewer, so a module's own rules hold: the helpdesk queue keeps Grievances to
// helpdesk:grievances and an anonymous requester unnamed (these reports count tickets and never name anyone), an exit plan is never shown to
// the person leaving, announcement reads are the poster's own. Counts only wherever a name would tell more than the module shows.
// It never imports data/it-desk.js or data/saved-places.js: it-desk registers a hook on deactivation when it loads, so the IT and places
// reports read their stores directly.
import { load } from "../core/storage.js";
import { getAllUsers, getUser, getAllDepartments } from "./store.js";
import { ROLES, ROLE_KEYS, overridesOf } from "../config/roles.js";
import { todayLocal, localDay, allDelegations, delegationState, KIND_WORDS } from "./approvers.js";
import { dayNumber, isValidDate, getAllHolidays } from "./holidays.js";
import { exitRequests, exitPlans, getInterview, EXIT_STATUS, PLAN_STATUS } from "./exits.js";
import { noticeOf } from "./exit-notice.js";
import { recoveryRowsAll, RECOVERY_STATE } from "./exit-recovery.js";
import { onboardingPlans } from "./onboarding.js";
import { queueTickets, HELPDESK_CATEGORIES, SALARY_CATEGORY, SALARY_REASONS } from "./helpdesk.js";
import { connectedApps, APP_STATE } from "./integrations.js";
import { listCards } from "./master-data.js";
import { declarationStatus } from "./pay-structure.js";
import { listAssets, vendorsFor, maintenanceList } from "./asset-register.js";
import { stockItems } from "./stock-ledger.js";
import { allAnnouncements, readCountOf } from "./announcements.js";
import { getShifts } from "./shifts-store.js";
import { peopleOnShift } from "./shift-assignments.js";
import { allLocationChanges } from "./locations-store.js";
import { accountOf } from "./credentials.js";
import { visitsVisibleTo } from "./visits.js";
import { readItBox } from "./it-store.js";
import { TYPES as IT_TYPES, OPEN_STATUSES as IT_OPEN } from "./it-rules.js";
import { historyFor } from "./import-history.js";
import { workTasksFor } from "./tasks-store.js";

export const FT1_GROUPS = ["Assets and IT", "Admin"];
const col = (key, label, type = "text") => ({ key, label, type });
const sel = (key, label, options) => ({ key, label, type: "select", options });
const dateFilters = [{ key: "from", label: "From", type: "date" }, { key: "to", label: "To", type: "date" }];
const deptName = (code) => getAllDepartments().find((d) => d.code === code)?.name ?? code ?? "";
const nameOf = (id) => getUser(id)?.name ?? id ?? "";
const words = (s) => String(s ?? "").replace(/-/g, " ").replace(/^./, (c) => c.toUpperCase());
const tally = (list, keyOf) => { const m = new Map(); for (const x of list) { const k = keyOf(x); m.set(k, (m.get(k) ?? 0) + 1); } return m; };
const byText = (k) => (a, b) => String(a[k]).localeCompare(String(b[k]));
const daysBetween = (a, b) => dayNumber(b) - dayNumber(a);
const LIVE_EXIT = ["waiting-manager", "waiting-hr", "approved"];
const taxYearOf = (d) => { const y = Number(d.slice(0, 4)), m = Number(d.slice(5, 7)), s = m >= 4 ? y : y - 1; return `${s}-${String((s + 1) % 100).padStart(2, "0")}`; };
const prevTaxYear = (t) => { const s = Number(t.slice(0, 4)) - 1; return `${s}-${String((s + 1) % 100).padStart(2, "0")}`; };

export const FT1_DEFS = [
  // ---------- exit and onboarding ----------
  { id: "exit-pipeline", title: "Exit pipeline", group: "People", permission: "exit:manage", about: "Every live resignation: its stage, the last working day, the days left and any notice shortfall, waived or bought out.",
    columns: [col("person", "Person"), col("department", "Department"), col("stage", "Stage"), col("appliedOn", "Resigned on", "date"), col("lastDay", "Last working day", "date"),
      col("noticeDays", "Notice days", "number"), col("daysLeft", "Days left", "number"), col("short", "Days short", "number"), col("notice", "Notice")],
    filters: [sel("stage", "Stage", [{ value: "", label: "Live resignations" }, { value: "all", label: "Every resignation" }, ...Object.entries(EXIT_STATUS).map(([value, label]) => ({ value, label }))])],
    run: (f, v) => {
      const plans = new Map((exitPlans(v.id) ?? []).filter((p) => p.status !== "cancelled").map((p) => [p.requestId, p]));
      const today = todayLocal();
      return (exitRequests(v.id) ?? []).filter((r) => (f.stage === "all" ? true : f.stage ? r.status === f.stage : LIVE_EXIT.includes(r.status))).map((r) => {
        const n = noticeOf(r, today), p = plans.get(r.id), u = getUser(r.userId);
        const stage = r.status === "approved" && p ? `Approved: plan ${PLAN_STATUS[p.status].toLowerCase()}` : EXIT_STATUS[r.status] ?? r.status;
        return { person: u?.name ?? r.userId, department: deptName(u?.department), stage, appliedOn: r.appliedOn ?? "", lastDay: r.lastDay ?? "", noticeDays: n.noticeDays ?? "",
          daysLeft: n.daysLeft ?? "", short: n.short, notice: n.action ? `${n.action.label}: ${n.action.days} days` : n.short ? "Short" : "Served in full" };
      }).sort((a, b) => String(a.lastDay).localeCompare(String(b.lastDay)) || a.person.localeCompare(b.person));
    } },
  { id: "asset-recovery", title: "Asset recovery pending", group: "Assets and IT", permission: "exit:manage", about: "Assets on open exits that are not returned or waived yet: not returned, damaged or lost, with the amount to recover.",
    columns: [col("person", "Person"), col("plan", "Exit plan"), col("lastDay", "Last working day", "date"), col("tag", "Asset tag"), col("asset", "Asset"), col("state", "State"), col("amount", "To recover", "money")],
    filters: [sel("state", "State", [{ value: "", label: "Every state" }, ...["not-returned", "damaged", "lost"].map((value) => ({ value, label: RECOVERY_STATE[value] }))])],
    run: (f, v) => recoveryRowsAll().filter((r) => r.userId !== v.id && !r.settled && (!f.state || r.state === f.state))
      .map((r) => ({ person: nameOf(r.userId), plan: r.planId, lastDay: r.lastDay, tag: r.tag, asset: r.name, state: RECOVERY_STATE[r.state], amount: r.amount ?? 0 }))
      .sort((a, b) => a.lastDay.localeCompare(b.lastDay) || a.tag.localeCompare(b.tag, "en", { numeric: true })) },
  { id: "onboarding-documents", title: "Onboarding document status", group: "Documents", permission: "onboarding:manage", about: "The document tasks on each onboarding plan: how many are done, skipped, still open and overdue.",
    columns: [col("person", "Person"), col("plan", "Plan"), col("start", "Joining day", "date"), col("documents", "Document tasks", "number"), col("done", "Done", "number"), col("skipped", "Skipped", "number"), col("open", "Open", "number"), col("overdue", "Overdue", "number")],
    filters: [sel("show", "Plans", [{ value: "", label: "Open plans" }, { value: "all", label: "Every plan" }])],
    run: (f, v) => {
      const today = todayLocal();
      return (onboardingPlans(v.id) ?? []).filter((p) => f.show === "all" || p.status === "open").map((p) => {
        const docs = p.tasks.filter((t) => t.kind === "document"), n = (s) => docs.filter((t) => t.state === s).length;
        return { person: nameOf(p.userId), plan: p.templateName ?? p.id, start: p.baseDate ?? "", documents: docs.length, done: n("done"), skipped: n("skipped"), open: n("open"), overdue: docs.filter((t) => t.state === "open" && t.due < today).length };
      }).sort((a, b) => String(a.start).localeCompare(String(b.start)) || a.person.localeCompare(b.person));
    } },
  { id: "exit-documents", title: "Exit documents issued", group: "Documents", permission: "exit:manage", about: "Each exit plan's document tasks, its exit interview and the relieving and experience letters chosen and issued.",
    columns: [col("person", "Person"), col("plan", "Exit plan"), col("lastDay", "Last working day", "date"), col("status", "Plan"), col("documents", "Document tasks", "number"), col("done", "Done", "number"),
      col("interview", "Exit interview"), col("lettersChosen", "Letters chosen", "number"), col("lettersIssued", "Letters issued", "number")],
    filters: [sel("show", "Plans", [{ value: "", label: "Every plan" }, ...Object.entries(PLAN_STATUS).map(([value, label]) => ({ value, label }))])],
    run: (f, v) => (exitPlans(v.id) ?? []).filter((p) => !f.show || p.status === f.show).map((p) => {
      const docs = p.tasks.filter((t) => t.kind === "document");
      return { person: nameOf(p.userId), plan: p.id, lastDay: p.baseDate, status: PLAN_STATUS[p.status] ?? p.status, documents: docs.length, done: docs.filter((t) => t.state === "done").length,
        interview: getInterview(v.id, p.id) ? "Recorded" : "Not yet", lettersChosen: (p.letters ?? []).length, lettersIssued: (p.lettersIssued ?? []).length };
    }).sort((a, b) => b.lastDay.localeCompare(a.lastDay) || a.person.localeCompare(b.person)) },

  // ---------- the helpdesk ----------
  { id: "tickets-age-sla", title: "Tickets by category, age and SLA", group: "People", permission: "helpdesk:manage", about: "Open tickets by how long they have waited, and how many are past their due day or were resolved late. Counts only; Grievances only for those who may see them.",
    columns: [col("category", "Category"), col("open", "Open", "number"), col("age0", "0 to 2 days", "number"), col("age3", "3 to 7 days", "number"), col("age8", "Over 7 days", "number"),
      col("overdue", "Past due", "number"), col("onTime", "Resolved on time", "number"), col("late", "Resolved late", "number")],
    filters: [sel("category", "Category", [{ value: "", label: "Every category" }, ...HELPDESK_CATEGORIES.map((c) => ({ value: c, label: c }))])],
    run: (f, v) => {
      const today = todayLocal(), all = queueTickets(v.id, f.category ? { category: f.category } : {}) ?? [];
      return HELPDESK_CATEGORIES.filter((c) => !f.category || c === f.category).map((c) => {
        const list = all.filter((t) => t.category === c), open = list.filter((t) => ["open", "in-progress", "waiting"].includes(t.status)), age = (t) => daysBetween(t.createdOn, today);
        const done = list.filter((t) => ["resolved", "closed"].includes(t.status) && t.resolvedOn);
        return { category: c, open: open.length, age0: open.filter((t) => age(t) <= 2).length, age3: open.filter((t) => age(t) >= 3 && age(t) <= 7).length, age8: open.filter((t) => age(t) > 7).length,
          overdue: open.filter((t) => t.overdue).length, onTime: done.filter((t) => t.resolvedOn <= t.dueOn).length, late: done.filter((t) => t.resolvedOn > t.dueOn).length };
      }).filter((r) => f.category || r.open + r.onTime + r.late > 0);
    } },
  { id: "salary-tickets", title: "Salary tickets by sub-reason", group: "Money", permission: "helpdesk:manage", about: "Payslip and pay tickets by what is wrong: how many, open, past due and resolved. Counts only.",
    columns: [col("reason", "Sub-reason"), col("tickets", "Tickets", "number"), col("open", "Open", "number"), col("overdue", "Past due", "number"), col("resolved", "Resolved", "number")],
    filters: [],
    run: (f, v) => {
      const list = queueTickets(v.id, { category: SALARY_CATEGORY }) ?? [];
      return [...SALARY_REASONS, null].map((reason) => {
        const mine = list.filter((t) => (reason ? t.salary?.reason === reason : !t.salary?.reason));
        return { reason: reason ?? "Not given (older tickets)", tickets: mine.length, open: mine.filter((t) => ["open", "in-progress", "waiting"].includes(t.status)).length,
          overdue: mine.filter((t) => t.overdue).length, resolved: mine.filter((t) => ["resolved", "closed"].includes(t.status)).length };
      }).filter((r) => r.tickets > 0 || r.reason !== "Not given (older tickets)");
    } },

  // ---------- admin ----------
  { id: "connected-apps", title: "Connected apps status", group: "Admin", permission: "integrations:manage", about: "Each outside app: connected, not connected or needing attention, who connected it and when. Settings are never listed.",
    columns: [col("app", "App"), col("area", "Area"), col("state", "State"), col("by", "Connected by"), col("on", "Since", "date"), col("lastSync", "Last sync")],
    filters: [sel("state", "State", [{ value: "", label: "Every app" }, ...Object.entries(APP_STATE).map(([value, label]) => ({ value, label }))])],
    run: (f, v) => (connectedApps(v.id) ?? []).filter((a) => !f.state || a.state === f.state)
      .map((a) => ({ app: a.name, area: a.area, state: APP_STATE[a.state], by: a.status === "connected" ? a.byName : "", on: a.status === "connected" && a.at ? localDay(a.at) : "", lastSync: a.lastSync ? localDay(a.lastSync) : "Never (demo)" })) },
  { id: "masters-usage", title: "HR Masters usage", group: "Admin", permission: "departments:edit", about: "Each master list: how many entries it has, how many are used by records and how many are not used at all.",
    columns: [col("master", "Master"), col("group", "Group"), col("entries", "Entries", "number"), col("inUse", "In use", "number"), col("unused", "Not used", "number"), col("lastChange", "Last change", "date")],
    filters: [],
    run: (f, v) => (listCards(v.id) ?? []).map((c) => ({ master: c.label, group: c.group ?? "", entries: c.count, inUse: c.inUse, unused: Math.max(0, c.count - c.inUse), lastChange: c.lastChange ? localDay(c.lastChange) : "" })) },
  { id: "approval-delegations", title: "Approval delegations", group: "Admin", permission: "approvals:settings", about: "Who handed their approvals to whom, for which kinds and dates, and whether it is upcoming, live or ended.",
    columns: [col("from", "Handed on by"), col("to", "To"), col("kinds", "Approvals"), col("start", "From", "date"), col("end", "To date", "date"), col("state", "State")],
    filters: [sel("state", "State", [{ value: "", label: "Every delegation" }, ...["upcoming", "live", "ended"].map((value) => ({ value, label: words(value) }))])],
    run: (f) => {
      const today = todayLocal();
      return allDelegations().map((d) => ({ d, state: delegationState(d, today) })).filter((x) => !f.state || x.state === f.state)
        .map(({ d, state }) => ({ from: nameOf(d.fromId), to: nameOf(d.toId), kinds: d.kinds === "all" ? "All" : (d.kinds ?? []).map((k) => KIND_WORDS[k] ?? k).join("; "), start: d.from, end: d.to, state: words(state) }))
        .sort((a, b) => b.start.localeCompare(a.start) || a.from.localeCompare(b.from));
    } },
  { id: "people-by-role", title: "People by role", group: "Admin", permission: "roles:manage", about: "Active people in each role, and how many of them have a permission given or taken away just for them.",
    columns: [col("role", "Role"), col("people", "People", "number"), col("overrides", "With their own changes", "number")],
    filters: [],
    run: () => {
      const list = getAllUsers().filter((u) => u.status !== "inactive");
      return ROLE_KEYS.map((k) => { const mine = list.filter((u) => u.role === k); return { role: ROLES[k]?.label ?? k, people: mine.length, overrides: mine.filter((u) => { const o = overridesOf(u); return (o.grants?.length ?? 0) + (o.denies?.length ?? 0) > 0; }).length }; });
    } },
  { id: "sign-in-accounts", title: "Sign-in accounts", group: "Admin", permission: "accounts:unlock", about: "Sign-in accounts by state for each role: active, invited, locked, disabled, none yet, and those who must change their password. Counts only.",
    columns: [col("role", "Role"), col("active", "Active", "number"), col("invited", "Invited", "number"), col("locked", "Locked", "number"), col("disabled", "Disabled", "number"), col("none", "No account yet", "number"), col("mustChange", "Must change password", "number")],
    filters: [],
    run: () => {
      const list = getAllUsers().filter((u) => u.status !== "inactive").map((u) => ({ role: u.role, a: accountOf(u.id) }));
      return ROLE_KEYS.map((k) => { const mine = list.filter((x) => x.role === k), n = (s) => mine.filter((x) => x.a.status === s).length;
        return { role: ROLES[k]?.label ?? k, active: n("active"), invited: n("invited"), locked: n("locked"), disabled: n("disabled"), none: n("none"), mustChange: mine.filter((x) => x.a.mustChange).length }; });
    } },
  { id: "import-export-history", title: "Imports and exports", group: "Admin", permission: "import:history-view", about: "Every import and export in a period: which form or module, its state and how many rows. Never a file's contents.",
    columns: [col("id", "Entry"), col("on", "On", "date"), col("kind", "Kind"), col("what", "Form or module"), col("status", "State"), col("rows", "Rows", "number"), col("by", "By")],
    filters: [...dateFilters, sel("kind", "Kind", [{ value: "", label: "Imports and exports" }, { value: "import", label: "Imports" }, { value: "export", label: "Exports" }])],
    run: (f, v) => historyFor(v.id, { kind: f.kind || null, from: f.from, to: f.to }).map((e) => ({ id: e.id, on: localDay(e.at), kind: words(e.kind), what: e.form ?? e.module ?? "", status: words(e.status),
      rows: e.rows ?? e.rowsRead ?? 0, by: nameOf(e.actorId) })) },

  // ---------- money ----------
  { id: "tax-declarations", title: "Tax declarations", group: "Money", permission: "declarations:manage", about: "For a tax year, how many people in each department have no declaration, a draft, a submitted one or a locked one. Counts only.",
    columns: [col("department", "Department"), col("none", "None", "number"), col("draft", "Draft", "number"), col("submitted", "Submitted", "number"), col("locked", "Locked", "number")],
    filters: [{ key: "taxYear", label: "Tax year", type: "select", options: (() => { const t = taxYearOf(todayLocal()); return [{ value: "", label: `This tax year (${t})` }, { value: prevTaxYear(t), label: prevTaxYear(t) }]; })() }],
    run: (f) => {
      const year = f.taxYear || taxYearOf(todayLocal()), m = new Map();
      for (const u of getAllUsers().filter((x) => x.status !== "inactive")) {
        const d = deptName(u.department) || "Not set", row = m.get(d) ?? { department: d, none: 0, draft: 0, submitted: 0, locked: 0 };
        const s = declarationStatus(u.id, year).status;
        if (Object.hasOwn(row, s)) row[s] += 1;
        m.set(d, row);
      }
      return [...m.values()].sort(byText("department"));
    } },

  // ---------- assets and IT ----------
  { id: "assets-by-state", title: "Assets by state", group: "Assets and IT", permission: "assets:view-all", about: "Fixed assets in each category by state: in store, assigned, under maintenance, retired, disposed.",
    columns: [col("category", "Category"), col("state", "State"), col("count", "Assets", "number")],
    filters: [],
    run: (f, v) => { const m = tally(listAssets(v.id), (a) => `${a.category}|${a.status}`); return [...m].map(([k, count]) => { const [category, state] = k.split("|"); return { category, state: words(state), count }; }).sort((a, b) => a.category.localeCompare(b.category) || a.state.localeCompare(b.state)); } },
  { id: "vendors", title: "Vendors", group: "Assets and IT", permission: "vendors:manage", about: "Each vendor: active or not, the assets bought from them and their open maintenance jobs.",
    columns: [col("vendor", "Vendor"), col("active", "Active"), col("assets", "Assets", "number"), col("openJobs", "Open maintenance", "number")],
    filters: [],
    run: (f, v) => {
      const assets = listAssets(v.id), jobs = maintenanceList(v.id);
      return vendorsFor(v.id).map((x) => ({ vendor: x.name, active: x.active ? "Yes" : "No", assets: assets.filter((a) => a.vendorId === x.id).length, openJobs: jobs.filter((j) => j.vendorId === x.id && j.status === "open").length })).sort(byText("vendor"));
    } },
  { id: "stock-on-hand", title: "Stock on hand", group: "Assets and IT", permission: "stock:view", about: "Each stock item's quantity on hand against its reorder level.",
    columns: [col("item", "Item"), col("category", "Category"), col("unit", "Unit"), col("onHand", "On hand", "number"), col("reorderLevel", "Reorder level", "number"), col("low", "Low")],
    filters: [sel("show", "Items", [{ value: "", label: "Active items" }, { value: "low", label: "Low stock only" }, { value: "all", label: "Every item" }])],
    run: (f, v) => stockItems(v.id).filter((i) => (f.show === "all" ? true : i.active)).map((i) => ({ item: i.name, category: i.category, unit: i.unit, onHand: i.onHand, reorderLevel: i.reorderLevel, low: i.reorderLevel > 0 && i.onHand <= i.reorderLevel ? "Yes" : "No" }))
      .filter((r) => f.show !== "low" || r.low === "Yes") },
  { id: "it-requests", title: "IT requests", group: "Assets and IT", permission: "it:requests-handle", about: "IT requests by type: open, past their due time, done and cancelled. Counts only.",
    columns: [col("type", "Type"), col("open", "Open", "number"), col("overdue", "Past due", "number"), col("done", "Done", "number"), col("cancelled", "Cancelled", "number")],
    filters: dateFilters,
    run: (f) => {
      const now = Date.now(), list = (readItBox().requests ?? []).filter((r) => { const d = localDay(r.createdAt); return d >= f.from && d <= f.to; });
      return Object.keys(IT_TYPES).map((k) => { const mine = list.filter((r) => r.type === k), open = mine.filter((r) => IT_OPEN.includes(r.status));
        return { type: IT_TYPES[k].label, open: open.length, overdue: open.filter((r) => r.dueAt && Date.parse(r.dueAt) < now).length, done: mine.filter((r) => r.status === "done").length, cancelled: mine.filter((r) => r.status === "cancelled").length }; })
        .filter((r) => r.open + r.done + r.cancelled > 0);
    } },

  // ---------- attendance, leave and people ----------
  { id: "shift-coverage", title: "Shift coverage", group: "Attendance", permission: "shifts:assign", about: "How many active people are on each shift on a day.",
    columns: [col("shift", "Shift"), col("people", "People", "number")],
    filters: [{ key: "on", label: "On", type: "date" }],
    run: (f) => (isValidDate(f.on) ? getShifts({}, f.on).map((s) => ({ shift: s.name, people: peopleOnShift(s.id, f.on).length })) : []) },
  { id: "check-in-places", title: "Check-in places", group: "Attendance", permission: "places:manage", about: "Requests for temporary places, changes to saved places and home location changes, by state. Counts only.",
    columns: [col("kind", "Request"), col("state", "State"), col("count", "Requests", "number")],
    filters: [],
    run: () => {
      const sp = load("saved-places") ?? {}, rows = [];
      const add = (kind, list, stateOf) => { for (const [state, count] of tally(list, stateOf)) rows.push({ kind, state: words(state), count }); };
      add("Temporary place", (sp.places ?? []).filter((p) => p.type === "temporary"), (p) => p.state);
      add("Saved place change", sp.changes ?? [], (c) => c.status);
      add("Home location change", allLocationChanges(), (c) => c.status);
      return rows.sort((a, b) => a.kind.localeCompare(b.kind) || a.state.localeCompare(b.state));
    } },
  { id: "client-visits", title: "Client visits", group: "Attendance", permission: "visits:view-all", about: "Visits that start in a period, by state: how many, how many people and how many days.",
    columns: [col("state", "State"), col("visits", "Visits", "number"), col("people", "People", "number"), col("days", "Days", "number")],
    filters: dateFilters,
    run: (f, v) => {
      const list = visitsVisibleTo(v.id).filter((x) => x.fromDate >= f.from && x.fromDate <= f.to);
      return [...tally(list, (x) => x.status)].map(([state]) => { const mine = list.filter((x) => x.status === state);
        return { state: words(state), visits: mine.length, people: new Set(mine.map((x) => x.personId)).size, days: mine.reduce((s, x) => s + (x.dates?.length ?? 0), 0) }; }).sort(byText("state"));
    } },
  { id: "holiday-calendar", title: "Holiday calendar", group: "Leave", permission: "holidays:manage", about: "The company holidays in a year, with the day of the week each falls on.",
    columns: [col("date", "Date", "date"), col("name", "Holiday"), col("kind", "Kind"), col("weekday", "Day")],
    filters: [{ key: "year", label: "Year", type: "select", options: (() => { const y = Number(todayLocal().slice(0, 4)); return [{ value: "", label: String(y) }, { value: String(y + 1), label: String(y + 1) }, { value: String(y - 1), label: String(y - 1) }]; })() }],
    run: (f) => {
      const year = f.year || todayLocal().slice(0, 4), names = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
      return getAllHolidays().filter((h) => String(h.date).startsWith(`${year}-`)).map((h) => ({ date: h.date, name: h.name, kind: words(h.kind), weekday: names[(dayNumber(h.date) + 4) % 7] })).sort(byText("date"));
    } },
  { id: "announcement-reads", title: "Announcement reads", group: "Documents", permission: "announcements:create", about: "Your published announcements: how many of their audience have read them and, where asked, confirmed.",
    columns: [col("title", "Announcement"), col("posted", "Posted", "date"), col("read", "Read", "number"), col("confirmed", "Confirmed", "number"), col("total", "Audience", "number")],
    filters: [],
    run: (f, v) => allAnnouncements(v.id).filter((p) => p.postedBy === v.id && !p.draft).map((p) => ({ p, c: readCountOf(v.id, p.id) })).filter((x) => x.c)
      .map(({ p, c }) => ({ title: p.title, posted: p.postedAt ? localDay(p.postedAt) : "", read: c.read, confirmed: c.confirmed, total: c.total })) },
  { id: "work-tasks", title: "Work tasks", group: "People", permission: "tasks:view-all", about: "Work tasks by the assignee's department: pending, in progress, done, cancelled and overdue. Personal tasks are never counted.",
    columns: [col("department", "Department"), col("pending", "Pending", "number"), col("inProgress", "In progress", "number"), col("done", "Done", "number"), col("cancelled", "Cancelled", "number"), col("overdue", "Overdue", "number")],
    filters: [],
    run: (f, v) => {
      const m = new Map();
      for (const t of workTasksFor(v.id, { scope: "all" })) {
        const d = deptName(getUser(t.assigneeId)?.department) || "Not set", row = m.get(d) ?? { department: d, pending: 0, inProgress: 0, done: 0, cancelled: 0, overdue: 0 };
        const k = t.status === "in-progress" ? "inProgress" : t.status;
        if (Object.hasOwn(row, k)) row[k] += 1;
        if (t.overdue) row.overdue += 1;
        m.set(d, row);
      }
      return [...m.values()].sort(byText("department"));
    } },
];

// THE COVERAGE TABLE: every module in config/permissions.js, with the catalog reports over its records, or why it has none. The coverage test
// (tests/live/ft1.mjs) checks every module is here, every report named exists, and N of M with N == M over the modules without a reason.
export const REPORT_COVERAGE = {
  dashboard: { reports: ["dashboards-by-role"] },   // RT4b (was an exception: Screens built from the other modules' records; it keeps none of its own.)
  approvals: { reports: ["approval-delegations"] },
  users: { reports: ["headcount", "joiners-leavers", "job-history"] },
  pii: { reports: ["pii-access"] },   // RT4b (was an exception: A permission over fields (bank account, PAN) on the people records, not a module with records; never put in a report.)
  departments: { reports: ["masters-usage", "headcount"] },
  roles: { reports: ["people-by-role"] },
  designations: { reports: ["masters-usage"] },
  attendance: { reports: ["attendance-summary", "overtime"] },
  leave: { reports: ["leave-balances"] },
  holidays: { reports: ["holiday-calendar"] },
  payroll: { reports: ["payment-status", "bank-files", "settlements", "arrears"] },
  payslips: { reports: ["payment-status"] },
  payslip: { reports: ["payment-status"] },
  salary: { reports: ["arrears"] },
  expenses: { reports: ["expenses-by-category"] },
  tax: { reports: ["tax-declarations"] },
  inventory: { reports: ["stock-by-category", "stock-on-hand"] },   // RT4b (was an exception: The old static site's inventory pages (frozen). The app's stock and assets are reported by Stock on hand and Assets by state.)
  assets: { reports: ["assets-by-state", "asset-recovery"] },
  vendors: { reports: ["vendors"] },
  recruitment: { reports: ["hiring-funnel", "time-to-hire", "source-quality", "offer-acceptance", "open-positions"] },
  announcements: { reports: ["announcement-reads"] },
  requests: { reports: ["requests-raised"] },   // RT4b (was an exception: A person's own list of what they asked for; the requests are reported in their own modules (leave, attendance, expenses, visits).)
  workflows: { reports: ["workflow-rules"] },   // RT4b (was an exception: The approval rules themselves (settings); what they route is reported in each module and in Approval delegations.)
  delegation: { reports: ["approval-delegations"] },
  shifts: { reports: ["shift-coverage"] },
  reports: { reports: ["report-usage"] },   // RT4b (was an exception: The catalog itself.)
  audit: { reports: ["audit-by-area"] },   // RT4b (was an exception: The audit log page is its own filtered list with its own export.)
  settings: { reports: ["settings-changes"] },   // RT4b (was an exception: Settings, not records.)
  backup: { reports: ["backup-contents"] },   // RT4b (was an exception: Backups are files kept outside the records; there is nothing to total.)
  profile: { reports: ["profile-completeness"] },   // RT4b (was an exception: A person's own profile edits; never reported over others.)
  password: { reports: ["password-activity"] },   // RT4b (was an exception: A person's own password; never reported (Sign-in accounts counts account states only).)
  sessions: { reports: ["sign-in-activity"] },   // RT4b (was an exception: A person's own signed-in sessions; never reported over others.)
  notifications: { reports: ["settings-changes"] },   // RT4b (was an exception: A person's own notification choices; never reported over others.)
  offices: { reports: ["headcount"] },
  company: { reports: ["settings-changes"] },   // RT4b (was an exception: One company profile record.)
  locations: { reports: ["check-in-places"] },
  devices: { reports: ["device-registrations"] },   // RT4b (was an exception: Registered devices are security data kept per person; resets are in the audit log.)
  "payroll-rules": { reports: ["statutory-rates"] },   // RT4b (was an exception: The dated statutory rates, shown in full on their own page.)
  "leave-policy": { reports: ["leave-entitlements"] },   // RT4b (was an exception: The leave policy settings; what they give is in Leave balances.)
  declarations: { reports: ["tax-declarations"] },
  accounts: { reports: ["sign-in-accounts"] },
  overtime: { reports: ["overtime"] },
  visits: { reports: ["client-visits"] },
  files: { reports: ["file-activity"] },   // RT4b (was an exception: Stored files belong to other records (expense claims, documents) and are never listed on their own.)
  stock: { reports: ["stock-on-hand"] },
  depreciation: { reports: ["depreciation-defaults"] },   // RT4b (was an exception: The category defaults (settings); an asset's values are on its own page for assets:view-values.)
  it: { reports: ["it-requests"] },
  import: { reports: ["import-export-history"] },
  export: { reports: ["import-export-history"] },
  tasks: { reports: ["work-tasks"] },
  places: { reports: ["check-in-places"] },
  travel: { reports: ["trips-over"] },
  advances: { reports: ["trips-over"] },
  pettycash: { reports: ["petty-cash-funds"] },
  budgets: { reports: ["trips-over"] },
  employment: { reports: ["job-history"] },
  letters: { reports: ["letters-issued", "exit-documents"] },
  reminders: { reports: ["settings-changes"] },   // RT4b (was an exception: Reminder rules and people's own reminders; nothing to total.)
  onboarding: { reports: ["onboarding-documents"] },
  exit: { reports: ["exit-pipeline", "asset-recovery", "exit-documents"] },
  documents: { reports: ["policy-acknowledgements"] },
  helpdesk: { reports: ["helpdesk-summary", "tickets-age-sla", "salary-tickets"] },
  learning: { reports: ["training-status"] },
  performance: { reports: ["goal-progress", "self-review-completion", "oneonone-cadence", "rating-distribution", "review-completion", "status-360", "appeals", "improvement-plans"] },
  engagement: { reports: ["survey-participation", "engagement-results"] },
  integrations: { reports: ["connected-apps"] },
  policies: { reports: ["policy-ack-status", "policy-versions"] },   // PL1 (data/reports-pl1.js)
};