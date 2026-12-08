import { Readable } from "node:stream";
import { writeAudit } from "./audit.js";
import { decryptSecret, resolveEncryptionKey } from "./crypto.js";
import { officeNow } from "./geo.js";
import { protectCell } from "./csv.js";
import { writeXlsx } from "./xlsx.js";
import { can } from "./rbac.js";

export const EXPORT_MAX_ROWS = 50_000;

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
});

const fail = (error, field = null, httpStatus = 400, code = null) => ({
  ok: false,
  error,
  field,
  httpStatus,
  ...(code ? { code } : {}),
});

const paiseToRupees2 = (paise) => {
  if (paise === null || paise === undefined) return "";
  return (Number(paise) / 100).toFixed(2);
};

const last4 = (v) => String(v ?? "").replace(/\s/g, "").slice(-4);
const maskGeneric = (v) => (v ? `•••• ${last4(v)}` : "");
const maskPan = (v) => (v ? `••••••${last4(v)}` : "");

const csvQuote = (s) => (/[",\r\n]/.test(s) || /^\s|\s$/.test(s) ? `"${s.replace(/"/g, '""')}"` : s);
const formatCsvRow = (cells) => cells.map((c) => csvQuote(protectCell(c))).join(",") + "\r\n";

function streamCsvRows(headers, rows) {
  async function* gen() {
    yield "\uFEFF";
    yield formatCsvRow(headers);
    const BATCH = 200;
    for (let i = 0; i < rows.length; i += BATCH) {
      let chunk = "";
      const end = Math.min(rows.length, i + BATCH);
      for (let j = i; j < end; j += 1) {
        chunk += formatCsvRow(rows[j]);
      }
      yield chunk;
    }
  }
  return Readable.from(gen(), { encoding: "utf8" });
}

async function getDirectReportIds(db, managerId) {
  const rows = (await db.query("SELECT id FROM users WHERE reporting_manager_id = $1", [managerId])).rows;
  return new Set(rows.map((r) => r.id));
}

async function loadUsersMap(db) {
  const rows = (await db.query("SELECT id, name, email, department, status, employee_code, reporting_manager_id FROM users")).rows;
  return new Map(rows.map((u) => [u.id, u]));
}

async function queryEmployeesExport(db, { viewerId, viewerPerms, filters, includeSensitive, encryptionKey }) {
  const canPeople = can(viewerPerms, "users:view");
  const canFinance = can(viewerPerms, "salary:edit");
  const canPii = can(viewerPerms, "pii:view");
  if (includeSensitive && !canPii) {
    return fail("You don't have permission to export full PII numbers.", "includeSensitive", 403, "sensitive");
  }

  const users = (await db.query("SELECT * FROM users ORDER BY id ASC")).rows;
  const profiles = (await db.query("SELECT * FROM employee_profiles")).rows;
  const profMap = new Map(profiles.map((p) => [p.user_id, p]));
  const reports = await getDirectReportIds(db, viewerId);

  let visible = users.filter((u) => canPeople || u.id === viewerId || reports.has(u.id));
  if (filters.department) visible = visible.filter((u) => u.department === filters.department);
  if (filters.status) visible = visible.filter((u) => u.status === filters.status);
  if (filters.q) {
    const q = String(filters.q).trim().toLowerCase();
    visible = visible.filter((u) => `${u.id} ${u.name} ${u.email} ${u.employee_code ?? ""}`.toLowerCase().includes(q));
  }

  const headers = ["Employee ID", "Employee code", "Full name", "Work email", "Department", "Designation", "Status", "Joining date (YYYY-MM-DD)"];
  if (canPeople || canFinance) {
    headers.push("Bank account", "IFSC", "Bank name", "PAN");
  }
  if (canPeople) {
    headers.push("Aadhaar");
  }

  const rows = visible.map((u) => {
    const p = profMap.get(u.id);
    const base = [u.id, u.employee_code ?? "", u.name, u.email, u.department, u.designation, u.status, u.joining_date ?? ""];
    if (canPeople || canFinance) {
      const bank = p?.bank_account_enc ? decryptSecret(p.bank_account_enc, encryptionKey) ?? "" : "";
      const pan = p?.pan_enc ? decryptSecret(p.pan_enc, encryptionKey) ?? "" : "";
      base.push(includeSensitive && canPii ? bank : maskGeneric(bank), p?.ifsc ?? "", p?.bank_name ?? "", includeSensitive && canPii ? pan : maskPan(pan));
    }
    if (canPeople) {
      const aadhaar = p?.aadhaar_enc ? decryptSecret(p.aadhaar_enc, encryptionKey) ?? "" : "";
      base.push(includeSensitive && canPii ? aadhaar : maskGeneric(aadhaar));
    }
    return base;
  });
  return { ok: true, headers, rows };
}

async function queryEmployeesPayExport(db, { viewerId, viewerPerms, filters, includeSensitive, encryptionKey }) {
  const canAll = can(viewerPerms, "users:view") || can(viewerPerms, "salary:edit");
  const canPii = can(viewerPerms, "pii:view");
  if (includeSensitive && !canPii) {
    return fail("You don't have permission to export full PII numbers.", "includeSensitive", 403, "sensitive");
  }

  const users = (await db.query("SELECT * FROM users ORDER BY id ASC")).rows;
  const profiles = (await db.query("SELECT * FROM employee_profiles")).rows;
  const profMap = new Map(profiles.map((p) => [p.user_id, p]));
  const reports = await getDirectReportIds(db, viewerId);

  let visible = users.filter((u) => canAll || u.id === viewerId || reports.has(u.id));
  if (filters.department) visible = visible.filter((u) => u.department === filters.department);
  if (filters.status) visible = visible.filter((u) => u.status === filters.status);

  const headers = ["Employee ID", "Name", "Department", "Status", "Bank account", "IFSC", "Bank name", "Branch", "Account holder", "PAN", "UAN", "ESI"];
  const rows = visible.map((u) => {
    const p = profMap.get(u.id);
    const dec = (col) => (p?.[col] ? decryptSecret(p[col], encryptionKey) ?? "" : "");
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
      p?.ifsc ?? "",
      p?.bank_name ?? "",
      p?.branch ?? "",
      p?.account_holder ?? "",
      includeSensitive && canPii ? pan : maskPan(pan),
      includeSensitive && canPii ? uan : maskGeneric(uan),
      includeSensitive && canPii ? esi : maskGeneric(esi),
    ];
  });
  return { ok: true, headers, rows };
}

async function queryLeaveExport(db, { viewerId, viewerPerms, filters }) {
  const canAll = can(viewerPerms, "leave:approve") || can(viewerPerms, "users:view");
  const users = await loadUsersMap(db);
  const reports = await getDirectReportIds(db, viewerId);
  let rows = (await db.query("SELECT * FROM leave_requests ORDER BY from_date DESC, id DESC")).rows;

  rows = rows.filter((r) => canAll || r.user_id === viewerId || r.manager_id === viewerId || reports.has(r.user_id));
  if (filters.status) rows = rows.filter((r) => r.status === filters.status);
  if (filters.userId) rows = rows.filter((r) => r.user_id === filters.userId);
  if (filters.type) rows = rows.filter((r) => r.leave_type === filters.type);
  if (filters.from) rows = rows.filter((r) => r.to_date >= filters.from);
  if (filters.to) rows = rows.filter((r) => r.from_date <= filters.to);

  const headers = ["Request ID", "Employee ID", "Employee", "Department", "Leave type", "From (YYYY-MM-DD)", "To (YYYY-MM-DD)", "Duration", "Days", "Status", "Applied on (YYYY-MM-DD)", "Reason"];
  return {
    ok: true,
    headers,
    rows: rows.map((r) => {
      const u = users.get(r.user_id);
      return [r.id, r.user_id, u?.name ?? r.user_id, u?.department ?? "", r.leave_type, r.from_date, r.to_date, r.duration, String(r.days), r.status, r.applied_on ?? "", r.reason ?? ""];
    }),
  };
}

async function queryAttendanceExport(db, { viewerId, viewerPerms, filters }) {
  const canAll = can(viewerPerms, "attendance:view-all") || can(viewerPerms, "attendance:approve");
  const users = await loadUsersMap(db);
  const reports = await getDirectReportIds(db, viewerId);
  let rows = (await db.query("SELECT * FROM attendance_days ORDER BY work_date DESC, user_id ASC")).rows;

  rows = rows.filter((r) => canAll || r.user_id === viewerId || reports.has(r.user_id));
  if (filters.userId) rows = rows.filter((r) => r.user_id === filters.userId);
  if (filters.from) rows = rows.filter((r) => r.work_date >= filters.from);
  if (filters.to) rows = rows.filter((r) => r.work_date <= filters.to);

  const headers = ["Employee ID", "Employee", "Department", "Date (YYYY-MM-DD)", "First check-in", "Last check-out", "Hours worked", "Minutes late", "Minutes early"];
  return {
    ok: true,
    headers,
    rows: rows.map((r) => {
      const u = users.get(r.user_id);
      const hrs = r.worked_minutes !== null && r.worked_minutes !== undefined ? (Number(r.worked_minutes) / 60).toFixed(2) : "";
      return [
        r.user_id,
        u?.name ?? r.user_id,
        u?.department ?? "",
        r.work_date,
        r.first_in ?? "",
        r.last_out ?? "",
        hrs,
        String(r.late_minutes ?? 0),
        String(r.early_minutes ?? 0),
      ];
    }),
  };
}

async function queryExpensesExport(db, { viewerId, viewerPerms, filters }) {
  const canAll = can(viewerPerms, "expenses:view") || can(viewerPerms, "expenses:approve") || can(viewerPerms, "expenses:pay");
  const users = await loadUsersMap(db);
  const reports = await getDirectReportIds(db, viewerId);
  let rows = (await db.query("SELECT * FROM expense_claims ORDER BY spend_date DESC, id DESC")).rows;

  rows = rows.filter((r) => canAll || r.user_id === viewerId || r.manager_id === viewerId || reports.has(r.user_id));
  if (filters.status) rows = rows.filter((r) => r.status === filters.status);
  if (filters.userId) rows = rows.filter((r) => r.user_id === filters.userId);
  if (filters.category) rows = rows.filter((r) => r.category === filters.category);
  if (filters.from) rows = rows.filter((r) => r.spend_date >= filters.from);
  if (filters.to) rows = rows.filter((r) => r.spend_date <= filters.to);

  const headers = ["Claim ID", "Employee ID", "Employee", "Department", "Category", "Amount (₹)", "Spent on (YYYY-MM-DD)", "Reason", "Receipt attached", "Status", "Stage"];
  return {
    ok: true,
    headers,
    rows: rows.map((r) => {
      const u = users.get(r.user_id);
      return [
        r.id,
        r.user_id,
        u?.name ?? r.user_id,
        u?.department ?? "",
        r.category,
        paiseToRupees2(r.total_paise),
        r.spend_date,
        r.reason ?? "",
        r.receipt_meta ? "Yes" : "No",
        r.status,
        r.stage,
      ];
    }),
  };
}

async function queryTasksExport(db, { viewerId, viewerPerms, filters }) {
  const canAll = can(viewerPerms, "tasks:view-all");
  const users = await loadUsersMap(db);
  const reports = await getDirectReportIds(db, viewerId);
  // Personal tasks (kind = 'personal') are strictly excluded from exports.
  let rows = (await db.query("SELECT * FROM tasks WHERE kind = 'work' ORDER BY due_date ASC, id ASC")).rows;

  rows = rows.filter(
    (t) => canAll || t.assignee_id === viewerId || t.assigner_id === viewerId || t.report_to_id === viewerId || reports.has(t.assignee_id)
  );
  if (filters.status) rows = rows.filter((t) => t.status === filters.status);
  if (filters.priority) rows = rows.filter((t) => t.priority === filters.priority);
  if (filters.assigneeId) rows = rows.filter((t) => t.assignee_id === filters.assigneeId);
  if (filters.from) rows = rows.filter((t) => (t.due_date ?? "") >= filters.from);
  if (filters.to) rows = rows.filter((t) => (t.due_date ?? "") <= filters.to);

  const headers = ["Task ID", "Title", "Assigned to ID", "Assigned to", "Assigned by", "Priority", "Status", "Due (YYYY-MM-DD)"];
  return {
    ok: true,
    headers,
    rows: rows.map((t) => [
      t.id,
      t.title,
      t.assignee_id ?? "",
      users.get(t.assignee_id)?.name ?? "",
      users.get(t.assigner_id)?.name ?? "",
      t.priority,
      t.status,
      t.due_date ?? "",
    ]),
  };
}

async function queryAssetsExport(db, { viewerId, viewerPerms, filters }) {
  const canAll = can(viewerPerms, "assets:view-all");
  const canValues = can(viewerPerms, "assets:view-values");
  const users = await loadUsersMap(db);
  const reports = await getDirectReportIds(db, viewerId);
  let rows = (await db.query("SELECT * FROM assets ORDER BY tag ASC, id ASC")).rows;

  rows = rows.filter((a) => canAll || a.holder_id === viewerId || reports.has(a.holder_id));
  if (filters.state) rows = rows.filter((a) => a.state === filters.state);
  if (filters.category) rows = rows.filter((a) => a.category === filters.category);

  const headers = ["Asset ID", "Tag", "Name", "Category", "Make & model", "Serial", "State", "Holder ID", "Holder name", "Purchase date (YYYY-MM-DD)"];
  if (canValues) headers.push("Purchase price (₹)", "Salvage value (₹)");

  return {
    ok: true,
    headers,
    rows: rows.map((a) => {
      const base = [
        a.id,
        a.tag,
        a.name,
        a.category,
        a.make_model ?? "",
        a.serial ?? "",
        a.state,
        a.holder_id ?? "",
        users.get(a.holder_id)?.name ?? "",
        a.purchase_date ?? "",
      ];
      if (canValues) base.push(paiseToRupees2(a.purchase_price_paise), paiseToRupees2(a.salvage_value_paise));
      return base;
    }),
  };
}

async function queryLicencesExport(db, { viewerPerms, filters }) {
  const canCosts = can(viewerPerms, "it:licences-view-costs");
  let rows = (await db.query("SELECT * FROM licences ORDER BY software ASC, id ASC")).rows;
  if (filters.status) rows = rows.filter((l) => l.status === filters.status);

  const seatCounts = new Map(
    (await db.query("SELECT licence_id, COUNT(*)::int AS cnt FROM licence_assignments WHERE revoked_at IS NULL GROUP BY licence_id")).rows.map(
      (r) => [r.licence_id, Number(r.cnt)]
    )
  );

  const headers = ["Licence ID", "Software", "Vendor", "Seats", "Used seats", "Renewal date (YYYY-MM-DD)", "Status"];
  if (canCosts) headers.push("Cost per year (₹)");

  return {
    ok: true,
    headers,
    rows: rows.map((l) => {
      const base = [l.id, l.software, l.vendor_name ?? "", String(l.seats), String(seatCounts.get(l.id) ?? 0), l.renewal_date, l.status];
      if (canCosts) base.push(paiseToRupees2(l.cost_per_year_paise));
      return base;
    }),
  };
}

async function queryStockExport(db, { viewerPerms, filters }) {
  const canCosts = can(viewerPerms, "assets:view-values") || can(viewerPerms, "it:licences-view-costs");
  let items = (await db.query("SELECT * FROM stock_items ORDER BY name ASC, id ASC")).rows;
  if (filters.category) items = items.filter((i) => i.category === filters.category);
  if (filters.itemKind) items = items.filter((i) => i.item_kind === filters.itemKind);

  const sums = new Map(
    (await db.query("SELECT item_id, COALESCE(SUM(delta_hundredths), 0)::bigint AS net FROM stock_ledger GROUP BY item_id")).rows.map(
      (r) => [r.item_id, Number(r.net) / 100]
    )
  );

  const headers = ["Item ID", "SKU", "Name", "Category", "Kind", "Unit", "On hand", "Reorder level", "Active"];
  if (canCosts) headers.push("Unit price (₹)");

  return {
    ok: true,
    headers,
    rows: items.map((i) => {
      const base = [
        i.id,
        i.sku ?? "",
        i.name,
        i.category,
        i.item_kind,
        i.unit,
        String(sums.get(i.id) ?? 0),
        (Number(i.reorder_level_hundredths ?? 0) / 100).toString(),
        i.active ? "Yes" : "No",
      ];
      if (canCosts) base.push(paiseToRupees2(i.unit_price_paise));
      return base;
    }),
  };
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
    now = Date.now(),
    encryptionKey = undefined,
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

  let data;
  if (kind === "employees") data = await queryEmployeesExport(db, ctx);
  else if (kind === "employees-pay") data = await queryEmployeesPayExport(db, ctx);
  else if (kind === "leave") data = await queryLeaveExport(db, ctx);
  else if (kind === "attendance") data = await queryAttendanceExport(db, ctx);
  else if (kind === "expenses") data = await queryExpensesExport(db, ctx);
  else if (kind === "tasks") data = await queryTasksExport(db, ctx);
  else if (kind === "assets") data = await queryAssetsExport(db, ctx);
  else if (kind === "licences") data = await queryLicencesExport(db, ctx);
  else if (kind === "stock") data = await queryStockExport(db, ctx);
  else return fail("Unknown export kind.", "kind", 404);

  if (!data.ok) return data;

  if (data.rows.length > maxRows) {
    await writeAudit(db, {
      actorId: viewerId,
      userId: null,
      kind: "export-refused",
      detail: `${kind} export refused (${data.rows.length} > ${maxRows} rows)`,
      meta: { kind, format: fmt, filters, rowCount: data.rows.length, maxRows },
      now,
    });
    return fail(
      `This export has ${data.rows.length.toLocaleString("en-IN")} rows, which exceeds the ${maxRows.toLocaleString("en-IN")} row limit. Narrow your filters and export in parts.`,
      "limit",
      400,
      "too-many-rows"
    );
  }

  const day = officeNow(now).date;
  const filename = `${kind}-${day}.${fmt}`;

  await writeAudit(db, {
    actorId: viewerId,
    userId: null,
    kind: "export-done",
    detail: `Exported ${kind} (${fmt}, ${data.rows.length} rows)`,
    meta: { kind, format: fmt, filters, rowCount: data.rows.length, includeSensitive: Boolean(includeSensitive) },
    now,
  });

  if (fmt === "xlsx") {
    const bytes = writeXlsx([data.headers, ...data.rows]);
    return {
      ok: true,
      filename,
      mime: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      rowCount: data.rows.length,
      stream: Readable.from([bytes]),
    };
  }

  return {
    ok: true,
    filename,
    mime: "text/csv; charset=utf-8",
    rowCount: data.rows.length,
    stream: streamCsvRows(data.headers, data.rows),
  };
}