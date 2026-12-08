import { recomputeDay } from "./attendance.js";
import { writeAudit } from "./audit.js";
import { decryptSecret, encryptSecret } from "./crypto.js";
import { dayNo, formatHhmm, OFFICE_OFFSET_MIN, officeNow, toMin } from "./geo.js";
import { openOffboardingTx } from "./it.js";
import { can } from "./rbac.js";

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
    return fail("This employee record changed since you loaded it. Refresh and try again.", "version", 409, "stale-version");
  }
  return null;
}

// Verhoeff tables for 12-digit Aadhaar validation (from config/employee-fields.js).
const VD = [
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], [1, 2, 3, 4, 0, 6, 7, 8, 9, 5],
  [2, 3, 4, 0, 1, 7, 8, 9, 5, 6], [3, 4, 0, 1, 2, 8, 9, 5, 6, 7],
  [4, 0, 1, 2, 3, 9, 5, 6, 7, 8], [5, 9, 8, 7, 6, 0, 4, 3, 2, 1],
  [6, 5, 9, 8, 7, 1, 0, 4, 3, 2], [7, 6, 5, 9, 8, 2, 1, 0, 4, 3],
  [8, 7, 6, 5, 9, 3, 2, 1, 0, 4], [9, 8, 7, 6, 5, 4, 3, 2, 1, 0],
];
const VP = [
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], [1, 5, 7, 6, 2, 8, 3, 0, 9, 4],
  [5, 8, 0, 3, 7, 9, 6, 1, 4, 2], [8, 9, 1, 6, 0, 4, 3, 5, 2, 7],
  [9, 4, 5, 3, 1, 2, 6, 8, 7, 0], [4, 2, 8, 6, 5, 7, 3, 9, 0, 1],
  [2, 7, 9, 3, 8, 0, 6, 4, 1, 5], [7, 0, 4, 6, 9, 1, 3, 2, 5, 8],
];

export function verhoeffValid(digits) {
  let c = 0;
  [...String(digits)].reverse().forEach((d, i) => {
    c = VD[c][VP[i % 8][Number(d)]];
  });
  return c === 0;
}

const VALIDATORS = {
  phone: [(v) => /^\+?[0-9 ()-]{7,20}$/.test(v) && v.replace(/\D/g, "").length >= 10, "Enter a phone number with at least 10 digits."],
  email: [(v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), "Enter a valid email address."],
  aadhaar: [
    (v) => /^[2-9]\d{11}$/.test(v.replace(/\s/g, "")) && verhoeffValid(v.replace(/\s/g, "")),
    "Aadhaar must be 12 digits (not starting 0 or 1) with a valid Verhoeff check digit.",
  ],
  pan: [
    (v) => /^[A-Z]{5}\d{4}[A-Z]$/.test(v) && v[3] === "P",
    "PAN must be 5 letters, 4 digits, 1 letter with P as the 4th character.",
  ],
  ifsc: [(v) => /^[A-Z]{4}0[A-Z0-9]{6}$/.test(v), "IFSC must look like HDFC0001234."],
  account: [(v) => /^\d{9,18}$/.test(v), "Bank account number must have 9 to 18 digits."],
  uan: [(v) => /^\d{12}$/.test(v), "UAN must have 12 digits."],
  esi: [(v) => /^\d{17}$/.test(v), "ESI number must have 17 digits."],
};

// Field definitions (matching assets/js/config/employee-fields.js).
const PROFILE_FIELDS = {
  // User / Job ("form" or "team")
  name: { see: "team", edit: "hr" },
  email: { see: "team", edit: "hr", rule: "email" },
  department: { see: "team", edit: "hr" },
  designation: { see: "team", edit: "hr" },
  reportingManagerId: { see: "team", edit: "hr" },
  joiningDate: { see: "team", edit: "hr" },
  employmentType: { see: "team", edit: "hr" },
  role: { see: "people", edit: "hr" },
  // Profile ("own", "hr", "finance")
  photo: { see: "team", edit: "own" },
  dob: { see: "people", edit: "hr" },
  aadhaar: { see: "people", edit: "hr", sensitive: "pii", rule: "aadhaar" },
  dependants: { see: "people", edit: "own", isList: true },
  documents: { see: "people", edit: "hr", sensitive: "pii", isList: true },
  phone: { see: "team", edit: "own", rule: "phone" },
  personalEmail: { see: "people", edit: "own", rule: "email" },
  address: { see: "people", edit: "own" },
  permanentAddress: { see: "people", edit: "own" },
  emergencyContacts: { see: "people", edit: "own", isList: true },
  location: { see: "team", edit: "own" },
  previousEmployment: { see: "people", edit: "hr", isList: true },
  education: { see: "people", edit: "hr", isList: true },
  skills: { see: "team", edit: "hr", isList: true },
  bankAccount: { see: "pay", edit: "finance", sensitive: "pii", rule: "account" },
  ifsc: { see: "pay", edit: "finance", rule: "ifsc" },
  bankName: { see: "pay", edit: "finance" },
  branch: { see: "pay", edit: "finance" },
  accountHolder: { see: "pay", edit: "finance" },
  pan: { see: "pay", edit: "finance", sensitive: "pii", rule: "pan" },
  uan: { see: "pay", edit: "finance", sensitive: "pii", rule: "uan" },
  esi: { see: "pay", edit: "finance", sensitive: "pii", rule: "esi" },
};

const SEES = {
  self: new Set(["team", "pay", "people"]),
  people: new Set(["team", "pay", "people"]),
  finance: new Set(["team", "pay"]),
  manager: new Set(["team"]),
};

const canSeeTier = (relation, seeTier) => Boolean(relation && SEES[relation]?.has(seeTier));

const last4 = (v) => String(v ?? "").replace(/\s/g, "").slice(-4);
function maskField(key, val) {
  if (val === null || val === undefined || val === "") return "";
  if (key === "pan") return `••••••${last4(val)}`;
  return `•••• •••• ${last4(val)}`;
}

// Single authoritative employment-period check shared across attendance, leave, corrections, and employee views.
// Returns "before" | "during" | "after".
export async function getEmploymentState(dbOrTx, userId, date) {
  const user = (
    await dbOrTx.query("SELECT id, status, joining_date, date_of_leaving FROM users WHERE id = $1", [userId])
  ).rows[0];
  if (!user) return "after";

  const periods = (
    await dbOrTx.query("SELECT joined_on, left_on FROM employment_periods WHERE user_id = $1 ORDER BY joined_on ASC, id ASC", [userId])
  ).rows;

  if (periods.length === 0) {
    if (user.joining_date && date < user.joining_date) return "before";
    if (user.date_of_leaving && date > user.date_of_leaving) return "after";
    if (user.status === "inactive") return "after";
    return "during";
  }

  for (const p of periods) {
    if (p.joined_on <= date && (p.left_on === null || date <= p.left_on)) {
      return "during";
    }
  }
  if (date < periods[0].joined_on) return "before";
  return "after";
}

function deriveJoinerLeaverState(user, periods, today) {
  if (user.status === "inactive") return "left";
  const open = periods.find((p) => p.left_on === null) ?? null;
  const join = open?.joined_on ?? user.joining_date ?? null;
  if (join && today < join) return "joining-soon";
  if (periods.some((p) => p.left_on !== null)) return "rehired";
  return "active";
}

function relationOf(viewerId, viewerPerms, userRow) {
  if (viewerId === userRow.id) return "self";
  if (can(viewerPerms, "users:view")) return "people";
  if (can(viewerPerms, "salary:edit")) return "finance";
  if (userRow.reporting_manager_id === viewerId) return "manager";
  return null;
}

function canEditField(relation, viewerPerms, fieldMeta) {
  const isPeopleEditor = can(viewerPerms, "users:edit");
  if (fieldMeta.edit === "own") {
    return (relation === "self" && can(viewerPerms, "profile:edit-own")) || isPeopleEditor;
  }
  if (fieldMeta.edit === "finance") {
    return can(viewerPerms, "salary:edit") || isPeopleEditor;
  }
  if (fieldMeta.edit === "hr") {
    return isPeopleEditor;
  }
  return false;
}

function decryptJsonList(encValue, encryptionKey) {
  if (!encValue) return [];
  const raw = decryptSecret(encValue, encryptionKey);
  if (!raw) return [];
  const arr = JSON.parse(raw);
  return Array.isArray(arr) ? arr : [];
}

function shapeEmployeeView(userRow, profileRow, periods, relation, today, encryptionKey) {
  const p = profileRow ?? {};
  const docsRaw = decryptJsonList(p.documents_enc, encryptionKey);
  const maskedDocs = docsRaw.map((d) => ({
    ...d,
    number: d?.number ? `•••• ${last4(d.number)}` : "",
  }));

  const rawSecrets = {
    bankAccount: decryptSecret(p.bank_account_enc, encryptionKey) ?? "",
    pan: decryptSecret(p.pan_enc, encryptionKey) ?? "",
    aadhaar: decryptSecret(p.aadhaar_enc, encryptionKey) ?? "",
    uan: decryptSecret(p.uan_enc, encryptionKey) ?? "",
    esi: decryptSecret(p.esi_enc, encryptionKey) ?? "",
  };

  const out = {
    id: userRow.id,
    name: userRow.name,
    email: userRow.email,
    department: userRow.department,
    designation: userRow.designation,
    status: userRow.status,
    reportingManagerId: userRow.reporting_manager_id ?? null,
    joiningDate: userRow.joining_date ?? null,
    dateOfLeaving: userRow.date_of_leaving ?? null,
    employmentType: userRow.employment_type ?? "full-time",
    employmentState: deriveJoinerLeaverState(userRow, periods, today),
    photo: p.photo ?? "",
    phone: p.phone ?? "",
    location: p.location ?? "",
    skills: p.skills ?? [],
    version: Number(userRow.version ?? 1),
    profileVersion: Number(p.version ?? 1),
    periods: periods.map((ep) => ({
      id: Number(ep.id),
      joinedOn: ep.joined_on,
      leftOn: ep.left_on ?? null,
      employmentType: ep.employment_type,
    })),
  };

  if (canSeeTier(relation, "pay")) {
    out.bankAccount = maskField("bankAccount", rawSecrets.bankAccount);
    out.ifsc = p.ifsc ?? "";
    out.bankName = p.bank_name ?? "";
    out.branch = p.branch ?? "";
    out.accountHolder = p.account_holder ?? "";
    out.pan = maskField("pan", rawSecrets.pan);
    out.uan = maskField("uan", rawSecrets.uan);
    out.esi = maskField("esi", rawSecrets.esi);
  }

  if (canSeeTier(relation, "people")) {
    out.role = userRow.role;
    out.dob = p.dob ?? "";
    out.aadhaar = maskField("aadhaar", rawSecrets.aadhaar);
    out.personalEmail = p.personal_email ?? "";
    out.address = p.address ?? "";
    out.permanentAddress = p.permanent_address ?? "";
    out.emergencyContacts = p.emergency_contacts ?? [];
    out.dependants = p.dependants ?? [];
    out.documents = maskedDocs;
    out.previousEmployment = p.previous_employment ?? [];
    out.education = p.education ?? [];
  }

  return out;
}

// Validates that reportingManagerId exists, is not self, is active, and introduces no cycle.
async function validateReportingManager(tx, targetId, managerId) {
  if (!managerId) return null;
  if (targetId && managerId === targetId) {
    return fail("Someone can't be their own reporting manager.", "reportingManagerId");
  }
  const mgr = (
    await tx.query("SELECT id, status, reporting_manager_id FROM users WHERE id = $1 FOR UPDATE", [managerId])
  ).rows[0];
  if (!mgr) return fail(`No employee with id ${managerId}.`, "reportingManagerId");
  if (mgr.status === "inactive") {
    return fail("An inactive employee cannot be set as reporting manager.", "reportingManagerId");
  }
  if (targetId) {
    const seen = new Set([targetId]);
    let cur = mgr;
    while (cur) {
      if (seen.has(cur.id)) {
        return fail("Setting this manager would create a reporting cycle.", "reportingManagerId");
      }
      seen.add(cur.id);
      if (!cur.reporting_manager_id) break;
      cur = (
        await tx.query("SELECT id, status, reporting_manager_id FROM users WHERE id = $1", [cur.reporting_manager_id])
      ).rows[0] ?? null;
    }
  }
  return null;
}

// Locks all admin rows in id order BEFORE target row so parallel demotions/deactivations never deadlock.
async function lockAdminSet(tx) {
  return (await tx.query("SELECT id, status FROM users WHERE role = 'admin' ORDER BY id FOR UPDATE")).rows;
}

async function ensureAnotherActiveAdminExists(tx, targetId, prelockedAdmins = null) {
  const admins = prelockedAdmins ?? (await lockAdminSet(tx));
  const remaining = admins.filter((a) => a.id !== targetId && a.status !== "inactive");
  if (remaining.length === 0) {
    return fail("There must always be at least one active Admin.", "status");
  }
  return null;
}

function cleanInputValue(key, rawValue) {
  const meta = PROFILE_FIELDS[key];
  if (!meta) return { error: `Unknown field "${key}".` };
  if (meta.isList) {
    if (!Array.isArray(rawValue)) return { error: `${key} must be a list.` };
    if (rawValue.length > 20) return { error: `${key}: at most 20 rows.` };
    if (key === "dependants" && rawValue.filter((r) => r?.nominee === "yes").length > 1) {
      return { error: "Only one dependant can be the nominee." };
    }
    if (key === "documents") {
      for (const d of rawValue) {
        if (!String(d?.type ?? "").trim() || !String(d?.number ?? "").trim()) {
          return { error: "Each document requires type and number." };
        }
      }
    }
    return { value: rawValue };
  }
  let v = rawValue === null || rawValue === undefined ? "" : String(rawValue).trim();
  if (key === "pan" || key === "ifsc") v = v.toUpperCase();
  if (["bankAccount", "aadhaar", "uan", "esi"].includes(key)) v = v.replace(/\s/g, "");
  if (v && meta.rule) {
    const [fn, msg] = VALIDATORS[meta.rule];
    if (!fn(v)) return { error: msg };
  }
  return { value: v };
}

export async function listEmployees(db, { viewerId, viewerPerms, now = Date.now(), encryptionKey = null }) {
  const today = officeNow(now).date;
  const allUsers = (await db.query("SELECT * FROM users ORDER BY id ASC")).rows;
  const profiles = (await db.query("SELECT * FROM employee_profiles")).rows;
  const periods = (await db.query("SELECT * FROM employment_periods ORDER BY joined_on ASC, id ASC")).rows;

  const profById = new Map(profiles.map((p) => [p.user_id, p]));
  const perById = new Map();
  for (const ep of periods) {
    const arr = perById.get(ep.user_id) ?? [];
    arr.push(ep);
    perById.set(ep.user_id, arr);
  }

  const out = [];
  for (const u of allUsers) {
    const rel = relationOf(viewerId, viewerPerms, u);
    if (!rel) continue;
    out.push(shapeEmployeeView(u, profById.get(u.id), perById.get(u.id) ?? [], rel, today, encryptionKey));
  }
  return { ok: true, record: { employees: out } };
}

export async function getEmployee(db, { viewerId, viewerPerms, targetId, now = Date.now(), encryptionKey = null }) {
  const userRow = (await db.query("SELECT * FROM users WHERE id = $1", [targetId])).rows[0];
  if (!userRow) return fail("Not found.", null, 404);
  const rel = relationOf(viewerId, viewerPerms, userRow);
  if (!rel) return fail("Not found.", null, 404);

  const profileRow = (await db.query("SELECT * FROM employee_profiles WHERE user_id = $1", [targetId])).rows[0] ?? null;
  const periods = (
    await db.query("SELECT * FROM employment_periods WHERE user_id = $1 ORDER BY joined_on ASC, id ASC", [targetId])
  ).rows;
  const today = officeNow(now).date;
  return { ok: true, record: shapeEmployeeView(userRow, profileRow, periods, rel, today, encryptionKey) };
}

export async function createEmployee(
  db,
  { actorId, actorRole, fields = {}, now = Date.now(), encryptionKey = null }
) {
  const today = officeNow(now).date;
  const nowIso = new Date(now).toISOString();

  const name = String(fields.name ?? "").trim();
  const email = String(fields.email ?? "").trim().toLowerCase();
  const department = String(fields.department ?? "ENG").trim();
  const designation = String(fields.designation ?? "").trim();
  const role = String(fields.role ?? "emp").trim();
  const reportingManagerId = fields.reportingManagerId ? String(fields.reportingManagerId).trim() : null;
  const joiningDate = fields.joiningDate ? String(fields.joiningDate).trim() : today;
  const employmentType = String(fields.employmentType ?? "full-time").trim().toLowerCase();

  if (!name) return fail("Full name is required.", "name");
  if (!email || !VALIDATORS.email[0](email)) return fail("Enter a valid work email address.", "email");
  if (dayNo(joiningDate) === null) return fail("Pick a valid joining date (YYYY-MM-DD).", "joiningDate");
  if (!["full-time", "intern", "contract"].includes(employmentType)) {
    return fail("Employment type must be full-time, intern or contract.", "employmentType");
  }
  if (role === "admin" && actorRole !== "admin") {
    return fail("Only an Admin can create another Admin.", "role", 403);
  }

  return db.transaction(async (tx) => {
    const emailDup = (await tx.query("SELECT id FROM users WHERE LOWER(email) = LOWER($1)", [email])).rows[0];
    if (emailDup) return fail(`${email} is already used by another employee.`, "email", 409);

    const roleRow = (await tx.query("SELECT key FROM roles WHERE key = $1", [role])).rows[0];
    if (!roleRow) return fail(`Unknown role "${role}".`, "role");

    const deptRow = (await tx.query("SELECT code FROM departments WHERE code = $1", [department])).rows[0];
    if (!deptRow) return fail(`Unknown department "${department}".`, "department");

    const mgrErr = await validateReportingManager(tx, null, reportingManagerId);
    if (mgrErr) return mgrErr;

    // Validate optional profile/sensitive fields upfront.
    const profileClean = {};
    const changedFields = ["name", "email", "department", "designation", "role", "joiningDate", "employmentType"];
    for (const [k, v] of Object.entries(fields)) {
      if (["name", "email", "department", "designation", "role", "reportingManagerId", "joiningDate", "employmentType"].includes(k)) {
        continue;
      }
      const res = cleanInputValue(k, v);
      if (res.error) return fail(res.error, k);
      profileClean[k] = res.value;
      changedFields.push(k);
    }
    if (reportingManagerId) changedFields.push("reportingManagerId");

    const seq = (await tx.query("SELECT nextval('employees_seq') AS n")).rows[0].n;
    const id = fields.id && /^EMP-\d{4,}$/.test(String(fields.id)) ? String(fields.id) : `EMP-${seq}`;
    const existingId = (await tx.query("SELECT id FROM users WHERE id = $1", [id])).rows[0];
    if (existingId) return fail(`Employee ID ${id} already exists.`, "id", 409);

    await tx.query(
      `INSERT INTO users
         (id, name, email, department, designation, role, status, reporting_manager_id, joining_date, employment_type, version, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, 'active', $7, $8, $9, 1, $10, $10)`,
      [id, name, email, department, designation, role, reportingManagerId, joiningDate, employmentType, nowIso]
    );

    await tx.query(
      `INSERT INTO employment_periods (user_id, joined_on, left_on, employment_type, created_by, created_at, updated_at)
       VALUES ($1, $2, NULL, $3, $4, $5, $5)`,
      [id, joiningDate, employmentType, actorId, nowIso]
    );

    await tx.query(
      `INSERT INTO employee_profiles
         (user_id, dob, photo, phone, personal_email, address, permanent_address, location,
          skills, dependants, emergency_contacts, previous_employment, education,
          bank_account_enc, ifsc, bank_name, branch, account_holder, pan_enc, aadhaar_enc, uan_enc, esi_enc, documents_enc,
          version, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8,
               $9::jsonb, $10::jsonb, $11::jsonb, $12::jsonb, $13::jsonb,
               $14, $15, $16, $17, $18, $19, $20, $21, $22, $23,
               1, $24)`,
      [
        id,
        profileClean.dob ?? "",
        profileClean.photo ?? "",
        profileClean.phone ?? "",
        profileClean.personalEmail ?? "",
        profileClean.address ?? "",
        profileClean.permanentAddress ?? "",
        profileClean.location ?? "",
        JSON.stringify(profileClean.skills ?? []),
        JSON.stringify(profileClean.dependants ?? []),
        JSON.stringify(profileClean.emergencyContacts ?? []),
        JSON.stringify(profileClean.previousEmployment ?? []),
        JSON.stringify(profileClean.education ?? []),
        encryptSecret(profileClean.bankAccount, encryptionKey),
        profileClean.ifsc ?? "",
        profileClean.bankName ?? "",
        profileClean.branch ?? "",
        profileClean.accountHolder ?? "",
        encryptSecret(profileClean.pan, encryptionKey),
        encryptSecret(profileClean.aadhaar, encryptionKey),
        encryptSecret(profileClean.uan, encryptionKey),
        encryptSecret(profileClean.esi, encryptionKey),
        profileClean.documents ? encryptSecret(JSON.stringify(profileClean.documents), encryptionKey) : null,
        nowIso,
      ]
    );

    await writeAudit(tx, {
      actorId,
      userId: id,
      kind: "employee-created",
      detail: `Created employee ${id} (${changedFields.join(", ")})`,
      meta: { changedFields },
      now,
    });

    const userRow = (await tx.query("SELECT * FROM users WHERE id = $1", [id])).rows[0];
    const profRow = (await tx.query("SELECT * FROM employee_profiles WHERE user_id = $1", [id])).rows[0];
    const perRows = (await tx.query("SELECT * FROM employment_periods WHERE user_id = $1 ORDER BY joined_on ASC", [id])).rows;
    return { ok: true, record: shapeEmployeeView(userRow, profRow, perRows, "people", today, encryptionKey) };
  });
}

export async function updateEmployee(
  db,
  { actorId, actorRole, actorPerms, targetId, changes = {}, expectedVersion = undefined, now = Date.now(), encryptionKey = null }
) {
  const { version: _v, ...rest } = changes ?? {};
  const keys = Object.keys(rest);
  if (keys.length === 0) return fail("Nothing to change.");

  const today = officeNow(now).date;
  const nowIso = new Date(now).toISOString();

  return db.transaction(async (tx) => {
    const prelockedAdmins = "role" in rest ? await lockAdminSet(tx) : null;
    const userRow = (await tx.query("SELECT * FROM users WHERE id = $1 FOR UPDATE", [targetId])).rows[0];
    if (!userRow) return fail("Not found.", null, 404);
    const rel = relationOf(actorId, actorPerms, userRow);
    if (!rel) return fail("You can't edit this employee.", null, 403);

    const vErr = checkVersion(expectedVersion, userRow.version);
    if (vErr) return vErr;

    if ("status" in rest) {
      return fail("Use /deactivate or /reactivate to change employment status.", "status");
    }

    const cleaned = {};
    for (const k of keys) {
      const meta = PROFILE_FIELDS[k];
      if (!meta) return fail(`"${k}" can't be changed here.`, k);
      if (!canEditField(rel, actorPerms, meta)) {
        return fail(`You don't have permission to change ${k}.`, k, 403);
      }
      const c = cleanInputValue(k, rest[k]);
      if (c.error) return fail(c.error, k);
      cleaned[k] = c.value;
    }

    if ("role" in cleaned) {
      if ((cleaned.role === "admin" || userRow.role === "admin") && actorRole !== "admin") {
        return fail("Only an Admin can grant or remove the Admin role.", "role", 403);
      }
      if (userRow.role === "admin" && cleaned.role !== "admin") {
        const lastErr = await ensureAnotherActiveAdminExists(tx, targetId, prelockedAdmins);
        if (lastErr) return lastErr;
      }
      const rRow = (await tx.query("SELECT key FROM roles WHERE key = $1", [cleaned.role])).rows[0];
      if (!rRow) return fail(`Unknown role "${cleaned.role}".`, "role");
    }

    if ("email" in cleaned) {
      const dup = (await tx.query("SELECT id FROM users WHERE LOWER(email) = LOWER($1) AND id <> $2", [cleaned.email, targetId])).rows[0];
      if (dup) return fail(`${cleaned.email} is already used by another employee.`, "email", 409);
    }

    if ("department" in cleaned) {
      const dRow = (await tx.query("SELECT code FROM departments WHERE code = $1", [cleaned.department])).rows[0];
      if (!dRow) return fail(`Unknown department "${cleaned.department}".`, "department");
    }

    if ("reportingManagerId" in cleaned) {
      const mgrErr = await validateReportingManager(tx, targetId, cleaned.reportingManagerId || null);
      if (mgrErr) return mgrErr;
    }

    if ("joiningDate" in cleaned) {
      if (dayNo(cleaned.joiningDate) === null) return fail("Pick a valid joining date.", "joiningDate");
      if (userRow.date_of_leaving && cleaned.joiningDate > userRow.date_of_leaving) {
        return fail("Joining date cannot be after the leaving date.", "joiningDate");
      }
      await tx.query(
        `UPDATE employment_periods SET joined_on = $1, updated_at = $2 WHERE user_id = $3 AND left_on IS NULL`,
        [cleaned.joiningDate, nowIso, targetId]
      );
    }

    if ("employmentType" in cleaned) {
      if (!["full-time", "intern", "contract"].includes(cleaned.employmentType)) {
        return fail("Employment type must be full-time, intern or contract.", "employmentType");
      }
      await tx.query(
        `UPDATE employment_periods SET employment_type = $1, updated_at = $2 WHERE user_id = $3 AND left_on IS NULL`,
        [cleaned.employmentType, nowIso, targetId]
      );
    }

    await tx.query(
      `UPDATE users
       SET name = $1,
           email = $2,
           department = $3,
           designation = $4,
           role = $5,
           reporting_manager_id = $6,
           joining_date = $7,
           employment_type = $8,
           version = version + 1,
           updated_at = $9
       WHERE id = $10`,
      [
        "name" in cleaned ? cleaned.name : userRow.name,
        "email" in cleaned ? cleaned.email : userRow.email,
        "department" in cleaned ? cleaned.department : userRow.department,
        "designation" in cleaned ? cleaned.designation : userRow.designation,
        "role" in cleaned ? cleaned.role : userRow.role,
        "reportingManagerId" in cleaned ? (cleaned.reportingManagerId || null) : userRow.reporting_manager_id,
        "joiningDate" in cleaned ? cleaned.joiningDate : userRow.joining_date,
        "employmentType" in cleaned ? cleaned.employmentType : userRow.employment_type,
        nowIso,
        targetId,
      ]
    );

    // Ensure profile row exists and update profile fields.
    await tx.query("INSERT INTO employee_profiles (user_id) VALUES ($1) ON CONFLICT (user_id) DO NOTHING", [targetId]);
    const prof = (await tx.query("SELECT * FROM employee_profiles WHERE user_id = $1 FOR UPDATE", [targetId])).rows[0];

    await tx.query(
      `UPDATE employee_profiles
       SET dob = $1,
           photo = $2,
           phone = $3,
           personal_email = $4,
           address = $5,
           permanent_address = $6,
           location = $7,
           skills = $8::jsonb,
           dependants = $9::jsonb,
           emergency_contacts = $10::jsonb,
           previous_employment = $11::jsonb,
           education = $12::jsonb,
           bank_account_enc = $13,
           ifsc = $14,
           bank_name = $15,
           branch = $16,
           account_holder = $17,
           pan_enc = $18,
           aadhaar_enc = $19,
           uan_enc = $20,
           esi_enc = $21,
           documents_enc = $22,
           version = version + 1,
           updated_at = $23
       WHERE user_id = $24`,
      [
        "dob" in cleaned ? cleaned.dob : prof.dob,
        "photo" in cleaned ? cleaned.photo : prof.photo,
        "phone" in cleaned ? cleaned.phone : prof.phone,
        "personalEmail" in cleaned ? cleaned.personalEmail : prof.personal_email,
        "address" in cleaned ? cleaned.address : prof.address,
        "permanentAddress" in cleaned ? cleaned.permanentAddress : prof.permanent_address,
        "location" in cleaned ? cleaned.location : prof.location,
        JSON.stringify("skills" in cleaned ? cleaned.skills : prof.skills ?? []),
        JSON.stringify("dependants" in cleaned ? cleaned.dependants : prof.dependants ?? []),
        JSON.stringify("emergencyContacts" in cleaned ? cleaned.emergencyContacts : prof.emergency_contacts ?? []),
        JSON.stringify("previousEmployment" in cleaned ? cleaned.previousEmployment : prof.previous_employment ?? []),
        JSON.stringify("education" in cleaned ? cleaned.education : prof.education ?? []),
        "bankAccount" in cleaned ? encryptSecret(cleaned.bankAccount, encryptionKey) : prof.bank_account_enc,
        "ifsc" in cleaned ? cleaned.ifsc : prof.ifsc,
        "bankName" in cleaned ? cleaned.bankName : prof.bank_name,
        "branch" in cleaned ? cleaned.branch : prof.branch,
        "accountHolder" in cleaned ? cleaned.accountHolder : prof.account_holder,
        "pan" in cleaned ? encryptSecret(cleaned.pan, encryptionKey) : prof.pan_enc,
        "aadhaar" in cleaned ? encryptSecret(cleaned.aadhaar, encryptionKey) : prof.aadhaar_enc,
        "uan" in cleaned ? encryptSecret(cleaned.uan, encryptionKey) : prof.uan_enc,
        "esi" in cleaned ? encryptSecret(cleaned.esi, encryptionKey) : prof.esi_enc,
        "documents" in cleaned ? encryptSecret(JSON.stringify(cleaned.documents), encryptionKey) : prof.documents_enc,
        nowIso,
        targetId,
      ]
    );

    // Log ONLY field names in audit, never secret values.
    await writeAudit(tx, {
      actorId,
      userId: targetId,
      kind: "employee-updated",
      detail: `Updated ${targetId} fields: ${keys.join(", ")}`,
      meta: { changedFields: keys },
      now,
    });

    const updatedUser = (await tx.query("SELECT * FROM users WHERE id = $1", [targetId])).rows[0];
    const updatedProf = (await tx.query("SELECT * FROM employee_profiles WHERE user_id = $1", [targetId])).rows[0];
    const periods = (
      await tx.query("SELECT * FROM employment_periods WHERE user_id = $1 ORDER BY joined_on ASC, id ASC", [targetId])
    ).rows;
    return { ok: true, record: shapeEmployeeView(updatedUser, updatedProf, periods, rel, today, encryptionKey) };
  });
}

export async function revealEmployeeField(
  db,
  { actorId, actorPerms, targetId, field, now = Date.now(), encryptionKey = null }
) {
  const meta = PROFILE_FIELDS[field];
  if (!meta || !meta.sensitive) {
    return fail("Choose a sensitive field to reveal.", "field");
  }
  const userRow = (await db.query("SELECT * FROM users WHERE id = $1", [targetId])).rows[0];
  if (!userRow) return fail("Not found.", null, 404);
  const rel = relationOf(actorId, actorPerms, userRow);
  const allowed = rel === "self" || (canSeeTier(rel, meta.see) && can(actorPerms, "pii:view"));
  if (!allowed) {
    await writeAudit(db, {
      actorId,
      userId: targetId,
      kind: "access-denied",
      detail: `Denied reveal of ${field} on ${targetId}`,
      meta: { permission: "pii:view", field },
      now: new Date(now),
    });
    return fail("You don't have permission to reveal this field.", "field", 403);
  }

  const p = (await db.query("SELECT * FROM employee_profiles WHERE user_id = $1", [targetId])).rows[0];
  let value = "";
  if (p) {
    if (field === "bankAccount") value = decryptSecret(p.bank_account_enc, encryptionKey) ?? "";
    else if (field === "pan") value = decryptSecret(p.pan_enc, encryptionKey) ?? "";
    else if (field === "aadhaar") value = decryptSecret(p.aadhaar_enc, encryptionKey) ?? "";
    else if (field === "uan") value = decryptSecret(p.uan_enc, encryptionKey) ?? "";
    else if (field === "esi") value = decryptSecret(p.esi_enc, encryptionKey) ?? "";
    else if (field === "documents") value = decryptJsonList(p.documents_enc, encryptionKey);
  }

  await writeAudit(db, {
    actorId,
    userId: targetId,
    kind: "field-revealed",
    detail: `Revealed ${field} for ${targetId}`,
    meta: { field },
    now: new Date(now),
  });
  return { ok: true, record: { field, value } };
}

export async function deactivateEmployee(
  db,
  { actorId, actorRole, targetId, dateOfLeaving, leavingTime = null, expectedVersion = undefined, now = Date.now() }
) {
  if (actorId === targetId) return fail("You can't deactivate your own account.", null, 403);
  const office = officeNow(now);
  const cleanDate = String(dateOfLeaving ?? office.date).trim();
  if (dayNo(cleanDate) === null) return fail("Enter a valid last working day (YYYY-MM-DD).", "dateOfLeaving");

  const leaveHhmm = leavingTime !== null && leavingTime !== undefined
    ? String(leavingTime).trim()
    : cleanDate === office.date
      ? formatHhmm(office.minutes)
      : "18:30";
  const leaveMins = toMin(leaveHhmm);
  if (leaveMins === null) return fail("Invalid leaving time (HH:MM).", "leavingTime");

  const nowIso = new Date(now).toISOString();
  const leaveIso = new Date(Date.parse(`${cleanDate}T00:00:00Z`) + (leaveMins - OFFICE_OFFSET_MIN) * 60_000).toISOString();

  return db.transaction(async (tx) => {
    const prelockedAdmins = await lockAdminSet(tx);
    const userRow = (await tx.query("SELECT * FROM users WHERE id = $1 FOR UPDATE", [targetId])).rows[0];
    if (!userRow) return fail("Employee not found.", null, 404);
    const vErr = checkVersion(expectedVersion, userRow.version);
    if (vErr) return vErr;
    if (userRow.status === "inactive") return fail("That account is already inactive.");

    if (userRow.role === "admin") {
      if (actorRole !== "admin") return fail("Only an Admin can deactivate another Admin.", null, 403);
      const lastErr = await ensureAnotherActiveAdminExists(tx, targetId, prelockedAdmins);
      if (lastErr) return lastErr;
    }

    const openPeriod = (
      await tx.query("SELECT * FROM employment_periods WHERE user_id = $1 AND left_on IS NULL FOR UPDATE", [targetId])
    ).rows[0];
    const joined = openPeriod?.joined_on ?? userRow.joining_date;
    if (joined && cleanDate < joined) {
      return fail("Last working day cannot be before the joining date.", "dateOfLeaving");
    }

    if (openPeriod) {
      await tx.query(
        "UPDATE employment_periods SET left_on = $1, updated_at = $2 WHERE id = $3",
        [cleanDate, nowIso, openPeriod.id]
      );
    } else if (joined) {
      await tx.query(
        "INSERT INTO employment_periods (user_id, joined_on, left_on, employment_type, created_by, created_at, updated_at) VALUES ($1, $2, $3, $4, $5, $6, $6)",
        [targetId, joined, cleanDate, userRow.employment_type ?? "full-time", actorId, nowIso]
      );
    }

    await tx.query(
      "UPDATE users SET status = 'inactive', date_of_leaving = $1, version = version + 1, updated_at = $2 WHERE id = $3",
      [cleanDate, nowIso, targetId]
    );
    await tx.query("UPDATE credentials SET status = 'disabled', updated_at = $1 WHERE user_id = $2", [nowIso, targetId]);
    await tx.query("DELETE FROM sessions WHERE user_id = $1", [targetId]);

    // Close any open attendance session at the leaving time and recompute its day.
    const openSession = (
      await tx.query("SELECT * FROM attendance_sessions WHERE user_id = $1 AND out_at IS NULL FOR UPDATE", [targetId])
    ).rows[0];
    let closedDay = null;
    if (openSession) {
      const flags = [...new Set([...(openSession.flags ?? []), "leaver-closed"])];
      await tx.query(
        `UPDATE attendance_sessions
         SET out_at = $1, out_hhmm = $2, out_source = COALESCE(out_source, 'manual'), flags = $3::jsonb
         WHERE id = $4`,
        [leaveIso, leaveHhmm, JSON.stringify(flags), openSession.id]
      );
      closedDay = await recomputeDay(tx, openSession.day_id, nowIso);
    }

    await writeAudit(tx, {
      actorId,
      userId: targetId,
      kind: "employee-deactivated",
      detail: `Deactivated ${targetId} (last day ${cleanDate}, closed session: ${openSession ? leaveHhmm : "none"})`,
      meta: { dateOfLeaving: cleanDate, closedSessionId: openSession?.id ?? null, changedFields: ["status", "dateOfLeaving"] },
      now,
    });

    const offboarding = await openOffboardingTx(tx, {
      actorId,
      subjectPersonId: targetId,
      lastWorkingDay: cleanDate,
      now,
    });

    const updated = (await tx.query("SELECT * FROM users WHERE id = $1", [targetId])).rows[0];
    return {
      ok: true,
      record: {
        id: updated.id,
        status: updated.status,
        dateOfLeaving: updated.date_of_leaving,
        version: Number(updated.version),
        closedSessionDay: closedDay,
        offboardingId: offboarding?.record?.id ?? null,
      },
    };
  });
}

export async function reactivateEmployee(
  db,
  { actorId, actorRole, targetId, rejoinDate = null, expectedVersion = undefined, now = Date.now() }
) {
  const office = officeNow(now);
  const cleanDate = String(rejoinDate ?? office.date).trim();
  if (dayNo(cleanDate) === null) return fail("Enter a valid rejoin date (YYYY-MM-DD).", "rejoinDate");
  const nowIso = new Date(now).toISOString();

  return db.transaction(async (tx) => {
    const userRow = (await tx.query("SELECT * FROM users WHERE id = $1 FOR UPDATE", [targetId])).rows[0];
    if (!userRow) return fail("Employee not found.", null, 404);
    if (userRow.role === "admin" && actorRole !== "admin") {
      return fail("Only an Admin can reactivate another Admin.", null, 403);
    }
    const vErr = checkVersion(expectedVersion, userRow.version);
    if (vErr) return vErr;
    if (userRow.status !== "inactive") return fail("That account is already active.");
    if (userRow.date_of_leaving && cleanDate < userRow.date_of_leaving) {
      return fail("Rejoin date cannot be before the previous leaving date.", "rejoinDate");
    }

    await tx.query(
      "INSERT INTO employment_periods (user_id, joined_on, left_on, employment_type, created_by, created_at, updated_at) VALUES ($1, $2, NULL, $3, $4, $5, $5)",
      [targetId, cleanDate, userRow.employment_type ?? "full-time", actorId, nowIso]
    );
    await tx.query(
      "UPDATE users SET status = 'active', date_of_leaving = NULL, joining_date = $1, version = version + 1, updated_at = $2 WHERE id = $3",
      [cleanDate, nowIso, targetId]
    );
    await tx.query("UPDATE credentials SET status = 'active', updated_at = $1 WHERE user_id = $2", [nowIso, targetId]);

    await writeAudit(tx, {
      actorId,
      userId: targetId,
      kind: "employee-reactivated",
      detail: `Reactivated ${targetId} from ${cleanDate}`,
      meta: { rejoinDate: cleanDate, changedFields: ["status", "joiningDate"] },
      now,
    });

    const updated = (await tx.query("SELECT * FROM users WHERE id = $1", [targetId])).rows[0];
    return {
      ok: true,
      record: {
        id: updated.id,
        status: updated.status,
        joiningDate: updated.joining_date,
        version: Number(updated.version),
      },
    };
  });
}

export async function deleteEmployee(db, { actorId, actorRole, targetId, now = Date.now() }) {
  if (actorId === targetId) return fail("You can't delete your own account.", null, 403);

  return db.transaction(async (tx) => {
    const prelockedAdmins = await lockAdminSet(tx);
    const userRow = (await tx.query("SELECT * FROM users WHERE id = $1 FOR UPDATE", [targetId])).rows[0];
    if (!userRow) return fail("Employee not found.", null, 404);
    if (userRow.role === "admin") {
      if (actorRole !== "admin") return fail("Only an Admin can remove another Admin.", null, 403);
      const lastErr = await ensureAnotherActiveAdminExists(tx, targetId, prelockedAdmins);
      if (lastErr) return lastErr;
    }

    await writeAudit(tx, {
      actorId,
      userId: null,
      kind: "employee-deleted",
      detail: `Deleted employee ${targetId} (${userRow.name})`,
      meta: { deletedUserId: targetId },
      now,
    });

    await tx.query("DELETE FROM users WHERE id = $1", [targetId]);
    return { ok: true, record: { id: targetId, deleted: true } };
  });
}