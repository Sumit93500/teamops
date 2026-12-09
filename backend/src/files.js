import crypto from "node:crypto";
import Busboy from "busboy";
import { writeAudit } from "./audit.js";
import { resolveEncryptionKey, encryptSecret, decryptSecret } from "./crypto.js";
import { can } from "./rbac.js";

export const MB = 1024 * 1024;
export const MAX_FILE_BYTES = 5 * MB;
export const LIMITS = Object.freeze({
  "expense-payslip": 5 * MB,
  "employee-document": 5 * MB,
  "profile-photo": 2 * MB,
});
export const TYPES_FOR = Object.freeze({
  "expense-payslip": ["pdf", "jpg", "png"],
  "employee-document": ["pdf", "jpg", "png"],
  "profile-photo": ["jpg", "png"],
});
export const MIME_FOR = Object.freeze({
  pdf: "application/pdf",
  jpg: "image/jpeg",
  png: "image/png",
});
export const TYPE_WORD = Object.freeze({ pdf: "PDF", jpg: "JPG", png: "PNG" });
const EXT_TYPE = Object.freeze({ pdf: "pdf", jpg: "jpg", jpeg: "jpg", png: "png" });
const RISKY_INNER_EXT = new Set([
  "pdf", "jpg", "jpeg", "png", "gif", "svg", "html", "htm", "xhtml", "xml",
  "js", "mjs", "php", "asp", "aspx", "jsp", "exe", "dll", "bat", "cmd",
  "com", "scr", "msi", "ps1", "vbs", "sh", "jar", "py", "zip", "rar", "7z",
  "doc", "docx", "xls", "xlsx", "hta", "lnk",
]);
const BANK_OR_TAX = /bank|cheque|check|passbook|statement|pan\b|form\s*16|tax|itr|salary slip/i;
const MAX_NAME = 120;
const PNG_IEND = [0x49, 0x45, 0x4e, 0x44, 0xae, 0x42, 0x60, 0x82];

const fail = (error, field = "file", httpStatus = 400, code = null) => ({
  ok: false,
  error,
  field,
  httpStatus,
  ...(code ? { code } : {}),
});

const startsWithBytes = (buf, sig) => buf.length >= sig.length && sig.every((x, i) => buf[i] === x);

export function sniffType(bytes) {
  if (!bytes || !bytes.length) return null;
  if (startsWithBytes(bytes, [0x25, 0x50, 0x44, 0x46, 0x2d])) return "pdf"; // %PDF-
  if (startsWithBytes(bytes, [0xff, 0xd8, 0xff])) return "jpg";
  if (startsWithBytes(bytes, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return "png";
  if (startsWithBytes(bytes, [0x4d, 0x5a])) return "executable"; // MZ
  if (startsWithBytes(bytes, [0x7f, 0x45, 0x4c, 0x46])) return "executable"; // ELF
  if (startsWithBytes(bytes, [0x50, 0x4b, 0x03, 0x04])) return "archive"; // zip/docx/xlsx/jar
  if (startsWithBytes(bytes, [0x47, 0x49, 0x46, 0x38])) return "gif"; // GIF8

  const head = bytes
    .subarray(0, Math.min(bytes.length, 512))
    .toString("latin1")
    .replace(/^\uFEFF|^\xEF\xBB\xBF/, "")
    .trimStart()
    .toLowerCase();
  if (head.startsWith("#!")) return "script";
  if (/^<\?xml|^<svg|<svg[\s>]/.test(head)) return "svg";
  if (/^<!doctype html|^<html|^<head|^<body|^<script|^<iframe/.test(head)) return "html";
  return null;
}

function hiddenContent(type, buf) {
  const scan = (s) => /<script|<html|<svg|<iframe|<\?php|<!doctype html|javascript:|onload\s*=|onerror\s*=/i.test(s);
  const head = buf.subarray(0, Math.min(buf.length, 4096)).toString("latin1");
  const tail = buf.subarray(Math.max(0, buf.length - 4096), buf.length).toString("latin1");
  if (type !== "pdf" && (scan(head.slice(8)) || scan(tail))) return "markup";
  for (let i = 4; i < buf.length - 3; i += 1) {
    if (buf[i] === 0x50 && buf[i + 1] === 0x4b && buf[i + 2] === 0x03 && buf[i + 3] === 0x04) {
      return "archive";
    }
  }
  if (type === "png") {
    let at = -1;
    for (let i = buf.length - 8; i >= 8; i -= 1) {
      if (PNG_IEND.every((x, k) => buf[i + k] === x)) {
        at = i + 8;
        break;
      }
    }
    if (at < 0 || buf.length - at > 0) return at < 0 ? "broken" : "trailing";
  }
  if (type === "pdf") {
    const all = buf.toString("latin1");
    if (/\/(JavaScript|JS|Launch|EmbeddedFile|RichMedia|XFA)\b/.test(all)) return "active";
    if (scan(all.replace(/stream[\s\S]*?endstream/g, ""))) return "markup";
  }
  return null;
}

export function extensionOf(name) {
  const m = /\.([A-Za-z0-9]{1,10})$/.exec(String(name ?? ""));
  return m ? m[1].toLowerCase() : "";
}

export function sanitizeFileName(name, fallbackExt = "") {
  let s = String(name ?? "").normalize("NFC");
  s = s.split(/[\\/]/).pop() ?? "";
  // eslint-disable-next-line no-control-regex
  s = s.replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g, "");
  s = s.replace(/[<>:"|?*]/g, "_").replace(/\s+/g, " ").replace(/^[\s.]+|[\s.]+$/g, "");
  const e = extensionOf(s);
  if (!s || s === e || /^\.+$/.test(s)) s = "";
  if ([...s].length > MAX_NAME) {
    const tail = e ? `.${e}` : "";
    s = [...s.slice(0, s.length - tail.length)].slice(0, MAX_NAME - tail.length).join("").replace(/[\s.]+$/, "") + tail;
  }
  return s || `file${fallbackExt ? `.${fallbackExt}` : ""}`;
}

function cleanRawBaseName(name) {
  let s = String(name ?? "").normalize("NFC");
  s = s.split(/[\\/]/).pop() ?? "";
  // eslint-disable-next-line no-control-regex
  s = s.replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g, "");
  return s.replace(/[<>:"|?*]/g, "_").replace(/\s+/g, " ").replace(/^[\s.]+|[\s.]+$/g, "");
}

export function validateFileBytes(kind, originalName, bytes) {
  if (!LIMITS[kind]) {
    return fail("That isn't a kind of file OfficeOS keeps.", "ownerKind", 400, "kind");
  }
  const allowed = TYPES_FOR[kind];
  const words = allowed.map((t) => TYPE_WORD[t]).join(allowed.length === 2 ? " or " : ", ").replace(/, (\w+)$/, " or $1");
  const buf = Buffer.isBuffer(bytes) ? bytes : bytes instanceof Uint8Array ? Buffer.from(bytes) : null;
  if (!buf) return fail("This file couldn't be read.", "file", 400, "unreadable");
  if (buf.length === 0) return fail("This file is empty (0 bytes).", "file", 400, "empty");
  if (buf.length > LIMITS[kind]) {
    return fail(`File exceeds the ${LIMITS[kind] / MB} MB limit.`, "file", 400, "too-big");
  }

  const sniffed = sniffType(buf);
  if (["svg", "html", "script", "executable", "archive"].includes(sniffed)) {
    return fail(`This file type (${sniffed}) is not allowed. Only ${words} files can be uploaded.`, "file", 400, "refused-type");
  }
  if (!sniffed || !allowed.includes(sniffed)) {
    return fail(`Only ${words} files are allowed.`, "file", 400, "refused-type");
  }

  const base = cleanRawBaseName(originalName);
  const ext = extensionOf(base);
  if (!base || !ext || !EXT_TYPE[ext]) {
    return fail(`File name must end with an allowed extension (${allowed.map((t) => `.${t}`).join(", ")}).`, "file", 400, "mismatch");
  }
  if (EXT_TYPE[ext] !== sniffed) {
    return fail(
      `File content is ${TYPE_WORD[sniffed]}, which does not match its .${ext} extension.`,
      "file",
      400,
      "mismatch"
    );
  }
  const inner = base.slice(0, -(ext.length + 1)).split(".").slice(1).map((x) => x.toLowerCase());
  if (inner.some((x) => RISKY_INNER_EXT.has(x))) {
    return fail("File names with double extensions (like report.pdf.exe or photo.html.png) are not allowed.", "file", 400, "double-extension");
  }

  const hidden = hiddenContent(sniffed, buf);
  if (hidden === "active") {
    return fail("PDF contains disallowed active content (JavaScript, Launch, or EmbeddedFile).", "file", 400, "active-content");
  }
  if (hidden) {
    return fail(`File contains disallowed hidden content (${hidden}).`, "file", 400, "polyglot");
  }

  return {
    ok: true,
    type: sniffed,
    mime: MIME_FOR[sniffed],
    name: sanitizeFileName(originalName, sniffed),
    size: buf.length,
    sha256: crypto.createHash("sha256").update(buf).digest("hex"),
  };
}

export function normalizeOwnerKind(raw) {
  const k = String(raw ?? "").trim().toLowerCase();
  if (k === "expense" || k === "expense-payslip" || k === "expense-receipt") {
    return { ownerKind: "expense", ruleKind: "expense-payslip" };
  }
  if (k === "expense-line") {
    return { ownerKind: "expense-line", ruleKind: "expense-payslip" };
  }
  if (k === "employee-document" || k === "document") {
    return { ownerKind: "employee-document", ruleKind: "employee-document" };
  }
  if (k === "profile-photo" || k === "photo") {
    return { ownerKind: "profile-photo", ruleKind: "profile-photo" };
  }
  if (k === "petty-voucher" || k === "petty-cash-voucher") {
    return { ownerKind: "petty-voucher", ruleKind: "expense-payslip" };
  }
  return null;
}

function parseExpenseOwnerTarget(ownerKind, ownerId, ownerSlot) {
  const rawId = String(ownerId ?? "").trim();
  const rawSlot = ownerSlot !== undefined && ownerSlot !== null && String(ownerSlot).trim() !== "" ? String(ownerSlot).trim() : null;
  if (!rawId) return null;
  if (ownerKind === "expense-line" && rawId.includes(":")) {
    const [claimId, linePart] = rawId.split(":");
    const lineNo = Number(linePart);
    if (!claimId || !Number.isInteger(lineNo) || lineNo < 1) return null;
    return { claimId, lineNo };
  }
  if (rawSlot !== null) {
    const lineNo = Number(rawSlot);
    if (!Number.isInteger(lineNo) || lineNo < 1) return null;
    return { claimId: rawId, lineNo };
  }
  return { claimId: rawId, lineNo: null };
}

function formatFileRow(row) {
  return {
    id: row.id,
    sha256: row.sha256,
    size: Number(row.size),
    type: row.type,
    mime: row.mime,
    originalName: row.original_name,
    ownerKind: row.owner_kind,
    ownerId: row.owner_id,
    ownerSlot: row.owner_slot ?? null,
    docType: row.doc_type ?? "",
    uploadedBy: row.uploaded_by ?? null,
    createdAt: row.created_at instanceof Date ? row.created_at.toISOString() : String(row.created_at),
    deletedAt: row.deleted_at ? (row.deleted_at instanceof Date ? row.deleted_at.toISOString() : String(row.deleted_at)) : null,
    version: Number(row.version ?? 1),
  };
}

function isProfileViewer(viewerId, viewerPerms, ownerRow) {
  if (!ownerRow) return false;
  if (viewerId === ownerRow.id) return true;
  if (can(viewerPerms, "users:view") || can(viewerPerms, "salary:view")) return true;
  return ownerRow.reporting_manager_id === viewerId;
}

async function canReadExpenseClaim(db, { viewerId, viewerPerms, claim }) {
  if (!claim) return false;
  if (claim.user_id === viewerId) return true;
  if (claim.manager_id === viewerId) return true;
  if (can(viewerPerms, "files:view-expense")) return true;
  const sub = (await db.query("SELECT reporting_manager_id FROM users WHERE id = $1", [claim.user_id])).rows[0];
  return sub?.reporting_manager_id === viewerId;
}

export async function canViewFileRecord(db, { viewerId, viewerPerms, fileRow }) {
  if (!viewerId || !fileRow || fileRow.deleted_at) return false;
  if (fileRow.owner_kind === "expense" || fileRow.owner_kind === "expense-line") {
    const claim = (await db.query("SELECT * FROM expense_claims WHERE id = $1", [fileRow.owner_id])).rows[0];
    return canReadExpenseClaim(db, { viewerId, viewerPerms, claim });
  }
  if (fileRow.owner_kind === "employee-document") {
    if (fileRow.owner_id === viewerId) return true;
    if (!can(viewerPerms, "files:view-documents")) return false;
    return can(viewerPerms, "users:view") || BANK_OR_TAX.test(fileRow.doc_type ?? "");
  }
  if (fileRow.owner_kind === "profile-photo") {
    const owner = (await db.query("SELECT id, reporting_manager_id FROM users WHERE id = $1", [fileRow.owner_id])).rows[0];
    return isProfileViewer(viewerId, viewerPerms, owner);
  }
  if (fileRow.owner_kind === "scheduled-report") {
    if (!can(viewerPerms, "reports:view")) return false;
    const sched = (await db.query("SELECT owner_id, recipients FROM report_schedules WHERE id = $1", [fileRow.owner_id])).rows[0];
    if (!sched) return false;
    const recList = Array.isArray(sched.recipients) ? sched.recipients : [];
    return sched.owner_id === viewerId || recList.includes(viewerId);
  }
  if (fileRow.owner_kind === "petty-voucher") {
    const v = (
      await db.query(
        `SELECT v.recorded_by, f.custodian_id, f.active
         FROM petty_vouchers v
         JOIN petty_funds f ON f.id = v.fund_id
         WHERE v.id = $1`,
        [fileRow.owner_id]
      )
    ).rows[0];
    if (!v) return false;
    if (can(viewerPerms, "pettycash:view") || can(viewerPerms, "pettycash:manage")) return true;
    return Boolean(v.active) && (v.custodian_id === viewerId || v.recorded_by === viewerId);
  }
  return false;
}

async function resolveOwnerForWriteTx(tx, { actorId, actorPerms, ownerKind, ownerId, ownerSlot, docType = "", encryptionKey = null }) {
  const norm = normalizeOwnerKind(ownerKind);
  if (!norm) return fail("Invalid ownerKind.", "ownerKind");

  if (norm.ownerKind === "expense" || norm.ownerKind === "expense-line") {
    const target = parseExpenseOwnerTarget(norm.ownerKind, ownerId, ownerSlot);
    if (!target) return fail("Invalid expense ownerId.", "ownerId");
    const claim = (await tx.query("SELECT * FROM expense_claims WHERE id = $1 FOR UPDATE", [target.claimId])).rows[0];
    if (!claim) return fail("Owner record not found.", "ownerId", 404);

    if (target.lineNo !== null) {
      const line = (
        await tx.query("SELECT id FROM expense_lines WHERE claim_id = $1 AND line_no = $2", [claim.id, target.lineNo])
      ).rows[0];
      if (!line) return fail("Expense line not found.", "ownerSlot", 404);
    }

    if (claim.user_id !== actorId) {
      const canSee = await canReadExpenseClaim(tx, { viewerId: actorId, viewerPerms: actorPerms, claim });
      return fail(canSee ? "Only the claimant can modify this claim's receipt." : "Owner record not found.", "ownerId", canSee ? 403 : 404);
    }

    const history = Array.isArray(claim.history) ? claim.history : [];
    const decided = history.some((h) => !["applied", "skipped", "auto-approved"].includes(h?.decision));
    if (claim.status !== "pending" || decided) {
      return fail("This claim's file is locked after decisions or settlement.", "locked", 400, "locked");
    }

    return {
      ok: true,
      ownerKind: target.lineNo !== null ? "expense-line" : norm.ownerKind,
      ruleKind: norm.ruleKind,
      ownerId: claim.id,
      ownerSlot: target.lineNo !== null ? String(target.lineNo) : null,
      ownerUserId: claim.user_id,
      docType: "",
      claim,
    };
  }

  if (norm.ownerKind === "petty-voucher") {
    const vid = String(ownerId ?? "").trim();
    if (!vid) return fail("ownerId is required.", "ownerId");
    const vRow = (
      await tx.query(
        `SELECT v.*, f.custodian_id, f.active AS fund_active
         FROM petty_vouchers v
         JOIN petty_funds f ON f.id = v.fund_id
         WHERE v.id = $1 FOR UPDATE OF v`,
        [vid]
      )
    ).rows[0];
    if (!vRow) return fail("Owner record not found.", "ownerId", 404);
    const canSee =
      can(actorPerms, "pettycash:view") ||
      can(actorPerms, "pettycash:manage") ||
      (Boolean(vRow.fund_active) && (vRow.custodian_id === actorId || vRow.recorded_by === actorId));
    const canWrite =
      can(actorPerms, "pettycash:manage") ||
      (Boolean(vRow.fund_active) && (vRow.custodian_id === actorId || vRow.recorded_by === actorId));
    if (!canWrite) {
      return fail(canSee ? "Only the custodian or Finance can attach a receipt." : "Owner record not found.", "ownerId", canSee ? 403 : 404);
    }
    return {
      ok: true,
      ownerKind: norm.ownerKind,
      ruleKind: norm.ruleKind,
      ownerId: vRow.id,
      ownerSlot: null,
      ownerUserId: vRow.recorded_by,
      docType: "",
    };
  }

  // employee-document or profile-photo
  const userId = String(ownerId ?? "").trim();
  if (!userId) return fail("ownerId is required.", "ownerId");
  const target = (await tx.query("SELECT id, reporting_manager_id FROM users WHERE id = $1 FOR UPDATE", [userId])).rows[0];
  if (!target) return fail("Owner record not found.", "ownerId", 404);

  if (norm.ownerKind === "profile-photo") {
    const canWrite = target.id === actorId || can(actorPerms, "users:edit");
    if (!canWrite) {
      return fail("You don't have permission to update this person's photo.", "ownerId", 403);
    }
    return {
      ok: true,
      ownerKind: norm.ownerKind,
      ruleKind: norm.ruleKind,
      ownerId: target.id,
      ownerSlot: null,
      ownerUserId: target.id,
      docType: "",
    };
  }

  const canWrite = target.id === actorId || can(actorPerms, "files:manage-documents") || can(actorPerms, "users:edit");
  if (!canWrite) {
    return fail("You don't have permission to manage documents for this employee.", "ownerId", 403);
  }

  const slotStr = ownerSlot !== undefined && ownerSlot !== null && String(ownerSlot).trim() !== "" ? String(ownerSlot).trim() : null;
  let resolvedDocType = String(docType ?? "").trim().slice(0, 80);

  if (!resolvedDocType && slotStr !== null && encryptionKey) {
    const prof = (await tx.query("SELECT documents_enc FROM employee_profiles WHERE user_id = $1", [target.id])).rows[0];
    if (prof?.documents_enc) {
      try {
        const docs = JSON.parse(decryptSecret(prof.documents_enc, encryptionKey) ?? "[]");
        const idx = Number(slotStr);
        if (Array.isArray(docs) && Number.isInteger(idx) && docs[idx]?.type) {
          resolvedDocType = String(docs[idx].type).slice(0, 80);
        }
      } catch {
        // leave empty if unparseable
      }
    }
  }

  return {
    ok: true,
    ownerKind: norm.ownerKind,
    ruleKind: norm.ruleKind,
    ownerId: target.id,
    ownerSlot: slotStr,
    ownerUserId: target.id,
    docType: resolvedDocType,
  };
}

async function linkUploadedFileToOwnerTx(tx, { owner, fileRow, encryptionKey }) {
  if (owner.ownerKind === "expense" || owner.ownerKind === "expense-line") {
    const claim = owner.claim;
    const prev = claim.receipt_meta && typeof claim.receipt_meta === "object" ? claim.receipt_meta : null;
    const fileEntry = {
      fileId: fileRow.id,
      kind: "expense-payslip",
      name: fileRow.original_name,
      type: fileRow.type,
      mime: fileRow.mime,
      size: Number(fileRow.size),
      sha256: fileRow.sha256,
      ...(owner.ownerSlot ? { lineNo: Number(owner.ownerSlot) } : {}),
    };
    const nextFiles = [
      ...((Array.isArray(prev?.files) ? prev.files : prev?.fileId ? [prev] : []).filter(
        (f) => f && f.fileId !== fileRow.id && (!owner.ownerSlot || String(f.lineNo ?? "") !== String(owner.ownerSlot))
      )),
      fileEntry,
    ];
    const nextMeta = {
      ...fileEntry,
      files: nextFiles,
    };
    await tx.query(
      "UPDATE expense_claims SET receipt_meta = $1::jsonb, version = version + 1, updated_at = $2 WHERE id = $3",
      [JSON.stringify(nextMeta), fileRow.created_at, claim.id]
    );
    return;
  }

  if (owner.ownerKind === "employee-document") {
    await tx.query("INSERT INTO employee_profiles (user_id) VALUES ($1) ON CONFLICT (user_id) DO NOTHING", [owner.ownerId]);
    const prof = (await tx.query("SELECT documents_enc FROM employee_profiles WHERE user_id = $1 FOR UPDATE", [owner.ownerId])).rows[0];
    let docs = [];
    if (prof?.documents_enc) {
      try {
        const parsed = JSON.parse(decryptSecret(prof.documents_enc, encryptionKey) ?? "[]");
        if (Array.isArray(parsed)) docs = parsed;
      } catch {
        docs = [];
      }
    }
    const ref = {
      fileId: fileRow.id,
      sha256: fileRow.sha256,
      name: fileRow.original_name,
      mime: fileRow.mime,
      size: Number(fileRow.size),
    };
    const slotIdx = owner.ownerSlot !== null && /^\d+$/.test(owner.ownerSlot) ? Number(owner.ownerSlot) : null;
    if (slotIdx !== null && docs[slotIdx]) {
      docs[slotIdx] = { ...docs[slotIdx], ...ref };
    } else {
      docs.push({
        type: owner.docType || "Document",
        number: "",
        ...(owner.ownerSlot ? { slot: owner.ownerSlot } : {}),
        ...ref,
      });
    }
    const enc = encryptSecret(JSON.stringify(docs), encryptionKey);
    await tx.query(
      "UPDATE employee_profiles SET documents_enc = $1, version = version + 1, updated_at = $2 WHERE user_id = $3",
      [enc, fileRow.created_at, owner.ownerId]
    );
    return;
  }

  if (owner.ownerKind === "profile-photo") {
    await tx.query("INSERT INTO employee_profiles (user_id) VALUES ($1) ON CONFLICT (user_id) DO NOTHING", [owner.ownerId]);
    await tx.query(
      "UPDATE employee_profiles SET photo = $1, version = version + 1, updated_at = $2 WHERE user_id = $3",
      [fileRow.id, fileRow.created_at, owner.ownerId]
    );
    return;
  }

  if (owner.ownerKind === "petty-voucher") {
    const fileEntry = {
      fileId: fileRow.id,
      name: fileRow.original_name,
      type: fileRow.type,
      mime: fileRow.mime,
      size: Number(fileRow.size),
      sha256: fileRow.sha256,
    };
    await tx.query(
      `UPDATE petty_vouchers
       SET receipt = COALESCE(NULLIF(receipt, ''), $1),
           receipt_meta = $2::jsonb,
           version = version + 1,
           updated_at = $3
       WHERE id = $4`,
      [fileRow.original_name, JSON.stringify(fileEntry), fileRow.created_at, owner.ownerId]
    );
  }
}

async function unlinkDeletedFileFromOwnerTx(tx, { fileRow, nowIso, encryptionKey }) {
  if (fileRow.owner_kind === "expense" || fileRow.owner_kind === "expense-line") {
    const claim = (await tx.query("SELECT id, receipt_meta FROM expense_claims WHERE id = $1 FOR UPDATE", [fileRow.owner_id])).rows[0];
    if (!claim?.receipt_meta) return;
    const prev = claim.receipt_meta;
    const remaining = (Array.isArray(prev.files) ? prev.files : []).filter((f) => f?.fileId !== fileRow.id);
    const nextMeta = remaining.length > 0 ? { ...remaining[0], files: remaining } : null;
    await tx.query(
      "UPDATE expense_claims SET receipt_meta = $1::jsonb, version = version + 1, updated_at = $2 WHERE id = $3",
      [nextMeta ? JSON.stringify(nextMeta) : null, nowIso, claim.id]
    );
    return;
  }

  if (fileRow.owner_kind === "employee-document") {
    const prof = (await tx.query("SELECT documents_enc FROM employee_profiles WHERE user_id = $1 FOR UPDATE", [fileRow.owner_id])).rows[0];
    if (!prof?.documents_enc) return;
    let docs;
    try {
      docs = JSON.parse(decryptSecret(prof.documents_enc, encryptionKey) ?? "[]");
    } catch {
      return;
    }
    if (!Array.isArray(docs)) return;
    let changed = false;
    const nextDocs = docs
      .map((d) => {
        if (!d || d.fileId !== fileRow.id) return d;
        changed = true;
        if (!d.number) return null;
        const { fileId: _fid, sha256: _sha, name: _n, mime: _m, size: _s, ...rest } = d;
        return rest;
      })
      .filter(Boolean);
    if (!changed) return;
    const enc = encryptSecret(JSON.stringify(nextDocs), encryptionKey);
    await tx.query(
      "UPDATE employee_profiles SET documents_enc = $1, version = version + 1, updated_at = $2 WHERE user_id = $3",
      [enc, nowIso, fileRow.owner_id]
    );
    return;
  }

  if (fileRow.owner_kind === "profile-photo") {
    await tx.query(
      "UPDATE employee_profiles SET photo = '', version = version + 1, updated_at = $1 WHERE user_id = $2 AND photo = $3",
      [nowIso, fileRow.owner_id, fileRow.id]
    );
    return;
  }

  if (fileRow.owner_kind === "petty-voucher") {
    await tx.query(
      `UPDATE petty_vouchers
       SET receipt_meta = NULL,
           version = version + 1,
           updated_at = $1
       WHERE id = $2 AND receipt_meta->>'fileId' = $3`,
      [nowIso, fileRow.owner_id, fileRow.id]
    );
  }
}

export async function uploadFile(
  db,
  storage,
  {
    actorId,
    actorPerms,
    ownerKind,
    ownerId,
    ownerSlot = null,
    docType = "",
    originalName,
    bytes,
    now = Date.now(),
    encryptionKey = undefined,
    _afterBlobPut = null,
  }
) {
  const norm = normalizeOwnerKind(ownerKind);
  if (!norm) return fail("Invalid ownerKind.", "ownerKind");

  const checked = validateFileBytes(norm.ruleKind, originalName, bytes);
  if (!checked.ok) return checked;

  const resolvedKey = resolveEncryptionKey(encryptionKey);
  const nowIso = new Date(now).toISOString();

  // Single transaction: verify owner, insert+lock blob row in file_blobs, insert files row, update owner & audit.
  return db.transaction(async (tx) => {
    const owner = await resolveOwnerForWriteTx(tx, {
      actorId,
      actorPerms,
      ownerKind,
      ownerId,
      ownerSlot,
      docType,
      encryptionKey: resolvedKey,
    });
    if (!owner.ok) return owner;

    await storage.put(checked.sha256, bytes, { tx, nowIso, mime: checked.mime, size: checked.size });
    if (typeof _afterBlobPut === "function") {
      await _afterBlobPut(tx);
    }

    const seq = (await tx.query("SELECT nextval('files_seq') AS n")).rows[0].n;
    const id = `FL-${seq}`;

    await tx.query(
      `INSERT INTO files
         (id, sha256, size, type, mime, original_name, owner_kind, owner_id, owner_slot, doc_type, uploaded_by, created_at, version)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, 1)`,
      [
        id,
        checked.sha256,
        checked.size,
        checked.type,
        checked.mime,
        checked.name,
        owner.ownerKind,
        owner.ownerId,
        owner.ownerSlot,
        owner.docType,
        actorId,
        nowIso,
      ]
    );

    const saved = (await tx.query("SELECT * FROM files WHERE id = $1", [id])).rows[0];
    await linkUploadedFileToOwnerTx(tx, { owner, fileRow: saved, encryptionKey: resolvedKey });

    await writeAudit(tx, {
      actorId,
      userId: owner.ownerUserId,
      kind: "file-uploaded",
      detail: `${id} (${owner.ownerKind}:${owner.ownerId}, ${checked.name}, ${checked.size} bytes)`,
      meta: {
        fileId: id,
        sha256: checked.sha256,
        size: checked.size,
        type: checked.type,
        mime: checked.mime,
        ownerKind: owner.ownerKind,
        ownerId: owner.ownerId,
        ownerSlot: owner.ownerSlot,
      },
      now,
    });

    return { ok: true, record: formatFileRow(saved) };
  });
}

// Parses a multipart/form-data HTTP request with busboy, enforcing byte limits while streaming chunks.
export function parseMultipartUpload(req, { maxBytes = MAX_FILE_BYTES } = {}) {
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
      bb = Busboy({
        headers: req.headers,
        limits: { files: 2, fields: 20, fileSize: maxBytes },
      });
    } catch {
      resolve(fail("Invalid multipart request headers.", "file", 400));
      return;
    }

    bb.on("field", (name, value) => {
      if (typeof name === "string") fields[name] = value;
    });

    bb.on("file", (fieldname, stream, info) => {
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
        fileError = fileError ?? fail("File upload stream failed.", "file", 400);
      });

      stream.on("end", () => {
        if (hitLimit) {
          fileError = fileError ?? fail(`File exceeds the ${maxBytes / MB} MB limit.`, "file", 400, "too-big");
          return;
        }
        fileInfo = {
          fieldname,
          originalName: info?.filename ?? "",
          bytes: Buffer.concat(chunks),
        };
      });
    });

    bb.on("error", () => {
      resolve(fail("Malformed multipart upload body.", "file", 400));
    });

    bb.on("close", () => {
      if (fileError) {
        resolve(fileError);
        return;
      }
      if (!fileInfo) {
        resolve(fail("No file part found in multipart upload.", "file", 400));
        return;
      }
      resolve({
        ok: true,
        fields,
        originalName: fields.name || fileInfo.originalName,
        bytes: fileInfo.bytes,
      });
    });

    req.pipe(bb);
  });
}

export async function listOwnerFiles(db, { viewerId, viewerPerms, ownerKind, ownerId }) {
  const norm = normalizeOwnerKind(ownerKind);
  if (!norm) return fail("Invalid ownerKind.", "ownerKind");
  const cleanId = String(ownerId ?? "").trim();
  if (!cleanId) return fail("ownerId is required.", "ownerId");

  const kinds = norm.ownerKind === "expense" ? ["expense", "expense-line"] : [norm.ownerKind];
  const rows = (
    await db.query(
      `SELECT * FROM files
       WHERE deleted_at IS NULL AND owner_kind = ANY($1) AND owner_id = $2
       ORDER BY created_at DESC, id DESC`,
      [kinds, cleanId]
    )
  ).rows;

  const visible = [];
  for (const r of rows) {
    if (await canViewFileRecord(db, { viewerId, viewerPerms, fileRow: r })) {
      visible.push(formatFileRow(r));
    }
  }
  return { ok: true, record: { files: visible } };
}

export async function openFileForDownload(db, storage, { viewerId, viewerPerms, fileId, now = Date.now() }) {
  const row = (await db.query("SELECT * FROM files WHERE id = $1 AND deleted_at IS NULL", [fileId])).rows[0];
  if (!row) return fail("Not found.", null, 404);
  if (!(await canViewFileRecord(db, { viewerId, viewerPerms, fileRow: row }))) {
    return fail("Not found.", null, 404);
  }

  const stream = await storage.getStream(row.sha256);
  if (!stream) return fail("File bytes not found.", null, 404);

  if (row.owner_kind !== "profile-photo") {
    const ownerUserId =
      row.owner_kind === "expense" || row.owner_kind === "expense-line"
        ? (await db.query("SELECT user_id FROM expense_claims WHERE id = $1", [row.owner_id])).rows[0]?.user_id ?? null
        : row.owner_id;
    await writeAudit(db, {
      actorId: viewerId,
      userId: ownerUserId,
      kind: "file-downloaded",
      detail: `${row.id} (${row.owner_kind}:${row.owner_id}, ${row.original_name})`,
      meta: { fileId: row.id, ownerKind: row.owner_kind, ownerId: row.owner_id },
      now,
    });
  }

  return { ok: true, meta: formatFileRow(row), stream };
}

export async function softDeleteFile(db, { actorId, actorPerms, fileId, now = Date.now(), encryptionKey = undefined }) {
  const resolvedKey = resolveEncryptionKey(encryptionKey);
  const nowIso = new Date(now).toISOString();

  return db.transaction(async (tx) => {
    const row = (await tx.query("SELECT * FROM files WHERE id = $1 FOR UPDATE", [fileId])).rows[0];
    if (!row || row.deleted_at) return fail("Not found.", null, 404);

    // Non-viewers get 404 (Step 4 privacy rule).
    if (!(await canViewFileRecord(tx, { viewerId: actorId, viewerPerms: actorPerms, fileRow: row }))) {
      return fail("Not found.", null, 404);
    }

    if (row.owner_kind === "scheduled-report") {
      return fail("Generated report files cannot be deleted directly.", "fileId", 403);
    }

    const writeCheck = await resolveOwnerForWriteTx(tx, {
      actorId,
      actorPerms,
      ownerKind: row.owner_kind,
      ownerId: row.owner_id,
      ownerSlot: row.owner_slot,
      docType: row.doc_type,
      encryptionKey: resolvedKey,
    });
    if (!writeCheck.ok) return writeCheck;
    const writeOwnerUserId = writeCheck.ownerUserId;

    await tx.query(
      "UPDATE files SET deleted_at = $1, deleted_by = $2, version = version + 1 WHERE id = $3",
      [nowIso, actorId, row.id]
    );
    await unlinkDeletedFileFromOwnerTx(tx, { fileRow: row, nowIso, encryptionKey: resolvedKey });

    await writeAudit(tx, {
      actorId,
      userId: writeOwnerUserId,
      kind: "file-deleted",
      detail: `${row.id} (${row.owner_kind}:${row.owner_id}, ${row.original_name})`,
      meta: { fileId: row.id, sha256: row.sha256, ownerKind: row.owner_kind, ownerId: row.owner_id },
      now,
    });

    const updated = (await tx.query("SELECT * FROM files WHERE id = $1", [row.id])).rows[0];
    return { ok: true, record: formatFileRow(updated) };
  });
}

// Internal server helper storing generated scheduled report exports as Step 11 files in file_blobs + files.
export async function storeGeneratedReportFile(
  db,
  storage,
  { scheduleId, ownerId, format, originalName, bytes, now = Date.now() }
) {
  const buf = Buffer.isBuffer(bytes) ? bytes : Buffer.from(bytes ?? []);
  if (buf.length === 0 || buf.length > MAX_FILE_BYTES) {
    throw new Error("Generated report exceeds file size bounds.");
  }
  const type = format === "xlsx" ? "xlsx" : "csv";
  const mime =
    format === "xlsx"
      ? "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
      : "text/csv";
  const sha256 = crypto.createHash("sha256").update(buf).digest("hex");
  const nowIso = new Date(now).toISOString();
  const cleanName = sanitizeFileName(originalName, type);

  return db.transaction(async (tx) => {
    await storage.put(sha256, buf, { tx, nowIso, mime, size: buf.length });
    const seq = (await tx.query("SELECT nextval('files_seq') AS n")).rows[0].n;
    const id = `FL-${seq}`;
    await tx.query(
      `INSERT INTO files
         (id, sha256, size, type, mime, original_name, owner_kind, owner_id, owner_slot, doc_type, uploaded_by, created_at, version)
       VALUES ($1, $2, $3, $4, $5, $6, 'scheduled-report', $7, NULL, '', $8, $9, 1)`,
      [id, sha256, buf.length, type, mime, cleanName, scheduleId, ownerId, nowIso]
    );
    const saved = (await tx.query("SELECT * FROM files WHERE id = $1", [id])).rows[0];
    return formatFileRow(saved);
  });
}

// Garbage collector: deletes stored blobs in one transaction ONLY when zero live (deleted_at IS NULL) rows reference that sha256.
export async function cleanupUnreferencedFiles(db, storage, { actorId = null, now = Date.now() } = {}) {
  if (typeof storage.cleanupUnreferenced === "function") {
    return db.transaction(async (tx) => {
      const removed = await storage.cleanupUnreferenced({ tx });
      const keptCount = Number((await tx.query("SELECT COUNT(*)::int AS c FROM file_blobs")).rows[0]?.c ?? 0);
      if (removed.length > 0) {
        await writeAudit(tx, {
          actorId,
          userId: null,
          kind: "files-cleanup",
          detail: `Purged ${removed.length} unreferenced blob(s)`,
          meta: { removedCount: removed.length, removed },
          now,
        });
      }
      return { ok: true, record: { removed, keptCount } };
    });
  }

  const storedKeys = await storage.listKeys();
  const softDeletedKeys = (
    await db.query("SELECT DISTINCT sha256 FROM files WHERE deleted_at IS NOT NULL AND sha256 IS NOT NULL")
  ).rows.map((r) => r.sha256);
  const candidates = [...new Set([...storedKeys, ...softDeletedKeys])];

  const removed = [];
  const kept = [];
  for (const sha256 of candidates) {
    const live = (await db.query("SELECT 1 FROM files WHERE sha256 = $1 AND deleted_at IS NULL LIMIT 1", [sha256])).rows[0];
    if (live) {
      kept.push(sha256);
      continue;
    }
    const existed = await storage.delete(sha256);
    if (existed) removed.push(sha256);
  }

  if (removed.length > 0) {
    await writeAudit(db, {
      actorId,
      userId: null,
      kind: "files-cleanup",
      detail: `Purged ${removed.length} unreferenced blob(s)`,
      meta: { removedCount: removed.length, removed },
      now,
    });
  }

  return { ok: true, record: { removed, keptCount: kept.length } };
}