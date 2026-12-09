import { Readable } from "node:stream";
import { writeAudit } from "./audit.js";
import { decryptSecret, resolveEncryptionKey } from "./crypto.js";
import { officeNow } from "./geo.js";
import { protectCell } from "./csv.js";
import { writeXlsx } from "./xlsx.js";
import { can } from "./rbac.js";

export const EXPORT_MAX_ROWS = 50_000;
export const EXPORT_BATCH_SIZE = 1_000;

export const EXPORT_KIND_PERMS = Object.freeze({
  employees: { permission: "export:employees", label: "Employees" },
  "employees-pay": { permission: "export:employees-pay", label: "Employees pay" },
  leave: { permission: "export:leave", label: "Leave" },
  attendance: { permission: "export:attendance", label: "Attendance" },
  expenses: { permission: "export:expenses", label: "Expenses" },
  tasks: { permission: "export:tasks", label: "Work tasks" },
  assets: { permission: "assets:view-all", extraPermissions: ["assets:view-own"], label: "Assets" },
  licences: { permission: "it:licences-view-costs", extraPermissions: ["it:licences-manage", "it:licences-view"], label: "Licences" },
  stock: { permission: "stock:view", label: "Stock" },
  pettycash: { permission: "pettycash:view", label: "Petty cash" },
});

const fail = (error, field = null, httpStatus = 400, code = null) => ({
  ok: false,
  error,
  field,
  httpStatus,
  ...(code ? { code } : {}),
});

const paiseToRupees2 = (paise) => (paise === null || paise === undefined ? "" : (Number(paise) / 100).toFixed(2));
const last4 = (v) => String(v ?? "").replace(/\s/g, "").slice(-4);
const maskGeneric = (v) => (v ? `•••• ${last4(v)}` : "");
const maskPan = (v) => (v ? `••••••${last4(v)}` : "");
const csvQuote = (s) => (/[",\r\n]/.test(s) || /^\s|\s$/.test(s) ? `"${s.replace(/"/g, '""')}"` : s);
const formatCsvRow = (cells) => cells.map((c) => csvQuote(protectCell(c))).join(",") + "\r\n";

// Builds SQL WHERE clauses, parameter list, keyset predicate & order-by cleanly in SQL so no full-table load happens in JS.
function buildWhere(clauses) {
  const active = clauses.filter(Boolean);
  return active.length ? `WHERE ${active.join(" AND ")}` : "";
}

function buildEmployeesSpec({ viewerId, viewerPerms, filters, includeSensitive, encryptionKey }) {
  const canPeople = can(viewerPerms, "users:view");
  const canFinance = can(viewerPerms, "salary:edit");
  const canPii = can(viewerPerms, "pii:view");
  if (includeSensitive && !canPii) {
    return fail("You don't have permission to export full PII numbers.", "includeSensitive", 403, "sensitive");
  }

  const params = [];
  const p = (v) => `$${params.push(v)}`;
  const where = [];
  if (!canPeople) {
    const pv = p(viewerId);
    where.push(`(u.id = ${pv} OR u.reporting_manager_id = ${pv})`);
  }
  if (filters.department) where.push(`u.department = ${p(filters.department)}`);
  if (filters.status) where.push(`u.status = ${p(filters.status)}`);
  if (filters.q) {
    const pattern = `%${String(filters.q).trim().toLowerCase()}%`;
    const pq = p(pattern);
    where.push(`LOWER(COALESCE(u.id,'') || ' ' || COALESCE(u.name,'') || ' ' || COALESCE(u.email,'') || ' ' || COALESCE(u.employee_code,'')) LIKE ${pq}`);
  }

  const headers = ["Employee ID", "Employee code", "Full name", "Work email", "Department", "Designation", "Status", "Joining date (YYYY-MM-DD)"];
  if (canPeople || canFinance) headers.push("Bank account", "IFSC", "Bank name", "PAN");
  if (canPeople) headers.push("Aadhaar");

  const fromSql = `FROM users u LEFT JOIN employee_profiles ep ON ep.user_id = u.id`;
  const selectSql = `SELECT u.id, u.employee_code, u.name, u.email, u.department, u.designation, u.status, u.joining_date,
    ep.bank_account_enc, ep.ifsc, ep.bank_name, ep.pan_enc, ep.aadhaar_enc`;

  return {
    ok: true,
    headers,
    capSql: `SELECT 1 ${fromSql} ${buildWhere(where)}`,
    capParams: [...params],
    batchQuery: (cursor, batchSize) => {
      const bp = [...params];
      const bw = [...where];
      if (cursor) bw.push(`u.id > $${bp.push(cursor.id)}`);
      const lim = `$${bp.push(batchSize)}`;
      return { sql: `${selectSql} ${fromSql} ${buildWhere(bw)} ORDER BY u.id ASC LIMIT ${lim}`, params: bp };
    },
    cursorOf: (r) => ({ id: r.id }),
    formatRow: (u) => {
      const base = [u.id, u.employee_code ?? "", u.name, u.email, u.department, u.designation, u.status, u.joining_date ?? ""];
      if (canPeople || canFinance) {
        const bank = u.bank_account_enc ? decryptSecret(u.bank_account_enc, encryptionKey) ?? "" : "";
        const pan = u.pan_enc ? decryptSecret(u.pan_enc, encryptionKey) ?? "" : "";
        base.push(includeSensitive && canPii ? bank : maskGeneric(bank), u.ifsc ?? "", u.bank_name ?? "", includeSensitive && canPii ? pan : maskPan(pan));
      }
      if (canPeople) {
        const aadhaar = u.aadhaar_enc ? decryptSecret(u.aadhaar_enc, encryptionKey) ?? "" : "";
        base.push(includeSensitive && canPii ? aadhaar : maskGeneric(aadhaar));
      }
      return base;
    },
  };
}

function buildEmployeesPaySpec({ viewerId, viewerPerms, filters, includeSensitive, encryptionKey }) {
  const canAll = can(viewerPerms, "users:view") || can(viewerPerms, "salary:edit");
  const canPii = can(viewerPerms, "pii:view");
  if (includeSensitive && !canPii) {
    return fail("You don't have permission to export full PII numbers.", "includeSensitive", 403, "sensitive");
  }

  const params = [];
  const p = (v) => `$${params.push(v)}`;
  const where = [];
  if (!canAll) {
    const pv = p(viewerId);
    where.push(`(u.id = ${pv} OR u.reporting_manager_id = ${pv})`);
  }
  if (filters.department) where.push(`u.department = ${p(filters.department)}`);
  if (filters.status) where.push(`u.status = ${p(filters.status)}`);

  const headers = ["Employee ID", "Name", "Department", "Status", "Bank account", "IFSC", "Bank name", "Branch", "Account holder", "PAN", "UAN", "ESI"];
  const fromSql = `FROM users u LEFT JOIN employee_profiles ep ON ep.user_id = u.id`;
  const selectSql = `SELECT u.id, u.name, u.department, u.status, ep.bank_account_enc, ep.ifsc, ep.bank_name, ep.branch, ep.account_holder, ep.pan_enc, ep.uan_enc, ep.esi_enc`;

  return {
    ok: true,
    headers,
    capSql: `SELECT 1 ${fromSql} ${buildWhere(where)}`,
    capParams: [...params],
    batchQuery: (cursor, batchSize) => {
      const bp = [...params];
      const bw = [...where];
      if (cursor) bw.push(`u.id > $${bp.push(cursor.id)}`);
      const lim = `$${bp.push(batchSize)}`;
      return { sql: `${selectSql} ${fromSql} ${buildWhere(bw)} ORDER BY u.id ASC LIMIT ${lim}`, params: bp };
    },
    cursorOf: (r) => ({ id: r.id }),
    formatRow: (u) => {
      const dec = (col) => (u[col] ? decryptSecret(u[col], encryptionKey) ?? "" : "");
      const bank = dec("bank_account_enc");
      const pan = dec("pan_enc");
      const uan = dec("uan_enc");
      const esi = dec("esi_enc");
      return [
        u.id,
        u.name,
        u.department,
        u.status,
        includeSensitive && canPii ? bank : maskGeneric(bank),
        u.ifsc ?? "",
        u.bank_name ?? "",
        u.branch ?? "",
        u.account_holder ?? "",
        includeSensitive && canPii ? pan : maskPan(pan),
        includeSensitive && canPii ? uan : maskGeneric(uan),
        includeSensitive && canPii ? esi : maskGeneric(esi),
      ];
    },
  };
}

function buildLeaveSpec({ viewerId, viewerPerms, filters }) {
  const canAll = can(viewerPerms, "leave:approve") || can(viewerPerms, "users:view");
  const params = [];
  const p = (v) => `$${params.push(v)}`;
  const where = [];
  if (!canAll) {
    const pv = p(viewerId);
    where.push(`(lr.user_id = ${pv} OR lr.manager_id = ${pv} OR u.reporting_manager_id = ${pv})`);
  }
  if (filters.status) where.push(`lr.status = ${p(filters.status)}`);
  if (filters.userId) where.push(`lr.user_id = ${p(filters.userId)}`);
  if (filters.type) where.push(`lr.leave_type = ${p(filters.type)}`);
  if (filters.from) where.push(`lr.to_date >= ${p(filters.from)}`);
  if (filters.to) where.push(`lr.from_date <= ${p(filters.to)}`);

  const headers = ["Request ID", "Employee ID", "Employee", "Department", "Leave type", "From (YYYY-MM-DD)", "To (YYYY-MM-DD)", "Duration", "Days", "Status", "Applied on (YYYY-MM-DD)", "Reason"];
  const fromSql = `FROM leave_requests lr LEFT JOIN users u ON u.id = lr.user_id`;
  const selectSql = `SELECT lr.*, u.name AS user_name, u.department AS user_department`;

  return {
    ok: true,
    headers,
    capSql: `SELECT 1 ${fromSql} ${buildWhere(where)}`,
    capParams: [...params],
    batchQuery: (cursor, batchSize) => {
      const bp = [...params];
      const bw = [...where];
      if (cursor) {
        const pd = `$${bp.push(cursor.from_date)}`;
        const pi = `$${bp.push(cursor.id)}`;
        bw.push(`(lr.from_date, lr.id) < (${pd}, ${pi})`);
      }
      const lim = `$${bp.push(batchSize)}`;
      return { sql: `${selectSql} ${fromSql} ${buildWhere(bw)} ORDER BY lr.from_date DESC, lr.id DESC LIMIT ${lim}`, params: bp };
    },
    cursorOf: (r) => ({ from_date: r.from_date, id: r.id }),
    formatRow: (r) => [
      r.id,
      r.user_id,
      r.user_name ?? r.user_id,
      r.user_department ?? "",
      r.leave_type,
      r.from_date,
      r.to_date,
      r.duration,
      String(r.days),
      r.status,
      r.applied_on ?? "",
      r.reason ?? "",
    ],
  };
}

function buildAttendanceSpec({ viewerId, viewerPerms, filters }) {
  const canAll = can(viewerPerms, "attendance:view-all") || can(viewerPerms, "attendance:approve");
  const params = [];
  const p = (v) => `$${params.push(v)}`;
  const where = [];
  if (!canAll) {
    const pv = p(viewerId);
    where.push(`(ad.user_id = ${pv} OR u.reporting_manager_id = ${pv})`);
  }
  if (filters.userId) where.push(`ad.user_id = ${p(filters.userId)}`);
  if (filters.from) where.push(`ad.work_date >= ${p(filters.from)}`);
  if (filters.to) where.push(`ad.work_date <= ${p(filters.to)}`);

  const headers = ["Employee ID", "Employee", "Department", "Date (YYYY-MM-DD)", "First check-in", "Last check-out", "Hours worked", "Minutes late", "Minutes early"];
  const fromSql = `FROM attendance_days ad LEFT JOIN users u ON u.id = ad.user_id`;
  const selectSql = `SELECT ad.user_id, ad.work_date, ad.first_in, ad.last_out, ad.worked_minutes, ad.late_minutes, ad.early_minutes, u.name AS user_name, u.department AS user_department`;

  return {
    ok: true,
    headers,
    capSql: `SELECT 1 ${fromSql} ${buildWhere(where)}`,
    capParams: [...params],
    batchQuery: (cursor, batchSize) => {
      const bp = [...params];
      const bw = [...where];
      if (cursor) {
        const pd = `$${bp.push(cursor.work_date)}`;
        const pu = `$${bp.push(cursor.user_id)}`;
        bw.push(`(ad.work_date < ${pd} OR (ad.work_date = ${pd} AND ad.user_id > ${pu}))`);
      }
      const lim = `$${bp.push(batchSize)}`;
      return { sql: `${selectSql} ${fromSql} ${buildWhere(bw)} ORDER BY ad.work_date DESC, ad.user_id ASC LIMIT ${lim}`, params: bp };
    },
    cursorOf: (r) => ({ work_date: r.work_date, user_id: r.user_id }),
    formatRow: (r) => {
      const hrs = r.worked_minutes !== null && r.worked_minutes !== undefined ? (Number(r.worked_minutes) / 60).toFixed(2) : "";
      return [
        r.user_id,
        r.user_name ?? r.user_id,
        r.user_department ?? "",
        r.work_date,
        r.first_in ?? "",
        r.last_out ?? "",
        hrs,
        String(r.late_minutes ?? 0),
        String(r.early_minutes ?? 0),
      ];
    },
  };
}

function buildExpensesSpec({ viewerId, viewerPerms, filters }) {
  const canAll = can(viewerPerms, "expenses:view") || can(viewerPerms, "expenses:approve") || can(viewerPerms, "expenses:pay");
  const params = [];
  const p = (v) => `$${params.push(v)}`;
  const where = [];
  if (!canAll) {
    const pv = p(viewerId);
    where.push(`(ec.user_id = ${pv} OR ec.manager_id = ${pv} OR u.reporting_manager_id = ${pv})`);
  }
  if (filters.status) where.push(`ec.status = ${p(filters.status)}`);
  if (filters.userId) where.push(`ec.user_id = ${p(filters.userId)}`);
  if (filters.category) where.push(`ec.category = ${p(filters.category)}`);
  if (filters.from) where.push(`ec.spend_date >= ${p(filters.from)}`);
  if (filters.to) where.push(`ec.spend_date <= ${p(filters.to)}`);

  const headers = ["Claim ID", "Employee ID", "Employee", "Department", "Category", "Amount (₹)", "Spent on (YYYY-MM-DD)", "Reason", "Receipt attached", "Status", "Stage"];
  const fromSql = `FROM expense_claims ec LEFT JOIN users u ON u.id = ec.user_id`;
  const selectSql = `SELECT ec.id, ec.user_id, ec.category, ec.total_paise, ec.spend_date, ec.reason, ec.receipt_meta, ec.status, ec.stage, u.name AS user_name, u.department AS user_department`;

  return {
    ok: true,
    headers,
    capSql: `SELECT 1 ${fromSql} ${buildWhere(where)}`,
    capParams: [...params],
    batchQuery: (cursor, batchSize) => {
      const bp = [...params];
      const bw = [...where];
      if (cursor) {
        const pd = `$${bp.push(cursor.spend_date)}`;
        const pi = `$${bp.push(cursor.id)}`;
        bw.push(`(ec.spend_date, ec.id) < (${pd}, ${pi})`);
      }
      const lim = `$${bp.push(batchSize)}`;
      return { sql: `${selectSql} ${fromSql} ${buildWhere(bw)} ORDER BY ec.spend_date DESC, ec.id DESC LIMIT ${lim}`, params: bp };
    },
    cursorOf: (r) => ({ spend_date: r.spend_date, id: r.id }),
    formatRow: (r) => [
      r.id,
      r.user_id,
      r.user_name ?? r.user_id,
      r.user_department ?? "",
      r.category,
      paiseToRupees2(r.total_paise),
      r.spend_date,
      r.reason ?? "",
      r.receipt_meta ? "Yes" : "No",
      r.status,
      r.stage,
    ],
  };
}

function buildTasksSpec({ viewerId, viewerPerms, filters }) {
  const canAll = can(viewerPerms, "tasks:view-all");
  const params = [];
  const p = (v) => `$${params.push(v)}`;
  const where = ["t.kind = 'work'"];
  if (!canAll) {
    const pv = p(viewerId);
    where.push(`(t.assignee_id = ${pv} OR t.assigner_id = ${pv} OR t.report_to_id = ${pv} OR ua.reporting_manager_id = ${pv})`);
  }
  if (filters.status) where.push(`t.status = ${p(filters.status)}`);
  if (filters.priority) where.push(`t.priority = ${p(filters.priority)}`);
  if (filters.assigneeId) where.push(`t.assignee_id = ${p(filters.assigneeId)}`);
  if (filters.from) where.push(`t.due_date >= ${p(filters.from)}`);
  if (filters.to) where.push(`t.due_date <= ${p(filters.to)}`);

  const headers = ["Task ID", "Title", "Assigned to ID", "Assigned to", "Assigned by", "Priority", "Status", "Due (YYYY-MM-DD)"];
  const fromSql = `FROM tasks t LEFT JOIN users ua ON ua.id = t.assignee_id LEFT JOIN users ub ON ub.id = t.assigner_id`;
  const selectSql = `SELECT t.id, t.title, t.assignee_id, t.priority, t.status, t.due_date, ua.name AS assignee_name, ub.name AS assigner_name`;

  return {
    ok: true,
    headers,
    capSql: `SELECT 1 ${fromSql} ${buildWhere(where)}`,
    capParams: [...params],
    batchQuery: (cursor, batchSize) => {
      const bp = [...params];
      const bw = [...where];
      if (cursor) {
        const pd = `$${bp.push(cursor.due_date)}`;
        const pi = `$${bp.push(cursor.id)}`;
        bw.push(`(t.due_date, t.id) > (${pd}, ${pi})`);
      }
      const lim = `$${bp.push(batchSize)}`;
      return { sql: `${selectSql} ${fromSql} ${buildWhere(bw)} ORDER BY t.due_date ASC, t.id ASC LIMIT ${lim}`, params: bp };
    },
    cursorOf: (r) => ({ due_date: r.due_date, id: r.id }),
    formatRow: (t) => [t.id, t.title, t.assignee_id ?? "", t.assignee_name ?? "", t.assigner_name ?? "", t.priority, t.status, t.due_date ?? ""],
  };
}

function buildAssetsSpec({ viewerId, viewerPerms, filters }) {
  const canAll = can(viewerPerms, "assets:view-all");
  const canValues = can(viewerPerms, "assets:view-values");
  const params = [];
  const p = (v) => `$${params.push(v)}`;
  const where = [];
  if (!canAll) {
    const pv = p(viewerId);
    where.push(`(a.holder_id = ${pv} OR uh.reporting_manager_id = ${pv})`);
  }
  if (filters.state) where.push(`a.state = ${p(filters.state)}`);
  if (filters.category) where.push(`a.category = ${p(filters.category)}`);

  const headers = ["Asset ID", "Tag", "Name", "Category", "Make & model", "Serial", "State", "Holder ID", "Holder name", "Purchase date (YYYY-MM-DD)"];
  if (canValues) headers.push("Purchase price (₹)", "Salvage value (₹)");

  const fromSql = `FROM assets a LEFT JOIN users uh ON uh.id = a.holder_id`;
  const selectSql = `SELECT a.id, a.tag, a.name, a.category, a.make_model, a.serial, a.state, a.holder_id, a.purchase_date, a.purchase_price_paise, a.salvage_value_paise, uh.name AS holder_name`;

  return {
    ok: true,
    headers,
    capSql: `SELECT 1 ${fromSql} ${buildWhere(where)}`,
    capParams: [...params],
    batchQuery: (cursor, batchSize) => {
      const bp = [...params];
      const bw = [...where];
      if (cursor) {
        const pt = `$${bp.push(cursor.tag)}`;
        const pi = `$${bp.push(cursor.id)}`;
        bw.push(`(a.tag, a.id) > (${pt}, ${pi})`);
      }
      const lim = `$${bp.push(batchSize)}`;
      return { sql: `${selectSql} ${fromSql} ${buildWhere(bw)} ORDER BY a.tag ASC, a.id ASC LIMIT ${lim}`, params: bp };
    },
    cursorOf: (r) => ({ tag: r.tag, id: r.id }),
    formatRow: (a) => {
      const base = [a.id, a.tag, a.name, a.category, a.make_model ?? "", a.serial ?? "", a.state, a.holder_id ?? "", a.holder_name ?? "", a.purchase_date ?? ""];
      if (canValues) base.push(paiseToRupees2(a.purchase_price_paise), paiseToRupees2(a.salvage_value_paise));
      return base;
    },
  };
}

function buildLicencesSpec({ viewerPerms, filters }) {
  const canCosts = can(viewerPerms, "it:licences-view-costs");
  const params = [];
  const p = (v) => `$${params.push(v)}`;
  const where = [];
  if (filters.status) where.push(`l.status = ${p(filters.status)}`);

  const headers = ["Licence ID", "Software", "Vendor", "Seats", "Used seats", "Renewal date (YYYY-MM-DD)", "Status"];
  if (canCosts) headers.push("Cost per year (₹)");

  const fromSql = `FROM licences l LEFT JOIN (SELECT licence_id, COUNT(*)::int AS used_seats FROM licence_assignments WHERE revoked_at IS NULL GROUP BY licence_id) sc ON sc.licence_id = l.id`;
  const selectSql = `SELECT l.*, COALESCE(sc.used_seats, 0) AS used_seats`;

  return {
    ok: true,
    headers,
    capSql: `SELECT 1 ${fromSql} ${buildWhere(where)}`,
    capParams: [...params],
    batchQuery: (cursor, batchSize) => {
      const bp = [...params];
      const bw = [...where];
      if (cursor) {
        const ps = `$${bp.push(cursor.software)}`;
        const pi = `$${bp.push(cursor.id)}`;
        bw.push(`(l.software, l.id) > (${ps}, ${pi})`);
      }
      const lim = `$${bp.push(batchSize)}`;
      return { sql: `${selectSql} ${fromSql} ${buildWhere(bw)} ORDER BY l.software ASC, l.id ASC LIMIT ${lim}`, params: bp };
    },
    cursorOf: (r) => ({ software: r.software, id: r.id }),
    formatRow: (l) => {
      const base = [l.id, l.software, l.vendor_name ?? "", String(l.seats), String(l.used_seats ?? 0), l.renewal_date, l.status];
      if (canCosts) base.push(paiseToRupees2(l.cost_per_year_paise));
      return base;
    },
  };
}

function buildStockSpec({ viewerPerms, filters }) {
  const canCosts = can(viewerPerms, "assets:view-values") || can(viewerPerms, "it:licences-view-costs");
  const params = [];
  const p = (v) => `$${params.push(v)}`;
  const where = [];
  if (filters.category) where.push(`si.category = ${p(filters.category)}`);
  if (filters.itemKind) where.push(`si.item_kind = ${p(filters.itemKind)}`);

  const headers = ["Item ID", "SKU", "Name", "Category", "Kind", "Unit", "On hand", "Reorder level", "Active"];
  if (canCosts) headers.push("Unit price (₹)");

  const fromSql = `FROM stock_items si LEFT JOIN (SELECT item_id, COALESCE(SUM(delta_hundredths), 0)::bigint AS net FROM stock_ledger GROUP BY item_id) sl ON sl.item_id = si.id`;
  const selectSql = `SELECT si.*, COALESCE(sl.net, 0) AS net`;

  return {
    ok: true,
    headers,
    capSql: `SELECT 1 ${fromSql} ${buildWhere(where)}`,
    capParams: [...params],
    batchQuery: (cursor, batchSize) => {
      const bp = [...params];
      const bw = [...where];
      if (cursor) {
        const pn = `$${bp.push(cursor.name)}`;
        const pi = `$${bp.push(cursor.id)}`;
        bw.push(`(si.name, si.id) > (${pn}, ${pi})`);
      }
      const lim = `$${bp.push(batchSize)}`;
      return { sql: `${selectSql} ${fromSql} ${buildWhere(bw)} ORDER BY si.name ASC, si.id ASC LIMIT ${lim}`, params: bp };
    },
    cursorOf: (r) => ({ name: r.name, id: r.id }),
    formatRow: (i) => {
      const base = [
        i.id,
        i.sku ?? "",
        i.name,
        i.category,
        i.item_kind,
        i.unit,
        String(Number(i.net ?? 0) / 100),
        String(Number(i.reorder_level_hundredths ?? 0) / 100),
        i.active ? "Yes" : "No",
      ];
      if (canCosts) base.push(paiseToRupees2(i.unit_price_paise));
      return base;
    },
  };
}

function buildPettyCashSpec({ viewerId, viewerPerms, filters }) {
  const canAll = can(viewerPerms, "pettycash:view") || can(viewerPerms, "pettycash:manage");
  const params = [];
  const p = (v) => `$${params.push(v)}`;
  const where = [];
  if (!canAll) {
    where.push(`(f.active = TRUE AND f.custodian_id = ${p(viewerId)})`);
  }
  if (filters.from) where.push(`v.voucher_date >= ${p(filters.from)}`);
  if (filters.to) where.push(`v.voucher_date <= ${p(filters.to)}`);
  if (filters.fundId) where.push(`v.fund_id = ${p(filters.fundId)}`);
  if (filters.status) where.push(`v.status = ${p(filters.status)}`);

  const fromSql = `FROM petty_vouchers v
    JOIN petty_funds f ON f.id = v.fund_id
    LEFT JOIN users u ON u.id = v.recorded_by`;
  const selectSql = `SELECT v.id, f.name AS fund_name, v.voucher_date, v.category, v.amount_paise, v.note, v.receipt, v.receipt_meta, v.status, COALESCE(u.name, v.recorded_by) AS by_name`;

  const catLabels = {
    stationery: "Stationery",
    travel: "Local travel",
    food: "Food and refreshments",
    courier: "Courier and postage",
    repairs: "Repairs",
    other: "Other",
  };
  const statusLabel = (s) =>
    s === "waiting-finance" ? "Waiting for Finance" : s ? s[0].toUpperCase() + s.slice(1) : "";

  return {
    ok: true,
    headers: ["Voucher ID", "Fund", "Date (YYYY-MM-DD)", "Category", "Amount (₹)", "Note", "Receipt noted", "Status", "Recorded by"],
    capSql: `SELECT 1 ${fromSql} ${buildWhere(where)}`,
    capParams: [...params],
    batchQuery: (cursor, batchSize) => {
      const bp = [...params];
      const bw = [...where];
      if (cursor) {
        const cd = `$${bp.push(cursor.voucherDate)}`;
        const cid = `$${bp.push(cursor.id)}`;
        bw.push(`(v.voucher_date, v.id) > (${cd}, ${cid})`);
      }
      const lim = `$${bp.push(batchSize)}`;
      return {
        sql: `${selectSql} ${fromSql} ${buildWhere(bw)} ORDER BY v.voucher_date ASC, v.id ASC LIMIT ${lim}`,
        params: bp,
      };
    },
    cursorOf: (r) => ({ voucherDate: r.voucher_date, id: r.id }),
    formatRow: (v) => [
      v.id,
      v.fund_name,
      v.voucher_date,
      catLabels[v.category] ?? v.category,
      paiseToRupees2(v.amount_paise),
      v.note,
      v.receipt || v.receipt_meta ? "Yes" : "No",
      statusLabel(v.status),
      v.by_name,
    ],
  };
}

function streamCsvBatched(db, spec, batchSize) {
  async function* gen() {
    yield "\uFEFF";
    yield formatCsvRow(spec.headers);
    let cursor = null;
    for (;;) {
      const q = spec.batchQuery(cursor, batchSize);
      const rows = (await db.query(q.sql, q.params)).rows;
      if (rows.length === 0) break;
      let chunk = "";
      for (const r of rows) {
        chunk += formatCsvRow(spec.formatRow(r));
      }
      yield chunk;
      cursor = spec.cursorOf(rows[rows.length - 1]);
      if (rows.length < batchSize) break;
    }
  }
  return Readable.from(gen(), { encoding: "utf8" });
}

async function buildXlsxBatched(db, spec, batchSize) {
  const allRows = [spec.headers];
  let cursor = null;
  for (;;) {
    const q = spec.batchQuery(cursor, batchSize);
    const rows = (await db.query(q.sql, q.params)).rows;
    if (rows.length === 0) break;
    for (const r of rows) {
      allRows.push(spec.formatRow(r));
    }
    cursor = spec.cursorOf(rows[rows.length - 1]);
    if (rows.length < batchSize) break;
  }
  return writeXlsx(allRows);
}

export async function exportModuleData(
  db,
  kindParam,
  {
    viewerId,
    viewerPerms,
    format = "csv",
    includeSensitive = false,
    filters = {},
    maxRows = EXPORT_MAX_ROWS,
    batchSize = EXPORT_BATCH_SIZE,
    now = Date.now(),
    encryptionKey = undefined,
    skipAudit = false,
  }
) {
  const kind = String(kindParam ?? "").trim().toLowerCase();
  const cfg = EXPORT_KIND_PERMS[kind];
  if (!cfg) return fail("Unknown export kind.", "kind", 404);

  const accepted = [cfg.permission, ...(cfg.extraPermissions ?? [])];
  if (!accepted.some((p) => can(viewerPerms, p))) {
    return fail(`You don't have permission to export ${cfg.label.toLowerCase()}.`, null, 403);
  }

  const fmt = String(format ?? "csv").trim().toLowerCase();
  if (fmt !== "csv" && fmt !== "xlsx") {
    return fail('Format must be "csv" or "xlsx".', "format", 400);
  }

  const resolvedKey = resolveEncryptionKey(encryptionKey);
  const ctx = { viewerId, viewerPerms, filters, includeSensitive: Boolean(includeSensitive), encryptionKey: resolvedKey };

  let spec;
  if (kind === "employees") spec = buildEmployeesSpec(ctx);
  else if (kind === "employees-pay") spec = buildEmployeesPaySpec(ctx);
  else if (kind === "leave") spec = buildLeaveSpec(ctx);
  else if (kind === "attendance") spec = buildAttendanceSpec(ctx);
  else if (kind === "expenses") spec = buildExpensesSpec(ctx);
  else if (kind === "tasks") spec = buildTasksSpec(ctx);
  else if (kind === "assets") spec = buildAssetsSpec(ctx);
  else if (kind === "licences") spec = buildLicencesSpec(ctx);
  else if (kind === "stock") spec = buildStockSpec(ctx);
  else if (kind === "pettycash") spec = buildPettyCashSpec(ctx);
  else return fail("Unknown export kind.", "kind", 404);

  if (!spec.ok) return spec;

  // Enforce cap at the SQL level (LIMIT maxRows + 1) BEFORE reading or decrypting any batch!
  const capRes = await db.query(`${spec.capSql} LIMIT $${spec.capParams.length + 1}`, [...spec.capParams, maxRows + 1]);
  const rowCount = capRes.rows.length;

  if (rowCount > maxRows) {
    if (!skipAudit) {
      await writeAudit(db, {
        actorId: viewerId,
        userId: null,
        kind: "export-refused",
        detail: `${kind} export refused (> ${maxRows} rows)`,
        meta: { kind, format: fmt, filters, maxRows },
        now,
      });
    }
    return fail(
      `This export exceeds the ${maxRows.toLocaleString("en-IN")} row limit. Narrow your filters and export in parts.`,
      "limit",
      400,
      "too-many-rows"
    );
  }

  const day = officeNow(now).date;
  const filename = `${kind}-${day}.${fmt}`;

  if (!skipAudit) {
    await writeAudit(db, {
      actorId: viewerId,
      userId: null,
      kind: "export-done",
      detail: `Exported ${kind} (${fmt}, ${rowCount} rows)`,
      meta: { kind, format: fmt, filters, rowCount, includeSensitive: Boolean(includeSensitive) },
      now,
    });
  }

  if (fmt === "xlsx") {
    const bytes = await buildXlsxBatched(db, spec, batchSize);
    return {
      ok: true,
      filename,
      mime: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      rowCount,
      bytes,
      stream: Readable.from([bytes]),
    };
  }

  return {
    ok: true,
    filename,
    mime: "text/csv; charset=utf-8",
    rowCount,
    stream: streamCsvBatched(db, spec, batchSize),
  };
}