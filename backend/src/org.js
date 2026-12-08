import { writeAudit } from "./audit.js";
import { coordsProblem } from "./geo.js";

export const OFFICE_RADIUS = { min: 20, max: 1000, default: 150 };
export const OFFICE_TYPES = ["head", "branch"];
export const OFFICE_STATES = [
  "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh", "Goa", "Gujarat", "Haryana",
  "Himachal Pradesh", "Jharkhand", "Karnataka", "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur",
  "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana",
  "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal",
  "Andaman and Nicobar Islands", "Chandigarh", "Dadra and Nagar Haveli and Daman and Diu", "Delhi",
  "Jammu and Kashmir", "Ladakh", "Lakshadweep", "Puducherry",
];
export const COMPANY_LIMITS = { name: [2, 100], overview: [0, 1000], mission: [0, 300] };
const ADDRESS_MAX = 250;
const OFFICE_NAME_MAX = 80;

const fail = (error, field = null, httpStatus = 400, code = null) => ({
  ok: false,
  error,
  field,
  httpStatus,
  ...(code ? { code } : {}),
});

function checkVersion(expected, actual) {
  if (expected === undefined || expected === null) return null;
  if (Number(expected) !== Number(actual)) {
    return fail("This record changed since you loaded it. Refresh and try again.", "version", 409, "stale-version");
  }
  return null;
}

function formatDepartment(r) {
  return {
    code: r.code,
    name: r.name,
    head: r.head ?? "",
    active: Boolean(r.active),
    version: Number(r.version),
  };
}

function formatOffice(r) {
  return {
    id: r.id,
    name: r.name,
    type: r.type,
    address: r.address ?? "",
    state: r.state ?? null,
    lat: Number(r.lat),
    lng: Number(r.lng),
    radiusM: Number(r.radius_m),
    active: Boolean(r.active),
    sample: Boolean(r.sample),
    note: r.note ?? "",
    version: Number(r.version),
  };
}

function formatCompany(r) {
  return {
    name: r.name,
    overview: r.overview ?? "",
    mission: r.mission ?? "",
    version: Number(r.version),
    updatedBy: r.updated_by ?? null,
    updatedAt: r.updated_at ? new Date(r.updated_at).toISOString() : null,
  };
}

// ---------- departments ----------

export async function listDepartments(db, { includeInactive = false } = {}) {
  const sql = includeInactive
    ? "SELECT * FROM departments ORDER BY code ASC"
    : "SELECT * FROM departments WHERE active = TRUE ORDER BY code ASC";
  const rows = (await db.query(sql)).rows;
  return { ok: true, record: { departments: rows.map(formatDepartment) } };
}

export async function createDepartment(db, { actorId, code, name, head = "", now = Date.now() }) {
  const cleanCode = String(code ?? "").trim();
  const cleanName = String(name ?? "").trim();
  const cleanHead = String(head ?? "").trim();

  if (!/^[A-Z]{2,4}$/.test(cleanCode)) {
    return fail("Department code must be 2 to 4 capital letters, e.g. MKT.", "code");
  }
  if (!cleanName) return fail("Department name is required.", "name");

  const nowIso = new Date(now).toISOString();
  return db.transaction(async (tx) => {
    const existing = (await tx.query("SELECT code FROM departments WHERE code = $1", [cleanCode])).rows[0];
    if (existing) return fail(`Department code ${cleanCode} is already in use.`, "code", 409);

    await tx.query(
      `INSERT INTO departments (code, name, head, active, version, created_at, updated_at)
       VALUES ($1, $2, $3, TRUE, 1, $4, $4)`,
      [cleanCode, cleanName, cleanHead, nowIso]
    );
    await writeAudit(tx, {
      actorId,
      userId: null,
      kind: "department-created",
      detail: `Created department ${cleanCode} (${cleanName})`,
      meta: { code: cleanCode, changedFields: ["code", "name", ...(cleanHead ? ["head"] : [])] },
      now,
    });
    const row = (await tx.query("SELECT * FROM departments WHERE code = $1", [cleanCode])).rows[0];
    return { ok: true, record: formatDepartment(row) };
  });
}

export async function updateDepartment(db, { actorId, code, changes = {}, expectedVersion = undefined, now = Date.now() }) {
  if (!changes || typeof changes !== "object" || Array.isArray(changes)) {
    return fail("Provide fields to update.");
  }
  if ("code" in changes && changes.code !== code) {
    return fail("A department's code can't be changed, because employees are linked to it.", "code");
  }
  const nowIso = new Date(now).toISOString();

  return db.transaction(async (tx) => {
    const row = (await tx.query("SELECT * FROM departments WHERE code = $1 FOR UPDATE", [code])).rows[0];
    if (!row) return fail(`No department with code ${code}.`, null, 404);
    const vErr = checkVersion(expectedVersion, row.version);
    if (vErr) return vErr;

    const changedFields = [];
    let nextName = row.name;
    let nextHead = row.head;
    let nextActive = row.active;

    if ("name" in changes) {
      const cleanName = String(changes.name ?? "").trim();
      if (!cleanName) return fail("Department name is required.", "name");
      if (cleanName !== row.name) changedFields.push("name");
      nextName = cleanName;
    }
    if ("head" in changes) {
      const cleanHead = String(changes.head ?? "").trim();
      if (cleanHead !== row.head) changedFields.push("head");
      nextHead = cleanHead;
    }
    if ("active" in changes) {
      const b = Boolean(changes.active);
      if (b !== Boolean(row.active)) changedFields.push("active");
      nextActive = b;
    }

    if (changedFields.length === 0) return { ok: true, record: formatDepartment(row) };

    await tx.query(
      `UPDATE departments SET name = $1, head = $2, active = $3, version = version + 1, updated_at = $4 WHERE code = $5`,
      [nextName, nextHead, nextActive, nowIso, code]
    );
    await writeAudit(tx, {
      actorId,
      userId: null,
      kind: "department-updated",
      detail: `Updated department ${code}: ${changedFields.join(", ")}`,
      meta: { code, changedFields },
      now,
    });
    return { ok: true, record: formatDepartment((await tx.query("SELECT * FROM departments WHERE code = $1", [code])).rows[0]) };
  });
}

// ---------- offices ----------

function validateOfficeFields(merged, current, all) {
  const name = typeof merged.name === "string" ? merged.name.trim() : "";
  if (!name) return fail("Enter the office's name.", "name");
  if (name.length > OFFICE_NAME_MAX) return fail(`The name can be at most ${OFFICE_NAME_MAX} characters.`, "name");
  if (all.some((o) => o.id !== current?.id && o.name.trim().toLowerCase() === name.toLowerCase())) {
    return fail(`There's already an office called "${name}".`, "name", 409);
  }
  if (!OFFICE_TYPES.includes(merged.type)) return fail("The type must be head or branch.", "type");
  const head = all.find((o) => o.type === "head");
  if (merged.type === "head" && head && head.id !== current?.id) {
    return fail(`${head.name} is the head office; there can be only one.`, "type");
  }
  if (current?.type === "head" && merged.type !== "head") {
    return fail("The head office stays the head office.", "type");
  }
  const address = typeof merged.address === "string" ? merged.address.trim() : "";
  if (!address) return fail("Enter the address.", "address");
  if (address.length > ADDRESS_MAX) return fail(`The address can be at most ${ADDRESS_MAX} characters.`, "address");
  if ((!current || "state" in merged) && !OFFICE_STATES.includes(merged.state)) {
    return fail("Choose the office's state or union territory.", "state");
  }
  const lat = Number(merged.lat);
  const lng = Number(merged.lng);
  const cErr = coordsProblem(lat, lng);
  if (cErr) return fail(cErr, Number.isFinite(lat) && lat >= -90 && lat <= 90 ? "lng" : "lat");
  const r = Number(merged.radiusM);
  if (!Number.isInteger(r) || r < OFFICE_RADIUS.min || r > OFFICE_RADIUS.max) {
    return fail(`The radius must be a whole number of metres from ${OFFICE_RADIUS.min} to ${OFFICE_RADIUS.max}.`, "radiusM");
  }
  return null;
}

export async function listOffices(db, { includeInactive = false } = {}) {
  const sql = includeInactive
    ? "SELECT * FROM offices ORDER BY id ASC"
    : "SELECT * FROM offices WHERE active = TRUE ORDER BY id ASC";
  const rows = (await db.query(sql)).rows;
  return { ok: true, record: { offices: rows.map(formatOffice) } };
}

export async function getOffice(db, officeId) {
  const row = (await db.query("SELECT * FROM offices WHERE id = $1", [officeId])).rows[0];
  if (!row) return fail("Office not found.", null, 404);
  return { ok: true, record: formatOffice(row) };
}

const OFFICE_EDITABLE = ["name", "type", "address", "state", "lat", "lng", "radiusM"];

export async function createOffice(db, { actorId, fields = {}, now = Date.now() }) {
  const extra = Object.keys(fields ?? {}).find((k) => !OFFICE_EDITABLE.includes(k));
  if (extra) return fail(`"${extra}" can't be set on an office.`, extra);
  const nowIso = new Date(now).toISOString();

  return db.transaction(async (tx) => {
    const all = (await tx.query("SELECT * FROM offices FOR UPDATE")).rows;
    const draft = { type: "branch", radiusM: OFFICE_RADIUS.default, ...fields };
    const err = validateOfficeFields(draft, null, all);
    if (err) return err;

    const seq = (await tx.query("SELECT nextval('offices_seq') AS n")).rows[0].n;
    const id = `OFF-${seq}`;
    await tx.query(
      `INSERT INTO offices (id, name, type, address, state, lat, lng, radius_m, active, sample, note, version, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, TRUE, FALSE, '', 1, $9, $9)`,
      [id, draft.name.trim(), draft.type, draft.address.trim(), draft.state, Number(draft.lat), Number(draft.lng), Number(draft.radiusM), nowIso]
    );
    await writeAudit(tx, {
      actorId,
      userId: null,
      kind: "office-created",
      detail: `Created office ${id} (${draft.name.trim()})`,
      meta: { officeId: id, changedFields: Object.keys(fields) },
      now,
    });
    return { ok: true, record: formatOffice((await tx.query("SELECT * FROM offices WHERE id = $1", [id])).rows[0]) };
  });
}

export async function updateOffice(db, { actorId, officeId, changes = {}, expectedVersion = undefined, now = Date.now() }) {
  const { version: _v, ...rest } = changes ?? {};
  const extra = Object.keys(rest).find((k) => !OFFICE_EDITABLE.includes(k));
  if (extra) return fail(`"${extra}" can't be changed here.`, extra);
  const nowIso = new Date(now).toISOString();

  return db.transaction(async (tx) => {
    const all = (await tx.query("SELECT * FROM offices FOR UPDATE")).rows;
    const row = all.find((o) => o.id === officeId);
    if (!row) return fail(`No office with id ${officeId}.`, null, 404);
    const vErr = checkVersion(expectedVersion, row.version);
    if (vErr) return vErr;

    const currentFormatted = formatOffice(row);
    const merged = { ...currentFormatted, ...rest };
    const err = validateOfficeFields(merged, currentFormatted, all);
    if (err) return err;

    const moved =
      ("lat" in rest && Number(rest.lat) !== Number(row.lat)) ||
      ("lng" in rest && Number(rest.lng) !== Number(row.lng));
    const nextSample = moved ? false : Boolean(row.sample);
    const nextNote = moved ? "" : row.note;
    const changedFields = Object.keys(rest);

    await tx.query(
      `UPDATE offices
       SET name = $1, type = $2, address = $3, state = $4, lat = $5, lng = $6, radius_m = $7,
           sample = $8, note = $9, version = version + 1, updated_at = $10
       WHERE id = $11`,
      [
        merged.name.trim(),
        merged.type,
        merged.address.trim(),
        merged.state,
        Number(merged.lat),
        Number(merged.lng),
        Number(merged.radiusM),
        nextSample,
        nextNote,
        nowIso,
        officeId,
      ]
    );

    await writeAudit(tx, {
      actorId,
      userId: null,
      kind: "office-updated",
      detail: `Updated office ${officeId}: ${changedFields.join(", ") || "none"}`,
      meta: { officeId, changedFields },
      now,
    });

    return { ok: true, record: formatOffice((await tx.query("SELECT * FROM offices WHERE id = $1", [officeId])).rows[0]) };
  });
}

export async function setOfficeActive(db, { actorId, officeId, active, expectedVersion = undefined, now = Date.now() }) {
  const nowIso = new Date(now).toISOString();
  return db.transaction(async (tx) => {
    const all = (await tx.query("SELECT * FROM offices FOR UPDATE")).rows;
    const row = all.find((o) => o.id === officeId);
    if (!row) return fail(`No office with id ${officeId}.`, null, 404);
    const vErr = checkVersion(expectedVersion, row.version);
    if (vErr) return vErr;

    if (!active) {
      if (row.type === "head") return fail("The head office can't be deactivated.", "type");
      if (!row.active) return fail(`${row.name} is already inactive.`);
    } else {
      if (row.active) return fail(`${row.name} is already active.`);
      if (all.some((o) => o.id !== officeId && o.active && o.name.trim().toLowerCase() === row.name.trim().toLowerCase())) {
        return fail(`There's already an active office called "${row.name}".`, "name", 409);
      }
    }

    await tx.query(
      "UPDATE offices SET active = $1, version = version + 1, updated_at = $2 WHERE id = $3",
      [Boolean(active), nowIso, officeId]
    );
    await writeAudit(tx, {
      actorId,
      userId: null,
      kind: active ? "office-reactivated" : "office-deactivated",
      detail: `${active ? "Reactivated" : "Deactivated"} office ${officeId}`,
      meta: { officeId, changedFields: ["active"] },
      now,
    });
    return { ok: true, record: formatOffice((await tx.query("SELECT * FROM offices WHERE id = $1", [officeId])).rows[0]) };
  });
}

export async function assignEmployeeOffice(db, { actorId, targetUserId, officeId, now = Date.now() }) {
  const nowIso = new Date(now).toISOString();
  return db.transaction(async (tx) => {
    const user = (await tx.query("SELECT id FROM users WHERE id = $1 FOR UPDATE", [targetUserId])).rows[0];
    if (!user) return fail(`No employee with id ${targetUserId}.`, null, 404);
    const office = (await tx.query("SELECT * FROM offices WHERE id = $1 FOR UPDATE", [officeId])).rows[0];
    if (!office) return fail(`No office with id ${officeId}.`, "officeId", 404);
    if (!office.active) return fail(`${office.name} is inactive.`, "officeId");

    await tx.query(
      `INSERT INTO user_offices (user_id, office_id, home_eligible, extra_office_ids, updated_at)
       VALUES ($1, $2, FALSE, '[]'::jsonb, $3)
       ON CONFLICT (user_id) DO UPDATE SET office_id = EXCLUDED.office_id, updated_at = EXCLUDED.updated_at`,
      [targetUserId, officeId, nowIso]
    );
    await writeAudit(tx, {
      actorId,
      userId: targetUserId,
      kind: "office-assigned",
      detail: `Assigned ${targetUserId} to office ${officeId}`,
      meta: { officeId, changedFields: ["officeId"] },
      now,
    });
    return { ok: true, record: { userId: targetUserId, office: formatOffice(office) } };
  });
}

// ---------- company ----------

export async function getCompany(db) {
  const row = (await db.query("SELECT * FROM company_settings WHERE id = 1")).rows[0];
  if (!row) {
    return {
      ok: true,
      record: {
        configured: false,
        name: null,
        overview: "",
        mission: "",
        version: 0,
        updatedBy: null,
        updatedAt: null,
      },
    };
  }
  return { ok: true, record: { configured: true, ...formatCompany(row) } };
}

function companyFieldProblem(field, value) {
  const label = { name: "The company name", overview: "The overview", mission: "The mission" }[field];
  if (typeof value !== "string") return `${label} must be text.`;
  const text = value.trim();
  const [min, max] = COMPANY_LIMITS[field];
  if (field === "name" && !text) return "Enter the company name.";
  if (text.length < min) return `${label} must be at least ${min} characters.`;
  if (text.length > max) return `${label} can be at most ${max} characters (it has ${text.length}).`;
  // eslint-disable-next-line no-control-regex
  const bad = field === "name" ? /[\u0000-\u001f\u007f]/ : /[\u0000-\u0009\u000b-\u001f\u007f]/;
  if (bad.test(text)) return `${label} has a character that can't be saved.`;
  return null;
}

export async function updateCompany(db, { actorId, changes = {}, expectedVersion = undefined, now = Date.now() }) {
  const { version: _v, ...rest } = changes ?? {};
  const keys = Object.keys(rest);
  const fields = Object.keys(COMPANY_LIMITS);
  const unknown = keys.find((k) => !fields.includes(k));
  if (unknown) return fail(`"${unknown}" isn't part of the company profile.`, unknown);
  if (keys.length === 0) return fail("Nothing to change.");

  for (const k of keys) {
    const err = companyFieldProblem(k, rest[k]);
    if (err) return fail(err, k);
  }
  const nowIso = new Date(now).toISOString();

  return db.transaction(async (tx) => {
    const row = (await tx.query("SELECT * FROM company_settings WHERE id = 1 FOR UPDATE")).rows[0];
    if (!row) {
      if (expectedVersion !== undefined && expectedVersion !== null && Number(expectedVersion) !== 0) {
        return fail("This record changed since you loaded it. Refresh and try again.", "version", 409, "stale-version");
      }
      if (!("name" in rest)) return fail("Enter the company name.", "name");
      await tx.query(
        `INSERT INTO company_settings (id, name, overview, mission, version, updated_by, updated_at)
         VALUES (1, $1, $2, $3, 1, $4, $5)`,
        [rest.name.trim(), (rest.overview ?? "").trim(), (rest.mission ?? "").trim(), actorId, nowIso]
      );
      await writeAudit(tx, {
        actorId,
        userId: null,
        kind: "company-updated",
        detail: `Configured company profile: ${keys.join(", ")}`,
        meta: { changedFields: keys },
        now,
      });
      const created = (await tx.query("SELECT * FROM company_settings WHERE id = 1")).rows[0];
      return { ok: true, record: { configured: true, ...formatCompany(created) } };
    }

    const vErr = checkVersion(expectedVersion, row.version);
    if (vErr) return vErr;

    const next = {
      name: "name" in rest ? rest.name.trim() : row.name,
      overview: "overview" in rest ? rest.overview.trim() : row.overview,
      mission: "mission" in rest ? rest.mission.trim() : row.mission,
    };

    await tx.query(
      `UPDATE company_settings
       SET name = $1, overview = $2, mission = $3, version = version + 1, updated_by = $4, updated_at = $5
       WHERE id = 1`,
      [next.name, next.overview, next.mission, actorId, nowIso]
    );
    await writeAudit(tx, {
      actorId,
      userId: null,
      kind: "company-updated",
      detail: `Updated company profile: ${keys.join(", ")}`,
      meta: { changedFields: keys },
      now,
    });
    const updated = (await tx.query("SELECT * FROM company_settings WHERE id = 1")).rows[0];
    return { ok: true, record: { configured: true, ...formatCompany(updated) } };
  });
}