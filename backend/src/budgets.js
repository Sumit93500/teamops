import { writeAudit } from "./audit.js";

export const BUDGET_CATEGORIES = Object.freeze({
  travel: "Travel",
  fuel: "Fuel and mileage",
  petty: "Petty cash",
  other: "Other",
});
export const BUDGET_KEYS = Object.freeze(Object.keys(BUDGET_CATEGORIES));
export const BUDGET_MAX_PAISE = 10_000_000_000; // ₹100,000,000

const fail = (error, field = null, httpStatus = 400, code = null) => ({
  ok: false,
  error,
  field,
  httpStatus,
  ...(code ? { code } : {}),
});

export const isValidMonth = (m) => /^\d{4}-(0[1-9]|1[0-2])$/.test(String(m ?? "").trim());
const numericId = (id) => Number(String(id ?? "").replace(/\D/g, "")) || 0;

function formatBudgetCellRow(r) {
  return {
    month: r.month,
    department: r.department,
    category: r.category,
    amountPaise: r.amount_paise === null || r.amount_paise === undefined ? null : Number(r.amount_paise),
    version: Number(r.version),
    setBy: r.set_by ?? null,
    setAt: r.set_at ? new Date(r.set_at).toISOString() : null,
  };
}

export async function setBudget(
  db,
  { actorId, month, department, category, amountPaise, expectedVersion = undefined, now = Date.now() }
) {
  const cleanMonth = String(month ?? "").trim();
  const cleanDept = String(department ?? "").trim();
  const cleanCat = String(category ?? "").trim();

  if (!isValidMonth(cleanMonth)) return fail("Pick the month (YYYY-MM).", "month");
  if (!BUDGET_KEYS.includes(cleanCat)) return fail("Choose a valid budget category.", "category");

  const clear = amountPaise === null || amountPaise === "" || amountPaise === undefined;
  const nextVal = clear ? null : Number(amountPaise);
  if (!clear && (!Number.isSafeInteger(nextVal) || nextVal < 0 || nextVal > BUDGET_MAX_PAISE)) {
    return fail(`Enter budget in non-negative integer paise (up to ${BUDGET_MAX_PAISE}).`, "amountPaise");
  }

  const nowIso = new Date(now).toISOString();

  return db.transaction(async (tx) => {
    const deptRow = (
      await tx.query(`SELECT code, name FROM departments WHERE code = $1`, [cleanDept])
    ).rows[0];
    if (!deptRow) return fail("Choose a valid department.", "department");

    const cur = (
      await tx.query(
        `SELECT * FROM budgets WHERE month = $1 AND department = $2 AND category = $3 FOR UPDATE`,
        [cleanMonth, cleanDept, cleanCat]
      )
    ).rows[0];

    if (cur) {
      if (expectedVersion === undefined || expectedVersion === null || expectedVersion === "") {
        return fail("Version is required.", "version", 400);
      }
      const exp = Number(expectedVersion);
      if (!Number.isInteger(exp) || exp < 0) return fail("Version must be a non-negative integer.", "version", 400);
      if (exp !== Number(cur.version)) {
        return fail("This budget cell was changed by someone else. Refresh and try again.", "version", 409, "stale-version");
      }
    } else if (expectedVersion !== undefined && expectedVersion !== null && expectedVersion !== "") {
      const exp = Number(expectedVersion);
      if (!Number.isInteger(exp) || exp < 0) return fail("Version must be a non-negative integer.", "version", 400);
      if (exp !== 0) {
        return fail("This budget cell was changed by someone else. Refresh and try again.", "version", 409, "stale-version");
      }
    }

    const prevVal = cur && cur.amount_paise !== null && cur.amount_paise !== undefined ? Number(cur.amount_paise) : null;
    if (prevVal === nextVal) {
      return {
        ok: true,
        changed: false,
        record: cur
          ? formatBudgetCellRow(cur)
          : { month: cleanMonth, department: cleanDept, category: cleanCat, amountPaise: null, version: 0, setBy: null, setAt: null },
      };
    }

    if (cur) {
      await tx.query(
        `UPDATE budgets
         SET amount_paise = $1, set_by = $2, set_at = $3::timestamptz, version = version + 1
         WHERE month = $4 AND department = $5 AND category = $6`,
        [nextVal, actorId, nowIso, cleanMonth, cleanDept, cleanCat]
      );
    } else {
      await tx.query(
        `INSERT INTO budgets (month, department, category, amount_paise, set_by, set_at, version)
         VALUES ($1, $2, $3, $4, $5, $6::timestamptz, 1)`,
        [cleanMonth, cleanDept, cleanCat, nextVal, actorId, nowIso]
      );
    }

    await writeAudit(tx, {
      actorId,
      userId: null,
      kind: "budget-set",
      detail: `${cleanMonth} ${cleanDept} ${BUDGET_CATEGORIES[cleanCat]}: ${prevVal === null ? "none" : `${prevVal} paise`} -> ${nextVal === null ? "none" : `${nextVal} paise`}`,
      meta: {
        month: cleanMonth,
        department: cleanDept,
        category: cleanCat,
        beforePaise: prevVal,
        afterPaise: nextVal,
      },
      now,
    });

    const saved = (
      await tx.query(
        `SELECT * FROM budgets WHERE month = $1 AND department = $2 AND category = $3`,
        [cleanMonth, cleanDept, cleanCat]
      )
    ).rows[0];
    return { ok: true, changed: true, record: formatBudgetCellRow(saved) };
  });
}

async function loadSpendItems(dbOrTx, monthFilter = null) {
  const monthArr = monthFilter ? [...new Set([...monthFilter].filter(Boolean))] : null;
  if (monthArr && monthArr.length === 0) return [];

  const claimLinksRows = (
    await dbOrTx.query(
      `SELECT DISTINCT cl.trip_id
       FROM claim_links cl
       JOIN expense_claims ec ON ec.id = cl.claim_id
       WHERE cl.trip_id IS NOT NULL AND ec.status IN ('approved', 'paid')`
    )
  ).rows;
  const approvedTrips = new Set(claimLinksRows.map((r) => r.trip_id));

  const claimWhere = monthArr ? `AND SUBSTRING(ec.spend_date, 1, 7) = ANY($1::text[])` : "";
  const claimParams = monthArr ? [monthArr] : [];
  const claimRows = (
    await dbOrTx.query(
      `SELECT ec.id, ec.spend_date, ec.category, ec.total_paise, u.department, m.id AS mileage_id
       FROM expense_claims ec
       JOIN users u ON u.id = ec.user_id
       LEFT JOIN mileage_entries m ON m.claim_id = ec.id
       WHERE ec.status IN ('approved', 'paid')
       ${claimWhere}`,
      claimParams
    )
  ).rows;

  const tripWhere = monthArr ? `AND SUBSTRING(t.start_date, 1, 7) = ANY($1::text[])` : "";
  const tripRows = (
    await dbOrTx.query(
      `SELECT t.id, t.start_date, t.from_city, t.to_city, t.estimate_paise, u.department
       FROM trips t
       JOIN users u ON u.id = t.user_id
       WHERE t.status IN ('approved', 'closed')
       ${tripWhere}`,
      claimParams
    )
  ).rows;

  const voucherWhere = monthArr ? `AND SUBSTRING(v.voucher_date, 1, 7) = ANY($1::text[])` : "";
  const voucherRows = (
    await dbOrTx.query(
      `SELECT v.id, v.voucher_date, v.amount_paise, v.fund_id,
              f.name AS fund_name, f.scope AS fund_scope, f.code AS fund_code, cu.department AS custodian_dept
       FROM petty_vouchers v
       JOIN petty_funds f ON f.id = v.fund_id
       LEFT JOIN users cu ON cu.id = f.custodian_id
       WHERE v.status = 'recorded'
       ${voucherWhere}`,
      claimParams
    )
  ).rows;

  const items = [];
  for (const c of claimRows) {
    if (!c.department) continue;
    const cat = c.mileage_id || c.category === "fuel" ? "fuel" : c.category === "travel" ? "travel" : "other";
    items.push({
      kind: "claim",
      id: c.id,
      date: c.spend_date,
      month: c.spend_date.slice(0, 7),
      department: c.department,
      category: cat,
      amountPaise: Number(c.total_paise),
      words: `${c.category} claim`,
    });
  }
  for (const t of tripRows) {
    if (!t.department || approvedTrips.has(t.id)) continue;
    items.push({
      kind: "trip",
      id: t.id,
      date: t.start_date,
      month: t.start_date.slice(0, 7),
      department: t.department,
      category: "travel",
      amountPaise: Number(t.estimate_paise),
      words: `Trip estimate, ${t.from_city} to ${t.to_city}`,
    });
  }
  for (const v of voucherRows) {
    const dept = v.fund_scope === "department" ? v.fund_code : v.custodian_dept ?? null;
    if (!dept) continue;
    items.push({
      kind: "voucher",
      id: v.id,
      date: v.voucher_date,
      month: v.voucher_date.slice(0, 7),
      department: dept,
      category: "petty",
      amountPaise: Number(v.amount_paise),
      words: `Petty cash voucher, ${v.fund_name}`,
    });
  }

  return items.sort(
    (a, b) => a.date.localeCompare(b.date) || a.kind.localeCompare(b.kind) || numericId(a.id) - numericId(b.id)
  );
}

/**
 * Computes derived over-budget flags across requested months without persisting anything.
 * Returns Map<`${kind}:${id}`, flagObject>.
 */
export async function computeOverBudgetFlags(dbOrTx, monthFilter = null) {
  const monthArr = monthFilter ? [...new Set([...monthFilter].filter(Boolean))] : null;
  const items = await loadSpendItems(dbOrTx, monthArr);
  if (items.length === 0) return new Map();

  const bQuery = monthArr
    ? await dbOrTx.query(`SELECT * FROM budgets WHERE month = ANY($1::text[])`, [monthArr])
    : await dbOrTx.query(`SELECT * FROM budgets`);
  const budgetMap = new Map();
  for (const b of bQuery.rows) {
    if (b.amount_paise !== null && b.amount_paise !== undefined) {
      budgetMap.set(`${b.month}|${b.department}|${b.category}`, Number(b.amount_paise));
    }
  }

  const running = new Map();
  const flags = new Map();
  for (const it of items) {
    const key = `${it.month}|${it.department}|${it.category}`;
    const spentBeforePaise = running.get(key) ?? 0;
    const spentAfterPaise = spentBeforePaise + it.amountPaise;
    running.set(key, spentAfterPaise);
    const budgetPaise = budgetMap.get(key);
    if (budgetPaise !== undefined && spentAfterPaise > budgetPaise) {
      const overPaise = spentAfterPaise - budgetPaise;
      flags.set(`${it.kind}:${it.id}`, {
        kind: it.kind,
        id: it.id,
        date: it.date,
        month: it.month,
        department: it.department,
        category: it.category,
        amountPaise: it.amountPaise,
        budgetPaise,
        spentBeforePaise,
        spentAfterPaise,
        overPaise,
        words: `Over budget: ${BUDGET_CATEGORIES[it.category]} for ${it.department} in ${it.month} is ${spentAfterPaise} paise against ${budgetPaise} paise`,
      });
    }
  }
  return flags;
}

export async function budgetFlagFor(dbOrTx, kind, id, monthHint = null) {
  const flags = await computeOverBudgetFlags(dbOrTx, monthHint ? [monthHint] : null);
  return flags.get(`${kind}:${id}`) ?? null;
}

export async function getBudgetAndSpent(dbOrTx, month) {
  const cleanMonth = String(month ?? "").trim();
  if (!isValidMonth(cleanMonth)) return fail("Pick the month (YYYY-MM).", "month");

  const [bRowsRes, deptRowsRes, items, flags] = await Promise.all([
    dbOrTx.query(`SELECT * FROM budgets WHERE month = $1`, [cleanMonth]),
    dbOrTx.query(`SELECT code, name FROM departments ORDER BY code ASC`),
    loadSpendItems(dbOrTx, [cleanMonth]),
    computeOverBudgetFlags(dbOrTx, [cleanMonth]),
  ]);

  const deptNames = new Map(deptRowsRes.rows.map((d) => [d.code, d.name]));
  const cellMap = new Map();
  const ensureCell = (dept, category) => {
    const k = `${dept}|${category}`;
    if (!cellMap.has(k)) {
      cellMap.set(k, {
        month: cleanMonth,
        department: dept,
        departmentName: deptNames.get(dept) ?? dept,
        category,
        categoryLabel: BUDGET_CATEGORIES[category],
        budgetPaise: null,
        spentPaise: 0,
        overPaise: 0,
        version: 0,
        setBy: null,
        setAt: null,
      });
    }
    return cellMap.get(k);
  };

  for (const r of bRowsRes.rows) {
    const cell = ensureCell(r.department, r.category);
    cell.budgetPaise = r.amount_paise === null || r.amount_paise === undefined ? null : Number(r.amount_paise);
    cell.version = Number(r.version);
    cell.setBy = r.set_by ?? null;
    cell.setAt = r.set_at ? new Date(r.set_at).toISOString() : null;
  }

  for (const it of items) {
    const cell = ensureCell(it.department, it.category);
    cell.spentPaise += it.amountPaise;
  }

  const cells = [...cellMap.values()]
    .filter((c) => c.budgetPaise !== null || c.spentPaise > 0)
    .map((c) => ({
      ...c,
      overPaise: c.budgetPaise !== null && c.spentPaise > c.budgetPaise ? c.spentPaise - c.budgetPaise : 0,
    }))
    .sort(
      (a, b) =>
        a.department.localeCompare(b.department) || BUDGET_KEYS.indexOf(a.category) - BUDGET_KEYS.indexOf(b.category)
    );

  return {
    ok: true,
    record: {
      month: cleanMonth,
      cells,
      overBudgetItems: [...flags.values()],
    },
  };
}