import crypto from "node:crypto";
import { writeAudit } from "./audit.js";
import { budgetFlagFor } from "./budgets.js";
import {
  approverFor,
  decidesRoute,
  recordEscalatedDecision,
  routeFor,
} from "./approvers.js";
import { getEmploymentState } from "./employees.js";
import { dayNo, officeNow } from "./geo.js";
import { can } from "./rbac.js";

export const EXPENSE_CATEGORIES = Object.freeze({
  travel: { label: "Travel", limitPaise: 20_000_000 },
  meals: { label: "Meals", limitPaise: 2_500_000 },
  fuel: { label: "Fuel", limitPaise: 2_500_000 },
  software: { label: "Software", limitPaise: 10_000_000 },
  other: { label: "Other", limitPaise: 5_000_000 },
});
export const CATEGORY_KEYS = Object.keys(EXPENSE_CATEGORIES);
export const EXPENSE_STAGES = ["manager", "finance", "admin"];

export const EXPENSE_POLICY = Object.freeze({
  adminAbovePaise: 5_000_000, // strictly > ₹50,000 needs Admin approval
  receiptAbovePaise: 50_000, // strictly > ₹500 expects receipt
  claimWithinDays: 30,
  maxLines: 50,
  maxReceiptBytes: 5 * 1024 * 1024, // 5 MB (matches file-rules.js)
});

const ALLOWED_MIME_TO_TYPE = {
  "application/pdf": "pdf",
  "image/jpeg": "jpg",
  "image/png": "png",
};
const EXT_TO_TYPE = { pdf: "pdf", jpg: "jpg", jpeg: "jpg", png: "png" };
const RISKY_INNER_EXT = new Set([
  "pdf", "jpg", "jpeg", "png", "gif", "svg", "html", "htm", "xhtml", "xml",
  "js", "mjs", "php", "asp", "aspx", "jsp", "exe", "dll", "bat", "cmd",
  "com", "scr", "msi", "ps1", "vbs", "sh", "jar", "py", "zip", "rar", "7z",
  "doc", "docx", "xls", "xlsx", "hta", "lnk",
]);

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
    return fail("This expense claim was changed by someone else. Refresh and try again.", "version", 409, "stale-version");
  }
  return null;
}

// Parses money into exact integer paise without floating-point accumulation errors.
export function parseAmountPaise(input) {
  if (input === null || input === undefined || input === "") return null;
  if (typeof input === "number") {
    if (!Number.isFinite(input) || input <= 0) return null;
    const str = input.toString();
    if (/e/i.test(str)) return null;
    return parseRupeesString(str);
  }
  if (typeof input === "string") {
    return parseRupeesString(input.trim());
  }
  return null;
}

function parseRupeesString(s) {
  const m = /^(\d+)(?:\.(\d+))?$/.exec(s);
  if (!m) return null;
  const whole = Number(m[1]);
  const fracRaw = m[2] ?? "";
  if (fracRaw.length > 2) return null;
  const paisePart = Number(fracRaw.padEnd(2, "0"));
  const total = whole * 100 + paisePart;
  return Number.isSafeInteger(total) && total > 0 ? total : null;
}

function sanitizeReceiptName(name) {
  let s = String(name ?? "").normalize("NFC").split(/[\\/]/).pop() ?? "";
  // eslint-disable-next-line no-control-regex
  s = s.replace(/[\u0000-\u001f\u007f-\u009f]/g, "");
  s = s.replace(/[<>:"|?*]/g, "_").replace(/\s+/g, " ").replace(/^[\s.]+|[\s.]+$/g, "");
  return s.slice(0, 120);
}

function sniffBytesType(buf) {
  if (!buf || buf.length === 0) return null;
  if (buf[0] === 0x25 && buf[1] === 0x50 && buf[2] === 0x44 && buf[3] === 0x46 && buf[4] === 0x2d) return "pdf";
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "jpg";
  if (buf.length >= 8 && buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47 &&
      buf[4] === 0x0d && buf[5] === 0x0a && buf[6] === 0x1a && buf[7] === 0x0a) return "png";
  return null;
}

export function validateReceiptInput(receipt) {
  if (receipt === null || receipt === undefined) return { ok: true, meta: null };
  if (typeof receipt !== "object" || Array.isArray(receipt)) {
    return fail("Invalid receipt metadata.", "receipt");
  }
  const cleanName = sanitizeReceiptName(receipt.name);
  if (!cleanName) return fail("Receipt file name is required.", "receipt");
  const extMatch = /\.([A-Za-z0-9]{1,10})$/.exec(cleanName);
  const ext = extMatch ? extMatch[1].toLowerCase() : "";
  const extType = EXT_TO_TYPE[ext];
  if (!extType) return fail("Receipts must be PDF, JPG, or PNG.", "receipt");

  const innerParts = cleanName.slice(0, -(ext.length + 1)).split(".").slice(1).map((x) => x.toLowerCase());
  if (innerParts.some((p) => RISKY_INNER_EXT.has(p))) {
    return fail("Receipt filename cannot contain multiple extensions.", "receipt");
  }

  let size = Number(receipt.size);
  let sha256 = typeof receipt.sha256 === "string" ? receipt.sha256.trim().toLowerCase() : "";
  let mime = String(receipt.mime ?? "").trim().toLowerCase();

  if (receipt.contentBase64 !== undefined) {
    const buf = Buffer.from(String(receipt.contentBase64), "base64");
    if (buf.length === 0) return fail("Receipt file cannot be empty (0 bytes).", "receipt");
    if (buf.length > EXPENSE_POLICY.maxReceiptBytes) {
      return fail("Receipt exceeds the 5 MB size limit.", "receipt");
    }
    const sniffed = sniffBytesType(buf);
    if (!sniffed) return fail("Only valid PDF, JPG, or PNG receipts are allowed.", "receipt");
    if (sniffed !== extType) return fail("Receipt content does not match filename extension.", "receipt");
    if (sniffed === "pdf" && /\/(JavaScript|JS|Launch|EmbeddedFile|RichMedia|XFA)\b/.test(buf.toString("latin1"))) {
      return fail("PDF contains disallowed active content.", "receipt");
    }
    size = buf.length;
    sha256 = crypto.createHash("sha256").update(buf).digest("hex");
    mime = Object.entries(ALLOWED_MIME_TO_TYPE).find(([, t]) => t === sniffed)?.[0] ?? mime;
  } else {
    if (!Number.isInteger(size) || size <= 0 || size > EXPENSE_POLICY.maxReceiptBytes) {
      return fail("Receipt size must be between 1 byte and 5 MB.", "receipt");
    }
    if (!ALLOWED_MIME_TO_TYPE[mime] || ALLOWED_MIME_TO_TYPE[mime] !== extType) {
      return fail("Receipt MIME type must match PDF, JPG, or PNG.", "receipt");
    }
    if (!/^[0-9a-f]{64}$/.test(sha256)) {
      return fail("Receipt sha256 must be a 64-character hex digest.", "receipt");
    }
  }

  return {
    ok: true,
    meta: {
      ...(typeof receipt.fileId === "string" && receipt.fileId.trim() ? { fileId: receipt.fileId.trim() } : {}),
      kind: "expense-payslip",
      name: cleanName,
      type: extType,
      mime,
      size,
      sha256,
    },
  };
}

export function chainForPaise(totalPaise) {
  return totalPaise > EXPENSE_POLICY.adminAbovePaise ? [...EXPENSE_STAGES] : EXPENSE_STAGES.slice(0, 2);
}

function nextChainStage(chain, afterStage, isHeld) {
  const from = afterStage === null ? -1 : EXPENSE_STAGES.indexOf(afterStage);
  const skipped = [];
  for (const s of chain.filter((x) => EXPENSE_STAGES.indexOf(x) > from)) {
    if (isHeld(s)) return { stage: s, skipped };
    skipped.push(s);
  }
  return { stage: null, skipped };
}

function firstChainStage(chain, isHeld) {
  const { stage, skipped } = nextChainStage(chain, null, isHeld);
  if (stage !== null) return { stage, skipped };
  return { stage: isHeld("admin") ? "admin" : null, skipped };
}

async function resolveActiveManagerId(tx, userRow) {
  if (!userRow?.reporting_manager_id || userRow.reporting_manager_id === userRow.id) return null;
  const mgr = (await tx.query("SELECT id, status FROM users WHERE id = $1", [userRow.reporting_manager_id])).rows[0];
  return mgr && mgr.status !== "inactive" ? mgr.id : null;
}

async function computeStageHolders(tx, { claimantId, managerId }) {
  const users = (
    await tx.query(
      `SELECT u.id, u.role, u.status, rp.permission_id
       FROM users u
       LEFT JOIN role_permissions rp ON rp.role_key = u.role AND rp.permission_id IN ('expenses:approve', 'expenses:pay')
       WHERE u.status <> 'inactive'`
    )
  ).rows;

  const byUser = new Map();
  for (const r of users) {
    let entry = byUser.get(r.id);
    if (!entry) {
      entry = { id: r.id, role: r.role, perms: new Set() };
      byUser.set(r.id, entry);
    }
    if (r.permission_id) entry.perms.add(r.permission_id);
  }

  const activeUsers = [...byUser.values()];
  const mgr = managerId ? byUser.get(managerId) : null;
  const financeHolders = activeUsers.filter((u) => u.id !== claimantId && u.role === "fin" && u.perms.has("expenses:approve")).map((u) => u.id);
  const adminHolders = activeUsers.filter((u) => u.id !== claimantId && u.role === "admin" && u.perms.has("expenses:approve")).map((u) => u.id);
  const payHolders = activeUsers.filter((u) => u.id !== claimantId && u.perms.has("expenses:pay")).map((u) => u.id);

  return {
    isHeld: (stage) => {
      if (stage === "manager") return Boolean(mgr && mgr.id !== claimantId);
      if (stage === "finance") return financeHolders.length > 0;
      if (stage === "admin") return adminHolders.length > 0;
      return false;
    },
    managerActive: Boolean(mgr && mgr.id !== claimantId),
    financeHolders,
    adminHolders,
    payHolders,
  };
}

function formatClaim(row, lines = [], approvals = [], payment = null) {
  return {
    id: row.id,
    userId: row.user_id,
    category: row.category,
    date: row.spend_date,
    reason: row.reason,
    totalPaise: Number(row.total_paise),
    lineCount: Number(row.line_count),
    receipt: row.receipt_meta ?? null,
    advisories: row.advisories ?? [],
    status: row.status,
    stage: row.stage,
    managerId: row.manager_id ?? null,
    appliedOn: row.applied_on,
    parentClaimId: row.parent_claim_id ?? null,
    history: row.history ?? [],
    version: Number(row.version),
    lines: lines.map((l) => ({
      lineNo: Number(l.line_no),
      category: l.category,
      description: l.description,
      date: l.spend_date,
      amountPaise: Number(l.amount_paise),
    })),
    approvals: approvals.map((a) => ({
      stage: a.stage,
      decision: a.decision,
      actorId: a.actor_id ?? null,
      note: a.note ?? "",
      decidedAt: new Date(a.decided_at).toISOString(),
    })),
    payment: payment
      ? {
          id: Number(payment.id),
          claimId: payment.claim_id,
          paidBy: payment.paid_by,
          amountPaise: Number(payment.amount_paise),
          reference: payment.reference ?? "",
          note: payment.note ?? "",
          paidAt: new Date(payment.paid_at).toISOString(),
        }
      : null,
  };
}

async function loadFormattedClaim(dbOrTx, claimId) {
  const row = (await dbOrTx.query("SELECT * FROM expense_claims WHERE id = $1", [claimId])).rows[0];
  if (!row) return null;
  const lines = (await dbOrTx.query("SELECT * FROM expense_lines WHERE claim_id = $1 ORDER BY line_no ASC", [claimId])).rows;
  const approvals = (await dbOrTx.query("SELECT * FROM expense_approvals WHERE claim_id = $1 ORDER BY id ASC", [claimId])).rows;
  const payment = (await dbOrTx.query("SELECT * FROM expense_payments WHERE claim_id = $1", [claimId])).rows[0] ?? null;
  const formatted = formatClaim(row, lines, approvals, payment);
  const budgetFlag = ["approved", "paid"].includes(row.status)
    ? await budgetFlagFor(dbOrTx, "claim", row.id, row.spend_date.slice(0, 7))
    : null;
  formatted.overBudget = Boolean(budgetFlag);
  formatted.budgetFlag = budgetFlag;
  return formatted;
}

async function parseAndValidateLines(tx, userId, rawLines, fallbackCategory, fallbackDate, fallbackReason, fallbackAmount, today) {
  let items = rawLines;
  if (!Array.isArray(items) || items.length === 0) {
    if (fallbackAmount !== undefined) {
      items = [{ category: fallbackCategory, date: fallbackDate, description: fallbackReason, amountPaise: fallbackAmount }];
    } else {
      return fail("Add at least one expense line.", "lines");
    }
  }
  if (items.length > EXPENSE_POLICY.maxLines) {
    return fail(`At most ${EXPENSE_POLICY.maxLines} lines per claim.`, "lines");
  }

  const parsedLines = [];
  const categoryTotals = new Map();
  let totalPaise = 0;

  for (let i = 0; i < items.length; i += 1) {
    const item = items[i] ?? {};
    const cat = String(item.category ?? fallbackCategory ?? "").trim();
    if (!Object.hasOwn(EXPENSE_CATEGORIES, cat)) {
      return fail(`Line ${i + 1}: choose a valid category.`, "category");
    }
    const desc = String(item.description ?? item.reason ?? fallbackReason ?? "").trim();
    if (!desc) return fail(`Line ${i + 1}: description is required.`, "lines");

    const spendDate = String(item.date ?? fallbackDate ?? "").trim();
    if (dayNo(spendDate) === null) return fail(`Line ${i + 1}: pick a valid date (YYYY-MM-DD).`, "date");
    const age = dayNo(today) - dayNo(spendDate);
    if (age < 0) return fail(`Line ${i + 1}: date cannot be in the future.`, "date");
    if (age > EXPENSE_POLICY.claimWithinDays) {
      return fail(`Line ${i + 1}: claims must be sent within ${EXPENSE_POLICY.claimWithinDays} days of spending.`, "date");
    }

    const empState = await getEmploymentState(tx, userId, spendDate);
    if (empState !== "during") {
      return fail(
        empState === "before"
          ? "Expense dates cannot be before your joining date."
          : "Expense dates cannot be after your leaving date.",
        "date"
      );
    }

    let paise = null;
    if (item.amountPaise !== undefined && item.amountPaise !== null) {
      paise = Number.isSafeInteger(item.amountPaise) && item.amountPaise > 0 ? item.amountPaise : null;
    } else if (item.amountRupees !== undefined) {
      paise = parseAmountPaise(item.amountRupees);
    } else if (item.amount !== undefined) {
      paise = parseAmountPaise(item.amount);
    }
    if (!paise) {
      return fail(`Line ${i + 1}: enter a valid positive amount (up to 2 decimal places).`, "lines");
    }

    totalPaise += paise;
    categoryTotals.set(cat, (categoryTotals.get(cat) ?? 0) + paise);
    parsedLines.push({ lineNo: i + 1, category: cat, description: desc, date: spendDate, amountPaise: paise });
  }

  for (const [cat, catSum] of categoryTotals.entries()) {
    const cap = EXPENSE_CATEGORIES[cat].limitPaise;
    if (catSum > cap) {
      return fail(
        `${EXPENSE_CATEGORIES[cat].label} claims are limited to ₹${Math.floor(cap / 100)} per claim.`,
        "lines"
      );
    }
  }

  return { ok: true, parsedLines, totalPaise };
}

export async function submitExpenseTx(
  tx,
  { userId, category, date, reason = "", receipt = null, lines = null, amountPaise = undefined, parentClaimId = null, now = Date.now() }
) {
  const cleanReason = String(reason ?? "").trim();
  if (!cleanReason) return fail("Reason is required.", "reason");
  const recCheck = validateReceiptInput(receipt);
  if (!recCheck.ok) return recCheck;

  const today = officeNow(now).date;
  const nowIso = new Date(now).toISOString();

  const user = (await tx.query("SELECT * FROM users WHERE id = $1 FOR UPDATE", [userId])).rows[0];
  if (!user) return fail(`No employee with id ${userId}.`, null, 404);
  if (user.status === "inactive") return fail(`${user.name} is inactive and can't send expense claims.`, null, 403);

  const linesRes = await parseAndValidateLines(tx, userId, lines, category, date, cleanReason, amountPaise, today);
  if (!linesRes.ok) return linesRes;

    const { parsedLines, totalPaise } = linesRes;
    const primaryCat = category && Object.hasOwn(EXPENSE_CATEGORIES, category) ? category : parsedLines[0].category;
    const primaryDate = date && dayNo(date) !== null ? date : parsedLines[0].date;

    const advisories = [];
    if (totalPaise > EXPENSE_POLICY.receiptAbovePaise && !recCheck.meta) {
      advisories.push({
        code: "receipt",
        message: `Claims above ₹${EXPENSE_POLICY.receiptAbovePaise / 100} need a receipt. Without one, this claim may be rejected.`,
      });
    }

    const managerId = await resolveActiveManagerId(tx, user);
    const route = await approverFor(tx, user.id, "expenses", today);
    const chain = chainForPaise(totalPaise);
    const holders = await computeStageHolders(tx, { claimantId: user.id, managerId: route.approverId });

    const history = [{ stage: chain[0], byUserId: user.id, decision: "applied", at: nowIso, note: "" }];
    const approvalsToInsert = [];
    let status = "pending";
    let stage;

    if (user.role === "admin") {
      for (const s of chain) {
        history.push({ stage: s, byUserId: user.id, decision: "auto-approved", at: nowIso, note: "Auto-approved (Admin)" });
        approvalsToInsert.push({ stage: s, decision: "auto-approved", actorId: user.id, note: "Auto-approved (Admin)" });
      }
      status = "approved";
      stage = "payment";
    } else {
      const first = firstChainStage(chain, holders.isHeld);
      if (!first.stage) return fail("Nobody can approve this claim at the moment. Ask an Admin.");
      for (const s of first.skipped) {
        const note = s === "manager" ? "No manager on file" : `Nobody else can decide the ${s} stage`;
        history.push({ stage: s, byUserId: null, decision: "skipped", at: nowIso, note });
        approvalsToInsert.push({ stage: s, decision: "skipped", actorId: null, note });
      }
      stage = first.stage;
    }

    const seq = (await tx.query("SELECT nextval('expense_claims_seq') AS n")).rows[0].n;
    const id = `EXP-${seq}`;

    await tx.query(
      `INSERT INTO expense_claims
         (id, user_id, category, spend_date, reason, total_paise, line_count, receipt_meta, advisories,
          status, stage, manager_id, applied_on, parent_claim_id, history, version, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8::jsonb, $9::jsonb,
               $10, $11, $12, $13, $14, $15::jsonb, 1, $16, $16)`,
      [
        id,
        user.id,
        primaryCat,
        primaryDate,
        cleanReason,
        totalPaise,
        parsedLines.length,
        recCheck.meta ? JSON.stringify(recCheck.meta) : null,
        JSON.stringify(advisories),
        status,
        stage,
        managerId,
        today,
        parentClaimId,
        JSON.stringify(history),
        nowIso,
      ]
    );

    for (const ln of parsedLines) {
      await tx.query(
        `INSERT INTO expense_lines (claim_id, line_no, category, description, spend_date, amount_paise)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [id, ln.lineNo, ln.category, ln.description, ln.date, ln.amountPaise]
      );
    }

    for (const ap of approvalsToInsert) {
      await tx.query(
        `INSERT INTO expense_approvals (claim_id, stage, decision, actor_id, note, decided_at)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [id, ap.stage, ap.decision, ap.actorId, ap.note, nowIso]
      );
    }

    await writeAudit(tx, {
      actorId: user.id,
      userId: user.id,
      kind: parentClaimId ? "expense-resubmitted" : "expense-submitted",
      detail: `${id}: ${primaryCat} total=${totalPaise} paise (${parsedLines.length} lines)`,
      meta: { claimId: id, totalPaise, category: primaryCat, parentClaimId },
      now,
    });

  return { ok: true, record: await loadFormattedClaim(tx, id) };
}

export async function submitExpense(db, params) {
  return db.transaction((tx) => submitExpenseTx(tx, params));
}

export async function resubmitExpense(
  db,
  { actorId, claimId, expectedVersion = undefined, fields = {}, now = Date.now() }
) {
  return db.transaction(async (tx) => {
    const oldClaim = (await tx.query("SELECT * FROM expense_claims WHERE id = $1 FOR UPDATE", [claimId])).rows[0];
    if (!oldClaim) return fail(`No expense claim ${claimId}.`, null, 404);
    if (oldClaim.user_id !== actorId) return fail("Not found.", null, 404);
    const vErr = checkVersion(expectedVersion, oldClaim.version);
    if (vErr) return vErr;
    if (oldClaim.status !== "rejected") {
      return fail("Only a rejected claim can be resubmitted.", "status");
    }
    return undefined;
  }).then(async (preErr) => {
    if (preErr) return preErr;
    return submitExpense(db, {
      userId: actorId,
      category: fields.category,
      date: fields.date,
      reason: fields.reason ?? "",
      receipt: fields.receipt ?? null,
      lines: fields.lines ?? null,
      amountPaise: fields.amountPaise,
      parentClaimId: claimId,
      now,
    });
  });
}

export async function decideExpense(
  db,
  { actorId, actorRole, actorPerms, claimId, decision, note = "", expectedVersion = undefined, now = Date.now() }
) {
  if (decision !== "approve" && decision !== "reject") {
    return fail('Decision must be "approve" or "reject".', "decision");
  }
  const cleanNote = String(note ?? "").trim();
  if (cleanNote.length > 200) return fail("Keep the note to 200 characters.", "note");
  const today = officeNow(now).date;
  const nowIso = new Date(now).toISOString();

  return db.transaction(async (tx) => {
    const claim = (await tx.query("SELECT * FROM expense_claims WHERE id = $1 FOR UPDATE", [claimId])).rows[0];
    if (!claim) return fail(`No expense claim ${claimId}.`, null, 404);
    if (claim.user_id === actorId) return fail("You can't decide your own expense claim.", null, 403);

    const route = await routeFor(tx, { userId: claim.user_id, kind: "expenses", sentOn: claim.applied_on }, today);
    const currentMgrId = route.approverId;
    const hasApprove = can(actorPerms, "expenses:approve");
    const isResolvedMgr = decidesRoute(route, actorId);
    const alreadyMgrApproved = (claim.history ?? []).some(
      (h) => h.stage === "manager" && h.byUserId === actorId && h.decision === "approved"
    );

    if (!hasApprove && !isResolvedMgr && !alreadyMgrApproved) {
      return fail("You don't have permission to decide this claim.", null, 403);
    }

    const vErr = checkVersion(expectedVersion, claim.version);
    if (vErr) return vErr;

    // Idempotency for already-decided claim when matching version matches current state.
    if (claim.status !== "pending") {
      if (claim.status === "approved" || claim.status === "paid" || claim.status === "rejected" || decision === "approve") {
        return { ok: true, record: await loadFormattedClaim(tx, claim.id) };
      }
      return fail(`This claim is already ${claim.status}.`);
    }

    // Check stage authority while pending (MG1 live route):
    const mgrCanDecide = currentMgrId !== null;
    if (claim.stage === "manager") {
      if (mgrCanDecide && !isResolvedMgr) {
        return fail("Only the claimant's resolved approver can decide the manager stage right now.", null, 403);
      }
      if (!mgrCanDecide && !(actorRole === "fin" && hasApprove)) {
        return fail("Only Finance can decide this claim now: nobody is on the manager route.", null, 403);
      }
    } else if (claim.stage === "finance") {
      if (decision === "approve" && alreadyMgrApproved && !(actorRole === "fin" && hasApprove)) {
        return { ok: true, record: await loadFormattedClaim(tx, claim.id) };
      }
      if (!(actorRole === "fin" && hasApprove)) {
        return fail("Only Finance can decide this claim at the Finance stage.", null, 403);
      }
    } else if (claim.stage === "admin") {
      if (!(actorRole === "admin" && hasApprove)) {
        return fail("Only an Admin can decide this claim at the Admin stage.", null, 403);
      }
    }

    if (decision === "reject" && !cleanNote) {
      return fail("Add a note saying why the claim is rejected.", "note");
    }

    const entry = {
      stage: claim.stage,
      byUserId: actorId,
      decision: decision === "approve" ? "approved" : "rejected",
      at: nowIso,
      note: cleanNote,
    };

    await tx.query(
      `INSERT INTO expense_approvals (claim_id, stage, decision, actor_id, note, decided_at)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [claim.id, claim.stage, entry.decision, actorId, cleanNote, nowIso]
    );

    if (decision === "reject") {
      const history = [...(claim.history ?? []), entry];
      await tx.query(
        `UPDATE expense_claims SET status = 'rejected', stage = 'done', history = $1::jsonb, version = version + 1, updated_at = $2 WHERE id = $3`,
        [JSON.stringify(history), nowIso, claim.id]
      );
      await writeAudit(tx, {
        actorId,
        userId: claim.user_id,
        kind: "expense-rejected",
        detail: `${claim.id} rejected at ${claim.stage}: ${cleanNote}`,
        meta: { claimId: claim.id, stage: claim.stage },
        now,
      });
      if (claim.stage === "manager") {
        await recordEscalatedDecision(tx, route, {
          deciderId: actorId,
          requesterId: claim.user_id,
          detail: `Expense claim ${claim.id} rejected after escalation`,
          now,
        });
      }
      return { ok: true, record: await loadFormattedClaim(tx, claim.id) };
    }

    const holders = await computeStageHolders(tx, { claimantId: claim.user_id, managerId: route.approverId });
    const next = nextChainStage(chainForPaise(Number(claim.total_paise)), claim.stage, holders.isHeld);
    const skipRows = next.skipped.map((s) => ({
      stage: s,
      byUserId: null,
      decision: "skipped",
      at: nowIso,
      note: `Nobody else can decide the ${s} stage`,
    }));
    for (const sk of skipRows) {
      await tx.query(
        `INSERT INTO expense_approvals (claim_id, stage, decision, actor_id, note, decided_at)
         VALUES ($1, $2, 'skipped', NULL, $3, $4)`,
        [claim.id, sk.stage, sk.note, nowIso]
      );
    }

    const nextStatus = next.stage ? "pending" : "approved";
    const nextStageVal = next.stage ?? "payment";
    const history = [...(claim.history ?? []), entry, ...skipRows];

    await tx.query(
      `UPDATE expense_claims SET status = $1, stage = $2, history = $3::jsonb, version = version + 1, updated_at = $4 WHERE id = $5`,
      [nextStatus, nextStageVal, JSON.stringify(history), nowIso, claim.id]
    );
    await writeAudit(tx, {
      actorId,
      userId: claim.user_id,
      kind: nextStatus === "approved" ? "expense-approved" : "expense-stage-approved",
      detail: `${claim.id} approved at ${claim.stage} -> ${nextStageVal}`,
      meta: { claimId: claim.id, stage: claim.stage, nextStatus },
      now,
    });
    if (claim.stage === "manager") {
      await recordEscalatedDecision(tx, route, {
        deciderId: actorId,
        requesterId: claim.user_id,
        detail: `Expense claim ${claim.id} approved after escalation`,
        now,
      });
    }

    return { ok: true, record: await loadFormattedClaim(tx, claim.id) };
  });
}

// Marks an approved claim paid exactly once. Idempotent on current version if already paid; stale version -> 409.
export async function payExpense(
  db,
  { actorId, actorPerms, claimId, reference = "", note = "", expectedVersion = undefined, now = Date.now() }
) {
  if (!can(actorPerms, "expenses:pay")) {
    return fail("Only Finance or an Admin can pay expense claims.", null, 403);
  }
  const cleanRef = String(reference ?? "").trim();
  const cleanNote = String(note ?? "").trim();
  const nowIso = new Date(now).toISOString();

  return db.transaction(async (tx) => {
    const claim = (await tx.query("SELECT * FROM expense_claims WHERE id = $1 FOR UPDATE", [claimId])).rows[0];
    if (!claim) return fail(`No expense claim ${claimId}.`, null, 404);
    if (claim.user_id === actorId) return fail("You can't pay your own expense claim.", null, 403);

    const vErr = checkVersion(expectedVersion, claim.version);
    if (vErr) return vErr;

    if (claim.status === "paid") {
      return { ok: true, record: await loadFormattedClaim(tx, claim.id) };
    }
    if (claim.status !== "approved") {
      return fail(
        claim.status === "pending"
          ? "This claim is still waiting for approval."
          : `This claim is ${claim.status} and cannot be paid.`,
        "status"
      );
    }

    const lastApp = (
      await tx.query(
        `SELECT actor_id FROM expense_approvals
         WHERE claim_id = $1 AND decision IN ('approved', 'auto-approved')
         ORDER BY id DESC LIMIT 1`,
        [claim.id]
      )
    ).rows[0];
    const finalApproverId = lastApp?.actor_id ?? null;

    if (finalApproverId === actorId) {
      const holders = await computeStageHolders(tx, { claimantId: claim.user_id, managerId: claim.manager_id });
      const otherPayerExists = holders.payHolders.some((id) => id !== actorId);
      if (otherPayerExists) {
        return fail("Whoever gave the final approval can't also pay the claim while someone else can.", null, 403);
      }
    }

    const history = [
      ...(claim.history ?? []),
      { stage: "payment", byUserId: actorId, decision: "paid", at: nowIso, note: cleanNote },
    ];

    await tx.query(
      `INSERT INTO expense_payments (claim_id, paid_by, amount_paise, reference, note, paid_at)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [claim.id, actorId, Number(claim.total_paise), cleanRef, cleanNote, nowIso]
    );
    await tx.query(
      `UPDATE expense_claims SET status = 'paid', stage = 'done', history = $1::jsonb, version = version + 1, updated_at = $2 WHERE id = $3`,
      [JSON.stringify(history), nowIso, claim.id]
    );
    await writeAudit(tx, {
      actorId,
      userId: claim.user_id,
      kind: "expense-paid",
      detail: `Paid ${claim.id}: ${claim.total_paise} paise`,
      meta: { claimId: claim.id, amountPaise: Number(claim.total_paise), reference: cleanRef },
      now,
    });

    return { ok: true, record: await loadFormattedClaim(tx, claim.id) };
  });
}

export async function cancelExpense(db, { actorId, claimId, expectedVersion = undefined, now = Date.now() }) {
  const nowIso = new Date(now).toISOString();
  return db.transaction(async (tx) => {
    const claim = (await tx.query("SELECT * FROM expense_claims WHERE id = $1 FOR UPDATE", [claimId])).rows[0];
    if (!claim) return fail(`No expense claim ${claimId}.`, null, 404);
    if (claim.user_id !== actorId) return fail("Only the person who sent this claim can cancel it.", null, 403);
    const vErr = checkVersion(expectedVersion, claim.version);
    if (vErr) return vErr;
    if (claim.status !== "pending") {
      return fail(`This claim is already ${claim.status}, so it can't be cancelled.`);
    }

    const history = [
      ...(claim.history ?? []),
      { stage: claim.stage, byUserId: actorId, decision: "cancelled", at: nowIso, note: "" },
    ];
    await tx.query(
      `UPDATE expense_claims SET status = 'cancelled', stage = 'done', history = $1::jsonb, version = version + 1, updated_at = $2 WHERE id = $3`,
      [JSON.stringify(history), nowIso, claim.id]
    );
    await writeAudit(tx, {
      actorId,
      userId: claim.user_id,
      kind: "expense-cancelled",
      detail: `Cancelled ${claim.id}`,
      meta: { claimId: claim.id },
      now,
    });
    return { ok: true, record: await loadFormattedClaim(tx, claim.id) };
  });
}

export async function listExpenses(db, { viewerId, viewerPerms, status = null, userId = null }) {
  const canAll = can(viewerPerms, "expenses:view") || can(viewerPerms, "expenses:approve") || can(viewerPerms, "expenses:pay");
  const rows = (await db.query("SELECT * FROM expense_claims ORDER BY created_at DESC, id DESC")).rows;
  let visible = rows;
  if (!canAll) {
    const reports = new Set(
      (await db.query("SELECT id FROM users WHERE reporting_manager_id = $1", [viewerId])).rows.map((r) => r.id)
    );
    visible = rows.filter((r) => r.user_id === viewerId || reports.has(r.user_id));
  }
  if (userId) visible = visible.filter((r) => r.user_id === userId);
  if (status) visible = visible.filter((r) => r.status === status);

  const out = [];
  for (const r of visible) {
    out.push(await loadFormattedClaim(db, r.id));
  }
  return { ok: true, record: { claims: out } };
}

export async function getExpense(db, { viewerId, viewerPerms, claimId, now = Date.now() }) {
  const row = (await db.query("SELECT * FROM expense_claims WHERE id = $1", [claimId])).rows[0];
  if (!row) return fail("Not found.", null, 404);
  const subject = (await db.query("SELECT reporting_manager_id FROM users WHERE id = $1", [row.user_id])).rows[0];
  const route = await routeFor(db, { userId: row.user_id, kind: "expenses", sentOn: row.applied_on }, officeNow(now).date);
  const allowed =
    row.user_id === viewerId ||
    subject?.reporting_manager_id === viewerId ||
    decidesRoute(route, viewerId) ||
    can(viewerPerms, "expenses:view") ||
    can(viewerPerms, "expenses:approve") ||
    can(viewerPerms, "expenses:pay");
  if (!allowed) return fail("Not found.", null, 404);
  return { ok: true, record: await loadFormattedClaim(db, claimId) };
}