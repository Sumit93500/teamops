import { writeAudit } from "./audit.js";
import { OFFICE_OFFSET_MIN, officeNow } from "./geo.js";
import { can, getEffectivePermissions } from "./rbac.js";

export const REPORT_KINDS = Object.freeze([
  "headcount",
  "attendance",
  "leave",
  "expenses",
  "assets",
  "licences",
]);

export const REPORT_KIND_TO_EXPORT = Object.freeze({
  headcount: "employees",
  attendance: "attendance",
  leave: "leave",
  expenses: "expenses",
  assets: "assets",
  licences: "licences",
});

export const REPORT_FREQUENCIES = Object.freeze(["daily", "weekly", "monthly"]);
export const REPORT_FORMATS = Object.freeze(["csv", "xlsx"]);

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const SCHEDULE_ID_RE = /^RS-\d+$/;
const IST_OFFSET_MS = OFFICE_OFFSET_MIN * 60_000;

function fail(httpStatus, error, field = null, extra = {}) {
  return { ok: false, httpStatus, error, field, ...extra };
}

function daysInMonth(year, month0) {
  return new Date(Date.UTC(year, month0 + 1, 0)).getUTCDate();
}

export function istDateParts(ms) {
  const d = new Date(ms + IST_OFFSET_MS);
  return {
    year: d.getUTCFullYear(),
    month0: d.getUTCMonth(),
    day: d.getUTCDate(),
    dayOfWeek: d.getUTCDay(),
    hour: d.getUTCHours(),
    minute: d.getUTCMinutes(),
  };
}

export function istToUtcMs(year, month0, day, hour = 0, minute = 0) {
  return Date.UTC(year, month0, day, hour, minute, 0, 0) - IST_OFFSET_MS;
}

/**
 * Compute the next UTC epoch ms strictly after `fromMs` aligned to IST office time.
 * Handles daily, weekly (0=Sun..6=Sat), and monthly (1..31 clamped to month length).
 */
export function computeNextRunAt(
  { frequency, officeHour = 9, officeMinute = 0, dayOfWeek = null, dayOfMonth = null },
  fromMs = Date.now()
) {
  const hour = Number(officeHour);
  const minute = Number(officeMinute ?? 0);
  const baseMs = Number(fromMs);
  const p = istDateParts(baseMs);

  if (frequency === "daily") {
    const todayRun = istToUtcMs(p.year, p.month0, p.day, hour, minute);
    if (todayRun > baseMs) return todayRun;
    return istToUtcMs(p.year, p.month0, p.day + 1, hour, minute);
  }

  if (frequency === "weekly") {
    const targetDow = dayOfWeek == null ? 1 : Number(dayOfWeek);
    const diff = (targetDow - p.dayOfWeek + 7) % 7;
    const candidate = istToUtcMs(p.year, p.month0, p.day + diff, hour, minute);
    if (candidate > baseMs) return candidate;
    return istToUtcMs(p.year, p.month0, p.day + diff + 7, hour, minute);
  }

  if (frequency === "monthly") {
    const targetDom = dayOfMonth == null ? 1 : Number(dayOfMonth);
    const clampedThis = Math.min(targetDom, daysInMonth(p.year, p.month0));
    const candidateThis = istToUtcMs(p.year, p.month0, clampedThis, hour, minute);
    if (candidateThis > baseMs) return candidateThis;

    const nextMonth0 = p.month0 === 11 ? 0 : p.month0 + 1;
    const nextYear = p.month0 === 11 ? p.year + 1 : p.year;
    const clampedNext = Math.min(targetDom, daysInMonth(nextYear, nextMonth0));
    return istToUtcMs(nextYear, nextMonth0, clampedNext, hour, minute);
  }

  throw new Error(`Unsupported report schedule frequency: ${frequency}`);
}

export function canUserAccessReport(perms, kind) {
  if (!can(perms, "reports:view")) return false;
  switch (kind) {
    case "headcount":
      return (
        can(perms, "users:view") ||
        can(perms, "employees:view") ||
        can(perms, "employees:view-all") ||
        can(perms, "export:employees") ||
        can(perms, "export:employees-pay")
      );
    case "attendance":
      return (
        can(perms, "attendance:view-all") ||
        can(perms, "attendance:approve") ||
        can(perms, "export:attendance")
      );
    case "leave":
      return can(perms, "leave:approve") || can(perms, "export:leave");
    case "expenses":
      return (
        can(perms, "expenses:view") ||
        can(perms, "expenses:approve") ||
        can(perms, "expenses:pay") ||
        can(perms, "export:expenses")
      );
    case "assets":
      return can(perms, "assets:view-all") || can(perms, "assets:view");
    case "licences":
      return can(perms, "it:licences-view-costs") || can(perms, "it:licences-manage");
    default:
      return false;
  }
}

export function isUserEmployedActive(userRow, today) {
  if (!userRow) return false;
  if (userRow.status === "inactive") return false;
  if (userRow.date_of_leaving && userRow.date_of_leaving <= today) return false;
  return true;
}

function validateDateFilters(filters = {}) {
  const fromDate = filters.fromDate ? String(filters.fromDate).trim() : null;
  const toDate = filters.toDate ? String(filters.toDate).trim() : null;
  if (fromDate && !DATE_RE.test(fromDate)) {
    return { error: fail(400, "Invalid fromDate (expected YYYY-MM-DD).", "fromDate") };
  }
  if (toDate && !DATE_RE.test(toDate)) {
    return { error: fail(400, "Invalid toDate (expected YYYY-MM-DD).", "toDate") };
  }
  if (fromDate && toDate && fromDate > toDate) {
    return { error: fail(400, "fromDate cannot be after toDate.", "fromDate") };
  }
  return { fromDate, toDate };
}

function normalizeScope(hasAll, userAlias, viewerId, params) {
  if (hasAll) return "1=1";
  params.push(viewerId);
  const idx = params.length;
  return `(${userAlias}.id = $${idx} OR ${userAlias}.reporting_manager_id = $${idx})`;
}

async function queryHeadcountReport(db, { viewerId, viewerPerms, filters, now }) {
  const parsedDates = validateDateFilters(filters);
  if (parsedDates.error) return parsedDates.error;
  const { fromDate, toDate } = parsedDates;

  const hasAll =
    can(viewerPerms, "users:view") ||
    can(viewerPerms, "employees:view") ||
    can(viewerPerms, "employees:view-all") ||
    can(viewerPerms, "export:employees") ||
    can(viewerPerms, "export:employees-pay");

  const params = [];
  const where = [normalizeScope(hasAll, "u", viewerId, params)];
  if (filters.department) {
    params.push(String(filters.department).trim());
    where.push(`u.department = $${params.length}`);
  }
  if (filters.status) {
    params.push(String(filters.status).trim());
    where.push(`u.status = $${params.length}`);
  }
  if (filters.officeId) {
    params.push(String(filters.officeId).trim());
    where.push(`uo.office_id = $${params.length}`);
  }
  const whereSql = where.join(" AND ");

  const { rows: [sumRow] } = await db.query(
    `SELECT
       COUNT(*)::bigint AS total,
       COUNT(*) FILTER (WHERE u.status = 'active')::bigint AS active,
       COUNT(*) FILTER (WHERE u.status = 'on-leave')::bigint AS on_leave,
       COUNT(*) FILTER (WHERE u.status = 'inactive')::bigint AS inactive
     FROM users u
     LEFT JOIN user_offices uo ON uo.user_id = u.id
     WHERE ${whereSql}`,
    params
  );

  const periodJoinParams = [...params];
  let periodJoinClause = "1=1";
  let periodLeaveClause = "u.date_of_leaving IS NOT NULL";
  const today = officeNow(now).date;
  const periodFrom = fromDate ?? `${today.slice(0, 7)}-01`;
  const periodTo = toDate ?? today;
  periodJoinParams.push(periodFrom, periodTo);
  const pFromIdx = periodJoinParams.length - 1;
  const pToIdx = periodJoinParams.length;
  periodJoinClause = `ep.joined_on >= $${pFromIdx} AND ep.joined_on <= $${pToIdx}`;
  periodLeaveClause = `u.date_of_leaving IS NOT NULL AND u.date_of_leaving >= $${pFromIdx} AND u.date_of_leaving <= $${pToIdx}`;

  const { rows: [movRow] } = await db.query(
    `SELECT
       (SELECT COUNT(DISTINCT ep.user_id)::bigint
        FROM employment_periods ep
        JOIN users u ON u.id = ep.user_id
        LEFT JOIN user_offices uo ON uo.user_id = u.id
        WHERE ${whereSql} AND ${periodJoinClause}) AS joiners,
       (SELECT COUNT(*)::bigint
        FROM users u
        LEFT JOIN user_offices uo ON uo.user_id = u.id
        WHERE ${whereSql} AND ${periodLeaveClause}) AS leavers`,
    periodJoinParams
  );

  const { rows: deptRows } = await db.query(
    `SELECT
       COALESCE(NULLIF(u.department, ''), 'UNASSIGNED') AS department_code,
       COALESCE(d.name, NULLIF(u.department, ''), 'Unassigned') AS department_name,
       COUNT(*)::bigint AS total,
       COUNT(*) FILTER (WHERE u.status = 'active')::bigint AS active,
       COUNT(*) FILTER (WHERE u.status = 'on-leave')::bigint AS on_leave,
       COUNT(*) FILTER (WHERE u.status = 'inactive')::bigint AS inactive
     FROM users u
     LEFT JOIN user_offices uo ON uo.user_id = u.id
     LEFT JOIN departments d ON d.code = u.department
     WHERE ${whereSql}
     GROUP BY COALESCE(NULLIF(u.department, ''), 'UNASSIGNED'), COALESCE(d.name, NULLIF(u.department, ''), 'Unassigned')
     ORDER BY total DESC, department_code ASC`,
    params
  );

  const { rows: roleRows } = await db.query(
    `SELECT
       u.role AS role_key,
       COUNT(*)::bigint AS total,
       COUNT(*) FILTER (WHERE u.status = 'active')::bigint AS active
     FROM users u
     LEFT JOIN user_offices uo ON uo.user_id = u.id
     WHERE ${whereSql}
     GROUP BY u.role
     ORDER BY total DESC, u.role ASC`,
    params
  );

  const { rows: officeRows } = await db.query(
    `SELECT
       COALESCE(uo.office_id, 'UNASSIGNED') AS office_id,
       COALESCE(o.name, 'Unassigned') AS office_name,
       COUNT(*)::bigint AS total,
       COUNT(*) FILTER (WHERE u.status = 'active')::bigint AS active
     FROM users u
     LEFT JOIN user_offices uo ON uo.user_id = u.id
     LEFT JOIN offices o ON o.id = uo.office_id
     WHERE ${whereSql}
     GROUP BY COALESCE(uo.office_id, 'UNASSIGNED'), COALESCE(o.name, 'Unassigned')
     ORDER BY total DESC, office_id ASC`,
    params
  );

  return {
    ok: true,
    record: {
      kind: "headcount",
      period: { fromDate: periodFrom, toDate: periodTo },
      summary: {
        total: Number(sumRow.total),
        active: Number(sumRow.active),
        onLeave: Number(sumRow.on_leave),
        inactive: Number(sumRow.inactive),
        joinersInPeriod: Number(movRow.joiners),
        leaversInPeriod: Number(movRow.leavers),
      },
      byDepartment: deptRows.map((r) => ({
        departmentCode: r.department_code,
        departmentName: r.department_name,
        total: Number(r.total),
        active: Number(r.active),
        onLeave: Number(r.on_leave),
        inactive: Number(r.inactive),
      })),
      byRole: roleRows.map((r) => ({
        role: r.role_key,
        total: Number(r.total),
        active: Number(r.active),
      })),
      byOffice: officeRows.map((r) => ({
        officeId: r.office_id,
        officeName: r.office_name,
        total: Number(r.total),
        active: Number(r.active),
      })),
    },
  };
}

async function queryAttendanceReport(db, { viewerId, viewerPerms, filters }) {
  const parsedDates = validateDateFilters(filters);
  if (parsedDates.error) return parsedDates.error;
  const { fromDate, toDate } = parsedDates;

  const hasAll =
    can(viewerPerms, "attendance:view-all") ||
    can(viewerPerms, "attendance:approve") ||
    can(viewerPerms, "export:attendance");

  const params = [];
  const where = [normalizeScope(hasAll, "u", viewerId, params)];
  if (fromDate) {
    params.push(fromDate);
    where.push(`ad.work_date >= $${params.length}`);
  }
  if (toDate) {
    params.push(toDate);
    where.push(`ad.work_date <= $${params.length}`);
  }
  if (filters.userId) {
    params.push(String(filters.userId).trim());
    where.push(`ad.user_id = $${params.length}`);
  }
  if (filters.department) {
    params.push(String(filters.department).trim());
    where.push(`u.department = $${params.length}`);
  }
  const whereSql = where.join(" AND ");

  const { rows: [sumRow] } = await db.query(
    `SELECT
       COUNT(DISTINCT ad.user_id)::bigint AS employee_count,
       COUNT(*)::bigint AS day_count,
       COUNT(*) FILTER (WHERE COALESCE(ad.worked_minutes, 0) > 0 OR ad.first_in IS NOT NULL)::bigint AS present_days,
       COALESCE(SUM(COALESCE(ad.worked_minutes, 0)), 0)::bigint AS total_worked_minutes,
       COALESCE(SUM(COALESCE(ad.late_minutes, 0)), 0)::bigint AS total_late_minutes,
       COUNT(*) FILTER (WHERE COALESCE(ad.late_minutes, 0) > 0)::bigint AS late_days,
       COALESCE(SUM(COALESCE(ad.early_minutes, 0)), 0)::bigint AS total_early_minutes,
       COUNT(*) FILTER (WHERE COALESCE(ad.early_minutes, 0) > 0)::bigint AS early_days
     FROM attendance_days ad
     JOIN users u ON u.id = ad.user_id
     WHERE ${whereSql}`,
    params
  );

  const { rows: empRows } = await db.query(
    `SELECT
       ad.user_id,
       u.name AS employee_name,
       u.department,
       COUNT(*)::bigint AS day_count,
       COALESCE(SUM(COALESCE(ad.worked_minutes, 0)), 0)::bigint AS worked_minutes,
       COALESCE(SUM(COALESCE(ad.late_minutes, 0)), 0)::bigint AS late_minutes,
       COALESCE(SUM(COALESCE(ad.early_minutes, 0)), 0)::bigint AS early_minutes,
       COUNT(*) FILTER (WHERE COALESCE(jsonb_array_length(ad.flags), 0) > 0)::bigint AS flagged_days
     FROM attendance_days ad
     JOIN users u ON u.id = ad.user_id
     WHERE ${whereSql}
     GROUP BY ad.user_id, u.name, u.department
     ORDER BY u.name ASC, ad.user_id ASC`,
    params
  );

  const { rows: dateRows } = await db.query(
    `SELECT
       ad.work_date,
       COUNT(*)::bigint AS day_count,
       COALESCE(SUM(COALESCE(ad.worked_minutes, 0)), 0)::bigint AS worked_minutes,
       COUNT(*) FILTER (WHERE COALESCE(ad.late_minutes, 0) > 0)::bigint AS late_count,
       COUNT(*) FILTER (WHERE COALESCE(ad.early_minutes, 0) > 0)::bigint AS early_count
     FROM attendance_days ad
     JOIN users u ON u.id = ad.user_id
     WHERE ${whereSql}
     GROUP BY ad.work_date
     ORDER BY ad.work_date ASC`,
    params
  );

  const dayCount = Number(sumRow.day_count);
  const totalWorkedMinutes = Number(sumRow.total_worked_minutes);

  return {
    ok: true,
    record: {
      kind: "attendance",
      summary: {
        employeeCount: Number(sumRow.employee_count),
        dayCount,
        presentDays: Number(sumRow.present_days),
        totalWorkedMinutes,
        avgWorkedMinutes: dayCount > 0 ? Math.round(totalWorkedMinutes / dayCount) : 0,
        totalLateMinutes: Number(sumRow.total_late_minutes),
        lateDays: Number(sumRow.late_days),
        totalEarlyMinutes: Number(sumRow.total_early_minutes),
        earlyDays: Number(sumRow.early_days),
      },
      byEmployee: empRows.map((r) => ({
        userId: r.user_id,
        employeeName: r.employee_name,
        department: r.department ?? null,
        dayCount: Number(r.day_count),
        workedMinutes: Number(r.worked_minutes),
        lateMinutes: Number(r.late_minutes),
        earlyMinutes: Number(r.early_minutes),
        flaggedDays: Number(r.flagged_days),
      })),
      byDate: dateRows.map((r) => ({
        workDate: r.work_date,
        dayCount: Number(r.day_count),
        workedMinutes: Number(r.worked_minutes),
        lateCount: Number(r.late_count),
        earlyCount: Number(r.early_count),
      })),
    },
  };
}

async function queryLeaveReport(db, { viewerId, viewerPerms, filters }) {
  const parsedDates = validateDateFilters(filters);
  if (parsedDates.error) return parsedDates.error;
  const { fromDate, toDate } = parsedDates;

  const hasAll = can(viewerPerms, "leave:approve") || can(viewerPerms, "export:leave");
  const params = [];
  const where = [normalizeScope(hasAll, "u", viewerId, params)];
  if (fromDate) {
    params.push(fromDate);
    where.push(`lr.to_date >= $${params.length}`);
  }
  if (toDate) {
    params.push(toDate);
    where.push(`lr.from_date <= $${params.length}`);
  }
  if (filters.leaveType) {
    params.push(String(filters.leaveType).trim());
    where.push(`lr.leave_type = $${params.length}`);
  }
  if (filters.status) {
    params.push(String(filters.status).trim());
    where.push(`lr.status = $${params.length}`);
  }
  if (filters.userId) {
    params.push(String(filters.userId).trim());
    where.push(`lr.user_id = $${params.length}`);
  }
  if (filters.department) {
    params.push(String(filters.department).trim());
    where.push(`u.department = $${params.length}`);
  }
  const whereSql = where.join(" AND ");

  const { rows: [sumRow] } = await db.query(
    `SELECT
       COUNT(*)::bigint AS request_count,
       COALESCE(SUM(lr.days), 0)::float8 AS total_days,
       COUNT(*) FILTER (WHERE lr.status = 'approved')::bigint AS approved_count,
       COALESCE(SUM(lr.days) FILTER (WHERE lr.status = 'approved'), 0)::float8 AS approved_days,
       COUNT(*) FILTER (WHERE lr.status = 'pending')::bigint AS pending_count,
       COALESCE(SUM(lr.days) FILTER (WHERE lr.status = 'pending'), 0)::float8 AS pending_days,
       COUNT(*) FILTER (WHERE lr.status = 'rejected')::bigint AS rejected_count,
       COUNT(*) FILTER (WHERE lr.status = 'cancelled')::bigint AS cancelled_count,
       COALESCE(SUM(lr.lop_days) FILTER (WHERE lr.status = 'approved'), 0)::float8 AS lop_days
     FROM leave_requests lr
     JOIN users u ON u.id = lr.user_id
     WHERE ${whereSql}`,
    params
  );

  const { rows: typeRows } = await db.query(
    `SELECT
       lr.leave_type,
       COUNT(*)::bigint AS request_count,
       COALESCE(SUM(lr.days), 0)::float8 AS total_days,
       COALESCE(SUM(lr.days) FILTER (WHERE lr.status = 'approved'), 0)::float8 AS approved_days,
       COALESCE(SUM(lr.days) FILTER (WHERE lr.status = 'pending'), 0)::float8 AS pending_days
     FROM leave_requests lr
     JOIN users u ON u.id = lr.user_id
     WHERE ${whereSql}
     GROUP BY lr.leave_type
     ORDER BY lr.leave_type ASC`,
    params
  );

  const { rows: statusRows } = await db.query(
    `SELECT
       lr.status,
       COUNT(*)::bigint AS request_count,
       COALESCE(SUM(lr.days), 0)::float8 AS total_days
     FROM leave_requests lr
     JOIN users u ON u.id = lr.user_id
     WHERE ${whereSql}
     GROUP BY lr.status
     ORDER BY lr.status ASC`,
    params
  );

  const { rows: empRows } = await db.query(
    `SELECT
       lr.user_id,
       u.name AS employee_name,
       u.department,
       COUNT(*)::bigint AS request_count,
       COALESCE(SUM(lr.days) FILTER (WHERE lr.status = 'approved'), 0)::float8 AS approved_days,
       COALESCE(SUM(lr.days) FILTER (WHERE lr.status = 'pending'), 0)::float8 AS pending_days
     FROM leave_requests lr
     JOIN users u ON u.id = lr.user_id
     WHERE ${whereSql}
     GROUP BY lr.user_id, u.name, u.department
     ORDER BY u.name ASC, lr.user_id ASC`,
    params
  );

  return {
    ok: true,
    record: {
      kind: "leave",
      summary: {
        requestCount: Number(sumRow.request_count),
        totalDays: Number(sumRow.total_days),
        approvedCount: Number(sumRow.approved_count),
        approvedDays: Number(sumRow.approved_days),
        pendingCount: Number(sumRow.pending_count),
        pendingDays: Number(sumRow.pending_days),
        rejectedCount: Number(sumRow.rejected_count),
        cancelledCount: Number(sumRow.cancelled_count),
        approvedLopDays: Number(sumRow.lop_days),
      },
      byType: typeRows.map((r) => ({
        leaveType: r.leave_type,
        requestCount: Number(r.request_count),
        totalDays: Number(r.total_days),
        approvedDays: Number(r.approved_days),
        pendingDays: Number(r.pending_days),
      })),
      byStatus: statusRows.map((r) => ({
        status: r.status,
        requestCount: Number(r.request_count),
        totalDays: Number(r.total_days),
      })),
      byEmployee: empRows.map((r) => ({
        userId: r.user_id,
        employeeName: r.employee_name,
        department: r.department ?? null,
        requestCount: Number(r.request_count),
        approvedDays: Number(r.approved_days),
        pendingDays: Number(r.pending_days),
      })),
    },
  };
}

async function queryExpensesReport(db, { viewerId, viewerPerms, filters }) {
  const parsedDates = validateDateFilters(filters);
  if (parsedDates.error) return parsedDates.error;
  const { fromDate, toDate } = parsedDates;

  const hasAll =
    can(viewerPerms, "expenses:view") ||
    can(viewerPerms, "expenses:approve") ||
    can(viewerPerms, "expenses:pay") ||
    can(viewerPerms, "export:expenses");

  const params = [];
  const where = [normalizeScope(hasAll, "u", viewerId, params)];
  if (fromDate) {
    params.push(fromDate);
    where.push(`ec.spend_date >= $${params.length}`);
  }
  if (toDate) {
    params.push(toDate);
    where.push(`ec.spend_date <= $${params.length}`);
  }
  if (filters.status) {
    params.push(String(filters.status).trim());
    where.push(`ec.status = $${params.length}`);
  }
  if (filters.category) {
    params.push(String(filters.category).trim());
    where.push(`ec.category = $${params.length}`);
  }
  if (filters.userId) {
    params.push(String(filters.userId).trim());
    where.push(`ec.user_id = $${params.length}`);
  }
  if (filters.department) {
    params.push(String(filters.department).trim());
    where.push(`u.department = $${params.length}`);
  }
  const whereSql = where.join(" AND ");

  const { rows: [sumRow] } = await db.query(
    `SELECT
       COUNT(*)::bigint AS claim_count,
       COALESCE(SUM(ec.total_paise), 0)::bigint AS total_paise,
       COALESCE(SUM(ec.total_paise) FILTER (WHERE ec.status = 'paid'), 0)::bigint AS paid_paise,
       COALESCE(SUM(ec.total_paise) FILTER (WHERE ec.status = 'approved'), 0)::bigint AS approved_unpaid_paise,
       COALESCE(SUM(ec.total_paise) FILTER (WHERE ec.status = 'pending'), 0)::bigint AS pending_paise,
       COALESCE(SUM(ec.total_paise) FILTER (WHERE ec.status = 'rejected'), 0)::bigint AS rejected_paise,
       COUNT(*) FILTER (WHERE ec.status = 'rejected')::bigint AS rejected_count,
       COUNT(*) FILTER (WHERE ec.status = 'cancelled')::bigint AS cancelled_count
     FROM expense_claims ec
     JOIN users u ON u.id = ec.user_id
     WHERE ${whereSql}`,
    params
  );

  const { rows: catRows } = await db.query(
    `SELECT
       el.category,
       COUNT(*)::bigint AS line_count,
       COALESCE(SUM(el.amount_paise), 0)::bigint AS total_paise
     FROM expense_lines el
     JOIN expense_claims ec ON ec.id = el.claim_id
     JOIN users u ON u.id = ec.user_id
     WHERE ${whereSql}
     GROUP BY el.category
     ORDER BY total_paise DESC, el.category ASC`,
    params
  );

  const { rows: statusRows } = await db.query(
    `SELECT
       ec.status,
       COUNT(*)::bigint AS claim_count,
       COALESCE(SUM(ec.total_paise), 0)::bigint AS total_paise
     FROM expense_claims ec
     JOIN users u ON u.id = ec.user_id
     WHERE ${whereSql}
     GROUP BY ec.status
     ORDER BY ec.status ASC`,
    params
  );

  const { rows: empRows } = await db.query(
    `SELECT
       ec.user_id,
       u.name AS employee_name,
       u.department,
       COUNT(*)::bigint AS claim_count,
       COALESCE(SUM(ec.total_paise), 0)::bigint AS total_paise,
       COALESCE(SUM(ec.total_paise) FILTER (WHERE ec.status = 'paid'), 0)::bigint AS paid_paise
     FROM expense_claims ec
     JOIN users u ON u.id = ec.user_id
     WHERE ${whereSql}
     GROUP BY ec.user_id, u.name, u.department
     ORDER BY total_paise DESC, ec.user_id ASC`,
    params
  );

  return {
    ok: true,
    record: {
      kind: "expenses",
      currency: "INR",
      unit: "paise",
      summary: {
        claimCount: Number(sumRow.claim_count),
        totalPaise: Number(sumRow.total_paise),
        paidPaise: Number(sumRow.paid_paise),
        approvedUnpaidPaise: Number(sumRow.approved_unpaid_paise),
        pendingPaise: Number(sumRow.pending_paise),
        rejectedPaise: Number(sumRow.rejected_paise),
        rejectedCount: Number(sumRow.rejected_count),
        cancelledCount: Number(sumRow.cancelled_count),
      },
      byCategory: catRows.map((r) => ({
        category: r.category,
        lineCount: Number(r.line_count),
        totalPaise: Number(r.total_paise),
      })),
      byStatus: statusRows.map((r) => ({
        status: r.status,
        claimCount: Number(r.claim_count),
        totalPaise: Number(r.total_paise),
      })),
      byEmployee: empRows.map((r) => ({
        userId: r.user_id,
        employeeName: r.employee_name,
        department: r.department ?? null,
        claimCount: Number(r.claim_count),
        totalPaise: Number(r.total_paise),
        paidPaise: Number(r.paid_paise),
      })),
    },
  };
}

async function queryAssetsReport(db, { viewerId, viewerPerms, filters }) {
  const hasAll = can(viewerPerms, "assets:view-all") || can(viewerPerms, "assets:view");
  const canViewValues = can(viewerPerms, "assets:view-values");

  const params = [];
  const where = [];
  if (hasAll) {
    where.push("1=1");
  } else {
    params.push(viewerId);
    const idx = params.length;
    where.push(`(a.holder_id = $${idx} OR u.reporting_manager_id = $${idx})`);
  }
  if (filters.category) {
    params.push(String(filters.category).trim());
    where.push(`a.category = $${params.length}`);
  }
  if (filters.state) {
    params.push(String(filters.state).trim());
    where.push(`a.state = $${params.length}`);
  }
  if (filters.locationId) {
    params.push(String(filters.locationId).trim());
    where.push(`a.location_id = $${params.length}`);
  }
  const whereSql = where.join(" AND ");

  const { rows: [sumRow] } = await db.query(
    `SELECT
       COUNT(*)::bigint AS total_assets,
       COUNT(*) FILTER (WHERE a.state = 'assigned')::bigint AS assigned_count,
       COUNT(*) FILTER (WHERE a.state = 'in-store')::bigint AS in_store_count,
       COUNT(*) FILTER (WHERE a.state = 'under-maintenance')::bigint AS maintenance_count,
       COUNT(*) FILTER (WHERE a.state = 'retired')::bigint AS retired_count,
       COUNT(*) FILTER (WHERE a.state = 'disposed')::bigint AS disposed_count,
       COALESCE(SUM(COALESCE(a.purchase_price_paise, 0)), 0)::bigint AS purchase_paise,
       COALESCE(SUM(COALESCE(a.salvage_value_paise, 0)), 0)::bigint AS salvage_paise
     FROM assets a
     LEFT JOIN users u ON u.id = a.holder_id
     WHERE ${whereSql}`,
    params
  );

  const { rows: catRows } = await db.query(
    `SELECT
       a.category,
       COUNT(*)::bigint AS count,
       COALESCE(SUM(COALESCE(a.purchase_price_paise, 0)), 0)::bigint AS purchase_paise
     FROM assets a
     LEFT JOIN users u ON u.id = a.holder_id
     WHERE ${whereSql}
     GROUP BY a.category
     ORDER BY count DESC, a.category ASC`,
    params
  );

  const { rows: stateRows } = await db.query(
    `SELECT
       a.state,
       COUNT(*)::bigint AS count,
       COALESCE(SUM(COALESCE(a.purchase_price_paise, 0)), 0)::bigint AS purchase_paise
     FROM assets a
     LEFT JOIN users u ON u.id = a.holder_id
     WHERE ${whereSql}
     GROUP BY a.state
     ORDER BY count DESC, a.state ASC`,
    params
  );

  return {
    ok: true,
    record: {
      kind: "assets",
      valuesHidden: !canViewValues,
      currency: "INR",
      unit: "paise",
      summary: {
        totalAssets: Number(sumRow.total_assets),
        assignedCount: Number(sumRow.assigned_count),
        inStoreCount: Number(sumRow.in_store_count),
        maintenanceCount: Number(sumRow.maintenance_count),
        retiredCount: Number(sumRow.retired_count),
        disposedCount: Number(sumRow.disposed_count),
        totalPurchaseValuePaise: canViewValues ? Number(sumRow.purchase_paise) : null,
        totalSalvageValuePaise: canViewValues ? Number(sumRow.salvage_paise) : null,
      },
      byCategory: catRows.map((r) => ({
        category: r.category,
        count: Number(r.count),
        totalPurchaseValuePaise: canViewValues ? Number(r.purchase_paise) : null,
      })),
      byState: stateRows.map((r) => ({
        state: r.state,
        count: Number(r.count),
        totalPurchaseValuePaise: canViewValues ? Number(r.purchase_paise) : null,
      })),
    },
  };
}

async function queryLicencesReport(db, { viewerId, viewerPerms, filters }) {
  const hasAll = can(viewerPerms, "it:licences-view-costs") || can(viewerPerms, "it:licences-manage");
  const canViewCosts = can(viewerPerms, "it:licences-view-costs");

  const params = [];
  const where = [];
  if (hasAll) {
    where.push("1=1");
  } else {
    params.push(viewerId);
    const idx = params.length;
    where.push(`EXISTS (SELECT 1 FROM licence_assignments la WHERE la.licence_id = l.id AND la.revoked_at IS NULL AND la.person_id = $${idx})`);
  }
  if (filters.status) {
    params.push(String(filters.status).trim());
    where.push(`l.status = $${params.length}`);
  }
  const whereSql = where.join(" AND ");

  const { rows: [sumRow] } = await db.query(
    `SELECT
       COUNT(*)::bigint AS licence_count,
       COUNT(*) FILTER (WHERE l.status = 'active')::bigint AS active_count,
       COUNT(*) FILTER (WHERE l.status = 'cancelled')::bigint AS cancelled_count,
       COALESCE(SUM(l.seats) FILTER (WHERE l.status = 'active'), 0)::bigint AS total_active_seats,
       COALESCE(SUM(l.cost_per_year_paise) FILTER (WHERE l.status = 'active'), 0)::bigint AS active_annual_cost_paise
     FROM licences l
     WHERE ${whereSql}`,
    params
  );

  const seatWhere = hasAll
    ? whereSql
    : `${whereSql}`;

  const { rows: detailRows } = await db.query(
    `SELECT
       l.id,
       l.software,
       l.status,
       l.seats,
       l.renewal_date,
       l.cost_per_year_paise,
       (SELECT COUNT(*)::bigint
        FROM licence_assignments la
        WHERE la.licence_id = l.id AND la.revoked_at IS NULL) AS assigned_seats
     FROM licences l
     WHERE ${seatWhere}
     ORDER BY l.software ASC, l.id ASC`,
    params
  );

  const totalAssignedSeats = detailRows
    .filter((r) => r.status === "active")
    .reduce((acc, r) => acc + Number(r.assigned_seats), 0);

  return {
    ok: true,
    record: {
      kind: "licences",
      costsHidden: !canViewCosts,
      currency: "INR",
      unit: "paise",
      summary: {
        licenceCount: Number(sumRow.licence_count),
        activeCount: Number(sumRow.active_count),
        cancelledCount: Number(sumRow.cancelled_count),
        totalActiveSeats: Number(sumRow.total_active_seats),
        assignedActiveSeats: totalAssignedSeats,
        totalAnnualCostPaise: canViewCosts ? Number(sumRow.active_annual_cost_paise) : null,
      },
      licences: detailRows.map((r) => ({
        id: r.id,
        software: r.software,
        status: r.status,
        seats: Number(r.seats),
        assignedSeats: Number(r.assigned_seats),
        renewalDate: r.renewal_date,
        costPerYearPaise: canViewCosts ? Number(r.cost_per_year_paise) : null,
      })),
    },
  };
}

export async function getReport(db, kindParam, { viewerId, viewerPerms, filters = {}, now = Date.now() } = {}) {
  const kind = String(kindParam ?? "").trim().toLowerCase();
  if (!REPORT_KINDS.includes(kind)) {
    return fail(400, "Unknown report kind.", "kind");
  }
  switch (kind) {
    case "headcount":
      return queryHeadcountReport(db, { viewerId, viewerPerms, filters, now });
    case "attendance":
      return queryAttendanceReport(db, { viewerId, viewerPerms, filters });
    case "leave":
      return queryLeaveReport(db, { viewerId, viewerPerms, filters });
    case "expenses":
      return queryExpensesReport(db, { viewerId, viewerPerms, filters });
    case "assets":
      return queryAssetsReport(db, { viewerId, viewerPerms, filters });
    case "licences":
      return queryLicencesReport(db, { viewerId, viewerPerms, filters });
    default:
      return fail(400, "Unknown report kind.", "kind");
  }
}

function formatScheduleRow(r) {
  return {
    id: r.id,
    name: r.name,
    ownerId: r.owner_id,
    reportKind: r.report_kind,
    format: r.format,
    filters: r.filters ?? {},
    frequency: r.frequency,
    officeHour: Number(r.office_hour),
    officeMinute: Number(r.office_minute ?? 0),
    dayOfWeek: r.day_of_week == null ? null : Number(r.day_of_week),
    dayOfMonth: r.day_of_month == null ? null : Number(r.day_of_month),
    recipients: Array.isArray(r.recipients) ? r.recipients : [],
    status: r.status,
    pauseReason: r.pause_reason ?? "",
    nextRunAt: r.next_run_at instanceof Date ? r.next_run_at.toISOString() : String(r.next_run_at),
    lastRunAt: r.last_run_at ? (r.last_run_at instanceof Date ? r.last_run_at.toISOString() : String(r.last_run_at)) : null,
    consecutiveFailures: Number(r.consecutive_failures ?? 0),
    version: Number(r.version),
    createdAt: r.created_at instanceof Date ? r.created_at.toISOString() : String(r.created_at),
    updatedAt: r.updated_at instanceof Date ? r.updated_at.toISOString() : String(r.updated_at),
  };
}

export function formatRunRow(r) {
  return {
    id: r.id,
    scheduleId: r.schedule_id,
    scheduledFor: r.scheduled_for instanceof Date ? r.scheduled_for.toISOString() : String(r.scheduled_for),
    attempt: Number(r.attempt),
    status: r.status,
    rowCount: Number(r.row_count ?? 0),
    fileId: r.file_id ?? null,
    sentRecipients: Array.isArray(r.sent_recipients) ? r.sent_recipients : [],
    error: r.error ?? "",
    startedAt: r.started_at instanceof Date ? r.started_at.toISOString() : String(r.started_at),
    finishedAt: r.finished_at ? (r.finished_at instanceof Date ? r.finished_at.toISOString() : String(r.finished_at)) : null,
  };
}

async function validateRecipients(dbOrTx, recipientIds, reportKind, today) {
  if (!Array.isArray(recipientIds) || recipientIds.length === 0) {
    return fail(400, "At least one recipient is required.", "recipients");
  }
  const clean = [];
  const seen = new Set();
  for (const raw of recipientIds) {
    const id = String(raw ?? "").trim();
    if (!id) return fail(400, "Invalid recipient id.", "recipients");
    if (!seen.has(id)) {
      seen.add(id);
      clean.push(id);
    }
  }
  if (clean.length > 50) {
    return fail(400, "At most 50 recipients per schedule.", "recipients");
  }

  const { rows: users } = await dbOrTx.query(
    `SELECT id, name, email, role, status, date_of_leaving
     FROM users
     WHERE id = ANY($1::text[])`,
    [clean]
  );
  const byId = new Map(users.map((u) => [u.id, u]));

  for (const id of clean) {
    const u = byId.get(id);
    if (!u || !isUserEmployedActive(u, today)) {
      return fail(400, `Recipient ${id} does not exist or is inactive.`, "recipients");
    }
    const perms = await getEffectivePermissions(dbOrTx, u);
    if (!canUserAccessReport(perms, reportKind)) {
      return fail(
        400,
        `Recipient ${id} does not have permission to view ${reportKind} reports.`,
        "recipients"
      );
    }
  }
  return { ok: true, recipients: clean };
}

function validateSchedulePayload(payload = {}, { isUpdate = false, existing = null } = {}) {
  const nameRaw = payload.name !== undefined ? payload.name : existing?.name;
  const name = typeof nameRaw === "string" ? nameRaw.trim() : "";
  if (!name || name.length > 120) {
    return fail(400, "Schedule name must be 1-120 characters.", "name");
  }

  const reportKind = String(
    payload.reportKind !== undefined ? payload.reportKind : existing?.report_kind ?? ""
  )
    .trim()
    .toLowerCase();
  if (!REPORT_KINDS.includes(reportKind)) {
    return fail(400, "Invalid reportKind.", "reportKind");
  }

  const format = String(
    payload.format !== undefined ? payload.format : existing?.format ?? "csv"
  )
    .trim()
    .toLowerCase();
  if (!REPORT_FORMATS.includes(format)) {
    return fail(400, "Invalid format (expected csv or xlsx).", "format");
  }

  const frequency = String(
    payload.frequency !== undefined ? payload.frequency : existing?.frequency ?? ""
  )
    .trim()
    .toLowerCase();
  if (!REPORT_FREQUENCIES.includes(frequency)) {
    return fail(400, "Invalid frequency (expected daily, weekly, or monthly).", "frequency");
  }

  const hourRaw = payload.officeHour !== undefined ? payload.officeHour : existing?.office_hour ?? 9;
  const officeHour = Number(hourRaw);
  if (!Number.isInteger(officeHour) || officeHour < 0 || officeHour > 23) {
    return fail(400, "officeHour must be an integer 0..23.", "officeHour");
  }

  const minRaw =
    payload.officeMinute !== undefined ? payload.officeMinute : existing?.office_minute ?? 0;
  const officeMinute = Number(minRaw);
  if (!Number.isInteger(officeMinute) || officeMinute < 0 || officeMinute > 59) {
    return fail(400, "officeMinute must be an integer 0..59.", "officeMinute");
  }

  let dayOfWeek = null;
  let dayOfMonth = null;
  if (frequency === "weekly") {
    const dowRaw =
      payload.dayOfWeek !== undefined ? payload.dayOfWeek : existing?.day_of_week ?? 1;
    dayOfWeek = Number(dowRaw);
    if (!Number.isInteger(dayOfWeek) || dayOfWeek < 0 || dayOfWeek > 6) {
      return fail(400, "dayOfWeek must be an integer 0..6 for weekly schedules.", "dayOfWeek");
    }
  } else if (frequency === "monthly") {
    const domRaw =
      payload.dayOfMonth !== undefined ? payload.dayOfMonth : existing?.day_of_month ?? 1;
    dayOfMonth = Number(domRaw);
    if (!Number.isInteger(dayOfMonth) || dayOfMonth < 1 || dayOfMonth > 31) {
      return fail(400, "dayOfMonth must be an integer 1..31 for monthly schedules.", "dayOfMonth");
    }
  }

  const rawFilters =
    payload.filters !== undefined ? payload.filters : existing?.filters ?? {};
  if (rawFilters == null || typeof rawFilters !== "object" || Array.isArray(rawFilters)) {
    return fail(400, "filters must be an object.", "filters");
  }
  const cleanFilters = {};
  for (const [k, v] of Object.entries(rawFilters)) {
    if (v === undefined || v === null || v === "") continue;
    cleanFilters[String(k)] = String(v).trim();
  }
  const df = validateDateFilters(cleanFilters);
  if (df.error) return df.error;

  const recipients =
    payload.recipients !== undefined
      ? payload.recipients
      : isUpdate
        ? existing?.recipients
        : undefined;

  return {
    ok: true,
    value: {
      name,
      reportKind,
      format,
      frequency,
      officeHour,
      officeMinute,
      dayOfWeek,
      dayOfMonth,
      filters: cleanFilters,
      recipients,
    },
  };
}

export async function createReportSchedule(
  db,
  actorUser,
  actorPerms,
  payload = {},
  { now = Date.now() } = {}
) {
  const validated = validateSchedulePayload(payload, { isUpdate: false });
  if (!validated.ok) return validated;
  const v = validated.value;

  if (!canUserAccessReport(actorPerms, v.reportKind)) {
    return fail(403, `You do not have permission for ${v.reportKind} reports.`, "reportKind");
  }

  const today = officeNow(now).date;
  if (!isUserEmployedActive(actorUser, today)) {
    return fail(403, "Inactive users cannot create report schedules.");
  }

  const recipInput = v.recipients !== undefined ? v.recipients : [actorUser.id];
  const recipCheck = await validateRecipients(db, recipInput, v.reportKind, today);
  if (!recipCheck.ok) return recipCheck;

  const nextRunMs = computeNextRunAt(v, now);
  const nextRunIso = new Date(nextRunMs).toISOString();

  return db.transaction(async (tx) => {
    const { rows: [seqRow] } = await tx.query(`SELECT nextval('report_schedules_seq')::bigint AS seq`);
    const id = `RS-${seqRow.seq}`;
    const { rows: [row] } = await tx.query(
      `INSERT INTO report_schedules (
         id, name, owner_id, report_kind, format, filters, frequency,
         office_hour, office_minute, day_of_week, day_of_month,
         recipients, status, pause_reason, next_run_at, version
       ) VALUES ($1,$2,$3,$4,$5,$6::jsonb,$7,$8,$9,$10,$11,$12::jsonb,'active','', $13::timestamptz, 1)
       RETURNING *`,
      [
        id,
        v.name,
        actorUser.id,
        v.reportKind,
        v.format,
        JSON.stringify(v.filters),
        v.frequency,
        v.officeHour,
        v.officeMinute,
        v.dayOfWeek,
        v.dayOfMonth,
        JSON.stringify(recipCheck.recipients),
        nextRunIso,
      ]
    );

    await writeAudit(tx, {
      actorId: actorUser.id,
      userId: actorUser.id,
      kind: "report-schedule-created",
      detail: `Created scheduled ${v.reportKind} report ${id}`,
      meta: {
        scheduleId: id,
        reportKind: v.reportKind,
        format: v.format,
        frequency: v.frequency,
        recipientCount: recipCheck.recipients.length,
      },
      now,
    });

    return { ok: true, httpStatus: 201, record: formatScheduleRow(row) };
  });
}

function canSeeSchedule(row, actorUser) {
  if (!row || !actorUser) return false;
  if (actorUser.role === "admin") return true;
  if (row.owner_id === actorUser.id) return true;
  return Array.isArray(row.recipients) && row.recipients.includes(actorUser.id);
}

function canManageSchedule(row, actorUser) {
  if (!row || !actorUser) return false;
  return actorUser.role === "admin" || row.owner_id === actorUser.id;
}

export async function listReportSchedules(db, actorUser, filters = {}) {
  const params = [];
  const where = [];
  if (actorUser.role !== "admin") {
    params.push(actorUser.id);
    const idx = params.length;
    where.push(`(owner_id = $${idx} OR recipients @> jsonb_build_array($${idx}::text))`);
  }
  if (filters.reportKind) {
    params.push(String(filters.reportKind).trim().toLowerCase());
    where.push(`report_kind = $${params.length}`);
  }
  if (filters.status) {
    params.push(String(filters.status).trim().toLowerCase());
    where.push(`status = $${params.length}`);
  }
  const whereSql = where.length ? `WHERE ${where.join(" AND ")}` : "";
  const { rows } = await db.query(
    `SELECT * FROM report_schedules ${whereSql} ORDER BY created_at DESC, id DESC`,
    params
  );
  return { ok: true, record: { schedules: rows.map(formatScheduleRow) } };
}

export async function getReportSchedule(db, scheduleId, actorUser) {
  if (!SCHEDULE_ID_RE.test(String(scheduleId ?? ""))) {
    return fail(404, "Report schedule not found.", "id");
  }
  const { rows: [row] } = await db.query(`SELECT * FROM report_schedules WHERE id = $1`, [scheduleId]);
  if (!row || !canSeeSchedule(row, actorUser)) {
    return fail(404, "Report schedule not found.", "id");
  }
  const { rows: runs } = await db.query(
    `SELECT * FROM report_runs WHERE schedule_id = $1 ORDER BY started_at DESC, id DESC LIMIT 20`,
    [scheduleId]
  );
  return {
    ok: true,
    record: {
      schedule: formatScheduleRow(row),
      runs: runs.map(formatRunRow),
    },
  };
}

export async function updateReportSchedule(
  db,
  scheduleId,
  actorUser,
  actorPerms,
  payload = {},
  { now = Date.now() } = {}
) {
  if (!SCHEDULE_ID_RE.test(String(scheduleId ?? ""))) {
    return fail(404, "Report schedule not found.", "id");
  }
  const expectedVersion = Number(payload.version);
  if (!Number.isInteger(expectedVersion) || expectedVersion < 1) {
    return fail(400, "version is required.", "version");
  }

  return db.transaction(async (tx) => {
    const { rows: [existing] } = await tx.query(
      `SELECT * FROM report_schedules WHERE id = $1 FOR UPDATE`,
      [scheduleId]
    );
    if (!existing || !canManageSchedule(existing, actorUser)) {
      return fail(404, "Report schedule not found.", "id");
    }
    if (Number(existing.version) !== expectedVersion) {
      return fail(409, "Report schedule was modified by another request.", "version");
    }

    const validated = validateSchedulePayload(payload, { isUpdate: true, existing });
    if (!validated.ok) return validated;
    const v = validated.value;

    if (!canUserAccessReport(actorPerms, v.reportKind)) {
      return fail(403, `You do not have permission for ${v.reportKind} reports.`, "reportKind");
    }

    const today = officeNow(now).date;
    const recipCheck = await validateRecipients(tx, v.recipients, v.reportKind, today);
    if (!recipCheck.ok) return recipCheck;

    const nextRunMs = computeNextRunAt(v, now);
    const nextRunIso = new Date(nextRunMs).toISOString();

    const { rows: [updated] } = await tx.query(
      `UPDATE report_schedules
       SET name = $2,
           report_kind = $3,
           format = $4,
           filters = $5::jsonb,
           frequency = $6,
           office_hour = $7,
           office_minute = $8,
           day_of_week = $9,
           day_of_month = $10,
           recipients = $11::jsonb,
           next_run_at = $12::timestamptz,
           version = version + 1,
           updated_at = NOW()
       WHERE id = $1
       RETURNING *`,
      [
        scheduleId,
        v.name,
        v.reportKind,
        v.format,
        JSON.stringify(v.filters),
        v.frequency,
        v.officeHour,
        v.officeMinute,
        v.dayOfWeek,
        v.dayOfMonth,
        JSON.stringify(recipCheck.recipients),
        nextRunIso,
      ]
    );

    await writeAudit(tx, {
      actorId: actorUser.id,
      userId: existing.owner_id,
      kind: "report-schedule-updated",
      detail: `Updated scheduled report ${scheduleId}`,
      meta: { scheduleId, reportKind: v.reportKind, format: v.format, frequency: v.frequency },
      now,
    });

    return { ok: true, record: formatScheduleRow(updated) };
  });
}

export async function pauseReportSchedule(
  db,
  scheduleId,
  actorUser,
  payload = {},
  { now = Date.now() } = {}
) {
  if (!SCHEDULE_ID_RE.test(String(scheduleId ?? ""))) {
    return fail(404, "Report schedule not found.", "id");
  }
  const expectedVersion = Number(payload.version);
  if (!Number.isInteger(expectedVersion) || expectedVersion < 1) {
    return fail(400, "version is required.", "version");
  }
  const reason = typeof payload.reason === "string" && payload.reason.trim()
    ? payload.reason.trim().slice(0, 200)
    : "Paused by user";

  return db.transaction(async (tx) => {
    const { rows: [existing] } = await tx.query(
      `SELECT * FROM report_schedules WHERE id = $1 FOR UPDATE`,
      [scheduleId]
    );
    if (!existing || !canManageSchedule(existing, actorUser)) {
      return fail(404, "Report schedule not found.", "id");
    }
    if (existing.status === "paused") {
      return { ok: true, record: formatScheduleRow(existing) };
    }
    if (Number(existing.version) !== expectedVersion) {
      return fail(409, "Report schedule was modified by another request.", "version");
    }

    const { rows: [updated] } = await tx.query(
      `UPDATE report_schedules
       SET status = 'paused',
           pause_reason = $2,
           version = version + 1,
           updated_at = NOW()
       WHERE id = $1
       RETURNING *`,
      [scheduleId, reason]
    );

    await writeAudit(tx, {
      actorId: actorUser.id,
      userId: existing.owner_id,
      kind: "report-schedule-paused",
      detail: `Paused scheduled report ${scheduleId}`,
      meta: { scheduleId, reason },
      now,
    });

    return { ok: true, record: formatScheduleRow(updated) };
  });
}

export async function resumeReportSchedule(
  db,
  scheduleId,
  actorUser,
  payload = {},
  { now = Date.now() } = {}
) {
  if (!SCHEDULE_ID_RE.test(String(scheduleId ?? ""))) {
    return fail(404, "Report schedule not found.", "id");
  }
  const expectedVersion = Number(payload.version);
  if (!Number.isInteger(expectedVersion) || expectedVersion < 1) {
    return fail(400, "version is required.", "version");
  }

  return db.transaction(async (tx) => {
    const { rows: [existing] } = await tx.query(
      `SELECT * FROM report_schedules WHERE id = $1 FOR UPDATE`,
      [scheduleId]
    );
    if (!existing || !canManageSchedule(existing, actorUser)) {
      return fail(404, "Report schedule not found.", "id");
    }
    if (existing.status === "active") {
      return { ok: true, record: formatScheduleRow(existing) };
    }
    if (Number(existing.version) !== expectedVersion) {
      return fail(409, "Report schedule was modified by another request.", "version");
    }

    const today = officeNow(now).date;
    const { rows: [ownerRow] } = await tx.query(
      `SELECT id, role, status, date_of_leaving FROM users WHERE id = $1`,
      [existing.owner_id]
    );
    if (!isUserEmployedActive(ownerRow, today)) {
      return fail(400, "Schedule owner is inactive or has left; cannot resume.", "ownerId");
    }
    const ownerPerms = await getEffectivePermissions(tx, ownerRow);
    if (!canUserAccessReport(ownerPerms, existing.report_kind)) {
      return fail(400, "Schedule owner no longer has permission for this report.", "ownerId");
    }

    const recipCheck = await validateRecipients(tx, existing.recipients, existing.report_kind, today);
    if (!recipCheck.ok) return recipCheck;

    const nextRunMs = computeNextRunAt(
      {
        frequency: existing.frequency,
        officeHour: existing.office_hour,
        officeMinute: existing.office_minute,
        dayOfWeek: existing.day_of_week,
        dayOfMonth: existing.day_of_month,
      },
      now
    );

    const { rows: [updated] } = await tx.query(
      `UPDATE report_schedules
       SET status = 'active',
           pause_reason = '',
           consecutive_failures = 0,
           next_run_at = $2::timestamptz,
           version = version + 1,
           updated_at = NOW()
       WHERE id = $1
       RETURNING *`,
      [scheduleId, new Date(nextRunMs).toISOString()]
    );

    await writeAudit(tx, {
      actorId: actorUser.id,
      userId: existing.owner_id,
      kind: "report-schedule-resumed",
      detail: `Resumed scheduled report ${scheduleId}`,
      meta: { scheduleId },
      now,
    });

    return { ok: true, record: formatScheduleRow(updated) };
  });
}

export async function deleteReportSchedule(
  db,
  scheduleId,
  actorUser,
  expectedVersionRaw,
  { now = Date.now() } = {}
) {
  if (!SCHEDULE_ID_RE.test(String(scheduleId ?? ""))) {
    return fail(404, "Report schedule not found.", "id");
  }
  const expectedVersion = Number(expectedVersionRaw);
  if (!Number.isInteger(expectedVersion) || expectedVersion < 1) {
    return fail(400, "version is required.", "version");
  }

  return db.transaction(async (tx) => {
    const { rows: [existing] } = await tx.query(
      `SELECT * FROM report_schedules WHERE id = $1 FOR UPDATE`,
      [scheduleId]
    );
    if (!existing || !canManageSchedule(existing, actorUser)) {
      return fail(404, "Report schedule not found.", "id");
    }
    if (Number(existing.version) !== expectedVersion) {
      return fail(409, "Report schedule was modified by another request.", "version");
    }

    await tx.query(`DELETE FROM report_schedules WHERE id = $1`, [scheduleId]);

    await writeAudit(tx, {
      actorId: actorUser.id,
      userId: existing.owner_id,
      kind: "report-schedule-deleted",
      detail: `Deleted scheduled report ${scheduleId}`,
      meta: { scheduleId, reportKind: existing.report_kind },
      now,
    });

    return { ok: true, record: { deletedId: scheduleId } };
  });
}