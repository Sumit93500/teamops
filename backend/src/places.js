import { writeAudit } from "./audit.js";
import {
  approverFor,
  decidesRoute,
  isFallbackAllowed,
  recordEscalatedDecision,
  routeFor,
} from "./approvers.js";
import { can } from "./rbac.js";
import { addDays, coordsProblem, dayNo, distanceM, normalizeReading, officeNow, round5 } from "./geo.js";
import { openPlaceChangeItRequestTx, syncPlaceChangeFromPlacesTx } from "./it.js";

export const CAPTURE_ACCURACY_M = 50;
export const ARM_DAYS = 7;
export const TEMP_MAX_DAYS = 180;
export const TEMP_DAYS_MIN = 1;
export const TEMP_DAYS_MAX = 365;
export const TEMP_DAYS_DEFAULT = 180;
export const LIVE_TEMP_STATES = ["approved", "saved", "voided"];
export const MODES_OF_PLACE = ["record", "review", "block"];
export const SESSIONS_MIN = 1;
export const SESSIONS_MAX = 20;
export const RADIUS_MIN = 10;
export const RADIUS_MAX = 5000;
export const OPEN_CHANGE_STATUSES = ["waiting-manager", "waiting-it", "armed"];

const clean = (s) => String(s ?? "").replace(/\s+/g, " ").trim();
const fail = (error, field = null, httpStatus = 400, code = null) => ({
  ok: false,
  error,
  field,
  httpStatus,
  ...(code ? { code } : {}),
});

function checkVersion(expectedVersion, currentVersion) {
  if (expectedVersion === undefined || expectedVersion === null || expectedVersion === "") {
    return fail("Version is required.", "version", 400);
  }
  const n = Number(expectedVersion);
  if (!Number.isInteger(n)) return fail("Version must be a whole number.", "version", 400);
  if (n !== currentVersion) {
    return fail("This record was updated by someone else. Refresh and try again.", "version", 409);
  }
  return null;
}

function formatPlaceRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    userId: row.user_id,
    type: row.type,
    name: row.name,
    lat: row.lat5 ?? null,
    lng: row.lng5 ?? null,
    accuracyM: row.accuracy_m ?? null,
    state: row.state,
    from: row.from_date ?? null,
    to: row.to_date ?? null,
    reason: row.reason ?? "",
    managerId: row.manager_id ?? null,
    stage: row.stage ?? null,
    origin: row.origin ?? null,
    endedAt: row.ended_at ? new Date(row.ended_at).toISOString() : null,
    endedBy: row.ended_by ?? null,
    capturedAt: row.captured_at ? new Date(row.captured_at).toISOString() : null,
    review: row.review ?? null,
    history: row.history ?? [],
    version: row.version,
  };
}

function formatChangeRow(row, today) {
  if (!row) return null;
  const expired = row.status === "armed" && row.armed_until && row.armed_until < today;
  return {
    id: row.id,
    userId: row.user_id,
    placeId: row.place_id,
    placeType: row.place_type,
    placeName: row.place_name,
    reason: row.reason,
    status: expired ? "expired" : row.status,
    managerId: row.manager_id ?? null,
    stage: row.stage ?? null,
    itRequestId: row.it_request_id ?? null,
    armedUntil: row.armed_until ?? null,
    from: row.from_point ?? null,
    to: row.to_point ?? null,
    note: row.note ?? "",
    history: row.history ?? [],
    version: row.version,
    createdAt: row.created_at ? new Date(row.created_at).toISOString() : null,
  };
}

export async function getPlaceSettings(dbOrTx) {
  const res = await dbOrTx.query("SELECT * FROM place_settings WHERE id = 1");
  const r = res.rows[0];
  return {
    maxSessions: r.max_sessions,
    radius: { office: r.office_radius_m ?? null, home: r.home_radius_m, temporary: r.temporary_radius_m },
    mode: { office: r.office_mode, home: r.home_mode, temporary: r.temporary_mode },
    manageDepartment: r.manage_department ?? null,
    temporaryMaxDays:
      Number.isInteger(r.temporary_max_days) && r.temporary_max_days >= TEMP_DAYS_MIN && r.temporary_max_days <= TEMP_DAYS_MAX
        ? r.temporary_max_days
        : TEMP_DAYS_DEFAULT,
    version: r.version,
  };
}

export async function savePlaceSettings(db, { actorId, changes = {}, now = Date.now() }) {
  const nowIso = new Date(now).toISOString();
  return db.transaction(async (tx) => {
    const cur = (await tx.query("SELECT * FROM place_settings WHERE id = 1 FOR UPDATE")).rows[0];
    let maxSessions = cur.max_sessions;
    let officeRadius = cur.office_radius_m;
    let homeRadius = cur.home_radius_m;
    let tempRadius = cur.temporary_radius_m;
    let officeMode = cur.office_mode;
    let homeMode = cur.home_mode;
    let tempMode = cur.temporary_mode;
    let manageDepartment = cur.manage_department;
    let temporaryMaxDays = cur.temporary_max_days ?? null;

    if (changes.maxSessions !== undefined) {
      const n = Number(changes.maxSessions);
      if (!Number.isInteger(n) || n < SESSIONS_MIN || n > SESSIONS_MAX) {
        return fail(`Use a whole number from ${SESSIONS_MIN} to ${SESSIONS_MAX}.`, "maxSessions");
      }
      maxSessions = n;
    }

    const radUpdates = { office: changes.radius?.office, home: changes.radius?.home, temporary: changes.radius?.temporary };
    for (const [type, r] of Object.entries(radUpdates)) {
      if (r === undefined) continue;
      if (type === "office" && (r === null || r === "")) {
        officeRadius = null;
      } else {
        const n = Number(r);
        if (!Number.isInteger(n) || n < RADIUS_MIN || n > RADIUS_MAX) {
          return fail(`A radius is a whole number of metres from ${RADIUS_MIN} to ${RADIUS_MAX}.`, `radius-${type}`);
        }
        if (type === "office") officeRadius = n;
        else if (type === "home") homeRadius = n;
        else tempRadius = n;
      }
    }

    const modeUpdates = { office: changes.mode?.office, home: changes.mode?.home, temporary: changes.mode?.temporary };
    for (const [type, m] of Object.entries(modeUpdates)) {
      if (m === undefined) continue;
      if (!MODES_OF_PLACE.includes(m)) {
        return fail("Choose record, review, or block.", `mode-${type}`);
      }
      if (type === "office") officeMode = m;
      else if (type === "home") homeMode = m;
      else tempMode = m;
    }

    if (changes.manageDepartment !== undefined) {
      manageDepartment = changes.manageDepartment ? String(changes.manageDepartment).trim() : null;
    }

    let tempDaysWritten = null;
    if (changes.temporaryMaxDays !== undefined) {
      const n = Number(changes.temporaryMaxDays);
      if (!Number.isInteger(n) || n < TEMP_DAYS_MIN || n > TEMP_DAYS_MAX) {
        return fail(
          `A temporary home lasts a whole number of days from ${TEMP_DAYS_MIN} to ${TEMP_DAYS_MAX}.`,
          "temporaryMaxDays"
        );
      }
      temporaryMaxDays = n;
      tempDaysWritten = n;
    }

    await tx.query(
      `UPDATE place_settings
       SET max_sessions = $1,
           office_radius_m = $2,
           home_radius_m = $3,
           temporary_radius_m = $4,
           office_mode = $5,
           home_mode = $6,
           temporary_mode = $7,
           manage_department = $8,
           temporary_max_days = $9,
           version = version + 1,
           updated_at = $10
       WHERE id = 1`,
      [maxSessions, officeRadius, homeRadius, tempRadius, officeMode, homeMode, tempMode, manageDepartment, temporaryMaxDays, nowIso]
    );

    await writeAudit(tx, {
      actorId,
      userId: null,
      kind: "place-settings-changed",
      detail: `sessions ${maxSessions}; home ${homeMode} ${homeRadius} m; temporary ${tempMode} ${tempRadius} m; offices ${officeMode}${tempDaysWritten === null ? "" : `; temporary home up to ${tempDaysWritten} days`}`,
      meta: {
        maxSessions,
        officeRadius,
        homeRadius,
        tempRadius,
        officeMode,
        homeMode,
        tempMode,
        manageDepartment,
        ...(tempDaysWritten === null ? {} : { temporaryMaxDays: tempDaysWritten }),
      },
      now,
    });

    return { ok: true, record: await getPlaceSettings(tx) };
  });
}

export async function setHomeEligible(db, { actorId, targetUserId, eligible, now = Date.now() }) {
  if (typeof eligible !== "boolean") return fail("Say yes or no.", "homeEligible");
  const nowIso = new Date(now).toISOString();
  return db.transaction(async (tx) => {
    const target = (await tx.query("SELECT id, status FROM users WHERE id = $1", [targetUserId])).rows[0];
    if (!target) return fail(`No employee with id ${targetUserId}.`, "userId", 404);
    if (eligible && target.status === "inactive") {
      return fail("Work from home cannot be turned on for an inactive employee.", "userId", 400);
    }

    await tx.query(
      `INSERT INTO user_offices (user_id, office_id, home_eligible, updated_at)
       VALUES ($1, 'OFF-1', $2, $3)
       ON CONFLICT (user_id) DO UPDATE SET home_eligible = EXCLUDED.home_eligible, updated_at = EXCLUDED.updated_at`,
      [targetUserId, eligible, nowIso]
    );

    await writeAudit(tx, {
      actorId,
      userId: targetUserId,
      kind: "place-home-enabled",
      detail: eligible ? "Check-in from home turned on" : "Check-in from home turned off",
      meta: { eligible },
      now,
    });

    return { ok: true, record: { userId: targetUserId, homeEligible: eligible } };
  });
}

export async function setExtraOffices(db, { actorId, targetUserId, officeIds, now = Date.now() }) {
  if (!Array.isArray(officeIds)) return fail("Choose offices from the list.", "extraOffices");
  const nowIso = new Date(now).toISOString();
  return db.transaction(async (tx) => {
    const target = (await tx.query("SELECT id FROM users WHERE id = $1", [targetUserId])).rows[0];
    if (!target) return fail(`No employee with id ${targetUserId}.`, "userId", 404);

    const uo = (await tx.query("SELECT office_id FROM user_offices WHERE user_id = $1", [targetUserId])).rows[0];
    const ownOfficeId = uo?.office_id ?? "OFF-1";
    const list = [...new Set(officeIds.map(String))].filter((id) => id !== ownOfficeId);
    if (list.length > 0) {
      const found = await tx.query("SELECT id FROM offices WHERE id = ANY($1::text[]) AND active = TRUE", [list]);
      if (found.rows.length !== list.length) {
        return fail("Choose offices from the list.", "extraOffices");
      }
    }

    await tx.query(
      `INSERT INTO user_offices (user_id, office_id, extra_office_ids, updated_at)
       VALUES ($1, $2, $3::jsonb, $4)
       ON CONFLICT (user_id) DO UPDATE SET extra_office_ids = EXCLUDED.extra_office_ids, updated_at = EXCLUDED.updated_at`,
      [targetUserId, ownOfficeId, JSON.stringify(list), nowIso]
    );

    await writeAudit(tx, {
      actorId,
      userId: targetUserId,
      kind: "place-office-added",
      detail: `Extra offices updated (${list.join(", ") || "none"})`,
      meta: { officeIds: list },
      now,
    });

    return { ok: true, record: { userId: targetUserId, extraOffices: list } };
  });
}

async function allowedOfficesFor(dbOrTx, userId, userPerms) {
  const uo = (await dbOrTx.query("SELECT office_id, home_eligible, extra_office_ids FROM user_offices WHERE user_id = $1", [userId])).rows[0];
  const ownId = uo?.office_id ?? "OFF-1";
  const allOffices = (await dbOrTx.query("SELECT * FROM offices WHERE active = TRUE ORDER BY id")).rows;
  const byId = new Map(allOffices.map((o) => [o.id, o]));
  const anyOffice = can(userPerms, "attendance:any-office");

  const list = [];
  const own = byId.get(ownId) ?? allOffices.find((o) => o.type === "head") ?? null;
  if (own) {
    list.push({ ref: own.type === "head" ? "head" : "branch", office: own });
  }
  const extraIds = anyOffice
    ? allOffices.map((o) => o.id).filter((id) => id !== own?.id)
    : (uo?.extra_office_ids ?? []).filter((id) => id !== own?.id);

  for (const id of extraIds) {
    const o = byId.get(id);
    if (o) list.push({ ref: `office:${o.id}`, office: o });
  }

  return { offices: list, homeEligible: Boolean(uo?.home_eligible) };
}

export async function getPlaceChoices(dbOrTx, { userId, userPerms, date = officeNow().date }) {
  const settings = await getPlaceSettings(dbOrTx);
  const { offices, homeEligible } = await allowedOfficesFor(dbOrTx, userId, userPerms);
  const out = offices.map(({ ref, office }) => ({
    key: `place:${ref}`,
    placeRef: ref,
    type: office.type,
    label: office.name,
    radiusM: settings.radius.office ?? office.radius_m,
    disabled: false,
  }));

  if (homeEligible) {
    const h = (await dbOrTx.query("SELECT * FROM saved_places WHERE user_id = $1 AND type = 'home'", [userId])).rows[0];
    out.push({
      key: "place:home",
      placeRef: "home",
      type: "home",
      label: "Home",
      radiusM: settings.radius.home,
      state: h?.state ?? "approved",
      disabled: h?.state === "voided",
    });
  }

  const temps = (
    await dbOrTx.query(
      `SELECT * FROM saved_places
       WHERE user_id = $1 AND type = 'temporary'
         AND state IN ('approved', 'saved', 'voided')
         AND from_date <= $2 AND to_date >= $2
       ORDER BY id`,
      [userId, date]
    )
  ).rows;
  for (const t of temps) {
    if (t.origin === "self" && !homeEligible) continue;
    out.push({
      key: `place:temp:${t.id}`,
      placeRef: `temp:${t.id}`,
      type: "temporary",
      label: t.name,
      radiusM: settings.radius.temporary,
      state: t.state,
      disabled: t.state === "voided",
    });
  }

  return out;
}

export async function judgeAndPreparePunch(tx, { userId, userPerms, placeRef, reading, side = "checkIn", date }) {
  const settings = await getPlaceSettings(tx);
  const parsed = normalizeReading(reading);

  if (placeRef === "home" || placeRef === "homePermanent" || String(placeRef ?? "").startsWith("temp:")) {
    const isHome = placeRef === "home" || placeRef === "homePermanent";
    const type = isHome ? "home" : "temporary";
    const uo = (await tx.query("SELECT home_eligible FROM user_offices WHERE user_id = $1", [userId])).rows[0];

    if (isHome && !uo?.home_eligible) {
      return fail("Checking in from home isn't on for you: ask HR.", "placeRef", 403, "not-allowed");
    }

    let place = null;
    if (isHome) {
      place = (await tx.query("SELECT * FROM saved_places WHERE user_id = $1 AND type = 'home' FOR UPDATE", [userId])).rows[0] ?? null;
    } else {
      const id = String(placeRef).slice(5);
      place = (await tx.query("SELECT * FROM saved_places WHERE id = $1 AND user_id = $2 AND type = 'temporary' FOR UPDATE", [id, userId])).rows[0] ?? null;
      if (!place || !["approved", "saved", "voided"].includes(place.state)) {
        return fail("That place isn't one you may check in from.", "placeRef", 403, "not-allowed");
      }
      if (place.origin === "self" && !uo?.home_eligible) {
        return fail("Working from home isn't allowed for you any more: ask HR.", "placeRef", 403, "not-allowed");
      }
      if (side === "checkIn" && !(place.from_date <= date && date <= place.to_date)) {
        return fail(`${place.name} is approved from ${place.from_date} to ${place.to_date} only.`, "placeRef", 403, "expired");
      }
    }

    const armed = place
      ? (
          await tx.query(
            `SELECT * FROM place_change_requests
             WHERE place_id = $1 AND status = 'armed' AND armed_until >= $2
             FOR UPDATE`,
            [place.id, date]
          )
        ).rows[0] ?? null
      : null;

    const name = isHome ? "Home" : place.name;
    if (side === "checkIn" && place?.state === "voided" && !armed) {
      return fail(`The saved location of ${name} was rejected. Ask for a location change first.`, "placeRef", 403, "voided");
    }

    const radiusM = settings.radius[type];
    const mode = settings.mode[type];
    const needsCapture = side === "checkIn" && (!place || place.state === "approved" || Boolean(armed));

    if (needsCapture) {
      if (!parsed.valid) {
        return {
          ok: true,
          placeType: type,
          placeName: name,
          radiusM,
          distanceM: null,
          outsideByM: null,
          flags: ["no-location"],
          reading3: parsed,
          capture: null,
        };
      }
      if (parsed.rawAccuracyM === null || parsed.rawAccuracyM > CAPTURE_ACCURACY_M) {
        return fail(
          `Your location is only accurate to about ${parsed.rawAccuracyM ?? "?"} m. Saving this place needs ${CAPTURE_ACCURACY_M} m or better.`,
          "accuracyM",
          400,
          "inaccurate"
        );
      }
      return {
        ok: true,
        placeType: type,
        placeName: name,
        radiusM,
        distanceM: 0,
        outsideByM: null,
        flags: [],
        reading3: parsed,
        capture: { lat5: round5(parsed.lat), lng5: round5(parsed.lng), accuracyM: parsed.rawAccuracyM, armedId: armed?.id ?? null },
      };
    }

    // Saved point exists: judge against it.
    const flags = [];
    if (!parsed.valid) {
      if (mode !== "record") flags.push("no-location");
      return { ok: true, placeType: type, placeName: name, radiusM, distanceM: null, outsideByM: null, flags, reading3: parsed, capture: null };
    }
    if (place?.lat5 == null || place?.lng5 == null) {
      return { ok: true, placeType: type, placeName: name, radiusM, distanceM: null, outsideByM: null, flags, reading3: parsed, capture: null };
    }

    const dist = Math.round(distanceM({ lat: parsed.lat, lng: parsed.lng }, { lat: place.lat5, lng: place.lng5 }));
    let outsideByM = null;
    if (dist > radiusM) {
      const by = dist - radiusM;
      if (mode === "block" && side === "checkIn") {
        return fail(`You are ${by} m outside ${name}. Check in from inside it, or choose another place.`, "location", 403, "outside");
      }
      if (mode !== "record") {
        outsideByM = by;
        flags.push("outside-place");
      }
    }

    return { ok: true, placeType: type, placeName: name, radiusM, distanceM: dist, outsideByM, flags, reading3: parsed, capture: null };
  }

  // Office punch
  const { offices } = await allowedOfficesFor(tx, userId, userPerms);
  const chosen = offices.find((o) => o.ref === placeRef) ?? (placeRef ? null : offices[0] ?? null);
  if (!chosen) {
    return fail("That place isn't one you may check in from.", "placeRef", 403, "not-allowed");
  }
  const office = chosen.office;
  const radiusM = settings.radius.office ?? office.radius_m;
  const mode = settings.mode.office;
  const flags = [];

  if (!parsed.valid) {
    if (mode !== "record") flags.push("no-location");
    return { ok: true, placeType: office.type, placeName: office.name, placeRef: chosen.ref, radiusM, distanceM: null, outsideByM: null, flags, reading3: parsed, capture: null };
  }

  const dist = Math.round(distanceM({ lat: parsed.lat, lng: parsed.lng }, { lat: office.lat, lng: office.lng }));
  let outsideByM = null;
  if (dist > radiusM) {
    const by = dist - radiusM;
    if (mode === "block" && side === "checkIn") {
      return fail(`You are ${by} m outside ${office.name}. Check in from inside it, or choose another place.`, "location", 403, "outside");
    }
    if (mode !== "record") {
      outsideByM = by;
      flags.push("outside-place");
    }
  }

  return { ok: true, placeType: office.type, placeName: office.name, placeRef: chosen.ref, radiusM, distanceM: dist, outsideByM, flags, reading3: parsed, capture: null };
}

export async function saveFirstCapture(tx, { userId, placeRef, capture, now = Date.now() }) {
  if (!capture) return null;
  const nowIso = new Date(now).toISOString();
  const isHome = placeRef === "home" || placeRef === "homePermanent";

  let row = isHome
    ? (await tx.query("SELECT * FROM saved_places WHERE user_id = $1 AND type = 'home' FOR UPDATE", [userId])).rows[0]
    : (await tx.query("SELECT * FROM saved_places WHERE id = $1 AND user_id = $2 FOR UPDATE", [String(placeRef).slice(5), userId])).rows[0];

  if (!row && isHome) {
    const seq = (await tx.query("SELECT nextval('saved_places_seq') AS n")).rows[0].n;
    const id = `PL-${seq}`;
    const mgr = (await tx.query("SELECT reporting_manager_id FROM users WHERE id = $1", [userId])).rows[0]?.reporting_manager_id ?? null;
    await tx.query(
      `INSERT INTO saved_places (id, user_id, type, name, state, manager_id, history, version, created_at, updated_at)
       VALUES ($1, $2, 'home', 'Home', 'approved', $3, '[]'::jsonb, 1, $4, $4)`,
      [id, userId, mgr, nowIso]
    );
    row = (await tx.query("SELECT * FROM saved_places WHERE id = $1 FOR UPDATE", [id])).rows[0];
  }

  const from = row.lat5 != null ? { lat: row.lat5, lng: row.lng5 } : null;
  const review = { how: "first-capture", status: "waiting", at: nowIso, by: null, note: "" };
  const history = [
    ...(row.history ?? []),
    { at: nowIso, byUserId: userId, action: "captured", note: capture.armedId ? `New location captured (${capture.armedId})` : "First capture", from, to: { lat: capture.lat5, lng: capture.lng5 } },
  ];

  await tx.query(
    `UPDATE saved_places
     SET lat5 = $1, lng5 = $2, accuracy_m = $3, state = 'saved', captured_at = $4, review = $5::jsonb, history = $6::jsonb, version = version + 1, updated_at = $4
     WHERE id = $7`,
    [capture.lat5, capture.lng5, capture.accuracyM, nowIso, JSON.stringify(review), JSON.stringify(history), row.id]
  );

  if (capture.armedId) {
    const ch = (await tx.query("SELECT * FROM place_change_requests WHERE id = $1 FOR UPDATE", [capture.armedId])).rows[0];
    if (ch) {
      const chHist = [...(ch.history ?? []), { at: nowIso, byUserId: userId, action: "done", note: "Captured at the check-in" }];
      await tx.query(
        `UPDATE place_change_requests
         SET status = 'done', to_point = $1::jsonb, history = $2::jsonb, version = version + 1, updated_at = $3
         WHERE id = $4`,
        [JSON.stringify({ lat: capture.lat5, lng: capture.lng5 }), JSON.stringify(chHist), nowIso, ch.id]
      );
      if (ch.it_request_id) {
        await syncPlaceChangeFromPlacesTx(tx, {
          actorId: userId,
          requestId: ch.it_request_id,
          note: "New location captured at check-in",
          cancel: false,
          now,
        });
      }
    }
  }

  await writeAudit(tx, {
    actorId: userId,
    userId,
    kind: "place-captured",
    detail: `${row.id} ${row.name} captured (${capture.lat5}, ${capture.lng5})`,
    meta: { placeId: row.id, armedId: capture.armedId ?? null },
    now,
  });

  return formatPlaceRow((await tx.query("SELECT * FROM saved_places WHERE id = $1", [row.id])).rows[0]);
}

async function activeManagerId(tx, userId) {
  const row = (await tx.query("SELECT reporting_manager_id FROM users WHERE id = $1", [userId])).rows[0];
  if (!row?.reporting_manager_id) return null;
  const mgr = (await tx.query("SELECT id, status FROM users WHERE id = $1", [row.reporting_manager_id])).rows[0];
  return mgr && mgr.status !== "inactive" && mgr.id !== userId ? mgr.id : null;
}

async function canDecideApproval(tx, { actorId, actorRole = null, actorPerms, subjectUserId, sentOn = null, today }) {
  if (actorId === subjectUserId) return { ok: false, route: null };
  if (!can(actorPerms, "places:approve")) return { ok: false, route: null };
  const route = await routeFor(tx, { userId: subjectUserId, kind: "places", sentOn }, today);
  if (route.approverId) return { ok: decidesRoute(route, actorId), route };
  const role = actorRole ?? (await tx.query("SELECT role FROM users WHERE id = $1", [actorId])).rows[0]?.role ?? null;
  const fb = await isFallbackAllowed(tx, {
    actorRole: role,
    actorPerms,
    permission: "users:edit",
    fallbackRole: route.fallbackRole,
  });
  return { ok: fb, route };
}

function sentOnFromTs(ts, fallback) {
  if (!ts) return fallback;
  const ms = new Date(ts).getTime();
  return Number.isNaN(ms) ? fallback : officeNow(ms).date;
}

async function canCompletePlaceWork(tx, { actorId, actorPerms, subjectUserId }) {
  if (actorId === subjectUserId) return false;
  if (can(actorPerms, "places:manage")) return true;
  const settings = await getPlaceSettings(tx);
  if (!settings.manageDepartment) return false;
  const actor = (await tx.query("SELECT department FROM users WHERE id = $1", [actorId])).rows[0];
  return Boolean(actor && actor.department === settings.manageDepartment);
}

export async function requestTemporaryPlace() {
  return fail(
    "Temporary places no longer use manager approval. Set a temporary home directly instead.",
    "place",
    410
  );
}

export async function currentTemporaryHome(dbOrTx, { userId, date = officeNow().date }) {
  const { rows: [row] } = await dbOrTx.query(
    `SELECT * FROM saved_places
     WHERE user_id = $1 AND type = 'temporary'
       AND state IN ('pending', 'approved', 'saved', 'voided')
       AND to_date >= $2
     ORDER BY from_date ASC, id ASC
     LIMIT 1`,
    [userId, date]
  );
  return { ok: true, record: formatPlaceRow(row ?? null) };
}

export async function setTemporaryHome(db, { userId, name, from, to, reason, now = Date.now() }) {
  const cleanName = clean(name);
  const cleanFrom = String(from ?? "").trim();
  const cleanTo = String(to ?? "").trim();
  const cleanReason = clean(reason);
  const today = officeNow(now).date;

  if (cleanName.length < 2 || cleanName.length > 60) {
    return fail("Name the place in 2 to 60 characters, for example PG.", "name");
  }
  if (/[<>]/.test(cleanName)) return fail("The name and the reason can't contain < or >.", "name");
  if (dayNo(cleanFrom) === null) return fail("Pick the start date.", "from");
  if (dayNo(cleanTo) === null) return fail("Pick the end date.", "to");
  if (cleanFrom < today) return fail("The start date can't be in the past.", "from");
  if (cleanTo < cleanFrom) return fail("The end date can't be before the start date.", "to");
  if (cleanReason.length < 3 || cleanReason.length > 200) {
    return fail("Give a short reason of 3 to 200 characters.", "reason");
  }
  if (/[<>]/.test(cleanReason)) return fail("The name and the reason can't contain < or >.", "reason");

  const nowIso = new Date(now).toISOString();
  return db.transaction(async (tx) => {
    const userRow = (await tx.query("SELECT id, status FROM users WHERE id = $1 FOR UPDATE", [userId])).rows[0];
    if (!userRow || userRow.status === "inactive") {
      return fail("Your account is not active.", null, 403);
    }

    const uo = (await tx.query("SELECT home_eligible FROM user_offices WHERE user_id = $1", [userId])).rows[0];
    if (!uo?.home_eligible) {
      return fail("Working from home isn't allowed for you. Ask HR to turn it on.", "homeEligible", 403, "not-allowed");
    }

    const settings = await getPlaceSettings(tx);
    const most = settings.temporaryMaxDays ?? TEMP_DAYS_DEFAULT;
    if (dayNo(cleanTo) - dayNo(cleanFrom) > most) {
      return fail(`The end date can be at most ${most} days after the start date.`, "to");
    }

    const existingRows = (
      await tx.query(
        `SELECT * FROM saved_places
         WHERE user_id = $1 AND type = 'temporary'
           AND state IN ('pending', 'approved', 'saved', 'voided')
           AND to_date >= $2
         ORDER BY from_date ASC, id ASC
         FOR UPDATE`,
        [userId, today]
      )
    ).rows;
    if (existingRows.length > 0) {
      const existing = existingRows[0];
      return fail(
        existing.state === "pending"
          ? `Your request for ${existing.name} is still waiting. Cancel it first, or wait for the answer.`
          : `You already have a temporary home, ${existing.name}, until ${existing.to_date}. End it before setting another.`,
        "name",
        400,
        "one-at-a-time"
      );
    }

    const seq = (await tx.query("SELECT nextval('saved_places_seq') AS n")).rows[0].n;
    const id = `PL-${seq}`;
    const history = [{ at: nowIso, byUserId: userId, action: "set", note: cleanReason }];

    await tx.query(
      `INSERT INTO saved_places
         (id, user_id, type, name, lat5, lng5, accuracy_m, state, from_date, to_date, reason, manager_id, stage, origin, history, version, created_at, updated_at)
       VALUES ($1, $2, 'temporary', $3, NULL, NULL, NULL, 'approved', $4, $5, $6, NULL, NULL, 'self', $7::jsonb, 1, $8, $8)`,
      [id, userId, cleanName, cleanFrom, cleanTo, cleanReason, JSON.stringify(history), nowIso]
    );

    await writeAudit(tx, {
      actorId: userId,
      userId,
      kind: "place-temporary-set",
      detail: `${id} ${cleanName}, ${cleanFrom} to ${cleanTo}: ${cleanReason}`,
      meta: { placeId: id, from: cleanFrom, to: cleanTo, origin: "self" },
      now,
    });

    const row = (await tx.query("SELECT * FROM saved_places WHERE id = $1", [id])).rows[0];
    return { ok: true, record: formatPlaceRow(row) };
  });
}

export async function endTemporaryHome(db, { actorId, placeId, expectedVersion = undefined, now = Date.now() }) {
  const today = officeNow(now).date;
  const nowIso = new Date(now).toISOString();

  return db.transaction(async (tx) => {
    const row = (
      await tx.query("SELECT * FROM saved_places WHERE id = $1 AND type = 'temporary' FOR UPDATE", [placeId])
    ).rows[0];
    if (!row || row.user_id !== actorId) {
      return fail("Temporary home not found.", "id", 404);
    }
    if (expectedVersion !== undefined && expectedVersion !== null) {
      const vErr = checkVersion(expectedVersion, row.version);
      if (vErr) return vErr;
    }
    if (!LIVE_TEMP_STATES.includes(row.state) || row.to_date < today) {
      return fail("Only a temporary home that is on or still to come can be ended.", null, 400);
    }
    if (row.from_date <= today && row.to_date === today) {
      return fail("It already ends today.", null, 400);
    }

    const cancelledEarly = row.from_date > today;
    const nextState = cancelledEarly ? "cancelled" : row.state;
    const nextTo = cancelledEarly ? row.to_date : today;
    const endNote = cancelledEarly ? "Ended before it started" : `Ended early: last day ${nextTo}`;
    const history = [...(row.history ?? []), { at: nowIso, byUserId: actorId, action: "ended", note: endNote }];

    await tx.query(
      `UPDATE saved_places
       SET state = $1,
           to_date = $2,
           ended_at = $3,
           ended_by = $4,
           history = $5::jsonb,
           version = version + 1,
           updated_at = $3
       WHERE id = $6`,
      [nextState, nextTo, nowIso, actorId, JSON.stringify(history), row.id]
    );

    await writeAudit(tx, {
      actorId,
      userId: actorId,
      kind: "place-temporary-ended",
      detail: `${row.id} ${row.name}, was ${row.from_date} to ${row.to_date}: ${cancelledEarly ? "cancelled before its start" : `last day ${nextTo}`}`,
      meta: { placeId: row.id, state: nextState, to: nextTo },
      now,
    });

    const updated = (await tx.query("SELECT * FROM saved_places WHERE id = $1", [row.id])).rows[0];
    return { ok: true, record: formatPlaceRow(updated) };
  });
}

export async function decideTemporaryPlace(db, { actorId, actorPerms, placeId, decision, note = "", expectedVersion, now = Date.now() }) {
  if (decision !== "approve" && decision !== "reject") return fail("Approve or reject.", "decision");
  const why = clean(note);
  if (decision === "reject" && (why.length < 3 || why.length > 200)) {
    return fail("Give a reason of 3 to 200 characters.", "note");
  }
  const today = officeNow(now).date;
  const nowIso = new Date(now).toISOString();

  return db.transaction(async (tx) => {
    const row = (await tx.query("SELECT * FROM saved_places WHERE id = $1 AND type = 'temporary' FOR UPDATE", [placeId])).rows[0];
    if (!row) return fail("That request doesn't exist.", null, 404);
    const { ok: allowed } = await canDecideApproval(tx, {
      actorId,
      actorPerms,
      subjectUserId: row.user_id,
      sentOn: sentOnFromTs(row.created_at, today),
      today,
    });
    if (!allowed) {
      return fail("You can't decide this request.", null, 403);
    }
    const vErr = checkVersion(expectedVersion, row.version);
    if (vErr) return vErr;
    if (row.state !== "pending") {
      if (decision === "approve" || row.state === "declined") {
        return { ok: true, record: formatPlaceRow(row) };
      }
      return fail("That request is already decided.", null, 400);
    }

    const nextState = decision === "approve" ? "approved" : "declined";
    const history = [...(row.history ?? []), { at: nowIso, byUserId: actorId, action: nextState, note: why }];
    await tx.query(
      `UPDATE saved_places SET state = $1, history = $2::jsonb, version = version + 1, updated_at = $3 WHERE id = $4`,
      [nextState, JSON.stringify(history), nowIso, row.id]
    );

    await writeAudit(tx, {
      actorId,
      userId: row.user_id,
      kind: decision === "approve" ? "place-approved" : "place-declined",
      detail: `${row.id} ${row.name} (${nextState})`,
      meta: { placeId: row.id, decision },
      now,
    });

    return { ok: true, record: formatPlaceRow((await tx.query("SELECT * FROM saved_places WHERE id = $1", [row.id])).rows[0]) };
  });
}

export async function listPlacesToReview(db, { viewerId, viewerPerms }) {
  const isHr = can(viewerPerms, "users:edit");
  const rows = (
    await db.query(
      `SELECT p.*, u.reporting_manager_id
       FROM saved_places p
       JOIN users u ON u.id = p.user_id
       WHERE p.review->>'status' = 'waiting' AND p.user_id <> $1
       ORDER BY p.captured_at ASC NULLS LAST, p.id ASC`,
      [viewerId]
    )
  ).rows;

  return rows
    .filter((r) => isHr || r.reporting_manager_id === viewerId)
    .map((r) => ({ ...formatPlaceRow(r), canDecide: isHr }));
}

export async function decidePlaceReview(db, { actorId, placeId, decision, note = "", expectedVersion, now = Date.now() }) {
  if (decision !== "confirm" && decision !== "reject") return fail("Confirm or reject.", "decision");
  const why = clean(note);
  if (decision === "reject" && (why.length < 3 || why.length > 200)) {
    return fail("Give a reason of 3 to 200 characters.", "note");
  }
  const nowIso = new Date(now).toISOString();

  return db.transaction(async (tx) => {
    const row = (await tx.query("SELECT * FROM saved_places WHERE id = $1 FOR UPDATE", [placeId])).rows[0];
    if (!row) return fail("That place doesn't exist.", null, 404);
    if (row.user_id === actorId) return fail("You can't decide your own saved location.", null, 403);
    const vErr = checkVersion(expectedVersion, row.version);
    if (vErr) return vErr;
    if (!row.review?.status) {
      return fail("That place isn't waiting for a check.", null, 400);
    }
    if (row.review.status !== "waiting") {
      if (decision === "confirm" || row.review.status === "rejected") {
        return { ok: true, record: { ...formatPlaceRow(row), flaggedSessions: 0 } };
      }
      return fail("That place isn't waiting for a check.", null, 400);
    }

    const nextReview = {
      ...row.review,
      status: decision === "confirm" ? "confirmed" : "rejected",
      at: nowIso,
      by: actorId,
      note: why,
    };
    const history = [
      ...(row.history ?? []),
      { at: nowIso, byUserId: actorId, action: decision === "confirm" ? "confirmed" : "rejected", note: why },
    ];

    if (decision === "reject") {
      await tx.query(
        `UPDATE saved_places
         SET state = 'voided', lat5 = NULL, lng5 = NULL, accuracy_m = NULL, review = $1::jsonb, history = $2::jsonb, version = version + 1, updated_at = $3
         WHERE id = $4`,
        [JSON.stringify(nextReview), JSON.stringify(history), nowIso, row.id]
      );
    } else {
      await tx.query(
        `UPDATE saved_places
         SET review = $1::jsonb, history = $2::jsonb, version = version + 1, updated_at = $3
         WHERE id = $4`,
        [JSON.stringify(nextReview), JSON.stringify(history), nowIso, row.id]
      );
    }

    let flaggedSessions = 0;
    if (decision === "reject") {
      const placeRef = row.type === "home" ? "home" : `temp:${row.id}`;
      const fromDate = officeNow(Date.parse(row.captured_at ?? nowIso)).date;
      const sessionsToFlag = (
        await tx.query(
          `SELECT s.id, s.day_id, s.flags
           FROM attendance_sessions s
           JOIN attendance_days d ON d.id = s.day_id
           WHERE s.user_id = $1 AND s.place_ref = $2 AND d.work_date >= $3
           FOR UPDATE`,
          [row.user_id, placeRef, fromDate]
        )
      ).rows;

      const dayIds = new Set();
      for (const s of sessionsToFlag) {
        const nextFlags = [...new Set([...(s.flags ?? []), "place-rejected"])];
        await tx.query(`UPDATE attendance_sessions SET flags = $1::jsonb WHERE id = $2`, [JSON.stringify(nextFlags), s.id]);
        dayIds.add(s.day_id);
        flaggedSessions += 1;
      }

      for (const dayId of dayIds) {
        const day = (await tx.query("SELECT flags FROM attendance_days WHERE id = $1 FOR UPDATE", [dayId])).rows[0];
        const nextDayFlags = [...new Set([...(day?.flags ?? []), "place-rejected"])];
        await tx.query(
          `UPDATE attendance_days SET flags = $1::jsonb, version = version + 1, updated_at = $2 WHERE id = $3`,
          [JSON.stringify(nextDayFlags), nowIso, dayId]
        );
      }
    }

    await writeAudit(tx, {
      actorId,
      userId: row.user_id,
      kind: decision === "confirm" ? "place-confirmed" : "place-rejected",
      detail: `${row.id} ${row.name} ${decision === "confirm" ? "confirmed" : `voided (${flaggedSessions} sessions flagged)`}`,
      meta: { placeId: row.id, decision, flaggedSessions },
      now,
    });

    return {
      ok: true,
      record: { ...formatPlaceRow((await tx.query("SELECT * FROM saved_places WHERE id = $1", [row.id])).rows[0]), flaggedSessions },
    };
  });
}

export async function pinPlace(db, { actorId, actorPerms, placeId, lat, lng, note = "", expectedVersion, now = Date.now() }) {
  const numLat = Number(lat);
  const numLng = Number(lng);
  const coordErr = coordsProblem(numLat, numLng);
  if (coordErr) return fail(coordErr, "lat");
  const why = clean(note);
  if (why.length < 3 || why.length > 200) return fail("Give a note of 3 to 200 characters.", "note");
  const nowIso = new Date(now).toISOString();

  return db.transaction(async (tx) => {
    const row = (await tx.query("SELECT * FROM saved_places WHERE id = $1 FOR UPDATE", [placeId])).rows[0];
    if (!row) return fail("That place doesn't exist.", null, 404);
    if (!(await canCompletePlaceWork(tx, { actorId, actorPerms, subjectUserId: row.user_id }))) {
      return fail("Only IT or an Admin changes a saved place, and never their own.", null, 403);
    }
    const vErr = checkVersion(expectedVersion, row.version);
    if (vErr) return vErr;

    const rLat = round5(numLat);
    const rLng = round5(numLng);
    const review = { how: "pinned", status: "waiting", at: nowIso, by: null, note: "" };
    const history = [...(row.history ?? []), { at: nowIso, byUserId: actorId, action: "edited", note: why, to: { lat: rLat, lng: rLng } }];

    await tx.query(
      `UPDATE saved_places
       SET lat5 = $1, lng5 = $2, accuracy_m = NULL, state = 'saved', captured_at = $3, review = $4::jsonb, history = $5::jsonb, version = version + 1, updated_at = $3
       WHERE id = $6`,
      [rLat, rLng, nowIso, JSON.stringify(review), JSON.stringify(history), row.id]
    );

    await writeAudit(tx, {
      actorId,
      userId: row.user_id,
      kind: "place-changed",
      detail: `${row.id} ${row.name} pinned to ${rLat}, ${rLng}`,
      meta: { placeId: row.id, lat: rLat, lng: rLng },
      now,
    });

    return { ok: true, record: formatPlaceRow((await tx.query("SELECT * FROM saved_places WHERE id = $1", [row.id])).rows[0]) };
  });
}

export async function requestPlaceChange(db, { userId, placeId, reason, now = Date.now() }) {
  const cleanReason = clean(reason);
  if (cleanReason.length < 3 || cleanReason.length > 300) {
    return fail("Give a reason of 3 to 300 characters.", "reason");
  }
  if (/[<>]/.test(cleanReason)) return fail("The reason can't contain < or >.", "reason");
  const today = officeNow(now).date;
  const nowIso = new Date(now).toISOString();

  return db.transaction(async (tx) => {
    const place = (await tx.query("SELECT * FROM saved_places WHERE id = $1 AND user_id = $2 FOR UPDATE", [placeId, userId])).rows[0];
    if (!place || !["saved", "voided"].includes(place.state)) {
      return fail("Only a saved or voided place can be changed.", "placeId", 400);
    }
    if (place.type === "home") {
      const uo = (await tx.query("SELECT home_eligible FROM user_offices WHERE user_id = $1", [userId])).rows[0];
      if (!uo?.home_eligible) return fail("Checking in from home isn't on for you: ask HR.", "placeId", 403);
    }

    // Expire any lapsed armed request on this place before checking open change requests.
    await tx.query(
      `UPDATE place_change_requests
       SET status = 'expired', version = version + 1, updated_at = $1
       WHERE place_id = $2 AND status = 'armed' AND armed_until < $3`,
      [nowIso, place.id, today]
    );

    const open = (
      await tx.query(
        `SELECT id FROM place_change_requests
         WHERE place_id = $1 AND status IN ('waiting-manager', 'waiting-it', 'armed')
         LIMIT 1`,
        [place.id]
      )
    ).rows[0];
    if (open) return fail("A change for this place is already waiting.", "placeId", 409);

    const seq = (await tx.query("SELECT nextval('place_changes_seq') AS n")).rows[0].n;
    const id = `PC-${seq}`;
    const mgrId = await activeManagerId(tx, userId);
    const route = await approverFor(tx, userId, "places", today);
    const stage = route.approverId ? "manager" : "hr";
    const fromPoint = place.lat5 != null ? { lat: place.lat5, lng: place.lng5 } : null;
    const history = [{ at: nowIso, byUserId: userId, action: "requested", note: cleanReason }];

    await tx.query(
      `INSERT INTO place_change_requests
         (id, user_id, place_id, place_type, place_name, reason, status, manager_id, stage, from_point, history, version, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, 'waiting-manager', $7, $8, $9::jsonb, $10::jsonb, 1, $11, $11)`,
      [id, userId, place.id, place.type, place.name, cleanReason, mgrId, stage, JSON.stringify(fromPoint), JSON.stringify(history), nowIso]
    );

    await writeAudit(tx, {
      actorId: userId,
      userId,
      kind: "place-change-requested",
      detail: `${id}: ${place.name}`,
      meta: { changeId: id, placeId: place.id },
      now,
    });

    const row = (await tx.query("SELECT * FROM place_change_requests WHERE id = $1", [id])).rows[0];
    return { ok: true, record: formatChangeRow(row, today) };
  });
}

export async function getPlaceChange(db, { viewerId, viewerPerms, changeId, now = Date.now() }) {
  const row = (await db.query("SELECT * FROM place_change_requests WHERE id = $1", [changeId])).rows[0];
  if (!row) return null;
  const today = officeNow(now).date;
  const mgrId = await activeManagerId(db, row.user_id);
  const route = await routeFor(db, { userId: row.user_id, kind: "places", sentOn: sentOnFromTs(row.created_at, today) }, today);
  const canView =
    row.user_id === viewerId ||
    mgrId === viewerId ||
    decidesRoute(route, viewerId) ||
    can(viewerPerms, "users:edit") ||
    can(viewerPerms, "places:manage");
  return canView ? formatChangeRow(row, today) : false;
}

export async function decidePlaceChange(db, { actorId, actorRole = null, actorPerms, changeId, decision, note = "", expectedVersion, now = Date.now() }) {
  if (decision !== "approve" && decision !== "reject") return fail("Approve or reject.", "decision");
  const why = clean(note);
  if (decision === "reject" && (why.length < 3 || why.length > 200)) {
    return fail("Give a reason of 3 to 200 characters.", "note");
  }
  const today = officeNow(now).date;
  const nowIso = new Date(now).toISOString();

  return db.transaction(async (tx) => {
    const row = (await tx.query("SELECT * FROM place_change_requests WHERE id = $1 FOR UPDATE", [changeId])).rows[0];
    if (!row) return fail("That request doesn't exist.", null, 404);
    const { ok: allowed, route } = await canDecideApproval(tx, {
      actorId,
      actorRole,
      actorPerms,
      subjectUserId: row.user_id,
      sentOn: sentOnFromTs(row.created_at, today),
      today,
    });
    const alreadyMgrDecided = (row.history ?? []).some(
      (h) => h.byUserId === actorId && (h.action === "approved" || h.action === "rejected")
    );
    if (!allowed && !(row.status !== "waiting-manager" && alreadyMgrDecided)) {
      return fail("You can't decide this request.", null, 403);
    }
    const vErr = checkVersion(expectedVersion, row.version);
    if (vErr) return vErr;
    if (row.status !== "waiting-manager") {
      if (decision === "approve" || row.status === "rejected") {
        return { ok: true, record: formatChangeRow(row, today) };
      }
      return fail("That request is already decided.", null, 400);
    }

    const nextStatus = decision === "approve" ? "waiting-it" : "rejected";
    const history = [...(row.history ?? []), { at: nowIso, byUserId: actorId, action: decision === "approve" ? "approved" : "rejected", note: why }];
    let itRequestId = row.it_request_id ?? null;

    if (decision === "approve") {
      const subject = (await tx.query("SELECT name FROM users WHERE id = $1", [row.user_id])).rows[0];
      const itRec = await openPlaceChangeItRequestTx(tx, {
        requesterId: row.user_id,
        changeId: row.id,
        title: `Location change: ${row.place_name} (${subject?.name ?? row.user_id})`,
        details: row.reason,
        now,
      });
      itRequestId = itRec.id;
    }

    await tx.query(
      `UPDATE place_change_requests
       SET status = $1, it_request_id = $2, note = $3, history = $4::jsonb, version = version + 1, updated_at = $5
       WHERE id = $6`,
      [nextStatus, itRequestId, why, JSON.stringify(history), nowIso, row.id]
    );

    await writeAudit(tx, {
      actorId,
      userId: row.user_id,
      kind: decision === "approve" ? "place-change-approved" : "place-change-rejected",
      detail: `${row.id}: ${row.place_name} (${nextStatus})`,
      meta: { changeId: row.id, decision },
      now,
    });
    await recordEscalatedDecision(tx, route, {
      deciderId: actorId,
      requesterId: row.user_id,
      detail: `Location change ${row.id} ${decision}d after escalation`,
      now,
    });

    return { ok: true, record: formatChangeRow((await tx.query("SELECT * FROM place_change_requests WHERE id = $1", [row.id])).rows[0], today) };
  });
}

export async function completePlaceChange(db, { actorId, actorPerms, changeId, how, lat, lng, note = "", expectedVersion, now = Date.now() }) {
  if (how !== "pin" && how !== "capture") {
    return fail("Pin the new location, or arm a capture at the next check-in.", "how");
  }
  const why = clean(note);
  if (why.length < 3 || why.length > 200) return fail("Give a note of 3 to 200 characters.", "note");
  const today = officeNow(now).date;
  const nowIso = new Date(now).toISOString();

  return db.transaction(async (tx) => {
    const row = (await tx.query("SELECT * FROM place_change_requests WHERE id = $1 FOR UPDATE", [changeId])).rows[0];
    if (!row) return fail("That request doesn't exist.", null, 404);
    if (!(await canCompletePlaceWork(tx, { actorId, actorPerms, subjectUserId: row.user_id }))) {
      return fail("You can't complete location changes.", null, 403);
    }
    const vErr = checkVersion(expectedVersion, row.version);
    if (vErr) return vErr;
    if (row.status !== "waiting-it") return fail("That request isn't waiting for the new location.", null, 400);

    const place = (await tx.query("SELECT * FROM saved_places WHERE id = $1 FOR UPDATE", [row.place_id])).rows[0];
    if (!place) return fail("That place doesn't exist.", null, 404);

    if (how === "pin") {
      const numLat = Number(lat);
      const numLng = Number(lng);
      const coordErr = coordsProblem(numLat, numLng);
      if (coordErr) return fail(coordErr, "lat");
      const rLat = round5(numLat);
      const rLng = round5(numLng);
      const review = { how: "pinned", status: "waiting", at: nowIso, by: null, note: "" };
      const pHist = [...(place.history ?? []), { at: nowIso, byUserId: actorId, action: "pinned", note: `${row.id}: ${why}`, to: { lat: rLat, lng: rLng } }];

      await tx.query(
        `UPDATE saved_places
         SET lat5 = $1, lng5 = $2, accuracy_m = NULL, state = 'saved', captured_at = $3, review = $4::jsonb, history = $5::jsonb, version = version + 1, updated_at = $3
         WHERE id = $6`,
        [rLat, rLng, nowIso, JSON.stringify(review), JSON.stringify(pHist), place.id]
      );

      const cHist = [...(row.history ?? []), { at: nowIso, byUserId: actorId, action: "done", note: why }];
      await tx.query(
        `UPDATE place_change_requests
         SET status = 'done', to_point = $1::jsonb, note = $2, history = $3::jsonb, version = version + 1, updated_at = $4
         WHERE id = $5`,
        [JSON.stringify({ lat: rLat, lng: rLng }), why, JSON.stringify(cHist), nowIso, row.id]
      );

      await writeAudit(tx, {
        actorId,
        userId: row.user_id,
        kind: "place-changed",
        detail: `${row.id} pinned to ${rLat}, ${rLng}`,
        meta: { changeId: row.id, placeId: place.id, lat: rLat, lng: rLng },
        now,
      });

      if (row.it_request_id) {
        await syncPlaceChangeFromPlacesTx(tx, {
          actorId,
          requestId: row.it_request_id,
          note: `New location set: ${why}`,
          cancel: false,
          now,
        });
      }
    } else {
      const armedUntil = addDays(today, ARM_DAYS);
      const cHist = [...(row.history ?? []), { at: nowIso, byUserId: actorId, action: "armed", note: why }];
      await tx.query(
        `UPDATE place_change_requests
         SET status = 'armed', armed_until = $1, note = $2, history = $3::jsonb, version = version + 1, updated_at = $4
         WHERE id = $5`,
        [armedUntil, why, JSON.stringify(cHist), nowIso, row.id]
      );

      await writeAudit(tx, {
        actorId,
        userId: row.user_id,
        kind: "place-change-armed",
        detail: `${row.id} armed for capture until ${armedUntil}`,
        meta: { changeId: row.id, placeId: place.id, armedUntil },
        now,
      });
    }

    return { ok: true, record: formatChangeRow((await tx.query("SELECT * FROM place_change_requests WHERE id = $1", [row.id])).rows[0], today) };
  });
}

export async function cancelPlaceChange(db, { userId, changeId, expectedVersion, now = Date.now() }) {
  const today = officeNow(now).date;
  const nowIso = new Date(now).toISOString();
  return db.transaction(async (tx) => {
    const row = (await tx.query("SELECT * FROM place_change_requests WHERE id = $1 AND user_id = $2 FOR UPDATE", [changeId, userId])).rows[0];
    if (!row) return fail("Only an open request can be cancelled.", null, 404);
    const vErr = checkVersion(expectedVersion, row.version);
    if (vErr) return vErr;
    const effective = row.status === "armed" && row.armed_until < today ? "expired" : row.status;
    if (!OPEN_CHANGE_STATUSES.includes(effective)) {
      return fail("Only an open request can be cancelled.", null, 400);
    }

    const history = [...(row.history ?? []), { at: nowIso, byUserId: userId, action: "cancelled", note: "" }];
    await tx.query(
      `UPDATE place_change_requests SET status = 'cancelled', history = $1::jsonb, version = version + 1, updated_at = $2 WHERE id = $3`,
      [JSON.stringify(history), nowIso, row.id]
    );

    await writeAudit(tx, {
      actorId: userId,
      userId,
      kind: "place-change-cancelled",
      detail: `${row.id} cancelled`,
      meta: { changeId: row.id },
      now,
    });

    if (row.it_request_id) {
      await syncPlaceChangeFromPlacesTx(tx, {
        actorId: userId,
        requestId: row.it_request_id,
        note: "Cancelled by the employee",
        cancel: true,
        now,
      });
    }

    return { ok: true, record: formatChangeRow((await tx.query("SELECT * FROM place_change_requests WHERE id = $1", [row.id])).rows[0], today) };
  });
}