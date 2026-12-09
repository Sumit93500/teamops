import { writeAudit } from "./audit.js";

const fail = (error, field = null, httpStatus = 400, code = null) => ({
  ok: false,
  error,
  field,
  httpStatus,
  ...(code ? { code } : {}),
});

function formatLink(row) {
  if (!row) return null;
  return {
    claimId: row.claim_id,
    tripId: row.trip_id ?? null,
    advanceId: row.advance_id ?? null,
    createdBy: row.created_by,
    createdAt: row.created_at ? new Date(row.created_at).toISOString() : null,
  };
}

export async function getClaimLink(dbOrTx, claimId) {
  const { rows: [row] } = await dbOrTx.query(
    `SELECT * FROM claim_links WHERE claim_id = $1`,
    [claimId]
  );
  return formatLink(row);
}

/**
 * Link an existing expense claim to an approved/closed trip and/or a paid advance.
 * Written strictly once: a second write for the same claim is refused (409).
 */
export async function linkClaimTx(
  tx,
  { actorId, claimId, tripId = null, advanceId = null, now = Date.now() }
) {
  const cleanTripId = tripId ? String(tripId).trim() : null;
  let cleanAdvId = advanceId ? String(advanceId).trim() : null;

  if (!cleanTripId && !cleanAdvId) {
    return fail("Choose a trip or an advance to link.", "tripId", 400);
  }

  const claim = (
    await tx.query(`SELECT * FROM expense_claims WHERE id = $1 FOR UPDATE`, [claimId])
  ).rows[0];
  if (!claim) return fail(`No expense claim ${claimId}.`, "claimId", 404);
  if (claim.user_id !== actorId) {
    return fail("You can link only your own expense claim.", "claimId", 403);
  }

  const existing = (
    await tx.query(`SELECT * FROM claim_links WHERE claim_id = $1 FOR UPDATE`, [claimId])
  ).rows[0];
  if (existing) {
    return fail("This expense claim is already linked and cannot be changed.", "claimId", 409, "already-linked");
  }

  if (cleanTripId) {
    const trip = (await tx.query(`SELECT * FROM trips WHERE id = $1`, [cleanTripId])).rows[0];
    if (!trip || trip.user_id !== actorId || !["approved", "closed"].includes(trip.status)) {
      return fail("Choose one of your approved trips.", "tripId", 400);
    }
    if (!cleanAdvId && trip.advance_id) {
      const tripAdv = (await tx.query(`SELECT * FROM advances WHERE id = $1`, [trip.advance_id])).rows[0];
      if (tripAdv && tripAdv.status === "paid") {
        cleanAdvId = tripAdv.id;
      }
    }
  }

  if (cleanAdvId) {
    const adv = (await tx.query(`SELECT * FROM advances WHERE id = $1`, [cleanAdvId])).rows[0];
    if (!adv || adv.user_id !== actorId || adv.status !== "paid") {
      return fail("Choose one of your paid-out advances.", "advanceId", 400);
    }
    if (cleanTripId && adv.trip_id && adv.trip_id !== cleanTripId) {
      return fail("That advance belongs to another trip.", "advanceId", 400);
    }
  }

  const nowIso = new Date(now).toISOString();
  try {
    await tx.query(
      `INSERT INTO claim_links (claim_id, trip_id, advance_id, created_by, created_at)
       VALUES ($1, $2, $3, $4, $5::timestamptz)`,
      [claimId, cleanTripId, cleanAdvId, actorId, nowIso]
    );
  } catch (err) {
    if (err?.code === "23505") {
      return fail("This expense claim is already linked and cannot be changed.", "claimId", 409, "already-linked");
    }
    throw err;
  }

  await writeAudit(tx, {
    actorId,
    userId: actorId,
    kind: "claim-linked",
    detail: `Linked ${claimId}${cleanTripId ? ` to ${cleanTripId}` : ""}${cleanAdvId ? ` / ${cleanAdvId}` : ""}`,
    meta: { claimId, tripId: cleanTripId, advanceId: cleanAdvId },
    now,
  });

  return { ok: true, record: await getClaimLink(tx, claimId) };
}

export async function linkClaim(db, params) {
  return db.transaction((tx) => linkClaimTx(tx, params));
}