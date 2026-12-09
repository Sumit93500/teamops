import { writeAudit } from "./audit.js";
import { linkClaimTx } from "./claim-links.js";
import { getEmploymentState } from "./employees.js";
import { getExpenseSettings } from "./expense-settings.js";
import { submitExpenseTx } from "./expenses.js";
import { dayNo, officeNow } from "./geo.js";
import { can } from "./rbac.js";

export const VEHICLES = Object.freeze({ car: "Car", bike: "Bike" });
export const KM_MAX = 3000;
export const LITRES_MAX = 500;

const fail = (error, field = null, httpStatus = 400, code = null) => ({
  ok: false,
  error,
  field,
  httpStatus,
  ...(code ? { code } : {}),
});
const clean = (s) => String(s ?? "").replace(/\s+/g, " ").trim();

function formatMileageRow(r) {
  if (!r) return null;
  return {
    id: r.id,
    claimId: r.claim_id,
    userId: r.user_id,
    kind: r.kind,
    date: r.entry_date,
    tripId: r.trip_id ?? null,
    vehicle: r.vehicle ?? null,
    km: r.km_tenths != null ? Number(r.km_tenths) / 10 : null,
    ratePaise: r.rate_paise != null ? Number(r.rate_paise) : null,
    from: r.from_place ?? null,
    to: r.to_place ?? null,
    odometerStart: r.odometer_start != null ? Number(r.odometer_start) : null,
    odometerEnd: r.odometer_end != null ? Number(r.odometer_end) : null,
    litres: r.litres_hundredths != null ? Number(r.litres_hundredths) / 100 : null,
    amountPaise: Number(r.amount_paise),
    at: r.created_at ? new Date(r.created_at).toISOString() : null,
  };
}

export function computeMileageAmountPaise(kmTenths, ratePaise) {
  return Number((BigInt(kmTenths) * BigInt(ratePaise)) / 10n);
}

export async function submitMileage(db, { actorId, fields = {}, now = Date.now() }) {
  const kind = String(fields.kind ?? "").trim();
  const date = String(fields.date ?? "").trim();
  const tripId = fields.tripId ? String(fields.tripId).trim() : null;
  const advanceId = fields.advanceId ? String(fields.advanceId).trim() : null;
  const extraReason = clean(fields.reason);

  if (kind !== "mileage" && kind !== "fuel") {
    return fail("Choose mileage or fuel.", "kind");
  }
  if (dayNo(date) === null) return fail("Pick a valid date (YYYY-MM-DD).", "date");

  return db.transaction(async (tx) => {
    const userRow = (await tx.query(`SELECT id, status FROM users WHERE id = $1 FOR UPDATE`, [actorId])).rows[0];
    if (!userRow || userRow.status === "inactive") return fail("Active employees only.", null, 403);
    if ((await getEmploymentState(tx, actorId, date)) !== "during") {
      return fail("Cannot submit mileage or fuel outside active employment dates.", "date", 400);
    }

    const settings = await getExpenseSettings(tx);

    // Prevent mixing mileage and fuel on the same trip or same date (across live claims).
    const otherKind = kind === "mileage" ? "fuel" : "mileage";
    const clashRows = (
      await tx.query(
        `SELECT m.*
         FROM mileage_entries m
         JOIN expense_claims c ON c.id = m.claim_id
         WHERE m.user_id = $1 AND m.kind = $2 AND c.status IN ('pending', 'approved', 'paid')`,
        [actorId, otherKind]
      )
    ).rows;
    const clash = clashRows.find((m) => m.entry_date === date || (tripId && m.trip_id === tripId));
    if (clash) {
      return fail(
        clash.trip_id && clash.trip_id === tripId
          ? `This trip already has a ${otherKind} claim: a trip carries mileage or fuel, not both.`
          : `${date} already has a ${otherKind} claim: a day carries mileage or fuel, not both.`,
        "kind",
        400,
        "mileage-and-fuel"
      );
    }

    let detail = null;
    let claimInput = null;

    if (kind === "mileage") {
      const vehicle = String(fields.vehicle ?? "").trim();
      if (!Object.hasOwn(VEHICLES, vehicle)) return fail("Choose car or bike.", "vehicle");

      const kmNum = Number(fields.km);
      const kmTenths = Math.round(kmNum * 10);
      if (
        !Number.isFinite(kmNum) ||
        kmTenths <= 0 ||
        kmTenths > KM_MAX * 10 ||
        Math.abs(kmNum * 10 - kmTenths) > 1e-6
      ) {
        return fail(`Enter distance in km (up to ${KM_MAX}, one decimal).`, "km");
      }

      const fromPlace = clean(fields.from ?? fields.fromPlace);
      const toPlace = clean(fields.to ?? fields.toPlace);
      if (fromPlace.length < 2 || fromPlace.length > 60 || /[<>]/.test(fromPlace)) {
        return fail("Say where you started (2 to 60 characters).", "from");
      }
      if (toPlace.length < 2 || toPlace.length > 60 || /[<>]/.test(toPlace)) {
        return fail("Say where you went (2 to 60 characters).", "to");
      }

      const rawO1 = fields.odometerStart;
      const rawO2 = fields.odometerEnd;
      const o1 = rawO1 === undefined || rawO1 === null || rawO1 === "" ? null : Number(rawO1);
      const o2 = rawO2 === undefined || rawO2 === null || rawO2 === "" ? null : Number(rawO2);
      if ((o1 === null) !== (o2 === null)) {
        return fail("Give both odometer readings, or neither.", o1 === null ? "odometerStart" : "odometerEnd");
      }
      if (o1 !== null) {
        if (!Number.isSafeInteger(o1) || !Number.isSafeInteger(o2) || o1 < 0 || o2 <= o1) {
          return fail("The end reading must be greater than the start reading (whole km).", "odometerEnd");
        }
        // Check existing odometer ranges for the same user + vehicle across live claims.
        const odoRows = (
          await tx.query(
            `SELECT m.entry_date, m.odometer_start, m.odometer_end
             FROM mileage_entries m
             JOIN expense_claims c ON c.id = m.claim_id
             WHERE m.user_id = $1
               AND m.vehicle = $2
               AND m.odometer_start IS NOT NULL
               AND m.odometer_end IS NOT NULL
               AND c.status IN ('pending', 'approved', 'paid')`,
            [actorId, vehicle]
          )
        ).rows;
        for (const ex of odoRows) {
          const exS = Number(ex.odometer_start);
          const exE = Number(ex.odometer_end);
          if (exS < o2 && o1 < exE) {
            return fail("Odometer range overlaps an existing mileage claim for this vehicle.", "odometerStart");
          }
          if (ex.entry_date < date && exE > o1) {
            return fail("Odometer reading goes backwards relative to an earlier claim for this vehicle.", "odometerStart");
          }
          if (ex.entry_date > date && exS < o2) {
            return fail("Odometer reading exceeds a later claim's start reading for this vehicle.", "odometerEnd");
          }
        }
      }

      const ratePaise = settings.mileageRatePaise[vehicle];
      const amountPaise = computeMileageAmountPaise(kmTenths, ratePaise);
      if (amountPaise <= 0) return fail("The distance is too short to claim.", "km");

      detail = {
        kind,
        date,
        tripId,
        vehicle,
        kmTenths,
        ratePaise,
        fromPlace,
        toPlace,
        odometerStart: o1,
        odometerEnd: o2,
        litresHundredths: null,
        amountPaise,
      };
      claimInput = {
        category: "travel",
        date,
        amountPaise,
        reason: `Mileage: ${fromPlace} to ${toPlace}, ${kmTenths / 10} km by ${vehicle}${extraReason ? `. ${extraReason}` : ""}`,
        receipt: fields.receipt ?? null,
      };
    } else {
      const litresNum = Number(fields.litres);
      const litresHundredths = Math.round(litresNum * 100);
      if (
        !Number.isFinite(litresNum) ||
        litresHundredths <= 0 ||
        litresHundredths > LITRES_MAX * 100 ||
        Math.abs(litresNum * 100 - litresHundredths) > 1e-6
      ) {
        return fail(`Enter litres (up to ${LITRES_MAX}, two decimals).`, "litres");
      }

      const amountPaise = Number(fields.amountPaise);
      if (!Number.isSafeInteger(amountPaise) || amountPaise <= 0) {
        return fail("Enter amount in integer paise.", "amountPaise");
      }
      if (!fields.receipt) {
        return fail("A fuel claim needs its receipt.", "receipt");
      }

      const ym = date.slice(0, 7);
      const { rows: [usedRow] } = await tx.query(
        `SELECT COALESCE(SUM(m.amount_paise), 0)::bigint AS used_paise
         FROM mileage_entries m
         JOIN expense_claims c ON c.id = m.claim_id
         WHERE m.user_id = $1
           AND m.kind = 'fuel'
           AND SUBSTRING(m.entry_date, 1, 7) = $2
           AND c.status IN ('pending', 'approved', 'paid')`,
        [actorId, ym]
      );
      const usedPaise = Number(usedRow?.used_paise ?? 0);
      if (usedPaise + amountPaise > settings.fuelCapPaise) {
        return fail(
          `Fuel is capped at ${settings.fuelCapPaise} paise a month for ${ym}.`,
          "amountPaise",
          400,
          "fuel-cap"
        );
      }

      detail = {
        kind,
        date,
        tripId,
        vehicle: null,
        kmTenths: null,
        ratePaise: null,
        fromPlace: null,
        toPlace: null,
        odometerStart: null,
        odometerEnd: null,
        litresHundredths,
        amountPaise,
      };
      claimInput = {
        category: "fuel",
        date,
        amountPaise,
        reason: `Fuel: ${litresHundredths / 100} litres${extraReason ? `. ${extraReason}` : ""}`,
        receipt: fields.receipt,
      };
    }

    const expRes = await submitExpenseTx(tx, {
      userId: actorId,
      category: claimInput.category,
      date: claimInput.date,
      reason: claimInput.reason,
      receipt: claimInput.receipt,
      amountPaise: claimInput.amountPaise,
      now,
    });
    if (!expRes.ok) return expRes;
    const claimId = expRes.record.id;

    let link = null;
    if (tripId || advanceId) {
      const linkRes = await linkClaimTx(tx, {
        actorId,
        claimId,
        tripId,
        advanceId,
        now,
      });
      if (!linkRes.ok) return linkRes;
      link = linkRes.record;
    }

    const seq = (await tx.query(`SELECT nextval('mileage_entries_seq') AS n`)).rows[0].n;
    const mlId = `ML-${seq}`;
    const nowIso = new Date(now).toISOString();

    await tx.query(
      `INSERT INTO mileage_entries
         (id, claim_id, user_id, kind, entry_date, trip_id, vehicle, km_tenths, rate_paise,
          from_place, to_place, odometer_start, odometer_end, litres_hundredths, amount_paise, created_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16::timestamptz)`,
      [
        mlId,
        claimId,
        actorId,
        detail.kind,
        detail.date,
        detail.tripId,
        detail.vehicle,
        detail.kmTenths,
        detail.ratePaise,
        detail.fromPlace,
        detail.toPlace,
        detail.odometerStart,
        detail.odometerEnd,
        detail.litresHundredths,
        detail.amountPaise,
        nowIso,
      ]
    );

    await writeAudit(tx, {
      actorId,
      userId: actorId,
      kind: "mileage-claimed",
      detail: `${mlId} for ${claimId}: ${detail.kind}, ${detail.amountPaise} paise`,
      meta: { mileageId: mlId, claimId, kind: detail.kind, amountPaise: detail.amountPaise, tripId: detail.tripId },
      now,
    });

    const row = (await tx.query(`SELECT * FROM mileage_entries WHERE id = $1`, [mlId])).rows[0];
    return {
      ok: true,
      httpStatus: 201,
      record: {
        claim: expRes.record,
        mileage: formatMileageRow(row),
        ...(link ? { link } : {}),
      },
    };
  });
}

export async function listMileage(db, { viewerId, viewerPerms, userId = null }) {
  const canAll =
    can(viewerPerms, "expenses:view") ||
    can(viewerPerms, "expenses:approve") ||
    can(viewerPerms, "expenses:pay") ||
    can(viewerPerms, "advances:manage");
  const rows = (await db.query(`SELECT * FROM mileage_entries ORDER BY created_at DESC, id DESC`)).rows;
  let visible = rows;
  if (!canAll) {
    const reports = new Set(
      (await db.query(`SELECT id FROM users WHERE reporting_manager_id = $1`, [viewerId])).rows.map((r) => r.id)
    );
    visible = rows.filter((r) => r.user_id === viewerId || reports.has(r.user_id));
  }
  if (userId) visible = visible.filter((r) => r.user_id === userId);
  return { ok: true, record: { entries: visible.map(formatMileageRow) } };
}

export async function getMileage(db, { viewerId, viewerPerms, mileageId }) {
  const row = (await db.query(`SELECT * FROM mileage_entries WHERE id = $1`, [mileageId])).rows[0];
  if (!row) return fail("Mileage entry not found.", null, 404);
  const sub = (await db.query(`SELECT reporting_manager_id FROM users WHERE id = $1`, [row.user_id])).rows[0];
  const allowed =
    row.user_id === viewerId ||
    sub?.reporting_manager_id === viewerId ||
    can(viewerPerms, "expenses:view") ||
    can(viewerPerms, "expenses:approve") ||
    can(viewerPerms, "expenses:pay") ||
    can(viewerPerms, "advances:manage");
  if (!allowed) return fail("Mileage entry not found.", null, 404);
  return { ok: true, record: formatMileageRow(row) };
}