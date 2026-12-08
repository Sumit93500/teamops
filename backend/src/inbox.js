import { can } from "./rbac.js";

export const INBOX_TYPES = ["leave", "correction", "expense", "asset", "place", "place-change"];

const fail = (error, field = null, httpStatus = 400) => ({
  ok: false,
  error,
  field,
  httpStatus,
});

function activeMgr(row) {
  if (!row.live_mgr_id || row.live_mgr_status === "inactive" || row.live_mgr_id === row.user_id) {
    return null;
  }
  return row.live_mgr_id;
}

function emptyTypeCounts() {
  return {
    leave: 0,
    correction: 0,
    expense: 0,
    asset: 0,
    place: 0,
    "place-change": 0,
  };
}

function isoOf(v) {
  return v instanceof Date ? v.toISOString() : String(v ?? "");
}

export async function getRequestsInbox(
  db,
  { viewerUser, viewerPerms, scope = "all", type = null, limit = 50, offset = 0 }
) {
  const cleanScope = String(scope ?? "all").trim().toLowerCase();
  if (!["all", "decide", "own"].includes(cleanScope)) {
    return fail("Scope must be all, decide, or own.", "scope");
  }
  const cleanType = type ? String(type).trim().toLowerCase() : null;
  if (cleanType && !INBOX_TYPES.includes(cleanType)) {
    return fail("Invalid request type filter.", "type");
  }
  const lim = Number(limit);
  const off = Number(offset);
  if (!Number.isInteger(lim) || lim < 1 || lim > 200) {
    return fail("Limit must be an integer between 1 and 200.", "limit");
  }
  if (!Number.isInteger(off) || off < 0) {
    return fail("Offset must be a non-negative integer.", "offset");
  }

  const viewerId = viewerUser.id;
  const viewerRole = viewerUser.role;
  const toDecide = [];
  const myOpen = [];

  const commonJoin = `JOIN users u ON u.id = r.user_id LEFT JOIN users mgr ON mgr.id = u.reporting_manager_id`;
  const selectUserCols = `u.name AS requester_name, mgr.id AS live_mgr_id, mgr.status AS live_mgr_status`;

  // 1. Leave requests
  if (!cleanType || cleanType === "leave") {
    const rows = (
      await db.query(
        `SELECT r.*, ${selectUserCols}
         FROM leave_requests r ${commonJoin}
         WHERE r.status = 'pending'
         ORDER BY r.created_at DESC, r.id DESC`
      )
    ).rows;
    const canLeaveApprove = can(viewerPerms, "leave:approve");
    for (const r of rows) {
      const mgrId = activeMgr(r);
      const item = {
        id: r.id,
        type: "leave",
        userId: r.user_id,
        requesterName: r.requester_name,
        status: r.status,
        stage: r.stage,
        appliedOn: r.applied_on,
        summary: `${r.leave_type}: ${r.from_date} to ${r.to_date} (${Number(r.days)}d)`,
        version: Number(r.version),
        createdAt: isoOf(r.created_at),
      };
      if (r.user_id === viewerId) {
        myOpen.push({ ...item, inboxBucket: "own" });
      } else {
        const decides =
          (r.stage === "manager" && (mgrId ? viewerId === mgrId : canLeaveApprove)) ||
          (r.stage === "hr" && canLeaveApprove);
        if (decides) toDecide.push({ ...item, inboxBucket: "decide" });
      }
    }
  }

  // 2. Attendance corrections
  if (!cleanType || cleanType === "correction") {
    const rows = (
      await db.query(
        `SELECT r.*, ${selectUserCols}
         FROM attendance_corrections r ${commonJoin}
         WHERE r.status = 'pending'
         ORDER BY r.created_at DESC, r.id DESC`
      )
    ).rows;
    const canAttApprove = can(viewerPerms, "attendance:approve");
    for (const r of rows) {
      const mgrId = activeMgr(r);
      const item = {
        id: r.id,
        type: "correction",
        userId: r.user_id,
        requesterName: r.requester_name,
        status: r.status,
        stage: r.stage,
        appliedOn: r.applied_on,
        summary: `${r.kind} on ${r.work_date} (session ${r.session_seq})`,
        version: Number(r.version),
        createdAt: isoOf(r.created_at),
      };
      if (r.user_id === viewerId) {
        myOpen.push({ ...item, inboxBucket: "own" });
      } else {
        const decides =
          (r.stage === "manager" && (mgrId ? viewerId === mgrId : canAttApprove)) ||
          (r.stage === "hr" && canAttApprove);
        if (decides) toDecide.push({ ...item, inboxBucket: "decide" });
      }
    }
  }

  // 3. Expense claims
  if (!cleanType || cleanType === "expense") {
    const rows = (
      await db.query(
        `SELECT r.*, ${selectUserCols}
         FROM expense_claims r ${commonJoin}
         WHERE r.status = 'pending'
         ORDER BY r.created_at DESC, r.id DESC`
      )
    ).rows;
    const canExpApprove = can(viewerPerms, "expenses:approve");
    for (const r of rows) {
      const mgrId = activeMgr(r);
      const item = {
        id: r.id,
        type: "expense",
        userId: r.user_id,
        requesterName: r.requester_name,
        status: r.status,
        stage: r.stage,
        appliedOn: r.applied_on,
        summary: `${r.category} claim (${r.spend_date})`,
        totalPaise: Number(r.total_paise),
        version: Number(r.version),
        createdAt: isoOf(r.created_at),
      };
      if (r.user_id === viewerId) {
        myOpen.push({ ...item, inboxBucket: "own" });
      } else {
        const decides =
          (r.stage === "manager" && (mgrId ? viewerId === mgrId : viewerRole === "fin" && canExpApprove)) ||
          (r.stage === "finance" && viewerRole === "fin" && canExpApprove) ||
          (r.stage === "admin" && viewerRole === "admin" && canExpApprove);
        if (decides) toDecide.push({ ...item, inboxBucket: "decide" });
      }
    }
  }

  // 4. Asset requests
  if (!cleanType || cleanType === "asset") {
    const rows = (
      await db.query(
        `SELECT r.*, ${selectUserCols}
         FROM asset_requests r ${commonJoin}
         WHERE r.status IN ('pending', 'approved')
         ORDER BY r.created_at DESC, r.id DESC`
      )
    ).rows;
    const canAssetApprove = can(viewerPerms, "assets:approve");
    for (const r of rows) {
      const mgrId = activeMgr(r);
      const item = {
        id: r.id,
        type: "asset",
        userId: r.user_id,
        requesterName: r.requester_name,
        status: r.status,
        stage: r.stage,
        appliedOn: r.applied_on,
        summary: `Asset request: ${r.asset_type}`,
        version: Number(r.version),
        createdAt: isoOf(r.created_at),
      };
      if (r.user_id === viewerId) {
        myOpen.push({ ...item, inboxBucket: "own" });
      } else if (r.status === "pending") {
        const decides =
          (r.stage === "manager" && (mgrId ? viewerId === mgrId : viewerRole === "admin" && canAssetApprove)) ||
          (r.stage === "admin" && viewerRole === "admin" && canAssetApprove);
        if (decides) toDecide.push({ ...item, inboxBucket: "decide" });
      }
    }
  }

  // 5. Place requests (temporary pending approvals + capture review waiting)
  if (!cleanType || cleanType === "place") {
    const rows = (
      await db.query(
        `SELECT r.*, ${selectUserCols}
         FROM saved_places r ${commonJoin}
         WHERE r.state = 'pending' OR r.review->>'status' = 'waiting'
         ORDER BY r.created_at DESC, r.id DESC`
      )
    ).rows;
    const canPlaceApprove = can(viewerPerms, "places:approve");
    const isHr = can(viewerPerms, "users:edit");
    for (const r of rows) {
      const mgrId = activeMgr(r);
      const isCaptureReview = r.review?.status === "waiting";
      const item = {
        id: r.id,
        type: "place",
        userId: r.user_id,
        requesterName: r.requester_name,
        status: isCaptureReview ? "waiting-review" : r.state,
        stage: isCaptureReview ? "hr-review" : r.stage ?? (mgrId ? "manager" : "hr"),
        summary: `${r.type} place: ${r.name}`,
        version: Number(r.version),
        createdAt: isoOf(r.created_at),
      };
      if (r.user_id === viewerId) {
        myOpen.push({ ...item, inboxBucket: "own" });
      } else {
        const decides = isCaptureReview
          ? isHr
          : r.type === "temporary" &&
            r.state === "pending" &&
            canPlaceApprove &&
            (mgrId ? viewerId === mgrId : isHr);
        if (decides) toDecide.push({ ...item, inboxBucket: "decide" });
      }
    }
  }

  // 6. Place change requests
  if (!cleanType || cleanType === "place-change") {
    const rows = (
      await db.query(
        `SELECT r.*, ${selectUserCols}
         FROM place_change_requests r ${commonJoin}
         WHERE r.status IN ('waiting-manager', 'waiting-it', 'armed')
         ORDER BY r.created_at DESC, r.id DESC`
      )
    ).rows;
    const canPlaceApprove = can(viewerPerms, "places:approve");
    const isHr = can(viewerPerms, "users:edit");
    for (const r of rows) {
      const mgrId = activeMgr(r);
      const item = {
        id: r.id,
        type: "place-change",
        userId: r.user_id,
        requesterName: r.requester_name,
        status: r.status,
        stage: r.stage ?? (mgrId ? "manager" : "hr"),
        summary: `Place change: ${r.place_name}`,
        version: Number(r.version),
        createdAt: isoOf(r.created_at),
      };
      if (r.user_id === viewerId) {
        myOpen.push({ ...item, inboxBucket: "own" });
      } else if (r.status === "waiting-manager") {
        const decides = canPlaceApprove && (mgrId ? viewerId === mgrId : isHr);
        if (decides) toDecide.push({ ...item, inboxBucket: "decide" });
      }
    }
  }

  toDecide.sort((a, b) => b.createdAt.localeCompare(a.createdAt) || b.id.localeCompare(a.id));
  myOpen.sort((a, b) => b.createdAt.localeCompare(a.createdAt) || b.id.localeCompare(a.id));

  const decideCounts = emptyTypeCounts();
  for (const x of toDecide) decideCounts[x.type] += 1;
  const ownCounts = emptyTypeCounts();
  for (const x of myOpen) ownCounts[x.type] += 1;

  const combined =
    cleanScope === "decide"
      ? toDecide
      : cleanScope === "own"
        ? myOpen
        : [...toDecide, ...myOpen];
  const paged = combined.slice(off, off + lim);

  return {
    ok: true,
    record: {
      counts: {
        toDecide: { total: toDecide.length, byType: decideCounts },
        myOpen: { total: myOpen.length, byType: ownCounts },
      },
      toDecide: cleanScope === "own" ? [] : toDecide.slice(off, off + lim),
      myOpen: cleanScope === "decide" ? [] : myOpen.slice(off, off + lim),
      items: paged,
      pagination: { limit: lim, offset: off, total: combined.length },
    },
  };
}