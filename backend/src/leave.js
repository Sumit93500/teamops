import { writeAudit } from "./audit.js";
import {
  approverFor,
  decidesRoute,
  isFallbackAllowed,
  recordEscalatedDecision,
  routeFor,
} from "./approvers.js";
import { getEmploymentState } from "./employees.js";
import { dayNo, isoOfDay, officeNow } from "./geo.js";
import { can } from "./rbac.js";

export const LEAVE_TYPES = ["casual", "sick", "earned", "wfh", "unpaid"];
export const DURATIONS = ["full", "first-half", "second-half"];
export const CAPPED_TYPES = ["casual", "sick", "earned"];
export const COUNTED_STATUSES = ["pending", "approved"];
export const HOLIDAY_KINDS = ["national", "company", "optional"];
export const LEAVE_BANDS = ["intern", "under1", "over1"];
export const EDITABLE_POLICY_FIELDS = ["amount", "per", "usableAfterMonths", "carryForwardMax", "encashAbove"];
export const PAST_DAY_WINDOW = 7;

export const FLAT_POLICY = {
  casual: { label: "Casual leave", allowance: 12, per: "year" },
  sick: { label: "Sick leave", allowance: 8, per: "year" },
  earned: { label: "Earned leave", allowance: 10, per: "year" },
  wfh: { label: "Work from home", allowance: 4, per: "month" },
  unpaid: { label: "Unpaid leave", allowance: null, per: "year" },
};

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const fail = (error, field = null, httpStatus = 400, code = null, extra = {}) => ({
  ok: false,
  error,
  field,
  httpStatus,
  ...(code ? { code } : {}),
  ...extra,
});
const runTx = (dbOrTx, fn) => (typeof dbOrTx?.transaction === "function" ? dbOrTx.transaction(fn) : fn(dbOrTx));

const halfDown = (x) => Math.floor(x * 2 + 1e-9) / 2;

export function isWeekend(iso) {
  const n = dayNo(iso);
  if (n === null) return false;
  const dow = new Date(n * 86_400_000).getUTCDay();
  return dow === 0 || dow === 6;
}

export function anniversaryOf(joiningDate) {
  if (typeof joiningDate !== "string" || dayNo(joiningDate) === null) return null;
  const [y, m, d] = joiningDate.split("-").map(Number);
  const iso = `${y + 1}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
  return dayNo(iso) !== null ? iso : `${y + 1}-02-28`;
}

function plusMonths(date, months) {
  const [y, m, d] = date.split("-").map(Number);
  const t = (m - 1) + months;
  const yy = y + Math.floor(t / 12);
  const mm = (t % 12) + 1;
  for (let dd = d; dd >= 28; dd -= 1) {
    const iso = `${yy}-${String(mm).padStart(2, "0")}-${String(dd).padStart(2, "0")}`;
    if (dayNo(iso) !== null) return iso;
  }
  return `${yy}-${String(mm).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

export function tenureBand(user, date) {
  if (!user || dayNo(date) === null) return null;
  if (user.employment_type === "intern") return "intern";
  const anniversary = anniversaryOf(user.joining_date);
  return anniversary && date < anniversary ? "under1" : "over1";
}

export function monthsCounted(joiningDate, year, uptoMonth = 12) {
  let n = 0;
  for (let m = 1; m <= uptoMonth; m += 1) {
    const fifteenth = `${year}-${String(m).padStart(2, "0")}-15`;
    if (!joiningDate || fifteenth >= joiningDate) n += 1;
  }
  return n;
}

async function getClosedHolidaySet(dbOrTx) {
  const rows = (
    await dbOrTx.query("SELECT holiday_date FROM holidays WHERE kind IN ('national', 'company')")
  ).rows;
  return new Set(rows.map((r) => r.holiday_date));
}

export function workingDaysWithOff(from, to, duration = "full", closedHolidays = new Set()) {
  const start = dayNo(from);
  const end = dayNo(to);
  if (start === null || end === null || end < start || !DURATIONS.includes(duration)) return 0;
  const isOff = (iso) => isWeekend(iso) || closedHolidays.has(iso);
  if (duration !== "full") {
    return start === end && !isOff(from) ? 0.5 : 0;
  }
  let days = 0;
  for (let n = start; n <= end; n += 1) {
    if (!isOff(isoOfDay(n))) days += 1;
  }
  return days;
}

function periodBounds(per, year, month) {
  const y = Number(year);
  if (per !== "month") return [`${y}-01-01`, `${y}-12-31`];
  const m = Number(month);
  const next = m === 12 ? `${y + 1}-01-01` : `${y}-${String(m + 1).padStart(2, "0")}-01`;
  return [`${y}-${String(m).padStart(2, "0")}-01`, isoOfDay(dayNo(next) - 1)];
}

function daysInPeriod(request, per, year, month, closedHolidays) {
  const [start, end] = periodBounds(per, year, month);
  if (request.to_date < start || request.from_date > end) return 0;
  const from = request.from_date > start ? request.from_date : start;
  const to = request.to_date < end ? request.to_date : end;
  return workingDaysWithOff(from, to, request.duration, closedHolidays);
}

function requestsClash(a, b) {
  if (!(a.from <= b.to && b.from <= a.to)) return false;
  const bothHalfSameDay =
    a.from === a.to && b.from === b.to && a.duration !== "full" && b.duration !== "full";
  return !(bothHalfSameDay && a.duration !== b.duration);
}

async function resolveManagerId(dbOrTx, user) {
  if (!user?.reporting_manager_id || user.reporting_manager_id === user.id) return null;
  const mgr = (
    await dbOrTx.query("SELECT id, status FROM users WHERE id = $1", [user.reporting_manager_id])
  ).rows[0];
  return mgr && mgr.status !== "inactive" ? mgr.id : null;
}

async function loadPolicyState(dbOrTx) {
  const meta = (await dbOrTx.query("SELECT * FROM leave_policy_meta WHERE id = 1")).rows[0];
  const rows = (await dbOrTx.query("SELECT * FROM leave_policy ORDER BY band, leave_type")).rows;
  const bands = { intern: {}, under1: {}, over1: {} };
  for (const r of rows) {
    bands[r.band][r.leave_type] = {
      label: r.label,
      accrual: r.accrual,
      amount: r.amount === null ? null : Number(r.amount),
      per: r.per === null ? null : Number(r.per),
      usableAfterMonths: Number(r.usable_after_months),
      carryForwardMax: Number(r.carry_forward_max),
      encashAbove: r.encash_above === null ? null : Number(r.encash_above),
      version: r.version,
    };
  }
  return {
    activeFrom: meta?.active_from ?? "2026-12-01",
    version: meta?.version ?? 1,
    updatedAt: meta?.updated_at ? new Date(meta.updated_at).toISOString() : null,
    bands,
  };
}

function formatHolidayRow(r) {
  return {
    id: r.id,
    date: r.holiday_date,
    name: r.name,
    kind: r.kind,
  };
}

function formatLeaveRow(r) {
  return {
    id: r.id,
    userId: r.user_id,
    type: r.leave_type,
    from: r.from_date,
    to: r.to_date,
    duration: r.duration,
    days: Number(r.days),
    reason: r.reason,
    contactPhone: r.contact_phone ?? "",
    status: r.status,
    stage: r.stage,
    managerId: r.manager_id ?? null,
    approverId: r.approver_id ?? null,
    appliedOn: r.applied_on,
    underPolicy: Boolean(r.under_policy),
    policyBand: r.policy_band ?? null,
    lopDays: Number(r.lop_days ?? 0),
    advisories: r.advisories ?? [],
    history: r.history ?? [],
    version: r.version,
  };
}

function countWorkingSpan(from, to, closedHolidays, approvedUnpaid = []) {
  const a = dayNo(from);
  const b = dayNo(to);
  if (a === null || b === null || b < a) return 0;
  let days = 0;
  for (let n = a; n <= b; n += 1) {
    const iso = isoOfDay(n);
    if (!isWeekend(iso) && !closedHolidays.has(iso)) days += 1;
  }
  for (const r of approvedUnpaid) {
    const start = Math.max(a, dayNo(r.from_date));
    const end = Math.min(b, dayNo(r.to_date));
    for (let n = start; n <= end; n += 1) {
      const iso = isoOfDay(n);
      if (!isWeekend(iso) && !closedHolidays.has(iso)) {
        days -= r.duration === "full" ? 1 : 0.5;
      }
    }
  }
  return Math.max(0, days);
}

// Computes live per-type leave balances from requests + openings + carry + policy accrual.
export async function getLeaveBalances(dbOrTx, { userId, date = officeNow().date, year = null, month = null }) {
  const user = (await dbOrTx.query("SELECT * FROM users WHERE id = $1", [userId])).rows[0];
  if (!user) return fail(`No employee with id ${userId}.`, "userId", 404);
  if (dayNo(date) === null) return fail("Pick a valid date.", "date", 400);

  const y = year !== null && year !== undefined ? Number(year) : Number(date.slice(0, 4));
  const m = month !== null && month !== undefined ? Number(month) : Number(date.slice(5, 7));
  if (!Number.isInteger(y) || y < 2000 || !Number.isInteger(m) || m < 1 || m > 12) {
    return fail("Invalid year or month.", "date", 400);
  }

  const closedHolidays = await getClosedHolidaySet(dbOrTx);
  const policyState = await loadPolicyState(dbOrTx);
  const band = tenureBand(user, date);
  const bandCfg = policyState.bands[band];
  const join = user.joining_date ?? null;

  const requests = (
    await dbOrTx.query(
      "SELECT * FROM leave_requests WHERE user_id = $1 AND status IN ('pending', 'approved')",
      [userId]
    )
  ).rows;
  const approvedUnpaid = requests.filter((r) => r.leave_type === "unpaid" && r.status === "approved");

  const openingRows = (
    await dbOrTx.query(
      "SELECT leave_type, adjust, carried_in FROM leave_openings WHERE user_id = $1 AND year = $2 AND as_of <= $3",
      [userId, y, date]
    )
  ).rows;
  const closeRow = (
    await dbOrTx.query("SELECT rows FROM leave_year_closes WHERE year = $1", [y - 1])
  ).rows[0];
  const prevCloseCarried = Number(closeRow?.rows?.[userId]?.carried ?? 0);

  const openingByType = new Map();
  const carriedByType = new Map();
  for (const o of openingRows) {
    openingByType.set(o.leave_type, (openingByType.get(o.leave_type) ?? 0) + Number(o.adjust ?? 0));
    carriedByType.set(o.leave_type, (carriedByType.get(o.leave_type) ?? 0) + Number(o.carried_in ?? 0));
  }

  const balances = {};
  for (const type of LEAVE_TYPES) {
    const cfg = bandCfg[type];
    const per = cfg.accrual === "perMonthReset" ? "month" : "year";
    const approved = requests
      .filter((r) => r.leave_type === type && r.status === "approved")
      .reduce((acc, r) => acc + daysInPeriod(r, per, y, m, closedHolidays), 0);
    const pending = requests
      .filter((r) => r.leave_type === type && r.status === "pending")
      .reduce((acc, r) => acc + daysInPeriod(r, per, y, m, closedHolidays), 0);

    if (cfg.accrual === "unlimited") {
      balances[type] = {
        type,
        band,
        accrual: cfg.accrual,
        entitled: null,
        opening: 0,
        carriedIn: 0,
        usable: null,
        approved,
        pending,
        left: null,
        balance: null,
      };
      continue;
    }

    let entitled = 0;
    let usableFrom = null;
    if (cfg.accrual === "perYear") {
      const joinInYear = join && join.slice(0, 4) === String(y) ? join : null;
      entitled = halfDown((cfg.amount * monthsCounted(joinInYear, y)) / 12);
    } else if (cfg.accrual === "perMonth") {
      const joinApplicable = join && join.slice(0, 4) <= String(y) ? join : null;
      entitled = cfg.amount * monthsCounted(joinApplicable, y, m);
    } else if (cfg.accrual === "perMonthReset") {
      entitled = cfg.amount;
    } else if (cfg.accrual === "per20Days") {
      const yearStart = `${y}-01-01`;
      const workFrom = join && join > yearStart ? join : yearStart;
      const workAsOf = `${y}-12-31` < date ? `${y}-12-31` : date;
      const worked = countWorkingSpan(workFrom, workAsOf, closedHolidays, approvedUnpaid);
      entitled = Math.floor(worked / (cfg.per || 20)) * cfg.amount;
      if (cfg.usableAfterMonths > 0 && join) {
        usableFrom = plusMonths(join, cfg.usableAfterMonths);
      }
    }

    const opening = openingByType.get(type) ?? 0;
    const carriedIn = (type === "earned" ? prevCloseCarried : 0) + (carriedByType.get(type) ?? 0);
    const unlockedAccrual = usableFrom && date < usableFrom ? 0 : entitled;
    const usable = Math.max(0, opening + carriedIn + unlockedAccrual);
    const left = Math.max(0, usable - approved);
    const balance = Math.max(0, usable - approved - pending);

    balances[type] = {
      type,
      band,
      accrual: cfg.accrual,
      entitled,
      opening,
      carriedIn,
      usable,
      ...(usableFrom ? { usableFrom } : {}),
      approved,
      pending,
      left,
      balance,
    };
  }

  return {
    ok: true,
    record: {
      userId,
      date,
      year: y,
      month: m,
      band,
      balances,
    },
  };
}

export async function listHolidays(db) {
  const rows = (await db.query("SELECT * FROM holidays ORDER BY holiday_date ASC")).rows;
  return { ok: true, record: { holidays: rows.map(formatHolidayRow) } };
}

export async function addHoliday(db, { actorId, date, name, kind = "company", now = Date.now() }) {
  const cleanDate = String(date ?? "").trim();
  const cleanName = String(name ?? "").trim();
  if (dayNo(cleanDate) === null) return fail("Pick a valid date (YYYY-MM-DD).", "date");
  if (cleanName.length < 2 || cleanName.length > 80) return fail("Holiday name must be 2 to 80 characters.", "name");
  if (!HOLIDAY_KINDS.includes(kind)) return fail("Choose national, company or optional.", "kind");

  return db.transaction(async (tx) => {
    const existing = (await tx.query("SELECT id FROM holidays WHERE holiday_date = $1", [cleanDate])).rows[0];
    if (existing) return fail(`There is already a holiday on ${cleanDate}.`, "date", 409);

    const seq = (await tx.query("SELECT nextval('holidays_seq') AS n")).rows[0].n;
    const id = `HOL-${seq}`;
    await tx.query(
      "INSERT INTO holidays (id, holiday_date, name, kind, created_by) VALUES ($1, $2, $3, $4, $5)",
      [id, cleanDate, cleanName, kind, actorId]
    );
    await writeAudit(tx, {
      actorId,
      userId: null,
      kind: "holiday-added",
      detail: `${id}: ${cleanName} (${cleanDate}, ${kind})`,
      meta: { holidayId: id, date: cleanDate, kind },
      now,
    });
    const row = (await tx.query("SELECT * FROM holidays WHERE id = $1", [id])).rows[0];
    return { ok: true, record: formatHolidayRow(row) };
  });
}

export async function removeHoliday(db, { actorId, holidayId, now = Date.now() }) {
  const today = officeNow(now).date;
  return db.transaction(async (tx) => {
    const row = (await tx.query("SELECT * FROM holidays WHERE id = $1 FOR UPDATE", [holidayId])).rows[0];
    if (!row) return fail("Holiday not found.", null, 404);
    if (row.holiday_date < today) return fail("Past holidays cannot be removed.", "date", 400);
    await tx.query("DELETE FROM holidays WHERE id = $1", [holidayId]);
    await writeAudit(tx, {
      actorId,
      userId: null,
      kind: "holiday-removed",
      detail: `${row.id}: ${row.name} (${row.holiday_date})`,
      meta: { holidayId: row.id, date: row.holiday_date },
      now,
    });
    return { ok: true, record: { id: row.id, deleted: true } };
  });
}

export async function getLeavePolicy(db) {
  return { ok: true, record: await loadPolicyState(db) };
}

export async function updateLeavePolicy(db, { actorId, band, type, changes = {}, expectedVersion = undefined, now = Date.now() }) {
  if (!LEAVE_BANDS.includes(band)) return fail("Choose intern, under1 or over1.", "band");
  if (!LEAVE_TYPES.includes(type) || type === "unpaid") return fail("Choose casual, sick, earned or wfh.", "type");
  if (!changes || typeof changes !== "object" || Array.isArray(changes) || Object.keys(changes).length === 0) {
    return fail("Provide at least one policy change.");
  }

  for (const [k, v] of Object.entries(changes)) {
    if (!EDITABLE_POLICY_FIELDS.includes(k)) return fail(`"${k}" cannot be changed.`, k);
    if (k === "per") {
      if (!Number.isInteger(v) || v < 1) return fail("Days worked per earned day must be an integer >= 1.", k);
      continue;
    }
    if (k === "encashAbove" && v === null) continue;
    if (k === "usableAfterMonths") {
      if (!Number.isInteger(v) || v < 0) return fail("usableAfterMonths must be an integer >= 0.", k);
      continue;
    }
    if (typeof v !== "number" || !Number.isFinite(v) || v < 0 || !Number.isInteger(v * 2)) {
      return fail("Enter whole or half days, 0 or more.", k);
    }
  }

  const nowIso = new Date(now).toISOString();
  return db.transaction(async (tx) => {
    const meta = (await tx.query("SELECT * FROM leave_policy_meta WHERE id = 1 FOR UPDATE")).rows[0];
    if (expectedVersion !== undefined && expectedVersion !== null && Number(expectedVersion) !== meta.version) {
      return fail("Leave policy was updated by someone else. Refresh and try again.", "version", 409, "stale-version");
    }

    const row = (
      await tx.query("SELECT * FROM leave_policy WHERE band = $1 AND leave_type = $2 FOR UPDATE", [band, type])
    ).rows[0];
    if (!row) return fail("Policy row not found.", null, 404);

    const nextAmount = Object.hasOwn(changes, "amount") ? changes.amount : row.amount;
    const nextPer = Object.hasOwn(changes, "per") ? changes.per : row.per;
    const nextUsable = Object.hasOwn(changes, "usableAfterMonths") ? changes.usableAfterMonths : row.usable_after_months;
    const nextCarry = Object.hasOwn(changes, "carryForwardMax") ? changes.carryForwardMax : row.carry_forward_max;
    const nextEncash = Object.hasOwn(changes, "encashAbove") ? changes.encashAbove : row.encash_above;

    await tx.query(
      `UPDATE leave_policy
       SET amount = $1, per = $2, usable_after_months = $3, carry_forward_max = $4, encash_above = $5,
           version = version + 1, updated_by = $6, updated_at = $7
       WHERE band = $8 AND leave_type = $9`,
      [nextAmount, nextPer, nextUsable, nextCarry, nextEncash, actorId, nowIso, band, type]
    );
    await tx.query(
      "UPDATE leave_policy_meta SET version = version + 1, updated_by = $1, updated_at = $2 WHERE id = 1",
      [actorId, nowIso]
    );

    await writeAudit(tx, {
      actorId,
      userId: null,
      kind: "leave-policy-updated",
      detail: `Updated ${band}.${type} policy`,
      meta: { band, type, changes },
      now,
    });

    return { ok: true, record: await loadPolicyState(tx) };
  });
}

export async function setLeaveOpening(db, { actorId, userId, type, year, asOf, adjust = 0, carriedIn = 0, now = Date.now() }) {
  if (!["casual", "sick", "earned"].includes(type)) return fail("Opening supports casual, sick or earned leave.", "type");
  const y = Number(year);
  if (!Number.isInteger(y) || y < 2000) return fail("Invalid year.", "year");
  const cleanAsOf = String(asOf ?? `${y}-01-01`).trim();
  if (dayNo(cleanAsOf) === null) return fail("Pick a valid asOf date.", "asOf");
  const adj = Number(adjust ?? 0);
  const carry = Number(carriedIn ?? 0);
  if (!Number.isFinite(adj) || !Number.isFinite(carry) || carry < 0) {
    return fail("Opening values must be valid numbers.", "adjust");
  }
  const nowIso = new Date(now).toISOString();

  return runTx(db, async (tx) => {
    const user = (await tx.query("SELECT id FROM users WHERE id = $1", [userId])).rows[0];
    if (!user) return fail(`No employee with id ${userId}.`, "userId", 404);

    await tx.query(
      `INSERT INTO leave_openings (user_id, leave_type, year, as_of, balance, adjust, carried_in, by_id, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $9)
       ON CONFLICT (user_id, leave_type, year) DO UPDATE
       SET as_of = EXCLUDED.as_of,
           balance = EXCLUDED.balance,
           adjust = EXCLUDED.adjust,
           carried_in = EXCLUDED.carried_in,
           by_id = EXCLUDED.by_id,
           updated_at = EXCLUDED.updated_at`,
      [userId, type, y, cleanAsOf, adj + carry, adj, carry, actorId, nowIso]
    );

    await writeAudit(tx, {
      actorId,
      userId,
      kind: "leave-opening-updated",
      detail: `${type} (${y}) adjust=${adj}, carriedIn=${carry}`,
      meta: { userId, type, year: y, asOf: cleanAsOf, adjust: adj, carriedIn: carry },
      now,
    });

    const bal = await getLeaveBalances(tx, { userId, date: cleanAsOf, year: y });
    return { ok: true, record: bal.record };
  });
}

export async function closeLeaveYear(db, { actorId, year, now = Date.now() }) {
  const y = Number(year);
  if (!Number.isInteger(y) || y < 2000) return fail("Give a valid year.", "year");
  const today = officeNow(now).date;
  const end = `${y}-12-31`;
  if (today <= end) return fail(`${y} has not ended yet.`, "year");
  const nowIso = new Date(now).toISOString();

  return db.transaction(async (tx) => {
    const existing = (await tx.query("SELECT year FROM leave_year_closes WHERE year = $1 FOR UPDATE", [y])).rows[0];
    if (existing) return fail(`${y} is already closed.`, "year", 409);

    const policy = await loadPolicyState(tx);
    const users = (await tx.query("SELECT id, joining_date, employment_type FROM users ORDER BY id")).rows;
    const rows = {};
    for (const u of users) {
      if (u.joining_date && u.joining_date > end) continue;
      const band = tenureBand(u, end);
      const bal = await getLeaveBalances(tx, { userId: u.id, date: end, year: y });
      const earned = bal.record.balances.earned;
      const cfg = policy.bands[band].earned;
      const earnedLeft = Math.max(0, earned.usable - earned.approved);
      const carried = Math.min(earnedLeft, cfg.carryForwardMax ?? 0);
      const encashed = cfg.encashAbove === null ? 0 : Math.max(0, earnedLeft - Math.max(cfg.encashAbove, carried));
      rows[u.id] = { band, earnedLeft, carried, encashed, lapsed: earnedLeft - carried - encashed };
    }

    await tx.query(
      "INSERT INTO leave_year_closes (year, closed_by, closed_on, rows, created_at) VALUES ($1, $2, $3, $4::jsonb, $5)",
      [y, actorId, today, JSON.stringify(rows), nowIso]
    );
    await writeAudit(tx, {
      actorId,
      userId: null,
      kind: "leave-year-closed",
      detail: `Closed leave year ${y}`,
      meta: { year: y, employeeCount: Object.keys(rows).length },
      now,
    });
    return { ok: true, record: { year: y, closedOn: today, rows } };
  });
}

function splitPeriods(from, to, duration, per, closedHolidays) {
  const [fy, fm] = from.split("-").map(Number);
  const [ty, tm] = to.split("-").map(Number);
  const key = (y, m) => (per === "month" ? y * 12 + m : y);
  const out = [];
  for (
    let [y, m] = [fy, fm];
    key(y, m) <= key(ty, tm);
    [y, m] = per !== "month" ? [y + 1, m] : m === 12 ? [y + 1, 1] : [y, m + 1]
  ) {
    const days = daysInPeriod({ from_date: from, to_date: to, duration }, per, y, m, closedHolidays);
    if (days > 0) out.push({ year: y, month: per === "month" ? m : null, days });
  }
  return out;
}

export async function applyLeave(
  db,
  { userId, type, from, to, duration = "full", reason = "", contactPhone = "", acceptLossOfPay = false, now = Date.now() }
) {
  const cleanType = String(type ?? "").trim();
  const cleanFrom = String(from ?? "").trim();
  const cleanTo = String(to ?? "").trim();
  const cleanDuration = String(duration ?? "full").trim();
  const cleanReason = String(reason ?? "").trim();
  const cleanPhone = String(contactPhone ?? "").trim();

  if (!LEAVE_TYPES.includes(cleanType)) return fail("Choose a leave type.", "type");
  if (dayNo(cleanFrom) === null) return fail("Pick a valid start date.", "from");
  if (dayNo(cleanTo) === null) return fail("Pick a valid end date.", "to");
  if (cleanTo < cleanFrom) return fail("The end date can't be before the start date.", "to");
  const today = officeNow(now).date;
  const earliest = isoOfDay(dayNo(today) - PAST_DAY_WINDOW);
  if (cleanFrom < earliest) {
    return fail(`Leave can be dated at most ${PAST_DAY_WINDOW} days back, so the earliest start date today is ${earliest}.`, "from");
  }
  if (cleanTo >= `${Number(cleanFrom.slice(0, 4)) + 1}${cleanFrom.slice(4)}`) {
    return fail("One request can't be a year or longer.", "to");
  }
  if (!DURATIONS.includes(cleanDuration)) return fail("Choose full day, first half or second half.", "duration");
  if (cleanDuration !== "full" && cleanFrom !== cleanTo) {
    return fail("A half day must start and end on the same date.", "duration");
  }
  if (!cleanReason) return fail("Reason is required.", "reason");
  if (/[<>]/.test(cleanReason)) return fail("Reason can't contain < or >.", "reason");

  const nowIso = new Date(now).toISOString();
  return db.transaction(async (tx) => {
    const user = (await tx.query("SELECT * FROM users WHERE id = $1 FOR UPDATE", [userId])).rows[0];
    if (!user) return fail(`No employee with id ${userId}.`, null, 404);
    if (user.status === "inactive") return fail(`${user.name} is inactive and can't apply for leave.`, null, 403);

    const closedHolidays = await getClosedHolidaySet(tx);
    const days = workingDaysWithOff(cleanFrom, cleanTo, cleanDuration, closedHolidays);
    if (days === 0) {
      return fail("Those dates are all weekends or holidays, so there's nothing to take.", "to");
    }

    for (let n = dayNo(cleanFrom); n <= dayNo(cleanTo); n += 1) {
      const iso = isoOfDay(n);
      if (isWeekend(iso) || closedHolidays.has(iso)) continue;
      const empState = await getEmploymentState(tx, userId, iso);
      if (empState === "before") {
        return fail("Leave cannot cover days before your joining date.", "from");
      }
      if (empState === "after") {
        return fail("Leave cannot cover days after your leaving date.", "to");
      }
    }

    // Non-WFH leave cannot cover days where attendance check-in is already recorded.
    if (cleanType !== "wfh") {
      const worked = (
        await tx.query(
          `SELECT work_date FROM attendance_days
           WHERE user_id = $1 AND work_date BETWEEN $2 AND $3 AND first_in IS NOT NULL
           ORDER BY work_date ASC`,
          [userId, cleanFrom, cleanTo]
        )
      ).rows.filter((d) => !isWeekend(d.work_date) && !closedHolidays.has(d.work_date));
      if (worked.length > 0) {
        return fail(`You checked in on ${worked[0].work_date}, so leave can't cover that day.`, "from");
      }
    }

    // Overlap check against pending/approved requests of same user.
    const existing = (
      await tx.query(
        "SELECT id, from_date, to_date, duration, status FROM leave_requests WHERE user_id = $1 AND status IN ('pending', 'approved') FOR UPDATE",
        [userId]
      )
    ).rows;
    const overlap = existing.find((r) =>
      requestsClash({ from: r.from_date, to: r.to_date, duration: r.duration }, { from: cleanFrom, to: cleanTo, duration: cleanDuration })
    );
    if (overlap) {
      return fail(
        `These dates overlap your ${overlap.status} request ${overlap.id} (${overlap.from_date} to ${overlap.to_date}).`,
        "from",
        409,
        "overlap"
      );
    }

    const band = tenureBand(user, cleanFrom);
    const policyState = await loadPolicyState(tx);
    const per = policyState.bands[band][cleanType].accrual === "perMonthReset" ? "month" : "year";
    const periods = splitPeriods(cleanFrom, cleanTo, cleanDuration, per, closedHolidays);
    const advisories = [];
    let lopDays = 0;

    if (CAPPED_TYPES.includes(cleanType)) {
      let remainingNeeded = days;
      let totalRoom = 0;
      for (const p of periods) {
        const asOf = `${p.year}-12-31` > today && p.year === Number(today.slice(0, 4)) ? today : `${p.year}-12-31`;
        const effectiveDate = cleanFrom > today ? cleanFrom : asOf;
        const balRes = await getLeaveBalances(tx, { userId, date: effectiveDate, year: p.year, month: p.month ?? 1 });
        const b = balRes.record.balances[cleanType];
        totalRoom += Math.max(0, b.balance);
        if (b.balance < p.days) {
          if (!acceptLossOfPay) {
            const label = p.month ? `${MONTHS[p.month - 1]} ${p.year}` : String(p.year);
            return fail(
              `Not enough ${cleanType} leave in ${label}: ${b.balance} free (${b.approved} approved, ${b.pending} pending), need ${p.days}.`,
              "type",
              400,
              "insufficient-balance"
            );
          }
        }
      }
      lopDays = Math.max(0, remainingNeeded - totalRoom);
    } else if (cleanType === "wfh") {
      for (const p of periods) {
        const balRes = await getLeaveBalances(tx, { userId, date: cleanFrom > today ? cleanFrom : today, year: p.year, month: p.month });
        const b = balRes.record.balances.wfh;
        if (b.balance < p.days) {
          advisories.push({
            code: "wfh-limit",
            message: `This goes over the ${b.entitled} work-from-home days allowed in ${MONTHS[p.month - 1]} ${p.year}.`,
          });
        }
      }
    }

    if (cleanType === "sick" && days > 2) {
      advisories.push({ code: "certificate", message: "A medical certificate is needed for sick leave over 2 days." });
    }
    if (days >= 3 && cleanFrom >= today && dayNo(cleanFrom) - dayNo(today) < 7) {
      advisories.push({ code: "short-notice", message: "Requests for 3 or more days should be sent at least 7 days ahead." });
    }

    const managerId = await resolveManagerId(tx, user);
    const route = await approverFor(tx, userId, "leave", today);
    const initialStage = route.approverId ? "manager" : "hr";
    const history = [{ stage: initialStage, byUserId: userId, decision: "applied", at: nowIso, note: "" }];
    let status = "pending";
    let stage = initialStage;
    let approverId = null;

    if (user.role === "admin") {
      history.push({ stage: "manager", byUserId: userId, decision: "auto-approved", at: nowIso, note: "Auto-approved (Admin)" });
      history.push({ stage: "hr", byUserId: userId, decision: "auto-approved", at: nowIso, note: "Auto-approved (Admin)" });
      status = "approved";
      stage = "done";
      approverId = userId;
    }

    const seq = (await tx.query("SELECT nextval('leave_requests_seq') AS n")).rows[0].n;
    const id = `LV-${seq}`;

    await tx.query(
      `INSERT INTO leave_requests
         (id, user_id, leave_type, from_date, to_date, duration, days, reason, contact_phone,
          status, stage, manager_id, approver_id, applied_on, under_policy, policy_band, lop_days,
          advisories, history, version, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9,
               $10, $11, $12, $13, $14, TRUE, $15, $16,
               $17::jsonb, $18::jsonb, 1, $19, $19)`,
      [
        id,
        userId,
        cleanType,
        cleanFrom,
        cleanTo,
        cleanDuration,
        days,
        cleanReason,
        cleanPhone,
        status,
        stage,
        managerId,
        approverId,
        today,
        band,
        lopDays,
        JSON.stringify(advisories),
        JSON.stringify(history),
        nowIso,
      ]
    );

    await writeAudit(tx, {
      actorId: userId,
      userId,
      kind: status === "approved" ? "leave-auto-approved" : "leave-requested",
      detail: `${id}: ${cleanType} ${cleanFrom}..${cleanTo} (${days}d)`,
      meta: { requestId: id, type: cleanType, from: cleanFrom, to: cleanTo, days, lopDays },
      now,
    });

    const saved = (await tx.query("SELECT * FROM leave_requests WHERE id = $1", [id])).rows[0];
    return { ok: true, record: formatLeaveRow(saved) };
  });
}

// Cancel own leave: allowed while pending OR approved strictly in the future (from > today).
export async function cancelLeave(db, { actorId, requestId, now = Date.now() }) {
  const today = officeNow(now).date;
  const nowIso = new Date(now).toISOString();

  return db.transaction(async (tx) => {
    const row = (await tx.query("SELECT * FROM leave_requests WHERE id = $1 FOR UPDATE", [requestId])).rows[0];
    if (!row) return fail(`No leave request ${requestId}.`, null, 404);
    if (row.user_id !== actorId) {
      return fail("Only the person who asked for this leave can cancel it.", null, 403);
    }
    if (row.status === "cancelled" || row.status === "rejected") {
      return fail(`This request is already ${row.status}, so it can't be cancelled.`, null, 400);
    }
    if (row.status === "approved" && row.from_date <= today) {
      return fail("Approved leave can only be cancelled when it starts in the future.", null, 400);
    }

    const history = [
      ...(row.history ?? []),
      { stage: row.stage, byUserId: actorId, decision: "cancelled", at: nowIso, note: "" },
    ];
    await tx.query(
      `UPDATE leave_requests
       SET status = 'cancelled', stage = 'done', history = $1::jsonb, version = version + 1, updated_at = $2
       WHERE id = $3`,
      [JSON.stringify(history), nowIso, row.id]
    );
    await writeAudit(tx, {
      actorId,
      userId: row.user_id,
      kind: "leave-cancelled",
      detail: `${row.id} cancelled (${row.status} -> cancelled)`,
      meta: { requestId: row.id, previousStatus: row.status },
      now,
    });

    const updated = (await tx.query("SELECT * FROM leave_requests WHERE id = $1", [row.id])).rows[0];
    return { ok: true, record: formatLeaveRow(updated) };
  });
}

async function countOtherHrApprovers(tx, subjectUserId) {
  const rows = (
    await tx.query(
      `SELECT u.id
       FROM users u
       JOIN role_permissions rp ON rp.role_key = u.role
       WHERE rp.permission_id = 'leave:approve' AND u.status <> 'inactive' AND u.id <> $1`,
      [subjectUserId]
    )
  ).rows;
  return rows.length;
}

// Manager relation OR HR/Admin (leave:approve) when nobody manages or at HR stage. Never self.
// Idempotent: retrying on an already-decided request with matching version returns 200 current state.
export async function decideLeave(
  db,
  { actorId, actorRole = null, actorPerms, requestId, decision, note = "", expectedVersion = undefined, now = Date.now() }
) {
  if (decision !== "approve" && decision !== "reject") {
    return fail('Decision must be "approve" or "reject".', "decision", 400);
  }
  const cleanNote = String(note ?? "").trim();
  if (cleanNote.length > 200) return fail("Keep the note to 200 characters.", "note", 400);
  const nowIso = new Date(now).toISOString();
  const today = officeNow(now).date;

  return db.transaction(async (tx) => {
    const row = (await tx.query("SELECT * FROM leave_requests WHERE id = $1 FOR UPDATE", [requestId])).rows[0];
    if (!row) return fail(`No leave request ${requestId}.`, null, 404);

    if (row.user_id === actorId) {
      return fail("You can't decide your own leave request.", null, 403);
    }

    const effectiveRole =
      actorRole ?? (await tx.query("SELECT role FROM users WHERE id = $1", [actorId])).rows[0]?.role ?? null;
    const route = await routeFor(tx, { userId: row.user_id, kind: "leave", sentOn: row.applied_on }, today);
    const hasLeaveApprove = can(actorPerms, "leave:approve");
    const isResolvedMgr = decidesRoute(route, actorId);
    const alreadyMgrApproved = (row.history ?? []).some(
      (h) => h.stage === "manager" && h.byUserId === actorId && h.decision === "approved"
    );
    const mgrStageCompleted = (row.history ?? []).some(
      (h) => h.stage === "manager" && h.decision === "approved"
    );
    const fallbackOk = await isFallbackAllowed(tx, {
      actorRole: effectiveRole,
      actorPerms,
      permission: "leave:approve",
      fallbackRole: route.fallbackRole,
    });

    // Authorization check first so unauthorized users always get 403 even on decided rows.
    const anyApproverRole = hasLeaveApprove || isResolvedMgr || (alreadyMgrApproved && row.status !== "pending");
    if (!anyApproverRole && !alreadyMgrApproved) {
      await writeAudit(tx, {
        actorId,
        userId: row.user_id,
        kind: "access-denied",
        detail: `Denied leave decision on ${row.id}`,
        meta: { permission: "leave:approve", requestId: row.id },
        now,
      });
      return fail("You don't have permission to decide this leave request.", null, 403);
    }

    if (expectedVersion !== undefined && expectedVersion !== null && Number(expectedVersion) !== row.version) {
      return fail("This request was changed by someone else. Refresh and try again.", "version", 409, "stale-version");
    }

    // Already finalized: idempotent return for approve (and retry of existing rejection).
    if (row.status !== "pending") {
      if (row.status === "approved" || row.status === "rejected" || decision === "approve") {
        return { ok: true, record: formatLeaveRow(row) };
      }
      return fail(`This request is already ${row.status}.`, null, 400);
    }

    // Stage authorization while still pending (resolved at read time via MG1 routeFor):
    const mgrCanDecide = route.approverId !== null;
    if (row.stage === "manager") {
      if (mgrCanDecide && !isResolvedMgr) {
        return fail("Only the requester's resolved approver can decide the manager stage right now.", null, 403);
      }
      if (!mgrCanDecide && !fallbackOk) {
        return fail("Only HR or an Admin can decide this leave request.", null, 403);
      }
    } else if (row.stage === "hr") {
      if (decision === "approve" && alreadyMgrApproved && !hasLeaveApprove) {
        return { ok: true, record: formatLeaveRow(row) };
      }
      const hrStageAllowed = mgrStageCompleted || mgrCanDecide ? hasLeaveApprove : fallbackOk;
      if (!hrStageAllowed) {
        await writeAudit(tx, {
          actorId,
          userId: row.user_id,
          kind: "access-denied",
          detail: `Denied HR-stage leave decision on ${row.id}`,
          meta: { permission: "leave:approve", requestId: row.id },
          now,
        });
        return fail("Only HR or an Admin can decide this leave request at the HR stage.", null, 403);
      }
    }

    if (decision === "reject" && !cleanNote) {
      return fail("Add a note saying why the request is rejected.", "note", 400);
    }

    const entry = {
      stage: row.stage,
      byUserId: actorId,
      decision: decision === "approve" ? "approved" : "rejected",
      at: nowIso,
      note: cleanNote,
    };

    if (decision === "reject") {
      const history = [...(row.history ?? []), entry];
      await tx.query(
        `UPDATE leave_requests
         SET status = 'rejected', stage = 'done', approver_id = $1, history = $2::jsonb, version = version + 1, updated_at = $3
         WHERE id = $4`,
        [actorId, JSON.stringify(history), nowIso, row.id]
      );
      await writeAudit(tx, {
        actorId,
        userId: row.user_id,
        kind: "leave-rejected",
        detail: `${row.id} rejected at ${row.stage}: ${cleanNote}`,
        meta: { requestId: row.id, stage: row.stage },
        now,
      });
      if (row.stage === "manager") {
        await recordEscalatedDecision(tx, route, {
          deciderId: actorId,
          requesterId: row.user_id,
          detail: `Leave ${row.id} rejected after escalation`,
          now,
        });
      }
      return { ok: true, record: formatLeaveRow((await tx.query("SELECT * FROM leave_requests WHERE id = $1", [row.id])).rows[0]) };
    }

    // Advance stage or finalize approval (if HR fallback decided manager stage, finish cleanly).
    let nextStage = "done";
    let nextStatus = "approved";
    const extraEntries = [];

    if (row.stage === "manager" && route.approverId !== null) {
      const hrCount = await countOtherHrApprovers(tx, row.user_id);
      if (hrCount > 0) {
        nextStage = "hr";
        nextStatus = "pending";
      } else {
        extraEntries.push({
          stage: "hr",
          byUserId: null,
          decision: "skipped",
          at: nowIso,
          note: "Nobody else can decide the HR stage",
        });
      }
    }

    const closedHolidays = await getClosedHolidaySet(tx);
    if (nextStatus === "approved") {
      for (let n = dayNo(row.from_date); n <= dayNo(row.to_date); n += 1) {
        const iso = isoOfDay(n);
        if (isWeekend(iso) || closedHolidays.has(iso)) continue;
        const empState = await getEmploymentState(tx, row.user_id, iso);
        if (empState !== "during") {
          return fail("This request no longer matches the employee's employment period.", "from", 400);
        }
      }
    }
    const liveDays = workingDaysWithOff(row.from_date, row.to_date, row.duration, closedHolidays);

    const history = [...(row.history ?? []), entry, ...extraEntries];
    await tx.query(
      `UPDATE leave_requests
       SET status = $1, stage = $2, days = $3, approver_id = $4, history = $5::jsonb, version = version + 1, updated_at = $6
       WHERE id = $7`,
      [nextStatus, nextStage, liveDays, actorId, JSON.stringify(history), nowIso, row.id]
    );

    await writeAudit(tx, {
      actorId,
      userId: row.user_id,
      kind: nextStatus === "approved" ? "leave-approved" : "leave-manager-approved",
      detail: `${row.id} ${nextStatus === "approved" ? "approved" : "forwarded to HR"} (${row.from_date}..${row.to_date})`,
      meta: { requestId: row.id, status: nextStatus, stage: nextStage, date: today },
      now,
    });
    if (row.stage === "manager") {
      await recordEscalatedDecision(tx, route, {
        deciderId: actorId,
        requesterId: row.user_id,
        detail: `Leave ${row.id} approved after escalation`,
        now,
      });
    }

    const updated = (await tx.query("SELECT * FROM leave_requests WHERE id = $1", [row.id])).rows[0];
    return { ok: true, record: formatLeaveRow(updated) };
  });
}

export async function listLeaveRequests(db, { viewerId, viewerPerms, status = null, userId = null }) {
  const canAll = can(viewerPerms, "leave:approve") || can(viewerPerms, "users:view");
  const rows = (await db.query("SELECT * FROM leave_requests ORDER BY created_at DESC, id DESC")).rows;
  let visible = rows;

  if (!canAll) {
    const reports = new Set(
      (await db.query("SELECT id FROM users WHERE reporting_manager_id = $1", [viewerId])).rows.map((r) => r.id)
    );
    visible = rows.filter((r) => r.user_id === viewerId || reports.has(r.user_id));
  }
  if (userId) visible = visible.filter((r) => r.user_id === userId);
  if (status) visible = visible.filter((r) => r.status === status);
  return { ok: true, record: { requests: visible.map(formatLeaveRow) } };
}

export async function getLeaveRequest(db, { viewerId, viewerPerms, requestId, now = Date.now() }) {
  const row = (await db.query("SELECT * FROM leave_requests WHERE id = $1", [requestId])).rows[0];
  if (!row) return fail(`No leave request ${requestId}.`, null, 404);
  const subject = (await db.query("SELECT reporting_manager_id FROM users WHERE id = $1", [row.user_id])).rows[0];
  const route = await routeFor(db, { userId: row.user_id, kind: "leave", sentOn: row.applied_on }, officeNow(now).date);
  const allowed =
    row.user_id === viewerId ||
    subject?.reporting_manager_id === viewerId ||
    decidesRoute(route, viewerId) ||
    can(viewerPerms, "leave:approve") ||
    can(viewerPerms, "users:view");
  if (!allowed) return fail("Not found.", null, 404);
  return { ok: true, record: formatLeaveRow(row) };
}