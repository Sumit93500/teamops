import { writeAudit } from "./audit.js";
import { getEmploymentState } from "./employees.js";
import { dayNo, isoOfDay, officeNow } from "./geo.js";
import { can } from "./rbac.js";

export const LICENCE_STATUSES = ["active", "cancelled"];
export const MAX_RUPEES_BIG = 100_000_000_000n;
const DATE_MIN = "1990-01-01";
const DATE_MAX = "2100-12-31";

const fail = (error, field = null, httpStatus = 400, code = null) => ({
  ok: false,
  error,
  field,
  httpStatus,
  ...(code ? { code } : {}),
});
const runTx = (dbOrTx, fn) => (typeof dbOrTx?.transaction === "function" ? dbOrTx.transaction(fn) : fn(dbOrTx));

function checkVersion(expected, actual) {
  if (expected === undefined || expected === null) return null;
  if (Number(expected) !== Number(actual)) {
    return fail("This record was updated by someone else. Refresh and try again.", "version", 409, "stale-version");
  }
  return null;
}

function cleanText(value, label, { min = 0, max = 120, required = false } = {}) {
  const s = String(value ?? "").trim();
  if (!s) return required ? { error: `${label} is required.` } : { value: "" };
  if (/[<>]/.test(s)) return { error: `${label} can't contain < or >.` };
  if (s.length < min) return { error: `${label} needs at least ${min} characters.` };
  if (s.length > max) return { error: `${label} can be at most ${max} characters.` };
  return { value: s };
}

function parseCostPaise(fields = {}, requiredDefaultZero = false) {
  const hasPaise = "costPerYearPaise" in fields && fields.costPerYearPaise !== undefined && fields.costPerYearPaise !== null && fields.costPerYearPaise !== "";
  const hasRupees = "costPerYear" in fields && fields.costPerYear !== undefined && fields.costPerYear !== null && fields.costPerYear !== "";
  if (!hasPaise && !hasRupees) {
    return requiredDefaultZero ? { value: 0n } : { value: undefined };
  }
  if (hasPaise) {
    const n = Number(fields.costPerYearPaise);
    if (!Number.isSafeInteger(n) || n < 0 || BigInt(n) > MAX_RUPEES_BIG * 100n) {
      return { error: "Cost per year must be a non-negative integer in paise." };
    }
    return { value: BigInt(n) };
  }
  const raw = fields.costPerYear;
  if (typeof raw === "number" && !Number.isFinite(raw)) {
    return { error: "Enter a valid cost per year." };
  }
  const s = typeof raw === "number" ? String(raw) : String(raw).trim();
  const m = /^(\d+)(?:\.(\d{1,2}))?$/.exec(s);
  if (!m) return { error: "Cost per year must be 0 or more with at most 2 decimals." };
  const paise = BigInt(m[1]) * 100n + BigInt((m[2] ?? "").padEnd(2, "0"));
  if (paise > MAX_RUPEES_BIG * 100n) return { error: "Cost per year exceeds maximum allowed amount." };
  return { value: paise };
}

function validDate(iso, label) {
  const s = String(iso ?? "").trim();
  if (!s || dayNo(s) === null || s < DATE_MIN || s > DATE_MAX) return { error: `${label}: pick a valid date.` };
  return { value: s };
}

function addDaysIso(iso, days) {
  return isoOfDay(dayNo(iso) + days);
}

function formatSeat(row) {
  return {
    id: row.id,
    licenceId: row.licence_id,
    personId: row.person_id,
    assignedAt: row.assigned_at,
    assignedBy: row.assigned_by,
    revokedAt: row.revoked_at ?? null,
    revokedBy: row.revoked_by ?? null,
    notes: row.notes ?? "",
    version: Number(row.version),
  };
}

function formatLicence(row, usedCount, includeCosts, seats = undefined) {
  const totalSeats = Number(row.seats);
  const used = Number(usedCount ?? 0);
  const out = {
    id: row.id,
    software: row.software,
    vendorId: row.vendor_id ?? null,
    vendorName: row.vendor_name ?? "",
    seats: totalSeats,
    used,
    free: Math.max(0, totalSeats - used),
    renewalDate: row.renewal_date,
    status: row.status,
    notes: row.notes ?? "",
    version: Number(row.version),
  };
  if (includeCosts) {
    out.costPerYearPaise = Number(row.cost_per_year_paise);
  }
  if (seats !== undefined) {
    out.seatsList = seats.map(formatSeat);
  }
  return out;
}

// ---------- reads ----------

export async function listLicences(db, { viewerPerms, status = null } = {}) {
  const includeCosts = can(viewerPerms, "it:licences-view-costs");
  const params = [];
  const where = status ? ((params.push(String(status)), "WHERE l.status = $1")) : "";
  const rows = (
    await db.query(
      `SELECT l.*,
              COALESCE((SELECT COUNT(*) FROM licence_assignments a WHERE a.licence_id = l.id AND a.revoked_at IS NULL), 0)::int AS used_count
       FROM licences l
       ${where}
       ORDER BY l.software ASC, l.id ASC`,
      params
    )
  ).rows;
  return {
    ok: true,
    record: {
      licences: rows.map((r) => formatLicence(r, r.used_count, includeCosts)),
    },
  };
}

export async function getLicence(db, { viewerPerms, licenceId, includeRevoked = false }) {
  const includeCosts = can(viewerPerms, "it:licences-view-costs");
  const row = (await db.query("SELECT * FROM licences WHERE id = $1", [licenceId])).rows[0];
  if (!row) return fail("Licence not found.", null, 404);
  const seats = (
    await db.query(
      `SELECT * FROM licence_assignments
       WHERE licence_id = $1 ${includeRevoked ? "" : "AND revoked_at IS NULL"}
       ORDER BY assigned_at ASC, id ASC`,
      [row.id]
    )
  ).rows;
  const activeCount = includeRevoked ? seats.filter((s) => !s.revoked_at).length : seats.length;
  return {
    ok: true,
    record: formatLicence(row, activeCount, includeCosts, seats),
  };
}

export async function listExpiringLicences(
  db,
  { viewerPerms, days = 30, includeExpired = false, now = Date.now() } = {}
) {
  const d = Number(days);
  if (!Number.isInteger(d) || d < 0 || d > 366) {
    return fail("Days must be an integer between 0 and 366.", "days");
  }
  const includeCosts = can(viewerPerms, "it:licences-view-costs");
  const today = officeNow(now).date;
  const until = addDaysIso(today, d);
  const rows = (
    await db.query(
      `SELECT l.*,
              COALESCE((SELECT COUNT(*) FROM licence_assignments a WHERE a.licence_id = l.id AND a.revoked_at IS NULL), 0)::int AS used_count
       FROM licences l
       WHERE l.status = 'active'
         AND l.renewal_date <= $1
         ${includeExpired ? "" : "AND l.renewal_date >= $2"}
       ORDER BY l.renewal_date ASC, l.software ASC`,
      includeExpired ? [until] : [until, today]
    )
  ).rows;
  return {
    ok: true,
    record: {
      asOf: today,
      days: d,
      licences: rows.map((r) => formatLicence(r, r.used_count, includeCosts)),
    },
  };
}

export async function listUnderUsedLicences(db, { viewerPerms }) {
  const res = await listLicences(db, { viewerPerms, status: "active" });
  const underUsed = res.record.licences
    .filter((l) => l.free > 0)
    .sort((a, b) => b.free - a.free || a.software.localeCompare(b.software));
  return { ok: true, record: { licences: underUsed } };
}

export async function listMySeats(db, { viewerId }) {
  const rows = (
    await db.query(
      `SELECT a.id AS seat_id, a.licence_id, l.software, a.assigned_at, l.renewal_date, l.status AS licence_status
       FROM licence_assignments a
       JOIN licences l ON l.id = a.licence_id
       WHERE a.person_id = $1 AND a.revoked_at IS NULL
       ORDER BY l.software ASC, a.assigned_at ASC`,
      [viewerId]
    )
  ).rows;
  return {
    ok: true,
    record: {
      seats: rows.map((r) => ({
        seatId: r.seat_id,
        licenceId: r.licence_id,
        software: r.software,
        assignedAt: r.assigned_at,
        renewalDate: r.renewal_date,
        licenceStatus: r.licence_status,
      })),
    },
  };
}

export async function listLeaverSeats(db, { personId = null, now = Date.now() } = {}) {
  const today = officeNow(now).date;
  const rows = (
    await db.query(
      `SELECT a.*, l.software, u.name AS person_name, u.status AS person_status, u.date_of_leaving
       FROM licence_assignments a
       JOIN licences l ON l.id = a.licence_id
       JOIN users u ON u.id = a.person_id
       WHERE a.revoked_at IS NULL
         ${personId ? "AND a.person_id = $1" : ""}
       ORDER BY u.name ASC, l.software ASC`,
      personId ? [personId] : []
    )
  ).rows;

  const stateCache = new Map();
  const out = [];
  for (const r of rows) {
    let empState = stateCache.get(r.person_id);
    if (!empState) {
      empState = await getEmploymentState(db, r.person_id, today);
      stateCache.set(r.person_id, empState);
    }
    const left =
      r.person_status === "inactive" ||
      empState !== "during" ||
      (r.date_of_leaving && r.date_of_leaving <= today);
    if (left) {
      out.push({
        ...formatSeat(r),
        software: r.software,
        personName: r.person_name,
        exitDate: r.date_of_leaving ?? null,
      });
    }
  }
  return { ok: true, record: { unreturned: out } };
}

export async function getLicenceCostSummary(db) {
  const rows = (
    await db.query(
      `SELECT l.id, l.software, l.seats, l.cost_per_year_paise, l.renewal_date,
              COALESCE((SELECT COUNT(*) FROM licence_assignments a WHERE a.licence_id = l.id AND a.revoked_at IS NULL), 0)::int AS used_count
       FROM licences l
       WHERE l.status = 'active'
       ORDER BY l.cost_per_year_paise DESC, l.software ASC`
    )
  ).rows;

  let totalPaise = 0n;
  const licences = rows.map((r) => {
    totalPaise += BigInt(r.cost_per_year_paise);
    return {
      id: r.id,
      software: r.software,
      seats: Number(r.seats),
      used: Number(r.used_count),
      renewalDate: r.renewal_date,
      costPerYearPaise: Number(r.cost_per_year_paise),
    };
  });
  return {
    ok: true,
    record: {
      totalCostPerYearPaise: Number(totalPaise),
      activeCount: licences.length,
      licences,
    },
  };
}

// ---------- writes ----------

export async function createLicence(db, { actorId, actorPerms, fields = {}, now = Date.now() }) {
  const swRes = cleanText(fields.software, "Software", { min: 2, max: 80, required: true });
  if (swRes.error) return fail(swRes.error, "software");

  const seats = Number(fields.seats);
  if (!Number.isInteger(seats) || seats < 1 || seats > 100000) {
    return fail("Enter the number of seats, 1 to 100,000.", "seats");
  }

  const costRes = parseCostPaise(fields, true);
  if (costRes.error) return fail(costRes.error, "costPerYear");

  const renRes = validDate(fields.renewalDate, "Renewal date");
  if (renRes.error) return fail(renRes.error, "renewalDate");

  const status = fields.status ?? "active";
  if (!LICENCE_STATUSES.includes(status)) return fail("Status must be active or cancelled.", "status");

  const vendorId = fields.vendorId ? String(fields.vendorId).trim() : null;
  const vendorNameRes = cleanText(fields.vendorName ?? "", "Vendor", { max: 80 });
  if (vendorNameRes.error) return fail(vendorNameRes.error, "vendorName");
  const notesRes = cleanText(fields.notes ?? "", "Notes", { max: 300 });
  if (notesRes.error) return fail(notesRes.error, "notes");

  const nowIso = new Date(now).toISOString();
  const includeCosts = can(actorPerms, "it:licences-view-costs");

  try {
    return await runTx(db, async (tx) => {
      const seq = (await tx.query("SELECT nextval('licences_seq') AS n")).rows[0].n;
      const id = `LIC-${seq}`;
      await tx.query(
        `INSERT INTO licences
           (id, software, vendor_id, vendor_name, seats, cost_per_year_paise, renewal_date, status, notes, version, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, 1, $10, $10)`,
        [
          id,
          swRes.value,
          vendorId,
          vendorNameRes.value,
          seats,
          costRes.value.toString(),
          renRes.value,
          status,
          notesRes.value,
          nowIso,
        ]
      );
      await writeAudit(tx, {
        actorId,
        userId: null,
        kind: "licence-added",
        detail: `${id}: ${swRes.value} (${seats} seats)`,
        meta: { licenceId: id, seats, renewalDate: renRes.value },
        now,
      });
      const saved = (await tx.query("SELECT * FROM licences WHERE id = $1", [id])).rows[0];
      return { ok: true, record: formatLicence(saved, 0, includeCosts) };
    });
  } catch (err) {
    if (err?.code === "23505") {
      return fail(`${swRes.value} already has an active licence.`, "software", 409);
    }
    throw err;
  }
}

export async function updateLicence(
  db,
  { actorId, actorPerms, licenceId, changes = {}, expectedVersion = undefined, now = Date.now() }
) {
  const canCosts = can(actorPerms, "it:licences-view-costs");
  if (("costPerYear" in changes || "costPerYearPaise" in changes) && !canCosts) {
    return fail("You don't have permission to change a licence's cost.", "costPerYear", 403);
  }
  const nowIso = new Date(now).toISOString();

  try {
    return await db.transaction(async (tx) => {
      const row = (await tx.query("SELECT * FROM licences WHERE id = $1 FOR UPDATE", [licenceId])).rows[0];
      if (!row) return fail("Licence not found.", null, 404);
      const vErr = checkVersion(expectedVersion, row.version);
      if (vErr) return vErr;

      let nextSw = row.software;
      if ("software" in changes) {
        const sr = cleanText(changes.software, "Software", { min: 2, max: 80, required: true });
        if (sr.error) return fail(sr.error, "software");
        nextSw = sr.value;
      }
      let nextSeats = Number(row.seats);
      if ("seats" in changes) {
        const n = Number(changes.seats);
        if (!Number.isInteger(n) || n < 1 || n > 100000) {
          return fail("Enter the number of seats, 1 to 100,000.", "seats");
        }
        nextSeats = n;
      }

      const used = (
        await tx.query(
          "SELECT COUNT(*)::int AS cnt FROM licence_assignments WHERE licence_id = $1 AND revoked_at IS NULL",
          [row.id]
        )
      ).rows[0].cnt;
      if (nextSeats < used) {
        return fail(`${used} seats are in use: revoke some before lowering it to ${nextSeats}.`, "seats", 409);
      }

      let nextCost = BigInt(row.cost_per_year_paise);
      if ("costPerYear" in changes || "costPerYearPaise" in changes) {
        const cr = parseCostPaise(changes, false);
        if (cr.error) return fail(cr.error, "costPerYear");
        if (cr.value !== undefined) nextCost = cr.value;
      }

      let nextRenewal = row.renewal_date;
      if ("renewalDate" in changes) {
        const rr = validDate(changes.renewalDate, "Renewal date");
        if (rr.error) return fail(rr.error, "renewalDate");
        nextRenewal = rr.value;
      }

      let nextStatus = row.status;
      if ("status" in changes) {
        if (!LICENCE_STATUSES.includes(changes.status)) {
          return fail("Status must be active or cancelled.", "status");
        }
        nextStatus = changes.status;
      }

      const nextVendorId = "vendorId" in changes ? (changes.vendorId ? String(changes.vendorId).trim() : null) : row.vendor_id;
      let nextVendorName = row.vendor_name;
      if ("vendorName" in changes) {
        const vr = cleanText(changes.vendorName ?? "", "Vendor", { max: 80 });
        if (vr.error) return fail(vr.error, "vendorName");
        nextVendorName = vr.value;
      }
      let nextNotes = row.notes;
      if ("notes" in changes) {
        const nr = cleanText(changes.notes ?? "", "Notes", { max: 300 });
        if (nr.error) return fail(nr.error, "notes");
        nextNotes = nr.value;
      }

      await tx.query(
        `UPDATE licences
         SET software = $1, vendor_id = $2, vendor_name = $3, seats = $4, cost_per_year_paise = $5,
             renewal_date = $6, status = $7, notes = $8, version = version + 1, updated_at = $9
         WHERE id = $10`,
        [
          nextSw,
          nextVendorId,
          nextVendorName,
          nextSeats,
          nextCost.toString(),
          nextRenewal,
          nextStatus,
          nextNotes,
          nowIso,
          row.id,
        ]
      );
      await writeAudit(tx, {
        actorId,
        userId: null,
        kind: "licence-changed",
        detail: `${row.id}: updated`,
        meta: { licenceId: row.id },
        now,
      });

      const updated = (await tx.query("SELECT * FROM licences WHERE id = $1", [row.id])).rows[0];
      return { ok: true, record: formatLicence(updated, used, canCosts) };
    });
  } catch (err) {
    if (err?.code === "23505") {
      return fail("An active licence for that software already exists.", "software", 409);
    }
    throw err;
  }
}

export async function renewLicence(
  db,
  {
    actorId,
    actorPerms,
    licenceId,
    renewalDate,
    seats = undefined,
    costPerYear = undefined,
    costPerYearPaise = undefined,
    notes = undefined,
    expectedVersion = undefined,
    now = Date.now(),
  }
) {
  const canCosts = can(actorPerms, "it:licences-view-costs");
  if ((costPerYear !== undefined || costPerYearPaise !== undefined) && !canCosts) {
    return fail("You don't have permission to change a licence's cost.", "costPerYear", 403);
  }
  const renRes = validDate(renewalDate, "Renewal date");
  if (renRes.error) return fail(renRes.error, "renewalDate");
  const nowIso = new Date(now).toISOString();

  return db.transaction(async (tx) => {
    const row = (await tx.query("SELECT * FROM licences WHERE id = $1 FOR UPDATE", [licenceId])).rows[0];
    if (!row) return fail("Licence not found.", null, 404);
    const vErr = checkVersion(expectedVersion, row.version);
    if (vErr) return vErr;
    if (renRes.value < row.renewal_date) {
      return fail(`Renewal date cannot be earlier than current renewal date (${row.renewal_date}).`, "renewalDate");
    }

    const used = (
      await tx.query(
        "SELECT COUNT(*)::int AS cnt FROM licence_assignments WHERE licence_id = $1 AND revoked_at IS NULL",
        [row.id]
      )
    ).rows[0].cnt;

    let nextSeats = Number(row.seats);
    if (seats !== undefined) {
      const n = Number(seats);
      if (!Number.isInteger(n) || n < 1 || n > 100000) {
        return fail("Enter the number of seats, 1 to 100,000.", "seats");
      }
      if (n < used) {
        return fail(`${used} seats are in use: cannot lower to ${n}.`, "seats", 409);
      }
      nextSeats = n;
    }

    let nextCost = BigInt(row.cost_per_year_paise);
    if (costPerYear !== undefined || costPerYearPaise !== undefined) {
      const cr = parseCostPaise({ costPerYear, costPerYearPaise }, false);
      if (cr.error) return fail(cr.error, "costPerYear");
      if (cr.value !== undefined) nextCost = cr.value;
    }

    let nextNotes = row.notes;
    if (notes !== undefined) {
      const nr = cleanText(notes, "Notes", { max: 300 });
      if (nr.error) return fail(nr.error, "notes");
      nextNotes = nr.value;
    }

    await tx.query(
      `UPDATE licences
       SET renewal_date = $1, seats = $2, cost_per_year_paise = $3, status = 'active', notes = $4, version = version + 1, updated_at = $5
       WHERE id = $6`,
      [renRes.value, nextSeats, nextCost.toString(), nextNotes, nowIso, row.id]
    );
    await writeAudit(tx, {
      actorId,
      userId: null,
      kind: "licence-renewed",
      detail: `${row.id}: renewed until ${renRes.value}`,
      meta: { licenceId: row.id, renewalDate: renRes.value, seats: nextSeats },
      now,
    });

    const updated = (await tx.query("SELECT * FROM licences WHERE id = $1", [row.id])).rows[0];
    return { ok: true, record: formatLicence(updated, used, canCosts) };
  });
}

export async function assignSeat(
  db,
  { actorId, licenceId, personId, notes = "", expectedVersion = undefined, now = Date.now() }
) {
  const cleanNotes = cleanText(notes, "Notes", { max: 200 });
  if (cleanNotes.error) return fail(cleanNotes.error, "notes");
  const today = officeNow(now).date;
  const nowIso = new Date(now).toISOString();

  try {
    return await runTx(db, async (tx) => {
      // Lock the parent licence row to serialize all seat allocations.
      const row = (await tx.query("SELECT * FROM licences WHERE id = $1 FOR UPDATE", [licenceId])).rows[0];
      if (!row) return fail("Licence not found.", "licenceId", 404);
      const vErr = checkVersion(expectedVersion, row.version);
      if (vErr) return vErr;
      if (row.status !== "active") {
        return fail(`${row.software}'s licence is ${row.status} and cannot assign seats.`, "licenceId", 409);
      }

      const person = (await tx.query("SELECT id, name, status FROM users WHERE id = $1", [personId])).rows[0];
      if (!person) return fail(`No employee with id ${personId}.`, "personId", 404);
      const empState = await getEmploymentState(tx, person.id, today);
      if (person.status === "inactive" || empState !== "during") {
        return fail(`${person.name} has left and cannot be given a licence seat.`, "personId");
      }

      const existing = (
        await tx.query(
          "SELECT id FROM licence_assignments WHERE licence_id = $1 AND person_id = $2 AND revoked_at IS NULL",
          [row.id, person.id]
        )
      ).rows[0];
      if (existing) {
        return fail(`${person.name} already holds a seat for ${row.software}.`, "personId", 409);
      }

      const used = (
        await tx.query(
          "SELECT COUNT(*)::int AS cnt FROM licence_assignments WHERE licence_id = $1 AND revoked_at IS NULL",
          [row.id]
        )
      ).rows[0].cnt;
      if (used >= Number(row.seats)) {
        return fail(`All ${row.seats} ${row.software} seats are in use.`, "licenceId", 409);
      }

      const seq = (await tx.query("SELECT nextval('licence_seats_seq') AS n")).rows[0].n;
      const seatId = `SEAT-${seq}`;
      await tx.query(
        `INSERT INTO licence_assignments
           (id, licence_id, person_id, assigned_at, assigned_by, revoked_at, revoked_by, notes, version, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, NULL, NULL, $6, 1, $7, $7)`,
        [seatId, row.id, person.id, today, actorId, cleanNotes.value, nowIso]
      );
      await writeAudit(tx, {
        actorId,
        userId: person.id,
        kind: "seat-assigned",
        detail: `${seatId}: ${row.id} assigned to ${person.id}`,
        meta: { seatId, licenceId: row.id, personId: person.id },
        now,
      });

      const saved = (await tx.query("SELECT * FROM licence_assignments WHERE id = $1", [seatId])).rows[0];
      return { ok: true, record: formatSeat(saved) };
    });
  } catch (err) {
    if (err?.code === "23505") {
      return fail("Employee already holds an active seat for this licence.", "personId", 409);
    }
    throw err;
  }
}

export async function revokeSeat(
  db,
  { actorId, seatId, expectedVersion = undefined, now = Date.now() }
) {
  const today = officeNow(now).date;
  const nowIso = new Date(now).toISOString();

  return db.transaction(async (tx) => {
    const row = (await tx.query("SELECT * FROM licence_assignments WHERE id = $1 FOR UPDATE", [seatId])).rows[0];
    if (!row) return fail("Licence seat not found.", null, 404);
    if (row.revoked_at !== null) {
      const vErr = checkVersion(expectedVersion, row.version);
      if (vErr) return vErr;
      return { ok: true, idempotent: true, record: formatSeat(row) };
    }
    const vErr = checkVersion(expectedVersion, row.version);
    if (vErr) return vErr;

    await tx.query(
      `UPDATE licence_assignments
       SET revoked_at = $1, revoked_by = $2, version = version + 1, updated_at = $3
       WHERE id = $4`,
      [today, actorId, nowIso, row.id]
    );
    await writeAudit(tx, {
      actorId,
      userId: row.person_id,
      kind: "seat-revoked",
      detail: `${row.id}: ${row.licence_id} revoked from ${row.person_id}`,
      meta: { seatId: row.id, licenceId: row.licence_id, personId: row.person_id },
      now,
    });
    const updated = (await tx.query("SELECT * FROM licence_assignments WHERE id = $1", [row.id])).rows[0];
    return { ok: true, record: formatSeat(updated) };
  });
}