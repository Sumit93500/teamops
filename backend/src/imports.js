import crypto from "node:crypto";
import Busboy from "busboy";
import { writeAudit } from "./audit.js";
import { decryptSecret, encryptSecret, resolveEncryptionKey } from "./crypto.js";
import { officeNow } from "./geo.js";
import { verhoeffValid } from "./employees.js";
import { can } from "./rbac.js";
import { decodeText, parseCsv, toCsv } from "./csv.js";
import { readXlsx, writeXlsx } from "./xlsx.js";
import { extensionOf, sanitizeFileName } from "./files.js";

export const IMPORT_LIMITS = Object.freeze({
  bytes: 2 * 1024 * 1024,
  rows: 1000,
  cell: 1000,
  tokenMinutes: 30,
});

export const EMPLOYMENT_TYPES = ["full-time", "intern", "contract"];

export const DESIGNATIONS = Object.freeze([
  { title: "Software Engineer", department: "ENG", defaultRole: "emp" },
  { title: "Senior Software Engineer", department: "ENG", defaultRole: "emp" },
  { title: "Team Lead", department: "ENG", defaultRole: "emp" },
  { title: "Sales Executive", department: "SAL", defaultRole: "emp" },
  { title: "HR Executive", department: "HR", defaultRole: "emp" },
  { title: "HR Manager", department: "HR", defaultRole: "hr" },
  { title: "Accountant", department: "FIN", defaultRole: "emp" },
  { title: "Finance Manager", department: "FIN", defaultRole: "fin" },
  { title: "Store Keeper", department: "OPS", defaultRole: "emp" },
  { title: "Administrator", department: "ENG", defaultRole: "admin" },
  { title: "IT Engineer", department: "IT", defaultRole: "it" },
]);

const IFSC_BANKS = Object.freeze({
  SBIN: "State Bank of India",
  HDFC: "HDFC Bank",
  ICIC: "ICICI Bank",
  UTIB: "Axis Bank",
  KKBK: "Kotak Mahindra Bank",
  PUNB: "Punjab National Bank",
  BARB: "Bank of Baroda",
  CNRB: "Canara Bank",
  UBIN: "Union Bank of India",
  BKID: "Bank of India",
  YESB: "Yes Bank",
  INDB: "IndusInd Bank",
  IDFB: "IDFC First Bank",
  FDRL: "Federal Bank",
  IBKL: "IDBI Bank",
  SCBL: "Standard Chartered Bank",
  CITI: "Citibank",
  HSBC: "HSBC",
  DBSS: "DBS Bank India",
});

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const DOUBLE_EXT_RISKY = new Set([
  "exe", "dll", "bat", "cmd", "com", "scr", "msi", "ps1", "vbs", "sh", "jar", "py",
  "php", "asp", "aspx", "jsp", "html", "htm", "xhtml", "svg", "xml", "js", "mjs",
  "zip", "rar", "7z", "hta", "lnk", "pdf", "jpg", "jpeg", "png",
]);

const fail = (error, field = null, httpStatus = 400, code = null, extra = {}) => ({
  ok: false,
  error,
  field,
  httpStatus,
  ...(code ? { code } : {}),
  ...extra,
});

const lower = (s) => String(s ?? "").trim().toLowerCase();
const okCell = (value, warning = null) => (warning ? { value, warning } : { value });
const badCell = (error, reason = null) => ({ error, reason: reason ?? error });
const startsWithBytes = (b, sig) => b.length >= sig.length && sig.every((x, i) => b[i] === x);

function bankFromIfsc(ifsc) {
  const code = String(ifsc ?? "").trim().toUpperCase().slice(0, 4);
  return /^[A-Z]{4}$/.test(code) ? IFSC_BANKS[code] ?? null : null;
}

const isoOk = (y, m, d) => {
  const t = new Date(Date.UTC(y, m - 1, d));
  return t.getUTCFullYear() === y && t.getUTCMonth() === m - 1 && t.getUTCDate() === d;
};
const isoFmt = (y, m, d) => `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;

export function readImportDate(text) {
  const s = String(text ?? "").trim();
  let m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(s);
  if (m) return isoOk(+m[1], +m[2], +m[3]) ? isoFmt(+m[1], +m[2], +m[3]) : null;
  m = /^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})$/.exec(s);
  if (m) return isoOk(+m[3], +m[2], +m[1]) ? isoFmt(+m[3], +m[2], +m[1]) : null;
  m = /^(\d{1,2})[ -]([A-Za-z]{3})[A-Za-z]*[ -,]*(\d{4})$/.exec(s);
  if (m) {
    const k = MONTHS.findIndex((x) => x.toLowerCase() === m[2].toLowerCase());
    return k >= 0 && isoOk(+m[3], k + 1, +m[1]) ? isoFmt(+m[3], k + 1, +m[1]) : null;
  }
  if (/^\d{5}$/.test(s)) {
    const d = new Date(Date.UTC(1899, 11, 30) + Number(s) * 86400000);
    return d.toISOString().slice(0, 10);
  }
  return null;
}

const displayDate = (s) => {
  const [y, m, d] = s.split("-").map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
};

const addDaysIso = (isoDate, deltaDays) => {
  const [y, m, d] = isoDate.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + deltaDays)).toISOString().slice(0, 10);
};

const sha256Hex = (bufOrStr) => crypto.createHash("sha256").update(bufOrStr).digest("hex");

// Validates magic bytes, extension allowlist (.csv, .xlsx), double-extension block, and size cap (2 MB).
export function detectImportKind(bytes, name = "") {
  const b = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes ?? []);
  if (!b.length) return fail("The file is empty.", "file", 400, "empty");
  if (b.length > IMPORT_LIMITS.bytes) {
    return fail("The file exceeds the 2 MB import limit.", "file", 400, "too-big");
  }
  const clean = sanitizeFileName(name || "upload.csv");
  const ext = extensionOf(clean);
  if (ext) {
    const inner = clean.slice(0, -(ext.length + 1)).split(".").slice(1).map((x) => x.toLowerCase());
    if (inner.some((x) => DOUBLE_EXT_RISKY.has(x))) {
      return fail("File names with double extensions are not allowed.", "file", 400, "double-extension");
    }
  }
  if (startsWithBytes(b, [0x50, 0x4b, 0x03, 0x04])) {
    return ext === "xlsx" || ext === ""
      ? { ok: true, kind: "xlsx" }
      : fail(`This file is a packed (zip) file named .${ext}. Upload a CSV or .xlsx file.`, "file", 400, "wrong-type");
  }
  if (startsWithBytes(b, [0xd0, 0xcf, 0x11, 0xe0])) {
    return fail('Old Excel files (.xls) can\'t be read. Save it as .xlsx or "CSV UTF-8".', "file", 400, "wrong-type");
  }
  if (startsWithBytes(b, [0x25, 0x50, 0x44, 0x46]) || startsWithBytes(b, [0x89, 0x50, 0x4e, 0x47]) || startsWithBytes(b, [0xff, 0xd8, 0xff])) {
    return fail("This is a PDF or image, not a spreadsheet. Upload a CSV or .xlsx file.", "file", 400, "wrong-type");
  }
  if (ext && !["csv", "txt"].includes(ext)) {
    return fail(`A .${ext} file can't be imported. Upload a CSV or .xlsx file.`, "file", 400, "wrong-type");
  }
  return { ok: true, kind: "csv" };
}

export async function parseImportFile({ bytes, name }) {
  const detected = detectImportKind(bytes, name);
  if (!detected.ok) return detected;
  const b = Buffer.isBuffer(bytes) ? bytes : Buffer.from(bytes ?? []);
  if (detected.kind === "xlsx") {
    const r = readXlsx(b, { rows: IMPORT_LIMITS.rows });
    return r.ok ? { ok: true, kind: "xlsx", records: r.records, formulas: r.formulas } : fail(r.error, "file", 400, r.code);
  }
  const t = decodeText(b);
  if (!t.ok) return fail(t.error, "file", 400, "encoding");
  const r = parseCsv(t.text, { rows: IMPORT_LIMITS.rows });
  return r.ok ? { ok: true, kind: "csv", records: r.records, formulas: [] } : fail(r.error, "file", 400, r.code ?? "bad-csv");
}

export function parseImportMultipart(req, { maxBytes = IMPORT_LIMITS.bytes } = {}) {
  return new Promise((resolve) => {
    const contentType = String(req.headers["content-type"] ?? "");
    if (!/^multipart\/form-data\b/i.test(contentType)) {
      resolve(fail("Content-Type must be multipart/form-data.", "file", 400));
      return;
    }

    const fields = {};
    let fileInfo = null;
    let fileError = null;
    let fileCount = 0;

    let bb;
    try {
      bb = Busboy({ headers: req.headers, limits: { files: 2, fields: 20, fileSize: maxBytes } });
    } catch {
      resolve(fail("Invalid multipart headers.", "file", 400));
      return;
    }

    bb.on("field", (k, v) => {
      if (typeof k === "string") fields[k] = v;
    });

    bb.on("file", (_fieldname, stream, info) => {
      fileCount += 1;
      if (fileCount > 1) {
        stream.resume();
        fileError = fileError ?? fail("Upload one file per request.", "file", 400);
        return;
      }
      const chunks = [];
      let total = 0;
      let hitLimit = false;
      stream.on("data", (chunk) => {
        if (hitLimit) return;
        total += chunk.length;
        if (total > maxBytes) {
          hitLimit = true;
          chunks.length = 0;
          stream.resume();
          return;
        }
        chunks.push(chunk);
      });
      stream.on("limit", () => {
        hitLimit = true;
        chunks.length = 0;
      });
      stream.on("error", () => {
        fileError = fileError ?? fail("Upload stream failed.", "file", 400);
      });
      stream.on("end", () => {
        if (hitLimit) {
          fileError = fileError ?? fail("The file exceeds the 2 MB import limit.", "file", 400, "too-big");
          return;
        }
        fileInfo = { originalName: info?.filename ?? "", bytes: Buffer.concat(chunks) };
      });
    });

    bb.on("error", () => resolve(fail("Malformed multipart upload body.", "file", 400)));
    bb.on("close", () => {
      if (fileError) return resolve(fileError);
      if (!fileInfo) return resolve(fail("No file part found in multipart upload.", "file", 400));
      return resolve({ ok: true, fields, originalName: fields.name || fileInfo.originalName, bytes: fileInfo.bytes });
    });

    req.pipe(bb);
  });
}

// Column checks matching assets/js/data/import-employees.js + employee-fields.js rules
const VALIDATORS = {
  email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v),
  phone: (v) => /^\+?[0-9 ()-]{7,20}$/.test(v) && v.replace(/\D/g, "").length >= 10,
  account: (v) => /^\d{9,18}$/.test(v),
  ifsc: (v) => /^[A-Z]{4}0[A-Z0-9]{6}$/.test(v),
  pan: (v) => /^[A-Z]{5}\d{4}[A-Z]$/.test(v) && v[3] === "P",
  aadhaar: (v) => /^[2-9]\d{11}$/.test(v.replace(/\s/g, "")) && verhoeffValid(v.replace(/\s/g, "")),
};

const EMPLOYEE_COLUMNS = [
  {
    key: "code",
    header: "Employee code",
    required: false,
    validate: (v) => (/^[A-Za-z0-9-]{2,20}$/.test(v) ? okCell(v.toUpperCase()) : badCell("use 2 to 20 letters, digits or dashes", "not a valid code")),
  },
  {
    key: "name",
    header: "Full name",
    required: true,
    validate: (v) => {
      const s = v.replace(/\s+/g, " ").trim();
      if (s.length < 2 || s.length > 80) return badCell("use 2 to 80 characters", "length");
      if (/[<>]/.test(s)) return badCell("can't contain < or >", "characters");
      if (/^[=+@-]/.test(s)) return badCell("can't start with = + - or @", "csv-injection");
      return okCell(s);
    },
  },
  {
    key: "email",
    header: "Work email",
    required: true,
    validate: (v) => (VALIDATORS.email(v) ? okCell(v.toLowerCase()) : badCell("not a valid email address", "not a valid email")),
  },
  {
    key: "phone",
    header: "Mobile",
    required: true,
    validate: (v) => (VALIDATORS.phone(v) ? okCell(v) : badCell("enter a number with at least 10 digits, like +91 98765 43210", "not a valid phone")),
  },
  {
    key: "department",
    header: "Department",
    required: true,
    validate: (v, ctx) => {
      const d = ctx.departments.find((x) => lower(x.name) === lower(v) || lower(x.code) === lower(v));
      return d ? okCell(d.code) : badCell(`no department called "${v}"`, "unknown department");
    },
  },
  {
    key: "designation",
    header: "Designation",
    required: true,
    validate: (v, ctx) => {
      const d = ctx.allDesignations.find((x) => lower(x.title) === lower(v));
      if (!d) return badCell(`no designation called "${v}"`, "unknown designation");
      if (d.defaultRole === "admin" && ctx.actorRole !== "admin") {
        return badCell("only an Admin can import someone with this designation (it carries the Admin role)", "admin designation");
      }
      return okCell(d.title);
    },
  },
  {
    key: "manager",
    header: "Manager's work email",
    required: true,
    validate: (v) => (VALIDATORS.email(v) ? okCell(v.toLowerCase()) : badCell("not a valid email address", "not a valid email")),
  },
  {
    key: "office",
    header: "Office",
    required: true,
    validate: (v, ctx) => {
      const o = ctx.offices.find((x) => lower(x.name) === lower(v) || lower(x.id) === lower(v));
      return o ? okCell(o.id) : badCell(`no active office called "${v}"`, "unknown office");
    },
  },
  {
    key: "employmentType",
    header: "Employment type",
    required: true,
    validate: (v) => {
      const t = EMPLOYMENT_TYPES.find((x) => lower(x) === lower(v));
      return t ? okCell(t) : badCell(`use one of ${EMPLOYMENT_TYPES.join(", ")}`, "unknown type");
    },
  },
  {
    key: "joining",
    header: "Joining date",
    required: true,
    validate: (v, ctx) => {
      const d = readImportDate(v);
      if (!d) return badCell("not a date: write it like 2026-12-01", "not a date");
      if (d > ctx.latest) return badCell("more than a year ahead", "too far ahead");
      return okCell(d);
    },
  },
  {
    key: "shift",
    header: "Shift",
    required: false,
    validate: (v) => {
      const s = v.trim();
      if (s.length > 80 || /[<>]/.test(s)) return badCell("use up to 80 characters without < or >", "invalid shift");
      return okCell(s);
    },
  },
  {
    key: "bankAccount",
    header: "Bank account",
    required: false,
    sensitive: true,
    validate: (v) => {
      const s = v.replace(/\s/g, "");
      return VALIDATORS.account(s) ? okCell(s) : badCell("must have 9 to 18 digits", "not a valid account");
    },
  },
  {
    key: "ifsc",
    header: "IFSC",
    required: false,
    sensitive: true,
    validate: (v) => {
      const s = v.toUpperCase();
      return VALIDATORS.ifsc(s) ? okCell(s) : badCell("must look like HDFC0001234", "not a valid ifsc");
    },
  },
  {
    key: "bankName",
    header: "Bank name",
    required: false,
    sensitive: true,
    validate: (v) => {
      if (v.length > 80 || /[<>]/.test(v)) return badCell("use up to 80 characters, without < or >", "not a valid bank name");
      if (/^[=+@-]/.test(v)) return badCell("can't start with = + - or @", "csv-injection");
      return okCell(v);
    },
  },
  {
    key: "pan",
    header: "PAN",
    required: false,
    sensitive: true,
    validate: (v) => {
      const s = v.toUpperCase();
      return VALIDATORS.pan(s) ? okCell(s) : badCell("must look like ABCPE1234F (4th letter P)", "not a valid pan");
    },
  },
  {
    key: "aadhaar",
    header: "Aadhaar",
    required: false,
    sensitive: true,
    validate: (v) => {
      const s = v.replace(/\s/g, "");
      return VALIDATORS.aadhaar(s) ? okCell(s) : badCell("must be 12 valid digits (Verhoeff check)", "not a valid aadhaar");
    },
  },
];

const cleanCell = (v) => String(v ?? "").replace(/^'(?=[=+\-@\t\r])/, "").trim();
const normHeader = (h) => cleanCell(h).toLowerCase().replace(/\s+/g, " ").replace(/\s*\*$/, "");
const colLetter = (i) => {
  let s = "";
  for (let x = i + 1; x > 0; x = Math.floor((x - 1) / 26)) s = String.fromCharCode(65 + ((x - 1) % 26)) + s;
  return s;
};
const isTemplateRow = (cells) => {
  const first = cleanCell(cells.find((c) => cleanCell(c) !== "") ?? "");
  return first.toUpperCase() === "EXAMPLE" || first.startsWith("#");
};

const mayImportSensitive = (actorPerms) => can(actorPerms, "pii:view") && can(actorPerms, "users:edit");

function columnsForActor(actorPerms) {
  const sensitiveOk = mayImportSensitive(actorPerms);
  return EMPLOYEE_COLUMNS.filter((c) => !c.sensitive || sensitiveOk);
}

function matchHeaders(actorPerms, cells) {
  const byHeader = new Map(EMPLOYEE_COLUMNS.map((c) => [normHeader(c.header), c]));
  const problems = [];
  const index = {};
  const sensitiveOk = mayImportSensitive(actorPerms);

  cells.forEach((rawH, i) => {
    const key = normHeader(rawH);
    if (!key) return;
    const col = byHeader.get(key);
    if (!col) {
      problems.push(`Column ${colLetter(i)} is "${cleanCell(rawH)}", which this import doesn't have: remove it or check its spelling.`);
      return;
    }
    if (col.sensitive && !sensitiveOk) {
      problems.push(`The column "${col.header}" can't be imported by you: pii:view and users:edit are required.`);
      return;
    }
    if (col.key in index) {
      problems.push(`The column "${col.header}" appears twice (columns ${colLetter(index[col.key])} and ${colLetter(i)}). Keep one.`);
      return;
    }
    index[col.key] = i;
  });

  const missing = columnsForActor(actorPerms)
    .filter((c) => c.required && !(c.key in index))
    .map((c) => `"${c.header}"`);
  if (missing.length) {
    problems.push(
      `${missing.length === 1 ? `The required column ${missing[0]} is` : `These required columns are`} missing${
        missing.length === 1 ? "" : `: ${missing.join(", ")}`
      }. Download the template to see the columns.`
    );
  }
  return problems.length ? { ok: false, error: problems[0], problems } : { ok: true, index };
}

function hasCsvInjectionRisk(colKey, rawText) {
  const s = String(rawText ?? "").trimStart();
  if (!s) return false;
  if (/^[=@-]/.test(s)) return true;
  if (s.startsWith("+")) {
    // International mobile prefix like "+91 98765 43210" is benign; anything else (e.g. "+1+1" / "+cmd|") is flagged.
    return !(colKey === "phone" && /^\+[0-9 ()-]+$/.test(s));
  }
  return false;
}

async function loadImportContextTx(tx, { actorId, actorRole, now }) {
  const today = officeNow(now).date;
  const latest = `${Number(today.slice(0, 4)) + 1}${today.slice(4)}`;
  const [userRows, deptRows, officeRows] = await Promise.all([
    tx.query("SELECT id, name, email, employee_code, status, role, reporting_manager_id FROM users"),
    tx.query("SELECT code, name FROM departments WHERE active = TRUE"),
    tx.query("SELECT id, name, type FROM offices WHERE active = TRUE"),
  ]);

  const emails = new Map();
  const codes = new Map();
  const managersByEmail = new Map();
  const usersById = new Map();

  for (const u of userRows.rows) {
    usersById.set(u.id, u);
    const em = lower(u.email);
    if (em) {
      emails.set(em, u.name);
      managersByEmail.set(em, { id: u.id, email: em, status: u.status, reportingManagerId: u.reporting_manager_id ?? null });
    }
    codes.set(lower(u.id), u.name);
    if (u.employee_code) codes.set(lower(u.employee_code), u.name);
  }

  return {
    actorId,
    actorRole,
    today,
    latest,
    departments: deptRows.rows,
    offices: officeRows.rows,
    allDesignations: DESIGNATIONS,
    emails,
    codes,
    managersByEmail,
    usersById,
  };
}

function validateAndGraphCheckRows(parsed, ctx, actorPerms) {
  const data = parsed.records.filter((r) => !isTemplateRow(r.cells));
  const skippedTemplateRows = parsed.records.length - data.length;
  const head = data[0];
  if (!head) return fail("The file has no header row.", "file", 400, "no-header");
  const hdr = matchHeaders(actorPerms, head.cells);
  if (!hdr.ok) {
    return fail(hdr.error, "file", 400, "headers", {
      problems: hdr.problems.map((message) => ({ row: head.row, column: null, message, reason: "header" })),
    });
  }

  const dataRows = data.slice(1);
  if (!dataRows.length) return fail("The file has headers but no rows to import.", "file", 400, "no-rows");
  if (dataRows.length > IMPORT_LIMITS.rows) {
    return fail(`The file has ${dataRows.length} rows; at most ${IMPORT_LIMITS.rows} can be imported at once.`, "file", 400, "too-many-rows");
  }

  const cols = columnsForActor(actorPerms);
  const formulaAt = new Set((parsed.formulas ?? []).map((f) => `${f.row}:${f.col}`));
  const seenEmail = new Map();
  const seenCode = new Map();

  const evaluated = dataRows.map((rec) => {
    const values = {};
    const errors = [];
    const warnings = [];
    let hasDuplicate = false;

    for (const c of cols) {
      const colIdx = hdr.index[c.key];
      const cellRaw = colIdx !== undefined ? String(rec.cells[colIdx] ?? "") : "";
      const v = colIdx !== undefined ? cleanCell(cellRaw) : "";

      if (colIdx !== undefined && formulaAt.has(`${rec.row}:${colIdx}`)) {
        errors.push({ column: c.header, message: "a formula: type the value itself", reason: "formula" });
        continue;
      }

      if (colIdx !== undefined && hasCsvInjectionRisk(c.key, cellRaw)) {
        warnings.push({
          column: c.header,
          message: "Cell starts with =, +, - or @ and is treated as plain text.",
          flag: "csv-injection",
        });
      }

      if (v.length > IMPORT_LIMITS.cell) {
        errors.push({ column: c.header, message: `longer than ${IMPORT_LIMITS.cell} characters`, reason: "too long" });
        continue;
      }
      if (!v) {
        if (c.required) {
          errors.push({ column: c.header, message: "required", reason: "required" });
        } else {
          values[c.key] = null;
        }
        continue;
      }

      const res = c.validate(v, ctx);
      if (res.error) {
        errors.push({ column: c.header, message: res.error, reason: res.reason ?? res.error });
      } else {
        values[c.key] = res.value;
        if (res.warning) warnings.push({ column: c.header, message: res.warning });
      }
    }

    if (values.email) {
      const owner = ctx.emails.get(values.email);
      if (owner) {
        errors.push({ column: "Work email", message: `already belongs to ${owner}`, reason: "already on record" });
        hasDuplicate = true;
      } else if (seenEmail.has(values.email)) {
        errors.push({ column: "Work email", message: `also in row ${seenEmail.get(values.email)}`, reason: "twice in the file" });
        hasDuplicate = true;
      } else {
        seenEmail.set(values.email, rec.row);
      }
    }

    if (values.code) {
      const k = lower(values.code);
      const owner = ctx.codes.get(k);
      if (owner) {
        errors.push({ column: "Employee code", message: `already belongs to ${owner}`, reason: "already on record" });
        hasDuplicate = true;
      } else if (seenCode.has(k)) {
        errors.push({ column: "Employee code", message: `also in row ${seenCode.get(k)}`, reason: "twice in the file" });
        hasDuplicate = true;
      } else {
        seenCode.set(k, rec.row);
      }
    }

    if ((values.bankAccount || values.bankName) && !values.ifsc) {
      errors.push({ column: "IFSC", message: "needed when a bank account or bank name is given", reason: "IFSC missing" });
    }

    return { row: rec.row, values, errors, warnings, hasDuplicate };
  });

  // Pass 2: validate managers against DB active employees OR non-duplicate file rows, and detect reporting cycles inside the file.
  const fileByEmail = new Map();
  for (const r of evaluated) {
    if (r.values.email && !r.errors.some((e) => e.column === "Work email")) {
      fileByEmail.set(r.values.email, r);
    }
  }

  for (const r of evaluated) {
    const mgrEmail = r.values.manager;
    if (!mgrEmail) continue;
    const dbMgr = ctx.managersByEmail.get(mgrEmail);
    const fileMgr = fileByEmail.get(mgrEmail);

    if (dbMgr) {
      if (dbMgr.status === "inactive") {
        r.errors.push({ column: "Manager's work email", message: "inactive employees cannot be reporting managers", reason: "inactive manager" });
      }
      continue;
    }
    if (!fileMgr) {
      r.errors.push({ column: "Manager's work email", message: "no active employee has this work email", reason: "unknown manager" });
      continue;
    }
    if (fileMgr.row === r.row) {
      r.errors.push({ column: "Manager's work email", message: "someone can't be their own reporting manager", reason: "manager cycle" });
    }
  }

  // Detect multi-step reporting cycles within the uploaded file.
  for (const r of evaluated) {
    if (!r.values.email || !r.values.manager) continue;
    if (r.errors.some((e) => e.column === "Manager's work email")) continue;

    const visited = new Set([r.values.email]);
    let curEmail = r.values.manager;
    while (curEmail) {
      if (visited.has(curEmail)) {
        r.errors.push({
          column: "Manager's work email",
          message: "setting this manager creates a reporting cycle inside the file",
          reason: "manager cycle",
        });
        break;
      }
      visited.add(curEmail);
      const nextFile = fileByEmail.get(curEmail);
      if (nextFile) {
        curEmail = nextFile.values.manager ?? null;
        continue;
      }
      const nextDb = ctx.managersByEmail.get(curEmail);
      if (nextDb?.reportingManagerId) {
        const nextUser = ctx.usersById.get(nextDb.reportingManagerId);
        curEmail = nextUser ? lower(nextUser.email) : null;
      } else {
        break;
      }
    }
  }

  const finalRows = evaluated.map((r) => {
    const status = r.errors.length > 0 ? "error" : r.warnings.length > 0 ? "warning" : "ok";
    return {
      row: r.row,
      status,
      values: r.errors.length === 0 ? r.values : null,
      problems: r.errors,
      warnings: r.warnings,
      hasDuplicate: r.hasDuplicate,
    };
  });

  const okRows = finalRows.filter((r) => r.status === "ok").length;
  const warningRows = finalRows.filter((r) => r.status === "warning").length;
  const errorRows = finalRows.filter((r) => r.status === "error").length;

  return {
    ok: true,
    skippedTemplateRows,
    rows: finalRows,
    summary: {
      read: finalRows.length,
      ready: okRows + warningRows,
      ok: okRows,
      warnings: warningRows,
      errors: errorRows,
      duplicates: finalRows.filter((r) => r.hasDuplicate).length,
    },
  };
}

export async function dryRunEmployeeImport(
  db,
  { actorId, actorRole, actorPerms, originalName, bytes, now = Date.now(), encryptionKey = undefined }
) {
  if (!can(actorPerms, "import:employees")) {
    return fail("You don't have permission to import employees.", null, 403);
  }
  const resolvedKey = resolveEncryptionKey(encryptionKey);
  const nowIso = new Date(now).toISOString();
  const expiresIso = new Date(now + IMPORT_LIMITS.tokenMinutes * 60_000).toISOString();
  const cleanName = sanitizeFileName(originalName || "employees.csv");
  const buf = Buffer.isBuffer(bytes) ? bytes : Buffer.from(bytes ?? []);
  const fileSha256 = sha256Hex(buf);

  const parsed = await parseImportFile({ bytes: buf, name: cleanName });
  if (!parsed.ok) {
    return parsed;
  }

  return db.transaction(async (tx) => {
    const ctx = await loadImportContextTx(tx, { actorId, actorRole, now });
    const checked = validateAndGraphCheckRows(parsed, ctx, actorPerms);

    if (!checked.ok) {
      const seq = (await tx.query("SELECT nextval('import_runs_seq') AS n")).rows[0].n;
      const runId = `IH-${seq}`;
      await tx.query(
        `INSERT INTO import_runs
           (id, form_id, actor_id, file_name, file_type, file_size, file_sha256, status, failure_reason, created_at)
         VALUES ($1, 'employees', $2, $3, $4, $5, $6, 'refused', $7, $8)`,
        [runId, actorId, cleanName, parsed.kind, buf.length, fileSha256, checked.error, nowIso]
      );
      await writeAudit(tx, {
        actorId,
        userId: null,
        kind: "import-refused",
        detail: `Employees import refused (${runId}: ${checked.code ?? "header"})`,
        meta: { runId, fileSha256, code: checked.code ?? null },
        now,
      });
      return checked;
    }

    const seq = (await tx.query("SELECT nextval('import_runs_seq') AS n")).rows[0].n;
    const runId = `IH-${seq}`;
    const rawToken = `${runId}.${now.toString(36)}.${crypto.randomBytes(18).toString("hex")}`;
    const tokenHash = sha256Hex(rawToken);

    await tx.query(
      `INSERT INTO import_runs
         (id, form_id, actor_id, file_name, file_type, file_size, file_sha256, token_hash, expires_at, status,
          total_rows, ready_rows, warning_rows, error_rows, created_at)
       VALUES ($1, 'employees', $2, $3, $4, $5, $6, $7, $8, 'checked', $9, $10, $11, $12, $13)`,
      [
        runId,
        actorId,
        cleanName,
        parsed.kind,
        buf.length,
        fileSha256,
        tokenHash,
        expiresIso,
        checked.summary.read,
        checked.summary.ready,
        checked.summary.warnings,
        checked.summary.errors,
        nowIso,
      ]
    );

    // Batch insert import_rows in chunks of 100 for 500-row performance.
    const CHUNK = 100;
    for (let i = 0; i < checked.rows.length; i += CHUNK) {
      const slice = checked.rows.slice(i, i + CHUNK);
      const placeholders = [];
      const params = [];
      slice.forEach((r, idx) => {
        const base = idx * 6;
        placeholders.push(`($${base + 1}, $${base + 2}, $${base + 3}, $${base + 4}::jsonb, $${base + 5}::jsonb, $${base + 6})`);
        params.push(
          runId,
          r.row,
          r.status,
          JSON.stringify(r.problems),
          JSON.stringify(r.warnings),
          r.values ? encryptSecret(JSON.stringify(r.values), resolvedKey) : null
        );
      });
      await tx.query(
        `INSERT INTO import_rows (run_id, row_number, status, problems, warnings, payload_enc)
         VALUES ${placeholders.join(", ")}`,
        params
      );
    }

    await writeAudit(tx, {
      actorId,
      userId: null,
      kind: "import-checked",
      detail: `${runId}: ${checked.summary.ready}/${checked.summary.read} ready`,
      meta: { runId, fileSha256, ...checked.summary },
      now,
    });

    return {
      ok: true,
      record: {
        runId,
        token: rawToken,
        expiresAt: expiresIso,
        kind: parsed.kind,
        fileName: cleanName,
        fileSha256,
        summary: checked.summary,
        rows: checked.rows.map((r) => ({
          row: r.row,
          status: r.status,
          problems: r.problems,
          warnings: r.warnings,
        })),
      },
    };
  });
}

// Orders ready rows topologically so managers inside the same file are inserted before their reports.
function buildTopologicalWaves(readyItems) {
  const byEmail = new Map(readyItems.map((it) => [it.values.email, it]));
  const depthMemo = new Map();

  const depthOf = (item, stack = new Set()) => {
    if (depthMemo.has(item.values.email)) return depthMemo.get(item.values.email);
    const mgrEmail = item.values.manager;
    const mgrInFile = mgrEmail ? byEmail.get(mgrEmail) : null;
    if (!mgrInFile) {
      depthMemo.set(item.values.email, 0);
      return 0;
    }
    if (stack.has(item.values.email)) {
      throw new Error("Manager reporting cycle detected in checked rows.");
    }
    stack.add(item.values.email);
    const d = depthOf(mgrInFile, stack) + 1;
    depthMemo.set(item.values.email, d);
    return d;
  };

  const maxDepth = readyItems.reduce((mx, it) => Math.max(mx, depthOf(it)), 0);
  const waves = Array.from({ length: maxDepth + 1 }, () => []);
  for (const it of readyItems) {
    waves[depthOf(it)].push(it);
  }
  return waves;
}

export async function commitEmployeeImport(
  db,
  { actorId, actorRole, actorPerms, token, fileSha256 = null, now = Date.now(), encryptionKey = undefined }
) {
  if (!can(actorPerms, "import:employees")) {
    return fail("You don't have permission to import employees.", null, 403);
  }
  const rawToken = String(token ?? "").trim();
  if (!rawToken) return fail("Import check token is required.", "token", 400, "token");
  const tokenHash = sha256Hex(rawToken);
  const resolvedKey = resolveEncryptionKey(encryptionKey);
  const nowIso = new Date(now).toISOString();

  // Pre-verify run existence and token ownership/expiry before starting apply transaction.
  const preRun = (await db.query("SELECT * FROM import_runs WHERE token_hash = $1", [tokenHash])).rows[0];
  if (!preRun) return fail("This import check token isn't valid.", "token", 400, "token");
  if (preRun.actor_id !== actorId) {
    return fail("This import token belongs to someone else.", "token", 403, "wrong-user");
  }
  if (fileSha256 && String(fileSha256).trim().toLowerCase() !== preRun.file_sha256) {
    return fail("The uploaded file digest does not match this check token.", "fileSha256", 400, "sha-mismatch");
  }
  if (preRun.status === "committed") {
    return fail("This import token has already been used.", "token", 409, "already-imported");
  }
  if (preRun.status !== "checked") {
    return fail("This import check cannot be committed: upload and check the file again.", "token", 409, "not-checked");
  }
  if (preRun.expires_at && new Date(preRun.expires_at).getTime() <= now) {
    return fail("This import check token has expired (30 min limit): upload the file again.", "token", 400, "expired");
  }

  let failureToRecord = null;
  try {
    return await db.transaction(async (tx) => {
      const run = (await tx.query("SELECT * FROM import_runs WHERE id = $1 FOR UPDATE", [preRun.id])).rows[0];
      if (!run || run.status !== "checked") {
        return fail("This import token has already been used.", "token", 409, "already-imported");
      }
      if (run.expires_at && new Date(run.expires_at).getTime() <= now) {
        return fail("This import check token has expired.", "token", 400, "expired");
      }

      const rowRecords = (
        await tx.query(
          "SELECT id, row_number, status, payload_enc FROM import_rows WHERE run_id = $1 ORDER BY row_number ASC",
          [run.id]
        )
      ).rows;

      const readyItems = rowRecords
        .filter((r) => (r.status === "ok" || r.status === "warning") && r.payload_enc)
        .map((r) => ({
          dbRowId: r.id,
          row: Number(r.row_number),
          values: JSON.parse(decryptSecret(r.payload_enc, resolvedKey)),
        }));

      if (readyItems.length === 0) {
        return fail("No valid rows are ready to import.", "rows", 400, "nothing");
      }

      // Re-check live database state inside the locked transaction so nothing half-applies if DB changed since dry-run.
      const ctx = await loadImportContextTx(tx, { actorId, actorRole, now });
      const sensitiveOk = mayImportSensitive(actorPerms);
      const canAssignOffice = can(actorPerms, "offices:manage");
      const fileEmails = new Set(readyItems.map((it) => it.values.email));

      for (const it of readyItems) {
        const v = it.values;
        if (ctx.emails.has(v.email)) {
          throw Object.assign(new Error(`Work email ${v.email} already belongs to ${ctx.emails.get(v.email)}.`), {
            rollbackMessage: `Row ${it.row}: work email ${v.email} was taken since dry run, so nothing was imported.`,
          });
        }
        if (v.code && ctx.codes.has(lower(v.code))) {
          throw Object.assign(new Error(`Employee code ${v.code} is already taken.`), {
            rollbackMessage: `Row ${it.row}: employee code ${v.code} was taken since dry run, so nothing was imported.`,
          });
        }
        if (!ctx.departments.some((d) => d.code === v.department)) {
          throw Object.assign(new Error(`Department ${v.department} is no longer active.`), {
            rollbackMessage: `Row ${it.row}: department ${v.department} is no longer active, so nothing was imported.`,
          });
        }
        if (!ctx.offices.some((o) => o.id === v.office)) {
          throw Object.assign(new Error(`Office ${v.office} is no longer active.`), {
            rollbackMessage: `Row ${it.row}: office ${v.office} is no longer active, so nothing was imported.`,
          });
        }
        const desig = DESIGNATIONS.find((d) => d.title === v.designation);
        if (!desig || (desig.defaultRole === "admin" && actorRole !== "admin")) {
          throw Object.assign(new Error("Only an Admin can import someone with an Admin role."), {
            rollbackMessage: `Row ${it.row}: not allowed to import Admin designation, so nothing was imported.`,
          });
        }
        if ((v.bankAccount || v.ifsc || v.bankName || v.pan || v.aadhaar) && !sensitiveOk) {
          throw Object.assign(new Error("Sensitive columns require pii:view and users:edit."), {
            rollbackMessage: `Row ${it.row}: missing sensitive import permissions, so nothing was imported.`,
          });
        }
        const dbMgr = ctx.managersByEmail.get(v.manager);
        if (!dbMgr && !fileEmails.has(v.manager)) {
          throw Object.assign(new Error(`Manager ${v.manager} no longer exists.`), {
            rollbackMessage: `Row ${it.row}: manager ${v.manager} is no longer available, so nothing was imported.`,
          });
        }
        if (dbMgr && dbMgr.status === "inactive") {
          throw Object.assign(new Error(`Manager ${v.manager} is inactive.`), {
            rollbackMessage: `Row ${it.row}: manager ${v.manager} became inactive since dry run, so nothing was imported.`,
          });
        }
      }

      // Allocate sequence IDs cleanly in two batch queries.
      const nCount = readyItems.length;
      const empSeqs = (await tx.query("SELECT nextval('employees_seq') AS n FROM generate_series(1, $1)", [nCount])).rows;
      const itSeqs = (await tx.query("SELECT nextval('it_requests_seq') AS n FROM generate_series(1, $1)", [nCount])).rows;
      const slaRow = (await tx.query("SELECT high_hours FROM it_sla_settings WHERE id = 1")).rows[0];
      const highHours = Number(slaRow?.high_hours ?? 8);
      const dueAtIso = new Date(now + highHours * 3600_000).toISOString();

      const emailToNewId = new Map();
      readyItems.forEach((it, idx) => {
        it.newUserId = `EMP-${empSeqs[idx].n}`;
        it.newItId = `ITR-${itSeqs[idx].n}`;
        emailToNewId.set(it.values.email, it.newUserId);
      });

      const waves = buildTopologicalWaves(readyItems);
      const officeById = new Map(ctx.offices.map((o) => [o.id, o]));
      const desigRole = new Map(DESIGNATIONS.map((d) => [d.title, d.defaultRole]));

      // Insert users wave-by-wave (100 rows per batch) so manager foreign keys always resolve in topological order.
      const CHUNK = 100;
      for (const wave of waves) {
        for (let i = 0; i < wave.length; i += CHUNK) {
          const slice = wave.slice(i, i + CHUNK);
          const ph = [];
          const params = [];
          slice.forEach((it, idx) => {
            const v = it.values;
            const role = desigRole.get(v.designation) ?? "emp";
            const mgrId = ctx.managersByEmail.get(v.manager)?.id ?? emailToNewId.get(v.manager) ?? null;
            const base = idx * 11;
            ph.push(
              `($${base + 1}, $${base + 2}, $${base + 3}, $${base + 4}, $${base + 5}, $${base + 6}, $${base + 7}, $${base + 8}, $${base + 9}, 'active', $${base + 10}, 1, $${base + 11}, $${base + 11})`
            );
            params.push(
              it.newUserId,
              v.name,
              v.email,
              v.department,
              v.designation,
              role,
              mgrId,
              v.joining,
              v.employmentType,
              v.code || null,
              nowIso
            );
          });
          await tx.query(
            `INSERT INTO users
               (id, name, email, department, designation, role, reporting_manager_id, joining_date, employment_type, status, employee_code, version, created_at, updated_at)
             VALUES ${ph.join(", ")}`,
            params
          );
        }
      }

      // Insert employee_profiles, employment_periods, optional user_offices, it_requests, and timeline entries in batches.
      for (let i = 0; i < readyItems.length; i += CHUNK) {
        const slice = readyItems.slice(i, i + CHUNK);

        // 1. employee_profiles
        {
          const ph = [];
          const params = [];
          slice.forEach((it, idx) => {
            const v = it.values;
            const office = officeById.get(v.office);
            const bankName = v.bankName || (v.ifsc ? bankFromIfsc(v.ifsc) ?? "" : "");
            const base = idx * 9;
            ph.push(
              `($${base + 1}, $${base + 2}, $${base + 3}, $${base + 4}, $${base + 5}, $${base + 6}, $${base + 7}, $${base + 8}, 1, $${base + 9})`
            );
            params.push(
              it.newUserId,
              v.phone,
              office?.name ?? "",
              v.bankAccount ? encryptSecret(v.bankAccount, resolvedKey) : null,
              v.ifsc || "",
              bankName,
              v.pan ? encryptSecret(v.pan, resolvedKey) : null,
              v.aadhaar ? encryptSecret(v.aadhaar, resolvedKey) : null,
              nowIso
            );
          });
          await tx.query(
            `INSERT INTO employee_profiles
               (user_id, phone, location, bank_account_enc, ifsc, bank_name, pan_enc, aadhaar_enc, version, updated_at)
             VALUES ${ph.join(", ")}`,
            params
          );
        }

        // 2. employment_periods
        {
          const ph = [];
          const params = [];
          slice.forEach((it, idx) => {
            const v = it.values;
            const base = idx * 5;
            ph.push(`($${base + 1}, $${base + 2}, NULL, $${base + 3}, $${base + 4}, $${base + 5}, $${base + 5})`);
            params.push(it.newUserId, v.joining, v.employmentType, actorId, nowIso);
          });
          await tx.query(
            `INSERT INTO employment_periods (user_id, joined_on, left_on, employment_type, created_by, created_at, updated_at)
             VALUES ${ph.join(", ")}`,
            params
          );
        }

        // 3. user_offices (only branch offices when actor holds offices:manage, matching source applyRow)
        if (canAssignOffice) {
          const officeSlice = slice.filter((it) => {
            const o = officeById.get(it.values.office);
            return o && o.type !== "head";
          });
          if (officeSlice.length > 0) {
            const ph = [];
            const params = [];
            officeSlice.forEach((it, idx) => {
              const base = idx * 3;
              ph.push(`($${base + 1}, $${base + 2}, FALSE, '[]'::jsonb, $${base + 3})`);
              params.push(it.newUserId, it.values.office, nowIso);
            });
            await tx.query(
              `INSERT INTO user_offices (user_id, office_id, home_eligible, extra_office_ids, updated_at)
               VALUES ${ph.join(", ")}`,
              params
            );
          }
        }

        // 4. it_requests (new-account request per imported employee; no direct credentials created)
        {
          const ph = [];
          const params = [];
          slice.forEach((it, idx) => {
            const base = idx * 6;
            ph.push(
              `($${base + 1}, 'new-account', $${base + 2}, $${base + 3}, $${base + 4}, '', 'high', 'open', $${base + 5}, '{}'::jsonb, 1, $${base + 6}, $${base + 6})`
            );
            params.push(it.newItId, actorId, it.newUserId, `Sign-in for ${it.values.name}`, dueAtIso, nowIso);
          });
          await tx.query(
            `INSERT INTO it_requests
               (id, type, requester_id, subject_person_id, title, details, priority, state, due_at, payload, version, created_at, updated_at)
             VALUES ${ph.join(", ")}`,
            params
          );
        }

        // 5. it_request_comments
        {
          const ph = [];
          const params = [];
          slice.forEach((it, idx) => {
            const base = idx * 4;
            ph.push(`($${base + 1}, $${base + 2}, 'created', $${base + 3}, $${base + 4})`);
            params.push(it.newItId, actorId, `Sign-in for ${it.values.name}`, nowIso);
          });
          await tx.query(
            `INSERT INTO it_request_comments (request_id, actor_id, entry_kind, body, created_at)
             VALUES ${ph.join(", ")}`,
            params
          );
        }

        // 6. Update import_rows with created IDs and clear transient payload_enc
        {
          const ids = slice.map((it) => it.dbRowId);
          const userIds = slice.map((it) => it.newUserId);
          const itIds = slice.map((it) => it.newItId);
          await tx.query(
            `UPDATE import_rows AS ir
             SET created_user_id = data.uid,
                 it_request_id = data.itid,
                 payload_enc = NULL
             FROM (
               SELECT UNNEST($1::bigint[]) AS db_id,
                      UNNEST($2::text[]) AS uid,
                      UNNEST($3::text[]) AS itid
             ) AS data
             WHERE ir.id = data.db_id`,
            [ids, userIds, itIds]
          );
        }
      }

      const createdSummary = readyItems.map((it) => ({
        row: it.row,
        id: it.newUserId,
        requestId: it.newItId,
      }));
      const skippedCount = Math.max(0, rowRecords.length - readyItems.length);

      await tx.query(
        `UPDATE import_runs
         SET status = 'committed',
             imported_count = $1,
             skipped_count = $2,
             created_ids = $3::jsonb,
             committed_at = $4
         WHERE id = $5`,
        [readyItems.length, skippedCount, JSON.stringify(createdSummary), nowIso, run.id]
      );

      await writeAudit(tx, {
        actorId,
        userId: null,
        kind: "import-done",
        detail: `${run.id}: ${readyItems.length} imported, ${skippedCount} skipped`,
        meta: {
          runId: run.id,
          fileSha256: run.file_sha256,
          imported: readyItems.length,
          skipped: skippedCount,
        },
        now,
      });

      return {
        ok: true,
        record: {
          runId: run.id,
          imported: readyItems.length,
          skipped: skippedCount,
          created: createdSummary,
        },
      };
    });
  } catch (err) {
    failureToRecord = err?.rollbackMessage || err?.message || "Commit failed and was rolled back.";
    // Record failure cleanly outside the rolled-back transaction so zero imported users exist while history tracks failure.
    await db.transaction(async (tx) => {
      await tx.query(
        `UPDATE import_runs
         SET status = 'failed', failure_reason = $1
         WHERE id = $2 AND status = 'checked'`,
        [failureToRecord, preRun.id]
      );
      await tx.query("UPDATE import_rows SET payload_enc = NULL WHERE run_id = $1", [preRun.id]);
      await writeAudit(tx, {
        actorId,
        userId: null,
        kind: "import-failed",
        detail: `${preRun.id}: rolled back`,
        meta: { runId: preRun.id, reason: failureToRecord },
        now,
      });
    });
    return fail(failureToRecord, null, 409, "rolled-back");
  }
}

export async function generateEmployeeTemplate(db, { actorId, actorRole, actorPerms, format = "csv", now = Date.now() }) {
  if (!can(actorPerms, "import:employees")) {
    return fail("You don't have permission to get the import template.", null, 403);
  }
  const ctx = await loadImportContextTx(db, { actorId, actorRole, now });
  const cols = columnsForActor(actorPerms);
  const headOffice = ctx.offices.find((o) => o.type === "head") ?? ctx.offices[0];
  const sampleMgr = [...ctx.managersByEmail.values()].find((m) => m.status === "active") ?? { email: "hr@example.com" };
  const sampleDept = ctx.departments.find((d) => d.code === "ENG") ?? ctx.departments[0];

  const exampleByKey = {
    code: "",
    name: "Asha Verma",
    email: "asha.verma@example.com",
    phone: "+91 98765 43210",
    department: sampleDept?.name ?? "Engineering",
    designation: "Software Engineer",
    manager: sampleMgr.email,
    office: headOffice?.name ?? "Head office",
    employmentType: "full-time",
    joining: addDaysIso(ctx.today, 7),
    shift: "",
    bankAccount: "",
    ifsc: "",
    bankName: "",
    pan: "",
    aadhaar: "",
  };

  const headers = cols.map((c) => c.header);
  const exampleRow = cols.map((c, idx) => (idx === 0 ? "EXAMPLE" : exampleByKey[c.key] ?? ""));
  const notes = [
    "Delete the EXAMPLE row and these notes, or leave them: they are never imported.",
    `Required: ${cols.filter((c) => c.required).map((c) => c.header).join(", ")}.`,
    `Departments: ${ctx.departments.map((d) => d.name).join(", ")}.`,
    `Designations: ${ctx.allDesignations.filter((d) => d.defaultRole !== "admin" || actorRole === "admin").map((d) => d.title).join(", ")}.`,
    `Offices: ${ctx.offices.map((o) => o.name).join(", ")}.`,
    `Employment types: ${EMPLOYMENT_TYPES.join(", ")}.`,
    `Note: Employee joining date can be YYYY-MM-DD (e.g. ${displayDate(ctx.today)}), DD-MM-YYYY, or 1 Dec 2026.`,
  ];

  const fmt = String(format ?? "csv").toLowerCase();
  if (fmt === "xlsx") {
    return {
      ok: true,
      name: "employees-template.xlsx",
      mime: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      bytes: writeXlsx([headers, exampleRow], [["Notes"], ...notes.map((x) => [x])]),
    };
  }
  return {
    ok: true,
    name: "employees-template.csv",
    mime: "text/csv; charset=utf-8",
    bytes: Buffer.from(toCsv([headers, exampleRow, ...notes.map((x) => [`# ${x}`])]), "utf8"),
  };
}

function formatRunRow(r) {
  return {
    id: r.id,
    formId: r.form_id,
    actorId: r.actor_id,
    fileName: r.file_name,
    fileType: r.file_type,
    fileSize: Number(r.file_size),
    fileSha256: r.file_sha256,
    status: r.status,
    totalRows: Number(r.total_rows),
    readyRows: Number(r.ready_rows),
    warningRows: Number(r.warning_rows),
    errorRows: Number(r.error_rows),
    importedCount: Number(r.imported_count),
    skippedCount: Number(r.skipped_count),
    createdIds: r.created_ids ?? [],
    failureReason: r.failure_reason ?? "",
    createdAt: r.created_at instanceof Date ? r.created_at.toISOString() : String(r.created_at),
    committedAt: r.committed_at ? (r.committed_at instanceof Date ? r.committed_at.toISOString() : String(r.committed_at)) : null,
  };
}

export async function listImportHistory(db, { viewerPerms, status = null, limit = 50, offset = 0 }) {
  if (!can(viewerPerms, "import:history-view")) {
    return fail("You don't have permission to view import history.", null, 403);
  }
  const lim = Math.min(200, Math.max(1, Number(limit) || 50));
  const off = Math.max(0, Number(offset) || 0);
  const params = [];
  const where = status ? ((params.push(status), "WHERE status = $1")) : "";
  params.push(lim, off);
  const rows = (
    await db.query(
      `SELECT * FROM import_runs ${where} ORDER BY created_at DESC, id DESC LIMIT $${params.length - 1} OFFSET $${params.length}`,
      params
    )
  ).rows;
  return { ok: true, record: { runs: rows.map(formatRunRow) } };
}

export async function getImportHistoryRun(db, { viewerPerms, runId }) {
  if (!can(viewerPerms, "import:history-view")) {
    return fail("You don't have permission to view import history.", null, 403);
  }
  const run = (await db.query("SELECT * FROM import_runs WHERE id = $1", [runId])).rows[0];
  if (!run) return fail("Import run not found.", null, 404);
  const rows = (
    await db.query(
      `SELECT row_number, status, problems, warnings, created_user_id, it_request_id
       FROM import_rows
       WHERE run_id = $1
       ORDER BY row_number ASC`,
      [run.id]
    )
  ).rows;
  return {
    ok: true,
    record: {
      ...formatRunRow(run),
      rows: rows.map((r) => ({
        row: Number(r.row_number),
        status: r.status,
        problems: r.problems ?? [],
        warnings: r.warnings ?? [],
        createdUserId: r.created_user_id ?? null,
        itRequestId: r.it_request_id ?? null,
      })),
    },
  };
}