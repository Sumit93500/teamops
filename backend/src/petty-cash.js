import { writeAudit } from "./audit.js";
import { computeOverBudgetFlags } from "./budgets.js";
import { getEmploymentState } from "./employees.js";
import { getExpenseSettings } from "./expense-settings.js";
import { dayNo, officeNow } from "./geo.js";
import { can } from "./rbac.js";

export const VOUCHER_CATEGORIES = Object.freeze({
  stationery: "Stationery",
  travel: "Local travel",
  food: "Food and refreshments",
  courier: "Courier and postage",
  repairs: "Repairs",
  other: "Other",
});
export const FLOAT_MAX_PAISE = 100_000_000; // ₹1,000,000

const fail = (error, field = null, httpStatus = 400, code = null) => ({
  ok: false,
  error,
  field,
  httpStatus,
  ...(code ? { code } : {}),
});
const clean = (s) => String(s ?? "").replace(/\s+/g, " ").trim();

function checkVersion(expected, actual) {
  if (expected === undefined || expected === null || expected === "") {
    return fail("Version is required.", "version", 400);
  }
  const n = Number(expected);
  if (!Number.isInteger(n) || n < 1) return fail("Version must be a positive integer.", "version", 400);
  if (n !== Number(actual)) {
    return fail("This petty cash record was updated by someone else. Refresh and try again.", "version", 409, "stale-version");
  }
  return null;
}

export const lowMarkOfPaise = (floatPaise, lowPct) =>
  Math.floor((Number(floatPaise) * Number(lowPct)) / 100);

export async function isAnyFundCustodian(dbOrTx, userId) {
  if (!userId) return false;
  const { rows } = await dbOrTx.query(
    `SELECT 1 FROM petty_funds WHERE custodian_id = $1 AND active = TRUE LIMIT 1`,
    [userId]
  );
  return rows.length > 0;
}

async function isActiveCustodianEmployed(tx, custodianId, date) {
  const user = (await tx.query(`SELECT id, name, status FROM users WHERE id = $1`, [custodianId])).rows[0];
  if (!user || user.status === "inactive") return { ok: false, user: null, reason: "inactive" };
  const empState = await getEmploymentState(tx, custodianId, date);
  if (empState !== "during") {
    return {
      ok: false,
      user,
      reason: empState === "before" ? "before-joining" : "after-leaving",
    };
  }
  return { ok: true, user };
}

export async function computeFundBookPaise(dbOrTx, fundRow) {
  const [{ rows: [topRow] }, { rows: [vouRow] }] = await Promise.all([
    dbOrTx.query(
      `SELECT COALESCE(SUM(amount_paise), 0)::bigint AS added_paise
       FROM petty_topups
       WHERE fund_id = $1 AND status = 'approved'`,
      [fundRow.id]
    ),
    dbOrTx.query(
      `SELECT COALESCE(SUM(amount_paise), 0)::bigint AS spent_paise
       FROM petty_vouchers
       WHERE fund_id = $1 AND status = 'recorded'`,
      [fundRow.id]
    ),
  ]);
  return Number(fundRow.opening_paise) + Number(topRow?.added_paise ?? 0) - Number(vouRow?.spent_paise ?? 0);
}

async function formatFundRow(dbOrTx, row, todayMonth) {
  const bookPaise = await computeFundBookPaise(dbOrTx, row);
  const floatPaise = Number(row.float_paise);
  const lowPct = Number(row.low_pct);
  const lowMarkPaise = lowMarkOfPaise(floatPaise, lowPct);
  const countRow = (
    await dbOrTx.query(
      `SELECT 1 FROM petty_counts WHERE fund_id = $1 AND month = $2 LIMIT 1`,
      [row.id, todayMonth]
    )
  ).rows[0];

  return {
    id: row.id,
    name: row.name,
    scope: row.scope,
    code: row.code,
    floatPaise,
    openingPaise: Number(row.opening_paise),
    custodianId: row.custodian_id,
    lowPct,
    lowMarkPaise,
    bookPaise,
    isLow: bookPaise <= lowMarkPaise,
    countedThisMonth: Boolean(countRow),
    active: Boolean(row.active),
    setBy: row.set_by ?? null,
    setAt: row.set_at ? new Date(row.set_at).toISOString() : null,
    version: Number(row.version),
  };
}

function formatVoucherRow(row, budgetFlag = null) {
  return {
    id: row.id,
    fundId: row.fund_id,
    date: row.voucher_date,
    category: row.category,
    amountPaise: Number(row.amount_paise),
    note: row.note,
    receipt: row.receipt ?? null,
    receiptMeta: row.receipt_meta ?? null,
    status: row.status,
    recordedBy: row.recorded_by,
    recordedAt: row.recorded_at ? new Date(row.recorded_at).toISOString() : null,
    decidedBy: row.decided_by ?? null,
    decidedAt: row.decided_at ? new Date(row.decided_at).toISOString() : null,
    decisionNote: row.decision_note ?? "",
    overBudget: Boolean(budgetFlag),
    budgetFlag: budgetFlag ?? null,
    version: Number(row.version),
  };
}

function formatTopupRow(row) {
  return {
    id: row.id,
    fundId: row.fund_id,
    status: row.status,
    why: row.why,
    askedBy: row.asked_by,
    askedAt: row.asked_at ? new Date(row.asked_at).toISOString() : null,
    decidedBy: row.decided_by ?? null,
    decidedAt: row.decided_at ? new Date(row.decided_at).toISOString() : null,
    amountPaise: row.amount_paise === null || row.amount_paise === undefined ? null : Number(row.amount_paise),
    note: row.note ?? "",
    version: Number(row.version),
  };
}

function formatCountRow(row) {
  return {
    id: row.id,
    fundId: row.fund_id,
    month: row.month,
    date: row.count_date,
    countedPaise: Number(row.counted_paise),
    bookPaise: Number(row.book_paise),
    differencePaise: Number(row.difference_paise),
    note: row.note ?? "",
    countedBy: row.counted_by,
    countedAt: row.counted_at ? new Date(row.counted_at).toISOString() : null,
  };
}

async function askIfLowTx(tx, fundRow, bookPaise, byId, now, nowIso) {
  if (bookPaise > lowMarkOfPaise(fundRow.float_paise, fundRow.low_pct)) return null;
  const open = (
    await tx.query(`SELECT id FROM petty_topups WHERE fund_id = $1 AND status = 'pending' LIMIT 1`, [fundRow.id])
  ).rows[0];
  if (open) return null;

  const seq = (await tx.query(`SELECT nextval('petty_topups_seq') AS n`)).rows[0].n;
  const id = `PT-${seq}`;
  await tx.query(
    `INSERT INTO petty_topups (id, fund_id, status, why, asked_by, asked_at, amount_paise, note, version)
     VALUES ($1, $2, 'pending', 'low', $3, $4::timestamptz, NULL, '', 1)`,
    [id, fundRow.id, byId, nowIso]
  );

  await writeAudit(tx, {
    actorId: byId,
    userId: null,
    kind: "petty-replenish-requested",
    detail: `${id} for ${fundRow.id} ${fundRow.name}: at its low mark (${fundRow.low_pct}%), book ${bookPaise} paise`,
    meta: { topupId: id, fundId: fundRow.id, why: "low", bookPaise, floatPaise: Number(fundRow.float_paise) },
    now,
  });

  return (await tx.query(`SELECT * FROM petty_topups WHERE id = $1`, [id])).rows[0];
}

export async function setFund(db, { actorId, actorPerms, fields = {}, now = Date.now() }) {
  if (!can(actorPerms, "pettycash:manage")) {
    return fail("Only Finance can set up petty cash funds.", null, 403);
  }
  const today = officeNow(now).date;
  const todayMonth = today.slice(0, 7);
  const nowIso = new Date(now).toISOString();

  const editId = fields.id ? String(fields.id).trim() : null;
  const name = clean(fields.name);
  const scope = String(fields.scope ?? "").trim();
  const code = String(fields.code ?? "").trim();
  const floatPaise = Number(fields.floatPaise);
  const custodianId = String(fields.custodianId ?? "").trim();

  if (name.length < 2 || name.length > 60 || /[<>]/.test(name)) {
    return fail("Name the fund in 2 to 60 characters.", "name");
  }
  if (scope !== "office" && scope !== "department") {
    return fail("Choose an office or a department.", "scope");
  }
  if (!Number.isSafeInteger(floatPaise) || floatPaise <= 0 || floatPaise > FLOAT_MAX_PAISE) {
    return fail(`Enter float in integer paise (up to ${FLOAT_MAX_PAISE}).`, "floatPaise");
  }
  if (!custodianId) return fail("Choose the custodian.", "custodianId");

  return db.transaction(async (tx) => {
    const old = editId
      ? (await tx.query(`SELECT * FROM petty_funds WHERE id = $1 FOR UPDATE`, [editId])).rows[0]
      : null;
    if (editId && !old) return fail("That fund wasn't found.", "id", 404);
    if (old) {
      const vErr = checkVersion(fields.version, old.version);
      if (vErr) return vErr;
    }

    if (scope === "department") {
      const d = (await tx.query(`SELECT code FROM departments WHERE code = $1`, [code])).rows[0];
      if (!d) return fail("Choose the department.", "code");
    } else {
      const o = (await tx.query(`SELECT id FROM offices WHERE id = $1`, [code])).rows[0];
      if (!o) return fail("Choose the office.", "code");
    }

    const custOk = await isActiveCustodianEmployed(tx, custodianId, today);
    if (!custOk.ok) {
      return fail(
        custOk.reason === "inactive"
          ? "Choose an active custodian."
          : "Custodian is outside active employment dates.",
        "custodianId"
      );
    }

    const settings = await getExpenseSettings(tx);
    const lowPct =
      fields.lowPct === undefined || fields.lowPct === "" || fields.lowPct === null
        ? Number(old?.low_pct ?? settings.pettyLowPct)
        : Number(fields.lowPct);
    if (!Number.isInteger(lowPct) || lowPct < 1 || lowPct > 90) {
      return fail("The low mark is a whole % from 1 to 90.", "lowPct");
    }
    const isActive = fields.active === undefined ? (old ? Boolean(old.active) : true) : Boolean(fields.active);

    let id;
    if (old) {
      id = old.id;
      await tx.query(
        `UPDATE petty_funds
         SET name = $1, scope = $2, code = $3, float_paise = $4, custodian_id = $5, low_pct = $6,
             active = $7, set_by = $8, set_at = $9::timestamptz, version = version + 1, updated_at = $9::timestamptz
         WHERE id = $10`,
        [name, scope, code, floatPaise, custodianId, lowPct, isActive, actorId, nowIso, id]
      );
    } else {
      const seq = (await tx.query(`SELECT nextval('petty_funds_seq') AS n`)).rows[0].n;
      id = `PF-${seq}`;
      await tx.query(
        `INSERT INTO petty_funds
           (id, name, scope, code, float_paise, opening_paise, custodian_id, low_pct, active, set_by, set_at, version, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, $5, $6, $7, $8, $9, $10::timestamptz, 1, $10::timestamptz, $10::timestamptz)`,
        [id, name, scope, code, floatPaise, custodianId, lowPct, isActive, actorId, nowIso]
      );
    }

    await writeAudit(tx, {
      actorId,
      userId: custodianId,
      kind: "petty-fund-set",
      detail: `${id} ${name}: float ${floatPaise} paise, low mark ${lowPct}%, custodian ${custOk.user.name}${old ? "" : ", opened"}${isActive ? "" : ", closed"}`,
      meta: { fundId: id, scope, code, floatPaise, custodianId, lowPct, active: isActive },
      now,
    });

    const saved = (await tx.query(`SELECT * FROM petty_funds WHERE id = $1`, [id])).rows[0];
    return { ok: true, httpStatus: old ? 200 : 201, record: await formatFundRow(tx, saved, todayMonth) };
  });
}

export async function recordVoucher(db, { actorId, fundId, fields = {}, now = Date.now() }) {
  const today = officeNow(now).date;
  const nowIso = new Date(now).toISOString();
  const date = String(fields.date ?? "").trim();
  const category = String(fields.category ?? "").trim();
  const amountPaise = Number(fields.amountPaise);
  const noteText = clean(fields.note);
  const receipt = fields.receipt !== undefined && fields.receipt !== null ? clean(fields.receipt) : null;
  const receiptFileId = fields.receiptFileId ? String(fields.receiptFileId).trim() : null;

  if (dayNo(date) === null || date > today) return fail("Pick the date (today or earlier).", "date");
  if (!Object.hasOwn(VOUCHER_CATEGORIES, category)) return fail("Choose a category.", "category");
  if (!Number.isSafeInteger(amountPaise) || amountPaise <= 0) {
    return fail("Enter the amount in positive integer paise.", "amountPaise");
  }
  if (noteText.length < 3 || noteText.length > 200 || /[<>]/.test(noteText)) {
    return fail("Say what it was for (3 to 200 characters).", "note");
  }
  if (receipt && (receipt.length > 160 || /[<>]/.test(receipt))) {
    return fail("Invalid receipt label.", "receipt");
  }

  return db.transaction(async (tx) => {
    const fund = (await tx.query(`SELECT * FROM petty_funds WHERE id = $1 FOR UPDATE`, [fundId])).rows[0];
    if (!fund) return fail("Fund not found.", null, 404);
    if (!fund.active || fund.custodian_id !== actorId) {
      return fail("Only the fund's active custodian can record a voucher.", null, 403);
    }

    const custNow = await isActiveCustodianEmployed(tx, actorId, today);
    const custOnDate = await isActiveCustodianEmployed(tx, actorId, date);
    if (!custNow.ok || !custOnDate.ok) {
      return fail("Cannot record vouchers outside active employment dates.", "date", 400);
    }

    const bookPaise = await computeFundBookPaise(tx, fund);
    if (amountPaise > bookPaise) {
      return fail(`The fund holds ${bookPaise} paise: ask for a top-up first.`, "amountPaise", 400, "short");
    }

    let receiptMeta = null;
    let storedReceipt = receipt || null;
    if (receiptFileId) {
      const fRow = (
        await tx.query(`SELECT * FROM files WHERE id = $1 AND deleted_at IS NULL`, [receiptFileId])
      ).rows[0];
      if (!fRow) return fail("Referenced receipt file was not found.", "receiptFileId", 400);
      receiptMeta = {
        fileId: fRow.id,
        name: fRow.original_name,
        type: fRow.type,
        mime: fRow.mime,
        size: Number(fRow.size),
        sha256: fRow.sha256,
      };
      if (!storedReceipt) storedReceipt = fRow.original_name;
    }

    const settings = await getExpenseSettings(tx);
    const waits = amountPaise > settings.pettyCapPaise;
    const status = waits ? "waiting-finance" : "recorded";

    const seq = (await tx.query(`SELECT nextval('petty_vouchers_seq') AS n`)).rows[0].n;
    const id = `PV-${seq}`;
    await tx.query(
      `INSERT INTO petty_vouchers
         (id, fund_id, voucher_date, category, amount_paise, note, receipt, receipt_meta, status, recorded_by, recorded_at, version, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8::jsonb, $9, $10, $11::timestamptz, 1, $11::timestamptz)`,
      [
        id,
        fund.id,
        date,
        category,
        amountPaise,
        noteText,
        storedReceipt,
        receiptMeta ? JSON.stringify(receiptMeta) : null,
        status,
        actorId,
        nowIso,
      ]
    );

    await writeAudit(tx, {
      actorId,
      userId: null,
      kind: "petty-voucher",
      detail: `${id} ${fund.name}: ${amountPaise} paise ${VOUCHER_CATEGORIES[category]} on ${date}${waits ? ", above cap: waiting for Finance" : ""}`,
      meta: { voucherId: id, fundId: fund.id, category, amountPaise, status },
      now,
    });

    let topup = null;
    if (!waits) {
      const nextBook = bookPaise - amountPaise;
      const asked = await askIfLowTx(tx, fund, nextBook, actorId, now, nowIso);
      if (asked) topup = formatTopupRow(asked);
    }

    const row = (await tx.query(`SELECT * FROM petty_vouchers WHERE id = $1`, [id])).rows[0];
    const flags = status === "recorded" ? await computeOverBudgetFlags(tx, [date.slice(0, 7)]) : new Map();
    return {
      ok: true,
      httpStatus: 201,
      record: formatVoucherRow(row, flags.get(`voucher:${id}`) ?? null),
      topup,
    };
  });
}

export async function decideVoucher(
  db,
  { actorId, actorPerms, voucherId, decision, note = "", expectedVersion = undefined, now = Date.now() }
) {
  if (!can(actorPerms, "pettycash:manage")) {
    return fail("Only Finance can decide a voucher above the cap.", null, 403);
  }
  if (decision !== "approve" && decision !== "reject") {
    return fail("Approve or reject it.", "decision");
  }
  const cleanNote = clean(note);
  if (decision === "reject" && cleanNote.length < 3) {
    return fail("Say why it is rejected (3 characters or more).", "note");
  }
  const nowIso = new Date(now).toISOString();

  return db.transaction(async (tx) => {
    const pre = (await tx.query(`SELECT fund_id FROM petty_vouchers WHERE id = $1`, [voucherId])).rows[0];
    if (!pre) return fail("Voucher not found.", null, 404);

    // Lock fund first, then voucher, matching global lock order across petty-cash writes.
    const fund = (await tx.query(`SELECT * FROM petty_funds WHERE id = $1 FOR UPDATE`, [pre.fund_id])).rows[0];
    const row = (await tx.query(`SELECT * FROM petty_vouchers WHERE id = $1 FOR UPDATE`, [voucherId])).rows[0];

    if (row.recorded_by === actorId || fund.custodian_id === actorId) {
      return fail("You can't approve your own voucher.", null, 403);
    }

    const vErr = checkVersion(expectedVersion, row.version);
    if (vErr) return vErr;

    if (row.status !== "waiting-finance") {
      if (
        (decision === "approve" && row.status === "recorded") ||
        (decision === "reject" && row.status === "rejected")
      ) {
        const flags = row.status === "recorded" ? await computeOverBudgetFlags(tx, [row.voucher_date.slice(0, 7)]) : new Map();
        return { ok: true, idempotent: true, record: formatVoucherRow(row, flags.get(`voucher:${row.id}`) ?? null) };
      }
      return fail(`This voucher is already ${row.status}.`, null, 400);
    }

    let topup = null;
    if (decision === "approve") {
      const bookPaise = await computeFundBookPaise(tx, fund);
      if (Number(row.amount_paise) > bookPaise) {
        return fail(`The fund holds ${bookPaise} paise: top it up first.`, null, 400, "short");
      }
    }

    const nextStatus = decision === "approve" ? "recorded" : "rejected";
    await tx.query(
      `UPDATE petty_vouchers
       SET status = $1, decided_by = $2, decided_at = $3::timestamptz, decision_note = $4,
           version = version + 1, updated_at = $3::timestamptz
       WHERE id = $5`,
      [nextStatus, actorId, nowIso, cleanNote, row.id]
    );

    await writeAudit(tx, {
      actorId,
      userId: row.recorded_by,
      kind: decision === "approve" ? "petty-voucher-approved" : "petty-voucher-rejected",
      detail: `${row.id} ${fund.name}: ${row.amount_paise} paise${cleanNote ? `: ${cleanNote}` : ""}`,
      meta: { voucherId: row.id, fundId: fund.id, amountPaise: Number(row.amount_paise), decision },
      now,
    });

    if (decision === "approve") {
      const bookAfter = await computeFundBookPaise(tx, fund);
      const asked = await askIfLowTx(tx, fund, bookAfter, actorId, now, nowIso);
      if (asked) topup = formatTopupRow(asked);
    }

    const updated = (await tx.query(`SELECT * FROM petty_vouchers WHERE id = $1`, [row.id])).rows[0];
    const flags = nextStatus === "recorded" ? await computeOverBudgetFlags(tx, [updated.voucher_date.slice(0, 7)]) : new Map();
    return {
      ok: true,
      record: formatVoucherRow(updated, flags.get(`voucher:${updated.id}`) ?? null),
      topup,
    };
  });
}

export async function askTopup(db, { actorId, fundId, note = "", now = Date.now() }) {
  const today = officeNow(now).date;
  const nowIso = new Date(now).toISOString();
  const cleanNote = clean(note).slice(0, 200);
  if (/[<>]/.test(cleanNote)) return fail("Note cannot contain < or >.", "note");

  return db.transaction(async (tx) => {
    const fund = (await tx.query(`SELECT * FROM petty_funds WHERE id = $1 FOR UPDATE`, [fundId])).rows[0];
    if (!fund) return fail("Fund not found.", null, 404);
    if (!fund.active || fund.custodian_id !== actorId) {
      return fail("Only the fund's active custodian can ask for a top-up.", null, 403);
    }
    const custNow = await isActiveCustodianEmployed(tx, actorId, today);
    if (!custNow.ok) {
      return fail("Cannot ask for a top-up outside active employment dates.", null, 400);
    }

    const open = (
      await tx.query(`SELECT id FROM petty_topups WHERE fund_id = $1 AND status = 'pending' LIMIT 1`, [fund.id])
    ).rows[0];
    if (open) {
      return fail("A top-up is already waiting for Finance.", null, 409, "one-open");
    }

    const bookPaise = await computeFundBookPaise(tx, fund);
    if (bookPaise >= Number(fund.float_paise)) {
      return fail("The fund is already at its float.", null, 400);
    }

    const seq = (await tx.query(`SELECT nextval('petty_topups_seq') AS n`)).rows[0].n;
    const id = `PT-${seq}`;
    try {
      await tx.query(
        `INSERT INTO petty_topups (id, fund_id, status, why, asked_by, asked_at, amount_paise, note, version)
         VALUES ($1, $2, 'pending', 'asked', $3, $4::timestamptz, NULL, $5, 1)`,
        [id, fund.id, actorId, nowIso, cleanNote]
      );
    } catch (err) {
      if (err?.code === "23505") {
        return fail("A top-up is already waiting for Finance.", null, 409, "one-open");
      }
      throw err;
    }

    await writeAudit(tx, {
      actorId,
      userId: null,
      kind: "petty-replenish-requested",
      detail: `${id} for ${fund.id} ${fund.name}: book ${bookPaise} paise, float ${fund.float_paise} paise`,
      meta: { topupId: id, fundId: fund.id, why: "asked", bookPaise, floatPaise: Number(fund.float_paise) },
      now,
    });

    const row = (await tx.query(`SELECT * FROM petty_topups WHERE id = $1`, [id])).rows[0];
    return { ok: true, httpStatus: 201, record: formatTopupRow(row) };
  });
}

export async function decideTopup(
  db,
  { actorId, actorPerms, topupId, decision, note = "", expectedVersion = undefined, now = Date.now() }
) {
  if (!can(actorPerms, "pettycash:manage")) {
    return fail("Only Finance can decide a top-up.", null, 403);
  }
  if (decision !== "approve" && decision !== "reject") {
    return fail("Approve or refuse it.", "decision");
  }
  const cleanNote = clean(note);
  if (decision === "reject" && cleanNote.length < 3) {
    return fail("Say why it is refused (3 characters or more).", "note");
  }
  const nowIso = new Date(now).toISOString();

  return db.transaction(async (tx) => {
    const pre = (await tx.query(`SELECT fund_id FROM petty_topups WHERE id = $1`, [topupId])).rows[0];
    if (!pre) return fail("Top-up not found.", null, 404);

    const fund = (await tx.query(`SELECT * FROM petty_funds WHERE id = $1 FOR UPDATE`, [pre.fund_id])).rows[0];
    const row = (await tx.query(`SELECT * FROM petty_topups WHERE id = $1 FOR UPDATE`, [topupId])).rows[0];

    if (fund.custodian_id === actorId || (row.why === "asked" && row.asked_by === actorId)) {
      return fail("The custodian cannot approve top-ups for their own fund.", null, 403);
    }

    const vErr = checkVersion(expectedVersion, row.version);
    if (vErr) return vErr;

    if (row.status !== "pending") {
      if (
        (decision === "approve" && row.status === "approved") ||
        (decision === "reject" && row.status === "rejected")
      ) {
        return {
          ok: true,
          idempotent: true,
          record: formatTopupRow(row),
          balancePaise: await computeFundBookPaise(tx, fund),
        };
      }
      return fail(`That top-up is already ${row.status}.`, null, 400);
    }

    const bookBefore = await computeFundBookPaise(tx, fund);
    const addedPaise = decision === "approve" ? Math.max(0, Number(fund.float_paise) - bookBefore) : row.amount_paise;
    const nextStatus = decision === "approve" ? "approved" : "rejected";
    const finalNote = cleanNote || row.note || "";

    await tx.query(
      `UPDATE petty_topups
       SET status = $1, decided_by = $2, decided_at = $3::timestamptz, amount_paise = $4, note = $5,
           version = version + 1, updated_at = $3::timestamptz
       WHERE id = $6`,
      [nextStatus, actorId, nowIso, addedPaise, finalNote, row.id]
    );

    const bookAfter = await computeFundBookPaise(tx, fund);
    await writeAudit(tx, {
      actorId,
      userId: fund.custodian_id,
      kind: decision === "approve" ? "petty-replenished" : "petty-replenish-rejected",
      detail: `${row.id} for ${fund.id} ${fund.name}${decision === "approve" ? `: added ${addedPaise} paise, book now ${bookAfter} paise` : `: ${finalNote}`}`,
      meta: { topupId: row.id, fundId: fund.id, decision, addedPaise, bookAfter },
      now,
    });

    const updated = (await tx.query(`SELECT * FROM petty_topups WHERE id = $1`, [row.id])).rows[0];
    return { ok: true, record: formatTopupRow(updated), balancePaise: bookAfter };
  });
}

export async function reconcileFund(db, { actorId, actorPerms, fundId, fields = {}, now = Date.now() }) {
  const today = officeNow(now).date;
  const nowIso = new Date(now).toISOString();
  const date = String(fields.date ?? "").trim();
  const countedPaise = Number(fields.countedPaise);
  const noteText = clean(fields.note);

  if (dayNo(date) === null || date > today) return fail("Pick the date of the count (today or earlier).", "date");
  if (!Number.isSafeInteger(countedPaise) || countedPaise < 0) {
    return fail("Enter the cash counted in non-negative integer paise.", "countedPaise");
  }
  if (noteText.length > 200 || /[<>]/.test(noteText)) {
    return fail("The note can be up to 200 characters without < or >.", "note");
  }

  return db.transaction(async (tx) => {
    const fund = (await tx.query(`SELECT * FROM petty_funds WHERE id = $1 FOR UPDATE`, [fundId])).rows[0];
    if (!fund) return fail("Fund not found.", null, 404);

    const isCust = fund.active && fund.custodian_id === actorId;
    const isFin = can(actorPerms, "pettycash:manage");
    if (!isCust && !isFin) {
      return fail("Only the fund's custodian or Finance can count it.", null, 403);
    }
    if (isCust && !isFin) {
      const custNow = await isActiveCustodianEmployed(tx, actorId, today);
      if (!custNow.ok) return fail("Custodian is outside active employment dates.", null, 400);
    }

    const bookPaise = await computeFundBookPaise(tx, fund);
    const diffPaise = countedPaise - bookPaise;
    if (diffPaise !== 0 && noteText.length < 3) {
      return fail(
        `Count differs from book by ${Math.abs(diffPaise)} paise: say why (3 characters or more).`,
        "note"
      );
    }

    const seq = (await tx.query(`SELECT nextval('petty_counts_seq') AS n`)).rows[0].n;
    const id = `PC-${seq}`;
    const month = date.slice(0, 7);
    await tx.query(
      `INSERT INTO petty_counts (id, fund_id, month, count_date, counted_paise, book_paise, difference_paise, note, counted_by, counted_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10::timestamptz)`,
      [id, fund.id, month, date, countedPaise, bookPaise, diffPaise, noteText, actorId, nowIso]
    );

    await writeAudit(tx, {
      actorId,
      userId: null,
      kind: "petty-reconciled",
      detail: `${id} ${fund.name}, ${date}: counted ${countedPaise} paise, book ${bookPaise} paise, diff ${diffPaise}`,
      meta: { countId: id, fundId: fund.id, month, countedPaise, bookPaise, differencePaise: diffPaise },
      now,
    });

    const saved = (await tx.query(`SELECT * FROM petty_counts WHERE id = $1`, [id])).rows[0];
    return { ok: true, httpStatus: 201, record: formatCountRow(saved) };
  });
}

function canViewFundRow(viewerId, viewerPerms, fundRow) {
  if (!fundRow) return false;
  if (can(viewerPerms, "pettycash:view") || can(viewerPerms, "pettycash:manage")) return true;
  return Boolean(fundRow.active) && fundRow.custodian_id === viewerId;
}

export async function listFunds(db, { viewerId, viewerPerms, now = Date.now() }) {
  const todayMonth = officeNow(now).date.slice(0, 7);
  const rows = (await db.query(`SELECT * FROM petty_funds ORDER BY id ASC`)).rows;
  const visible = rows.filter((f) => canViewFundRow(viewerId, viewerPerms, f));
  const out = [];
  for (const f of visible) {
    out.push(await formatFundRow(db, f, todayMonth));
  }
  return { ok: true, record: { funds: out } };
}

export async function getFund(db, { viewerId, viewerPerms, fundId, now = Date.now() }) {
  const row = (await db.query(`SELECT * FROM petty_funds WHERE id = $1`, [fundId])).rows[0];
  if (!canViewFundRow(viewerId, viewerPerms, row)) return fail("Fund not found.", null, 404);
  const todayMonth = officeNow(now).date.slice(0, 7);
  return { ok: true, record: await formatFundRow(db, row, todayMonth) };
}

export async function listVouchers(db, { viewerId, viewerPerms, fundId = null, status = null }) {
  const canAll = can(viewerPerms, "pettycash:view") || can(viewerPerms, "pettycash:manage");
  const funds = (await db.query(`SELECT * FROM petty_funds`)).rows;
  const visibleFunds = new Set(funds.filter((f) => canAll || (f.active && f.custodian_id === viewerId)).map((f) => f.id));
  if (fundId && !visibleFunds.has(fundId)) {
    return fail("Fund not found.", null, 404);
  }

  const rows = (
    await db.query(`SELECT * FROM petty_vouchers ORDER BY voucher_date DESC, recorded_at DESC, id DESC`)
  ).rows.filter((v) => visibleFunds.has(v.fund_id) && (!fundId || v.fund_id === fundId) && (!status || v.status === status));

  const months = [...new Set(rows.filter((r) => r.status === "recorded").map((r) => r.voucher_date.slice(0, 7)))];
  const flags = await computeOverBudgetFlags(db, months);
  return {
    ok: true,
    record: {
      vouchers: rows.map((r) => formatVoucherRow(r, r.status === "recorded" ? flags.get(`voucher:${r.id}`) ?? null : null)),
    },
  };
}

export async function getVoucher(db, { viewerId, viewerPerms, voucherId }) {
  const row = (await db.query(`SELECT * FROM petty_vouchers WHERE id = $1`, [voucherId])).rows[0];
  if (!row) return fail("Voucher not found.", null, 404);
  const fund = (await db.query(`SELECT * FROM petty_funds WHERE id = $1`, [row.fund_id])).rows[0];
  if (!canViewFundRow(viewerId, viewerPerms, fund)) return fail("Voucher not found.", null, 404);
  const flags =
    row.status === "recorded" ? await computeOverBudgetFlags(db, [row.voucher_date.slice(0, 7)]) : new Map();
  return { ok: true, record: formatVoucherRow(row, flags.get(`voucher:${row.id}`) ?? null) };
}

export async function listTopups(db, { viewerId, viewerPerms, fundId = null, status = null }) {
  const canAll = can(viewerPerms, "pettycash:view") || can(viewerPerms, "pettycash:manage");
  const funds = (await db.query(`SELECT * FROM petty_funds`)).rows;
  const visibleFunds = new Set(funds.filter((f) => canAll || (f.active && f.custodian_id === viewerId)).map((f) => f.id));
  if (fundId && !visibleFunds.has(fundId)) {
    return fail("Fund not found.", null, 404);
  }
  const rows = (
    await db.query(`SELECT * FROM petty_topups ORDER BY asked_at DESC, id DESC`)
  ).rows.filter((t) => visibleFunds.has(t.fund_id) && (!fundId || t.fund_id === fundId) && (!status || t.status === status));
  return { ok: true, record: { topups: rows.map(formatTopupRow) } };
}

export async function getTopup(db, { viewerId, viewerPerms, topupId }) {
  const row = (await db.query(`SELECT * FROM petty_topups WHERE id = $1`, [topupId])).rows[0];
  if (!row) return fail("Top-up not found.", null, 404);
  const fund = (await db.query(`SELECT * FROM petty_funds WHERE id = $1`, [row.fund_id])).rows[0];
  if (!canViewFundRow(viewerId, viewerPerms, fund)) return fail("Top-up not found.", null, 404);
  return { ok: true, record: formatTopupRow(row) };
}

export async function listCounts(db, { viewerId, viewerPerms, fundId }) {
  const fund = (await db.query(`SELECT * FROM petty_funds WHERE id = $1`, [fundId])).rows[0];
  if (!canViewFundRow(viewerId, viewerPerms, fund)) return fail("Fund not found.", null, 404);
  const rows = (
    await db.query(`SELECT * FROM petty_counts WHERE fund_id = $1 ORDER BY count_date DESC, id DESC`, [fundId])
  ).rows;
  return { ok: true, record: { counts: rows.map(formatCountRow) } };
}