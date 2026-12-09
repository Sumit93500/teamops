import {
  approverFor,
  decidesRoute,
  getApprovalSettings,
  isFallbackAllowed,
  routeFor,
} from "./approvers.js";
import { officeNow } from "./geo.js";
import { can } from "./rbac.js";

export const INBOX_TYPES = [
  "leave",
  "correction",
  "expense",
  "asset",
  "place",
  "place-change",
  "it",
  "unlock",
  "travel",
  "advance",
  "petty-voucher",
  "petty-topup",
];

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
    it: 0,
    unlock: 0,
    travel: 0,
    advance: 0,
    "petty-voucher": 0,
    "petty-topup": 0,
  };
}

function isoOf(v) {
  return v instanceof Date ? v.toISOString() : String(v ?? "");
}

function routeMetaForInbox(route, viewerId) {
  return {
    via: route.via,
    delegatorId: route.delegatorId ?? null,
    delegationId: route.delegationId ?? null,
    escalated: route.escalated ?? null,
    previousApproverId: route.previousId ?? null,
    escalatedToViewer: Boolean(route.escalated && viewerId === route.approverId),
  };
}

function sentOnFromTs(v, fallback) {
  if (!v) return fallback;
  const ms = new Date(v).getTime();
  return Number.isNaN(ms) ? fallback : officeNow(ms).date;
}

export async function getRequestsInbox(
  db,
  { viewerUser, viewerPerms, scope = "all", type = null, limit = 50, offset = 0, now = Date.now() }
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
  const today = officeNow(now).date;
  const settings = await getApprovalSettings(db);
  const toDecide = [];
  const myOpen = [];

  const commonJoin = `JOIN users u ON u.id = r.user_id LEFT JOIN users mgr ON mgr.id = u.reporting_manager_id`;
  const selectUserCols = `u.name AS requester_name, mgr.id AS live_mgr_id, mgr.status AS live_mgr_status`;

  // 1. Leave requests (MG1 routeFor resolver + escalation)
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
    const canLeaveFallback = await isFallbackAllowed(db, {
      actorRole: viewerRole,
      actorPerms: viewerPerms,
      permission: "leave:approve",
      fallbackRole: settings.fallbackRole,
    });
    for (const r of rows) {
      const route = await routeFor(db, { userId: r.user_id, kind: "leave", sentOn: r.applied_on }, today);
      const mgrDone = (r.history ?? []).some((h) => h.stage === "manager" && h.decision === "approved");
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
        ...routeMetaForInbox(route, viewerId),
      };
      if (r.user_id === viewerId) {
        myOpen.push({ ...item, inboxBucket: "own" });
      } else {
        const decides =
          (r.stage === "manager" && (route.approverId ? decidesRoute(route, viewerId) : canLeaveFallback)) ||
          (r.stage === "hr" && (mgrDone || route.approverId ? canLeaveApprove : canLeaveFallback));
        if (decides) toDecide.push({ ...item, inboxBucket: "decide" });
      }
    }
  }

  // 2. Attendance corrections (MG1 routeFor + escalation)
  if (!cleanType || cleanType === "correction") {
    const rows = (
      await db.query(
        `SELECT r.*, ${selectUserCols}
         FROM attendance_corrections r ${commonJoin}
         WHERE r.status = 'pending'
         ORDER BY r.created_at DESC, r.id DESC`
      )
    ).rows;
    const canAttFallback = await isFallbackAllowed(db, {
      actorRole: viewerRole,
      actorPerms: viewerPerms,
      permission: "attendance:approve",
      fallbackRole: settings.fallbackRole,
    });
    for (const r of rows) {
      const route = await routeFor(db, { userId: r.user_id, kind: "attendance", sentOn: r.applied_on }, today);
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
        ...routeMetaForInbox(route, viewerId),
      };
      if (r.user_id === viewerId) {
        myOpen.push({ ...item, inboxBucket: "own" });
      } else {
        const decides = route.approverId ? decidesRoute(route, viewerId) : canAttFallback;
        if (decides) toDecide.push({ ...item, inboxBucket: "decide" });
      }
    }
  }

  // 3. Expense claims (MG1 routeFor on manager stage + Finance/Admin stages)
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
      const route = await routeFor(db, { userId: r.user_id, kind: "expenses", sentOn: r.applied_on }, today);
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
        ...routeMetaForInbox(route, viewerId),
      };
      if (r.user_id === viewerId) {
        myOpen.push({ ...item, inboxBucket: "own" });
      } else {
        const decides =
          (r.stage === "manager" &&
            (route.approverId ? decidesRoute(route, viewerId) : viewerRole === "fin" && canExpApprove)) ||
          (r.stage === "finance" && viewerRole === "fin" && canExpApprove) ||
          (r.stage === "admin" && viewerRole === "admin" && canExpApprove);
        if (decides) toDecide.push({ ...item, inboxBucket: "decide" });
      }
    }
  }

  // 4. Asset requests (MG1 routeFor on manager stage + Admin stage)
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
      const route = await routeFor(db, { userId: r.user_id, kind: "assets", sentOn: r.applied_on }, today);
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
        ...routeMetaForInbox(route, viewerId),
      };
      if (r.user_id === viewerId) {
        myOpen.push({ ...item, inboxBucket: "own" });
      } else if (r.status === "pending") {
        const decides =
          (r.stage === "manager" &&
            (route.approverId ? decidesRoute(route, viewerId) : viewerRole === "admin" && canAssetApprove)) ||
          (r.stage === "admin" && viewerRole === "admin" && canAssetApprove);
        if (decides) toDecide.push({ ...item, inboxBucket: "decide" });
      }
    }
  }

  // 5. Place requests (capture review waiting; legacy pre-CI3 pending temporary requests only)
  if (!cleanType || cleanType === "place") {
    const rows = (
      await db.query(
        `SELECT r.*, ${selectUserCols}
         FROM saved_places r ${commonJoin}
         WHERE (r.state = 'pending' AND r.origin IS DISTINCT FROM 'self')
            OR r.review->>'status' = 'waiting'
         ORDER BY r.created_at DESC, r.id DESC`
      )
    ).rows;
    const canPlaceApprove = can(viewerPerms, "places:approve");
    const isHr = can(viewerPerms, "users:edit");
    const canPlaceFallback = await isFallbackAllowed(db, {
      actorRole: viewerRole,
      actorPerms: viewerPerms,
      permission: "users:edit",
      fallbackRole: settings.fallbackRole,
    });
    for (const r of rows) {
      const route = await routeFor(
        db,
        { userId: r.user_id, kind: "places", sentOn: sentOnFromTs(r.created_at, today) },
        today
      );
      const isCaptureReview = r.review?.status === "waiting";
      const item = {
        id: r.id,
        type: "place",
        userId: r.user_id,
        requesterName: r.requester_name,
        status: isCaptureReview ? "waiting-review" : r.state,
        stage: isCaptureReview ? "hr-review" : r.stage ?? (route.approverId ? "manager" : "hr"),
        summary: `${r.type} place: ${r.name}`,
        version: Number(r.version),
        createdAt: isoOf(r.created_at),
        ...(!isCaptureReview ? routeMetaForInbox(route, viewerId) : {}),
      };
      if (r.user_id === viewerId) {
        myOpen.push({ ...item, inboxBucket: "own" });
      } else {
        const decides = isCaptureReview
          ? isHr
          : r.type === "temporary" &&
            r.state === "pending" &&
            r.origin !== "self" &&
            canPlaceApprove &&
            (route.approverId ? decidesRoute(route, viewerId) : canPlaceFallback);
        if (decides) toDecide.push({ ...item, inboxBucket: "decide" });
      }
    }
  }

  // 6. Place change requests (MG1 routeFor + escalation)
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
    const canPlaceFallback = await isFallbackAllowed(db, {
      actorRole: viewerRole,
      actorPerms: viewerPerms,
      permission: "users:edit",
      fallbackRole: settings.fallbackRole,
    });
    for (const r of rows) {
      const route = await routeFor(
        db,
        { userId: r.user_id, kind: "places", sentOn: sentOnFromTs(r.created_at, today) },
        today
      );
      const item = {
        id: r.id,
        type: "place-change",
        userId: r.user_id,
        requesterName: r.requester_name,
        status: r.status,
        stage: r.stage ?? (route.approverId ? "manager" : "hr"),
        summary: `Place change: ${r.place_name}`,
        version: Number(r.version),
        createdAt: isoOf(r.created_at),
        ...routeMetaForInbox(route, viewerId),
      };
      if (r.user_id === viewerId) {
        myOpen.push({ ...item, inboxBucket: "own" });
      } else if (r.status === "waiting-manager") {
        const decides =
          canPlaceApprove && (route.approverId ? decidesRoute(route, viewerId) : canPlaceFallback);
        if (decides) toDecide.push({ ...item, inboxBucket: "decide" });
      }
    }
  }

  // 7. IT approval requests (it:approve, role != 'it', awaiting-approval) & own open IT requests
  if (!cleanType || cleanType === "it") {
    const rows = (
      await db.query(
        `SELECT r.*, u.name AS requester_name
         FROM it_requests r
         JOIN users u ON u.id = r.requester_id
         WHERE r.state IN ('open', 'in-progress', 'awaiting-approval', 'approved', 'rejected')
         ORDER BY r.created_at DESC, r.id DESC`
      )
    ).rows;
    const isItApprover = can(viewerPerms, "it:approve") && viewerRole !== "it";
    const activeAdmins = isItApprover
      ? (await db.query("SELECT COUNT(*)::int AS cnt FROM users WHERE role = 'admin' AND status <> 'inactive'")).rows[0].cnt
      : 0;
    for (const r of rows) {
      const item = {
        id: r.id,
        type: "it",
        userId: r.requester_id,
        subjectPersonId: r.subject_person_id ?? null,
        requesterName: r.requester_name,
        status: r.state,
        stage: r.state === "awaiting-approval" ? "it-approval" : r.state,
        summary: `${r.type}: ${r.title}`,
        version: Number(r.version),
        createdAt: isoOf(r.created_at),
      };
      if (r.requester_id === viewerId) {
        myOpen.push({ ...item, inboxBucket: "own" });
      } else if (r.state === "awaiting-approval" && isItApprover) {
        const worked = Array.isArray(r.worked_by) && r.worked_by.includes(viewerId);
        const own = r.requester_id === viewerId || r.subject_person_id === viewerId;
        if (!worked && (!own || activeAdmins === 1)) {
          toDecide.push({ ...item, inboxBucket: "decide" });
        }
      }
    }
  }

  // 8. Unlock requests (open, still locked) for it:approve / accounts:unlock / users:edit (not own)
  if (!cleanType || cleanType === "unlock") {
    const nowIso = new Date(now).toISOString();
    const rows = (
      await db.query(
        `SELECT r.*, u.name AS requester_name
         FROM unlock_requests r
         JOIN users u ON u.id = r.user_id
         JOIN credentials c ON c.user_id = r.user_id
         WHERE r.status = 'open'
           AND c.locked_until IS NOT NULL
           AND c.locked_until > $1::timestamptz
         ORDER BY r.created_at DESC, r.id DESC`,
        [nowIso]
      )
    ).rows;
    const canUnlock =
      viewerRole !== "it" &&
      (can(viewerPerms, "it:approve") || can(viewerPerms, "accounts:unlock") || can(viewerPerms, "users:edit"));
    for (const r of rows) {
      const item = {
        id: r.id,
        type: "unlock",
        userId: r.user_id,
        requesterName: r.requester_name,
        status: r.status,
        stage: "unlock-approval",
        summary: `Account unlock: ${r.requester_name}`,
        version: Number(r.version),
        createdAt: isoOf(r.created_at),
      };
      if (r.user_id === viewerId) {
        myOpen.push({ ...item, inboxBucket: "own" });
      } else if (canUnlock) {
        toDecide.push({ ...item, inboxBucket: "decide" });
      }
    }
  }

  // 9. Trips (waiting-manager via MG1 'travel', waiting-finance via 'advances:manage')
  if (!cleanType || cleanType === "travel") {
    const rows = (
      await db.query(
        `SELECT r.*, ${selectUserCols}
         FROM trips r ${commonJoin}
         WHERE r.status IN ('waiting-manager', 'waiting-finance')
         ORDER BY r.created_at DESC, r.id DESC`
      )
    ).rows;
    const canTravelApprove = can(viewerPerms, "travel:approve");
    const canFinManage = can(viewerPerms, "advances:manage");
    const canTravelFallback = await isFallbackAllowed(db, {
      actorRole: viewerRole,
      actorPerms: viewerPerms,
      permission: "approvals:settings",
      fallbackRole: settings.fallbackRole,
    });
    for (const r of rows) {
      const route = await routeFor(db, { userId: r.user_id, kind: "travel", sentOn: r.applied_on }, today);
      const item = {
        id: r.id,
        type: "travel",
        userId: r.user_id,
        requesterName: r.requester_name,
        status: r.status,
        stage: r.status,
        appliedOn: r.applied_on,
        summary: `Trip: ${r.from_city} -> ${r.to_city} (${r.start_date}..${r.end_date})`,
        estimatePaise: Number(r.estimate_paise),
        advancePaise: Number(r.advance_paise),
        version: Number(r.version),
        createdAt: isoOf(r.created_at),
        ...routeMetaForInbox(route, viewerId),
      };
      if (r.user_id === viewerId) {
        myOpen.push({ ...item, inboxBucket: "own" });
      } else if (r.status === "waiting-manager") {
        const decides =
          canTravelApprove && (route.approverId ? decidesRoute(route, viewerId) : canTravelFallback);
        if (decides) toDecide.push({ ...item, inboxBucket: "decide" });
      } else if (r.status === "waiting-finance" && canFinManage) {
        toDecide.push({ ...item, inboxBucket: "decide" });
      }
    }
  }

  // 10. Advances (waiting-manager via MG1 'advance', waiting-finance via 'advances:manage')
  if (!cleanType || cleanType === "advance") {
    const rows = (
      await db.query(
        `SELECT r.*, ${selectUserCols}
         FROM advances r ${commonJoin}
         WHERE r.status IN ('waiting-manager', 'waiting-finance')
         ORDER BY r.created_at DESC, r.id DESC`
      )
    ).rows;
    const canTravelApprove = can(viewerPerms, "travel:approve");
    const canFinManage = can(viewerPerms, "advances:manage");
    const canAdvFallback = await isFallbackAllowed(db, {
      actorRole: viewerRole,
      actorPerms: viewerPerms,
      permission: "approvals:settings",
      fallbackRole: settings.fallbackRole,
    });
    for (const r of rows) {
      const route = await routeFor(db, { userId: r.user_id, kind: "advance", sentOn: r.applied_on }, today);
      const item = {
        id: r.id,
        type: "advance",
        userId: r.user_id,
        requesterName: r.requester_name,
        status: r.status,
        stage: r.status,
        appliedOn: r.applied_on,
        summary: `Advance (${Number(r.amount_paise)} paise)`,
        amountPaise: Number(r.amount_paise),
        tripId: r.trip_id ?? null,
        version: Number(r.version),
        createdAt: isoOf(r.created_at),
        ...routeMetaForInbox(route, viewerId),
      };
      if (r.user_id === viewerId) {
        myOpen.push({ ...item, inboxBucket: "own" });
      } else if (r.status === "waiting-manager") {
        const decides =
          canTravelApprove && (route.approverId ? decidesRoute(route, viewerId) : canAdvFallback);
        if (decides) toDecide.push({ ...item, inboxBucket: "decide" });
      } else if (r.status === "waiting-finance" && canFinManage) {
        toDecide.push({ ...item, inboxBucket: "decide" });
      }
    }
  }

  // 11. Petty cash vouchers above cap (waiting-finance -> pettycash:manage, never self/custodian)
  if (!cleanType || cleanType === "petty-voucher") {
    const rows = (
      await db.query(
        `SELECT v.*, f.name AS fund_name, f.custodian_id, u.name AS requester_name
         FROM petty_vouchers v
         JOIN petty_funds f ON f.id = v.fund_id
         JOIN users u ON u.id = v.recorded_by
         WHERE v.status = 'waiting-finance'
         ORDER BY v.recorded_at DESC, v.id DESC`
      )
    ).rows;
    const canPettyManage = can(viewerPerms, "pettycash:manage");
    for (const r of rows) {
      const item = {
        id: r.id,
        type: "petty-voucher",
        fundId: r.fund_id,
        userId: r.recorded_by,
        requesterName: r.requester_name,
        status: r.status,
        stage: "waiting-finance",
        appliedOn: r.voucher_date,
        summary: `Petty voucher ${r.fund_name} (${Number(r.amount_paise)} paise)`,
        amountPaise: Number(r.amount_paise),
        version: Number(r.version),
        createdAt: isoOf(r.recorded_at),
      };
      if (r.recorded_by === viewerId || r.custodian_id === viewerId) {
        myOpen.push({ ...item, inboxBucket: "own" });
      } else if (canPettyManage) {
        toDecide.push({ ...item, inboxBucket: "decide" });
      }
    }
  }

  // 12. Petty cash top-up requests (pending -> pettycash:manage, never fund custodian or asked_by for manual)
  if (!cleanType || cleanType === "petty-topup") {
    const rows = (
      await db.query(
        `SELECT t.*, f.name AS fund_name, f.custodian_id, f.float_paise, u.name AS requester_name
         FROM petty_topups t
         JOIN petty_funds f ON f.id = t.fund_id
         JOIN users u ON u.id = t.asked_by
         WHERE t.status = 'pending'
         ORDER BY t.asked_at DESC, t.id DESC`
      )
    ).rows;
    const canPettyManage = can(viewerPerms, "pettycash:manage");
    for (const r of rows) {
      const item = {
        id: r.id,
        type: "petty-topup",
        fundId: r.fund_id,
        userId: r.asked_by,
        requesterName: r.requester_name,
        status: r.status,
        why: r.why,
        stage: "waiting-finance",
        summary: `Petty cash top-up: ${r.fund_name}`,
        version: Number(r.version),
        createdAt: isoOf(r.asked_at),
      };
      if (r.custodian_id === viewerId || (r.why === "asked" && r.asked_by === viewerId)) {
        myOpen.push({ ...item, inboxBucket: "own" });
      } else if (canPettyManage) {
        toDecide.push({ ...item, inboxBucket: "decide" });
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