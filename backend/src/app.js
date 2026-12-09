import express from "express";
import {
  adminResetPassword,
  authenticateSessionToken,
  changeOwnPassword,
  inviteUser,
  loginWithPassword,
  logoutSession,
  MESSAGES,
  SESSION_COOKIE_NAME,
  SESSION_TTL_MS,
  setAccountEnabled,
  setPasswordWithToken,
  unlockAccount,
} from "./auth.js";
import {
  capEmail,
  createAccessDeniedRecorder,
  listAuditEntries,
  streamAuditCsv,
  writeAudit,
} from "./audit.js";
import { createRateLimiter } from "./rate-limit.js";
import { can, requireAuth, requirePermission, setPermissionOverrides } from "./rbac.js";
import { checkIn, checkOut, getAttendanceDay } from "./attendance.js";
import { dayNo, officeNow } from "./geo.js";
import {
  addHoliday,
  applyLeave,
  cancelLeave,
  closeLeaveYear,
  decideLeave,
  getLeaveBalances,
  getLeavePolicy,
  getLeaveRequest,
  listHolidays,
  listLeaveRequests,
  removeHoliday,
  setLeaveOpening,
  updateLeavePolicy,
} from "./leave.js";
import {
  cancelCorrection,
  decideCorrection,
  getCorrection,
  listCorrections,
  requestCorrection,
} from "./corrections.js";
import {
  createEmployee,
  deactivateEmployee,
  deleteEmployee,
  getEmployee,
  listEmployees,
  reactivateEmployee,
  revealEmployeeField,
  updateEmployee,
} from "./employees.js";
import { resolveEncryptionKey } from "./crypto.js";
import {
  cancelExpense,
  decideExpense,
  getExpense,
  listExpenses,
  payExpense,
  resubmitExpense,
  submitExpense,
} from "./expenses.js";
import {
  assignEmployeeOffice,
  createDepartment,
  createOffice,
  getCompany,
  getOffice,
  listDepartments,
  listOffices,
  setOfficeActive,
  updateCompany,
  updateDepartment,
  updateOffice,
} from "./org.js";
import {
  cancelPlaceChange,
  completePlaceChange,
  decidePlaceChange,
  decidePlaceReview,
  decideTemporaryPlace,
  getPlaceChange,
  getPlaceChoices,
  getPlaceSettings,
  listPlacesToReview,
  pinPlace,
  requestPlaceChange,
  requestTemporaryPlace,
  savePlaceSettings,
  setExtraOffices,
  setHomeEligible,
  currentTemporaryHome,
  setTemporaryHome,
  endTemporaryHome,
} from "./places.js";
import {
  approverFor,
  createDelegation,
  decidesRoute,
  endDelegation,
  getApprovalSettings,
  getPeopleManagerFlag,
  hasActiveDelegationTo,
  isPeopleManager,
  listDelegations,
  routeFor,
  setPeopleManager,
  updateApprovalSettings,
} from "./approvers.js";
import {
  assignAsset,
  cancelAssetRequest,
  closeAssetRequest,
  closeMaintenance,
  createAsset,
  decideAssetRequest,
  disposeAsset,
  fulfilAssetRequest,
  getAsset,
  getAssetDepreciation,
  getAssetRequest,
  listAssetRequests,
  listAssets,
  listAssetsNotReturned,
  openMaintenance,
  reportAssetIssue,
  retireAsset,
  returnAsset,
  submitAssetRequest,
  transferAsset,
  updateAsset,
} from "./assets.js";
import {
  createItem as createStockItem,
  createLocation as createStockLocation,
  getInventorySummary,
  getItem as getStockItem,
  listItems as listStockItems,
  listLocations as listStockLocations,
  listLowStock,
  listMovements as listStockMovements,
  listMyIssuedStock,
  listUnreturnedStock,
  recordMovement as recordStockMovement,
  recordOpeningBalance,
  reverseMovement as reverseStockMovement,
  updateItem as updateStockItem,
  updateLocation as updateStockLocation,
} from "./stock.js";
import {
  assignSeat,
  createLicence,
  getLicence,
  getLicenceCostSummary,
  listExpiringLicences,
  listLeaverSeats,
  listLicences,
  listMySeats,
  listUnderUsedLicences,
  renewLicence,
  revokeSeat,
  updateLicence,
} from "./licences.js";
import {
  addWorkComment,
  cancelWorkTask,
  createTask,
  deletePersonalTask,
  getTask,
  listTasks,
  reassignWorkTask,
  reopenWorkTask,
  setWorkTaskStatus,
  updateTask,
} from "./tasks.js";
import {
  createAnnouncement,
  endAnnouncement,
  getAnnouncement,
  listAnnouncements,
  markAnnouncementRead,
  publishAnnouncement,
  updateAnnouncement,
} from "./announcements.js";
import { getRequestsInbox } from "./inbox.js";
import {
  addItComment,
  assignItRequest,
  cancelItRequest,
  createItRequest,
  decideItRequest,
  decideUnlockRequest,
  getItRequest,
  getSlaSettings,
  listExitsWithoutOffboarding,
  listItActivity,
  listItRequests,
  listUnlockRequests,
  markActivityReviewed,
  openNewAccountRequest,
  openOffboardingRequest,
  prepareNewAccount,
  requestPublicUnlock,
  requestUnlock,
  resolveItRequest,
  resumeItRequest,
  submitItForApproval,
  tickOffboardingItem,
  updateSlaSettings,
  waiveOffboardingItem,
} from "./it.js";
import { createPostgresStorage } from "./storage.js";
import {
  cleanupUnreferencedFiles,
  listOwnerFiles,
  openFileForDownload,
  parseMultipartUpload,
  softDeleteFile,
  uploadFile,
} from "./files.js";
import {
  commitEmployeeImport,
  dryRunEmployeeImport,
  generateEmployeeTemplate,
  getImportHistoryRun,
  listImportHistory,
  parseImportMultipart,
} from "./imports.js";
import {
  commitOtherImport,
  dryRunOtherImport,
  generateOtherTemplate,
  IMPORT_KIND_PERMS,
} from "./imports-modules.js";
import { EXPORT_KIND_PERMS, EXPORT_MAX_ROWS, exportModuleData } from "./exports.js";
import {
  createReportSchedule,
  deleteReportSchedule,
  getReport,
  getReportSchedule,
  listReportSchedules,
  pauseReportSchedule,
  resumeReportSchedule,
  updateReportSchedule,
} from "./reports.js";
import { getExpenseSettings, updateExpenseSettings } from "./expense-settings.js";
import { getClaimLink, linkClaim } from "./claim-links.js";
import {
  cancelAdvance,
  decideAdvance,
  getAdvance,
  getAdvanceLedger,
  listAdvances,
  listOldAdvances,
  payAdvance,
  recordAdvanceRecovery,
  requestAdvance,
} from "./advances.js";
import {
  cancelTrip,
  closeTrip,
  decideTrip,
  getTrip,
  listTrips,
  requestTrip,
} from "./travel.js";
import { getMileage, listMileage, submitMileage } from "./mileage.js";
import { getBudgetAndSpent, setBudget } from "./budgets.js";
import {
  askTopup,
  decideTopup,
  decideVoucher,
  getFund,
  getTopup,
  getVoucher,
  isAnyFundCustodian,
  listCounts,
  listFunds,
  listTopups,
  listVouchers,
  reconcileFund,
  recordVoucher,
  setFund,
} from "./petty-cash.js";
import {
  authenticateSourceKey,
  createAttendanceSource,
  INGEST_ADMIN_PERMISSION,
  ingestPunchesBatch,
  listAttendanceSources,
  listIngestBatches,
  revokeSourceKey,
  rotateSourceKey,
  updateAttendanceSource,
} from "./ingest.js";
import { askNova, getNovaStatus, NOVA_DAILY_LIMIT } from "./nova.js";

function parseCookies(header) {
  const out = {};
  if (!header || typeof header !== "string") return out;
  for (const part of header.split(";")) {
    const idx = part.indexOf("=");
    if (idx === -1) continue;
    const name = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (!name) continue;
    try {
      out[name] = decodeURIComponent(val);
    } catch {
      out[name] = val;
    }
  }
  return out;
}

function buildCookieHeader(name, value, { maxAgeSec, secure }) {
  const parts = [
    `${name}=${encodeURIComponent(value)}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    `Max-Age=${maxAgeSec}`,
  ];
  if (secure) parts.push("Secure");
  return parts.join("; ");
}

function parseAllowedOrigins(raw) {
  return new Set(
    String(raw ?? "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
      .map((s) => {
        try {
          return new URL(s).origin;
        } catch {
          return s;
        }
      })
  );
}

const MUTATING_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);
const VALID_METHODS = new Set(["GET", "POST", "PUT", "PATCH", "DELETE"]);
const VALID_ACCESS = new Set(["public", "auth-only", "permission", "source-key"]);

export const ROUTE_RULES = Object.freeze([
  // Auth
  { method: "POST", path: "/auth/login", access: "public" },
  { method: "POST", path: "/auth/logout", access: "public" },
  { method: "POST", path: "/auth/set-password", access: "public" },
  { method: "GET", path: "/auth/me", access: "auth-only", allowMustChange: true },
  { method: "POST", path: "/auth/change-password", access: "auth-only", allowMustChange: true },

  // Admin & RBAC
  { method: "POST", path: "/admin/users/:id/invite", access: "permission", permission: "users:create" },
  { method: "POST", path: "/admin/users/:id/reset-password", access: "permission", permission: "users:reset-password" },
  { method: "POST", path: "/admin/users/:id/unlock", access: "permission", permission: "users:edit" },
  { method: "POST", path: "/admin/users/:id/disable", access: "permission", permission: "users:deactivate" },
  { method: "POST", path: "/admin/users/:id/enable", access: "permission", permission: "users:deactivate" },
  { method: "PUT", path: "/rbac/users/:userId/overrides", access: "permission", permission: "roles:manage" },

  // Audit
  { method: "GET", path: "/api/audit", access: "permission", permission: "audit:view" },
  { method: "GET", path: "/api/audit/export", access: "permission", permission: "audit:export" },

  // Attendance
  { method: "POST", path: "/api/attendance/check-in", access: "permission", permission: "attendance:mark" },
  { method: "POST", path: "/api/attendance/check-out", access: "permission", permission: "attendance:mark" },
  { method: "GET", path: "/api/attendance/today", access: "permission", permission: "attendance:view-own" },
  { method: "GET", path: "/api/attendance/days/:date", access: "permission", permission: "attendance:view-own" },

  // Places & settings
  { method: "GET", path: "/api/places/choices", access: "permission", permission: "attendance:mark" },
  { method: "GET", path: "/api/places/settings", access: "permission", permission: "offices:view", extraPermissions: ["users:edit"] },
  { method: "PUT", path: "/api/places/settings", access: "permission", permission: "users:edit" },
  { method: "PUT", path: "/api/places/users/:userId/home-eligible", access: "permission", permission: "users:edit" },
  { method: "PUT", path: "/api/places/users/:userId/extra-offices", access: "permission", permission: "users:edit" },
  { method: "POST", path: "/api/places/temporary", access: "permission", permission: "places:request" },
  { method: "POST", path: "/api/places/temporary/:id/decide", access: "permission", permission: "places:approve" },
  { method: "GET", path: "/api/places/temporary-home", access: "permission", permission: "places:request" },
  { method: "POST", path: "/api/places/temporary-home", access: "permission", permission: "places:request" },
  { method: "POST", path: "/api/places/temporary-home/:id/end", access: "permission", permission: "places:request" },
  { method: "GET", path: "/api/places/review", access: "permission", permission: "places:approve", extraPermissions: ["users:edit"] },
  { method: "POST", path: "/api/places/:id/review", access: "permission", permission: "users:edit" },
  { method: "POST", path: "/api/places/:id/pin", access: "permission", permission: "places:manage" },
  { method: "POST", path: "/api/places/:id/change-requests", access: "permission", permission: "places:request" },
  { method: "GET", path: "/api/places/change-requests/:id", access: "auth-only" },
  { method: "POST", path: "/api/places/change-requests/:id/decide", access: "permission", permission: "places:approve" },
  { method: "POST", path: "/api/places/change-requests/:id/complete", access: "permission", permission: "places:manage", departmentFallback: true },
  { method: "POST", path: "/api/places/change-requests/:id/cancel", access: "permission", permission: "places:request" },

  // Leave & holidays
  { method: "GET", path: "/api/leave/holidays", access: "permission", permission: "leave:view-own" },
  { method: "POST", path: "/api/leave/holidays", access: "permission", permission: "holidays:manage" },
  { method: "DELETE", path: "/api/leave/holidays/:id", access: "permission", permission: "holidays:manage" },
  { method: "GET", path: "/api/leave/policy", access: "permission", permission: "leave:view-own" },
  { method: "PUT", path: "/api/leave/policy", access: "permission", permission: "leave-policy:edit" },
  { method: "POST", path: "/api/leave/years/:year/close", access: "permission", permission: "leave-policy:edit" },
  { method: "POST", path: "/api/leave/openings", access: "permission", permission: "import:leave-balances" },
  { method: "GET", path: "/api/leave/balances", access: "permission", permission: "leave:view-own" },
  { method: "GET", path: "/api/leave/requests", access: "permission", permission: "leave:view-own" },
  { method: "GET", path: "/api/leave/requests/:id", access: "permission", permission: "leave:view-own" },
  { method: "POST", path: "/api/leave/requests", access: "permission", permission: "leave:create" },
  { method: "POST", path: "/api/leave/requests/:id/cancel", access: "permission", permission: "leave:cancel" },
  { method: "POST", path: "/api/leave/requests/:id/decide", access: "permission", permission: "leave:approve", managerFallback: true },

  // Attendance corrections
  { method: "GET", path: "/api/attendance/corrections", access: "permission", permission: "attendance:view-own" },
  { method: "GET", path: "/api/attendance/corrections/:id", access: "permission", permission: "attendance:view-own" },
  { method: "POST", path: "/api/attendance/corrections", access: "permission", permission: "attendance:regularize" },
  { method: "POST", path: "/api/attendance/corrections/:id/cancel", access: "permission", permission: "attendance:regularize" },
  { method: "POST", path: "/api/attendance/corrections/:id/decide", access: "permission", permission: "attendance:approve", managerFallback: true },

  // Employees & profiles
  { method: "GET", path: "/api/employees", access: "permission", permission: "dashboard:view" },
  { method: "GET", path: "/api/employees/:id", access: "permission", permission: "dashboard:view" },
  { method: "POST", path: "/api/employees", access: "permission", permission: "users:create" },
  { method: "PATCH", path: "/api/employees/:id", access: "permission", permission: "profile:edit-own", extraPermissions: ["users:edit", "salary:edit"] },
  { method: "POST", path: "/api/employees/:id/reveal", access: "permission", permission: "dashboard:view" },
  { method: "POST", path: "/api/employees/:id/deactivate", access: "permission", permission: "users:deactivate" },
  { method: "POST", path: "/api/employees/:id/reactivate", access: "permission", permission: "users:deactivate" },
  { method: "DELETE", path: "/api/employees/:id", access: "permission", permission: "users:delete" },
  { method: "GET", path: "/api/employees/:id/manager-flag", access: "permission", permission: "dashboard:view" },
  { method: "PUT", path: "/api/employees/:id/manager-flag", access: "permission", permission: "users:edit" },
  { method: "GET", path: "/api/approvers/resolve", access: "permission", permission: "dashboard:view" },
  { method: "GET", path: "/api/approvers/route", access: "permission", permission: "dashboard:view" },
  { method: "GET", path: "/api/delegations", access: "permission", permission: "approvals:delegate", extraPermissions: ["approvals:settings"] },
  { method: "POST", path: "/api/delegations", access: "permission", permission: "approvals:delegate", extraPermissions: ["approvals:settings"] },
  { method: "POST", path: "/api/delegations/:id/end", access: "permission", permission: "approvals:delegate", extraPermissions: ["approvals:settings"] },
  { method: "GET", path: "/api/approval-settings", access: "permission", permission: "approvals:view", extraPermissions: ["approvals:settings"] },
  { method: "PUT", path: "/api/approval-settings", access: "permission", permission: "approvals:settings" },

  // Departments
  { method: "GET", path: "/api/departments", access: "permission", permission: "dashboard:view" },
  { method: "POST", path: "/api/departments", access: "permission", permission: "departments:create" },
  { method: "PUT", path: "/api/departments/:code", access: "permission", permission: "departments:edit" },

  // Offices
  { method: "GET", path: "/api/offices", access: "permission", permission: "offices:view" },
  { method: "GET", path: "/api/offices/:id", access: "permission", permission: "offices:view" },
  { method: "POST", path: "/api/offices", access: "permission", permission: "offices:manage" },
  { method: "PUT", path: "/api/offices/:id", access: "permission", permission: "offices:manage" },
  { method: "POST", path: "/api/offices/:id/deactivate", access: "permission", permission: "offices:manage" },
  { method: "POST", path: "/api/offices/:id/reactivate", access: "permission", permission: "offices:manage" },
  { method: "PUT", path: "/api/offices/assign/:userId", access: "permission", permission: "offices:manage" },

  // Company profile
  { method: "GET", path: "/api/company", access: "permission", permission: "dashboard:view" },
  { method: "PUT", path: "/api/company", access: "permission", permission: "company:edit" },

  // Expenses
  { method: "GET", path: "/api/expenses", access: "permission", permission: "expenses:create", extraPermissions: ["expenses:view", "expenses:approve", "expenses:pay"] },
  { method: "GET", path: "/api/expenses/:id", access: "permission", permission: "expenses:create", extraPermissions: ["expenses:view", "expenses:approve", "expenses:pay"] },
  { method: "POST", path: "/api/expenses", access: "permission", permission: "expenses:create" },
  { method: "POST", path: "/api/expenses/:id/cancel", access: "permission", permission: "expenses:create" },
  { method: "POST", path: "/api/expenses/:id/resubmit", access: "permission", permission: "expenses:create" },
  { method: "POST", path: "/api/expenses/:id/decide", access: "permission", permission: "expenses:approve", managerFallback: true },
  { method: "POST", path: "/api/expenses/:id/pay", access: "permission", permission: "expenses:pay" },

  // Assets (static paths before parameterized :id paths)
  { method: "GET", path: "/api/assets", access: "permission", permission: "assets:view-own", extraPermissions: ["assets:view-all"] },
  { method: "GET", path: "/api/assets/not-returned", access: "permission", permission: "assets:view-all" },
  { method: "GET", path: "/api/assets/requests", access: "permission", permission: "assets:request", extraPermissions: ["assets:approve", "assets:assign", "assets:view-all"] },
  { method: "POST", path: "/api/assets/requests", access: "permission", permission: "assets:request" },
  { method: "GET", path: "/api/assets/requests/:id", access: "permission", permission: "assets:request", extraPermissions: ["assets:approve", "assets:assign", "assets:view-all"] },
  { method: "POST", path: "/api/assets/requests/:id/decide", access: "permission", permission: "assets:approve", managerFallback: true },
  { method: "POST", path: "/api/assets/requests/:id/fulfil", access: "permission", permission: "assets:assign" },
  { method: "POST", path: "/api/assets/requests/:id/cancel", access: "permission", permission: "assets:request" },
  { method: "POST", path: "/api/assets/requests/:id/close", access: "permission", permission: "assets:assign" },
  { method: "POST", path: "/api/assets/maintenance/:id/close", access: "permission", permission: "assets:maintain" },
  { method: "GET", path: "/api/assets/:id", access: "permission", permission: "assets:view-own", extraPermissions: ["assets:view-all"] },
  { method: "POST", path: "/api/assets", access: "permission", permission: "assets:manage" },
  { method: "PUT", path: "/api/assets/:id", access: "permission", permission: "assets:manage" },
  { method: "GET", path: "/api/assets/:id/depreciation", access: "permission", permission: "assets:view-values" },
  { method: "POST", path: "/api/assets/:id/assign", access: "permission", permission: "assets:issue" },
  { method: "POST", path: "/api/assets/:id/return", access: "permission", permission: "assets:issue" },
  { method: "POST", path: "/api/assets/:id/transfer", access: "permission", permission: "assets:issue" },
  { method: "POST", path: "/api/assets/:id/maintenance", access: "permission", permission: "assets:maintain" },
  { method: "POST", path: "/api/assets/:id/retire", access: "permission", permission: "assets:manage" },
  { method: "POST", path: "/api/assets/:id/dispose", access: "permission", permission: "assets:manage" },
  { method: "POST", path: "/api/assets/:id/report", access: "permission", permission: "assets:report" },

  // Stock & inventory (static paths before :id)
  { method: "GET", path: "/api/stock/my", access: "permission", permission: "dashboard:view" },
  { method: "GET", path: "/api/stock/not-returned", access: "permission", permission: "stock:view" },
  { method: "GET", path: "/api/stock/locations", access: "permission", permission: "stock:view" },
  { method: "POST", path: "/api/stock/locations", access: "permission", permission: "stock:move" },
  { method: "PUT", path: "/api/stock/locations/:id", access: "permission", permission: "stock:move" },
  { method: "GET", path: "/api/stock/items/low", access: "permission", permission: "stock:view" },
  { method: "GET", path: "/api/stock/items", access: "permission", permission: "stock:view" },
  { method: "GET", path: "/api/stock/items/:id", access: "permission", permission: "stock:view" },
  { method: "POST", path: "/api/stock/items", access: "permission", permission: "stock:move" },
  { method: "PUT", path: "/api/stock/items/:id", access: "permission", permission: "stock:move" },
  { method: "GET", path: "/api/stock/movements", access: "permission", permission: "stock:view" },
  { method: "POST", path: "/api/stock/movements", access: "permission", permission: "stock:move" },
  { method: "POST", path: "/api/stock/movements/:id/reverse", access: "permission", permission: "stock:move" },
  { method: "POST", path: "/api/stock/opening", access: "permission", permission: "import:stock-opening" },

  { method: "GET", path: "/api/inventory", access: "permission", permission: "inventory:view" },
  { method: "POST", path: "/api/inventory/movements", access: "permission", permission: "inventory:create" },
  { method: "PUT", path: "/api/inventory/items/:id", access: "permission", permission: "inventory:edit" },

  // Licences & seats (static paths before :id)
  { method: "GET", path: "/api/licences/my", access: "permission", permission: "dashboard:view" },
  { method: "GET", path: "/api/licences/expiring", access: "permission", permission: "it:licences-view-costs", extraPermissions: ["it:licences-manage"] },
  { method: "GET", path: "/api/licences/under-used", access: "permission", permission: "it:licences-view-costs", extraPermissions: ["it:licences-manage"] },
  { method: "GET", path: "/api/licences/not-returned", access: "permission", permission: "it:licences-view-costs", extraPermissions: ["it:licences-manage"] },
  { method: "GET", path: "/api/licences/costs", access: "permission", permission: "it:licences-view-costs" },
  { method: "POST", path: "/api/licences/seats/:id/revoke", access: "permission", permission: "it:licences-manage" },
  { method: "GET", path: "/api/licences", access: "permission", permission: "it:licences-view-costs", extraPermissions: ["it:licences-manage"] },
  { method: "GET", path: "/api/licences/:id", access: "permission", permission: "it:licences-view-costs", extraPermissions: ["it:licences-manage"] },
  { method: "POST", path: "/api/licences", access: "permission", permission: "it:licences-manage" },
  { method: "PUT", path: "/api/licences/:id", access: "permission", permission: "it:licences-manage" },
  { method: "POST", path: "/api/licences/:id/renew", access: "permission", permission: "it:licences-manage" },
  { method: "POST", path: "/api/licences/:id/assign", access: "permission", permission: "it:licences-manage" },

  // Tasks
  { method: "GET", path: "/api/tasks", access: "permission", permission: "tasks:own" },
  { method: "GET", path: "/api/tasks/:id", access: "permission", permission: "tasks:own" },
  { method: "POST", path: "/api/tasks", access: "permission", permission: "tasks:own" },
  { method: "PUT", path: "/api/tasks/:id", access: "permission", permission: "tasks:own" },
  { method: "DELETE", path: "/api/tasks/:id", access: "permission", permission: "tasks:own" },
  { method: "POST", path: "/api/tasks/:id/status", access: "permission", permission: "tasks:own" },
  { method: "POST", path: "/api/tasks/:id/reassign", access: "permission", permission: "tasks:own" },
  { method: "POST", path: "/api/tasks/:id/cancel", access: "permission", permission: "tasks:own" },
  { method: "POST", path: "/api/tasks/:id/reopen", access: "permission", permission: "tasks:own" },
  { method: "POST", path: "/api/tasks/:id/comments", access: "permission", permission: "tasks:own" },

  // Announcements (static paths before :id)
  { method: "GET", path: "/api/announcements/all", access: "permission", permission: "announcements:create" },
  { method: "GET", path: "/api/announcements", access: "permission", permission: "announcements:view" },
  { method: "GET", path: "/api/announcements/:id", access: "permission", permission: "announcements:view" },
  { method: "POST", path: "/api/announcements", access: "permission", permission: "announcements:create" },
  { method: "PUT", path: "/api/announcements/:id", access: "permission", permission: "announcements:create" },
  { method: "POST", path: "/api/announcements/:id/pin", access: "permission", permission: "announcements:create" },
  { method: "POST", path: "/api/announcements/:id/publish", access: "permission", permission: "announcements:create" },
  { method: "POST", path: "/api/announcements/:id/end", access: "permission", permission: "announcements:create" },
  { method: "POST", path: "/api/announcements/:id/read", access: "permission", permission: "announcements:view" },

  // Requests inbox
  { method: "GET", path: "/api/inbox", access: "permission", permission: "requests:view-own" },

  // IT desk & unlock requests (static paths before :id)
  { method: "POST", path: "/auth/unlock-request", access: "public" },
  { method: "GET", path: "/api/it/sla", access: "permission", permission: "it:requests-handle", extraPermissions: ["it:approve"] },
  { method: "PUT", path: "/api/it/sla", access: "permission", permission: "it:approve" },
  { method: "GET", path: "/api/it/activity", access: "permission", permission: "it:activity-review" },
  { method: "POST", path: "/api/it/activity/:id/review", access: "permission", permission: "it:activity-review" },
  { method: "GET", path: "/api/it/exits-without-offboarding", access: "permission", permission: "it:requests-handle", extraPermissions: ["it:approve", "it:offboard"] },
  { method: "POST", path: "/api/it/offboarding", access: "permission", permission: "it:offboard", extraPermissions: ["users:deactivate"] },
  { method: "GET", path: "/api/it/unlock-requests", access: "permission", permission: "it:approve", extraPermissions: ["accounts:unlock", "users:edit"] },
  { method: "POST", path: "/api/it/unlock-requests", access: "permission", permission: "it:requests-create" },
  { method: "POST", path: "/api/it/unlock-requests/:id/decide", access: "permission", permission: "it:approve", extraPermissions: ["accounts:unlock", "users:edit"] },
  { method: "POST", path: "/api/it/new-account", access: "permission", permission: "users:create", extraPermissions: ["it:account-prepare"] },
  { method: "GET", path: "/api/it/requests", access: "permission", permission: "it:requests-create", extraPermissions: ["it:requests-handle", "it:approve"] },
  { method: "POST", path: "/api/it/requests", access: "permission", permission: "it:requests-create" },
  { method: "GET", path: "/api/it/requests/:id", access: "permission", permission: "it:requests-create", extraPermissions: ["it:requests-handle", "it:approve"] },
  { method: "POST", path: "/api/it/requests/:id/assign", access: "permission", permission: "it:requests-handle", extraPermissions: ["it:approve"] },
  { method: "POST", path: "/api/it/requests/:id/comments", access: "permission", permission: "it:requests-create", extraPermissions: ["it:requests-handle", "it:approve"] },
  { method: "POST", path: "/api/it/requests/:id/prepare", access: "permission", permission: "it:account-prepare" },
  { method: "POST", path: "/api/it/requests/:id/submit", access: "permission", permission: "it:requests-handle" },
  { method: "POST", path: "/api/it/requests/:id/decide", access: "permission", permission: "it:approve" },
  { method: "POST", path: "/api/it/requests/:id/resume", access: "permission", permission: "it:requests-handle" },
  { method: "POST", path: "/api/it/requests/:id/cancel", access: "permission", permission: "it:requests-create", extraPermissions: ["it:requests-handle"] },
  { method: "POST", path: "/api/it/requests/:id/resolve", access: "permission", permission: "it:requests-handle", extraPermissions: ["it:approve"] },
  { method: "POST", path: "/api/it/requests/:id/checklist/:key/tick", access: "permission", permission: "it:offboard", extraPermissions: ["it:approve"] },
  { method: "POST", path: "/api/it/requests/:id/checklist/:key/waive", access: "permission", permission: "it:approve" },

  // Files (owner-scoped authorization inside handlers; 404 when reader has no access)
  { method: "GET", path: "/api/files", access: "auth-only" },
  { method: "POST", path: "/api/files", access: "auth-only" },
  { method: "POST", path: "/api/files/cleanup", access: "permission", permission: "settings:edit" },
  { method: "GET", path: "/api/files/:id", access: "auth-only" },
  { method: "DELETE", path: "/api/files/:id", access: "auth-only" },

  // Imports (two-phase dry-run + atomic commit + history; each kind uses its exact import permission)
  { method: "POST", path: "/api/import/employees/dry-run", access: "permission", permission: "import:employees" },
  { method: "POST", path: "/api/import/employees/commit", access: "permission", permission: "import:employees" },
  { method: "GET", path: "/api/import/employees/template", access: "permission", permission: "import:employees" },
  ...Object.entries(IMPORT_KIND_PERMS).flatMap(([kind, cfg]) => [
    { method: "POST", path: `/api/import/${kind}/dry-run`, access: "permission", permission: cfg.permission },
    { method: "POST", path: `/api/import/${kind}/commit`, access: "permission", permission: cfg.permission },
    { method: "GET", path: `/api/import/${kind}/template`, access: "permission", permission: cfg.permission },
  ]),
  { method: "GET", path: "/api/import/history", access: "permission", permission: "import:history-view" },
  { method: "GET", path: "/api/import/history/:id", access: "permission", permission: "import:history-view" },

  // Exports (scoped, hidden fields enforced, paise->rupees 2dp, streamed, capped 50,000 rows, audited)
  ...Object.entries(EXPORT_KIND_PERMS).map(([kind, cfg]) => ({
    method: "GET",
    path: `/api/export/${kind}`,
    access: "permission",
    permission: cfg.permission,
    ...(cfg.extraPermissions ? { extraPermissions: cfg.extraPermissions } : {}),
  })),

  // Reports & Scheduled Reports
  { method: "GET", path: "/api/reports/:kind", access: "permission", permission: "reports:view" },
  { method: "GET", path: "/api/report-schedules", access: "permission", permission: "reports:view" },
  { method: "POST", path: "/api/report-schedules", access: "permission", permission: "reports:create" },
  { method: "GET", path: "/api/report-schedules/:id", access: "permission", permission: "reports:view" },
  { method: "PUT", path: "/api/report-schedules/:id", access: "permission", permission: "reports:create" },
  { method: "POST", path: "/api/report-schedules/:id/pause", access: "permission", permission: "reports:create" },
  { method: "POST", path: "/api/report-schedules/:id/resume", access: "permission", permission: "reports:create" },
  { method: "DELETE", path: "/api/report-schedules/:id", access: "permission", permission: "reports:create" },

  // Travel, Advances, Claim Links, Mileage & Expense Settings (TE1 part 1)
  { method: "GET", path: "/api/trips", access: "permission", permission: "travel:request", extraPermissions: ["travel:approve", "advances:manage", "travel:settings", "expenses:view", "approvals:settings"] },
  { method: "GET", path: "/api/trips/:id", access: "permission", permission: "travel:request", extraPermissions: ["travel:approve", "advances:manage", "travel:settings", "expenses:view", "approvals:settings"] },
  { method: "POST", path: "/api/trips", access: "permission", permission: "travel:request" },
  { method: "POST", path: "/api/trips/:id/decide", access: "permission", permission: "travel:approve", extraPermissions: ["advances:manage", "approvals:settings"], managerFallback: true },
  { method: "POST", path: "/api/trips/:id/cancel", access: "permission", permission: "travel:request" },
  { method: "POST", path: "/api/trips/:id/close", access: "permission", permission: "travel:request", extraPermissions: ["advances:manage"] },

  { method: "GET", path: "/api/advances/ledger", access: "permission", permission: "advances:request", extraPermissions: ["advances:manage", "expenses:view", "approvals:settings"] },
  { method: "GET", path: "/api/advances/old", access: "permission", permission: "advances:manage" },
  { method: "GET", path: "/api/advances", access: "permission", permission: "advances:request", extraPermissions: ["travel:approve", "advances:manage", "expenses:view", "approvals:settings"] },
  { method: "GET", path: "/api/advances/:id", access: "permission", permission: "advances:request", extraPermissions: ["travel:approve", "advances:manage", "expenses:view", "approvals:settings"] },
  { method: "POST", path: "/api/advances", access: "permission", permission: "advances:request" },
  { method: "POST", path: "/api/advances/:id/decide", access: "permission", permission: "travel:approve", extraPermissions: ["advances:manage", "approvals:settings"], managerFallback: true },
  { method: "POST", path: "/api/advances/:id/cancel", access: "permission", permission: "advances:request" },
  { method: "POST", path: "/api/advances/:id/pay", access: "permission", permission: "advances:manage" },
  { method: "POST", path: "/api/advances/:id/recover", access: "permission", permission: "advances:manage" },

  { method: "GET", path: "/api/claim-links/:claimId", access: "permission", permission: "expenses:create", extraPermissions: ["expenses:view", "expenses:approve", "expenses:pay", "advances:manage"] },
  { method: "POST", path: "/api/claim-links", access: "permission", permission: "expenses:create" },

  { method: "GET", path: "/api/mileage", access: "permission", permission: "expenses:create", extraPermissions: ["expenses:view", "expenses:approve", "expenses:pay", "advances:manage"] },
  { method: "GET", path: "/api/mileage/:id", access: "permission", permission: "expenses:create", extraPermissions: ["expenses:view", "expenses:approve", "expenses:pay", "advances:manage"] },
  { method: "POST", path: "/api/mileage", access: "permission", permission: "expenses:create" },

  { method: "GET", path: "/api/expense-settings", access: "permission", permission: "travel:request", extraPermissions: ["advances:request", "travel:settings", "advances:manage"] },
  { method: "PUT", path: "/api/expense-settings", access: "permission", permission: "travel:settings" },

  // Petty cash & Budgets (TE1 part 2)
  { method: "GET", path: "/api/petty-cash/funds", access: "permission", permission: "pettycash:view", extraPermissions: ["pettycash:manage"], custodianFallback: true },
  { method: "POST", path: "/api/petty-cash/funds", access: "permission", permission: "pettycash:manage" },
  { method: "GET", path: "/api/petty-cash/funds/:id", access: "permission", permission: "pettycash:view", extraPermissions: ["pettycash:manage"], custodianFallback: true },
  { method: "PUT", path: "/api/petty-cash/funds/:id", access: "permission", permission: "pettycash:manage" },
  { method: "GET", path: "/api/petty-cash/funds/:id/counts", access: "permission", permission: "pettycash:view", extraPermissions: ["pettycash:manage"], custodianFallback: true },
  { method: "POST", path: "/api/petty-cash/funds/:id/count", access: "permission", permission: "pettycash:manage", custodianFallback: true },
  { method: "POST", path: "/api/petty-cash/funds/:id/vouchers", access: "permission", permission: "pettycash:manage", custodianFallback: true },
  { method: "POST", path: "/api/petty-cash/funds/:id/topups", access: "permission", permission: "pettycash:manage", custodianFallback: true },
  { method: "GET", path: "/api/petty-cash/vouchers", access: "permission", permission: "pettycash:view", extraPermissions: ["pettycash:manage"], custodianFallback: true },
  { method: "GET", path: "/api/petty-cash/vouchers/:id", access: "permission", permission: "pettycash:view", extraPermissions: ["pettycash:manage"], custodianFallback: true },
  { method: "POST", path: "/api/petty-cash/vouchers/:id/decide", access: "permission", permission: "pettycash:manage" },
  { method: "GET", path: "/api/petty-cash/topups", access: "permission", permission: "pettycash:view", extraPermissions: ["pettycash:manage"], custodianFallback: true },
  { method: "GET", path: "/api/petty-cash/topups/:id", access: "permission", permission: "pettycash:view", extraPermissions: ["pettycash:manage"], custodianFallback: true },
  { method: "POST", path: "/api/petty-cash/topups/:id/decide", access: "permission", permission: "pettycash:manage" },

  { method: "GET", path: "/api/budgets", access: "permission", permission: "budgets:manage" },
  { method: "GET", path: "/api/budgets/:month", access: "permission", permission: "budgets:manage" },
  { method: "PUT", path: "/api/budgets", access: "permission", permission: "budgets:manage" },

  // Attendance source ingest & Nova AI provider (Step 18)
  { method: "POST", path: "/api/ingest/punches", access: "source-key" },
  { method: "GET", path: "/api/attendance-sources", access: "permission", permission: INGEST_ADMIN_PERMISSION },
  { method: "POST", path: "/api/attendance-sources", access: "permission", permission: INGEST_ADMIN_PERMISSION },
  { method: "PUT", path: "/api/attendance-sources/:id", access: "permission", permission: INGEST_ADMIN_PERMISSION },
  { method: "POST", path: "/api/attendance-sources/:id/rotate-key", access: "permission", permission: INGEST_ADMIN_PERMISSION },
  { method: "POST", path: "/api/attendance-sources/:id/keys/:keyId/revoke", access: "permission", permission: INGEST_ADMIN_PERMISSION },
  { method: "GET", path: "/api/attendance-sources/:id/batches", access: "permission", permission: INGEST_ADMIN_PERMISSION },
  { method: "GET", path: "/api/nova/status", access: "auth-only" },
  { method: "POST", path: "/api/nova/ask", access: "auth-only" },
]);

function validateRule(rule) {
  if (!rule || !VALID_METHODS.has(rule.method) || typeof rule.path !== "string" || !VALID_ACCESS.has(rule.access)) {
    throw new Error(`Invalid route rule: ${JSON.stringify(rule)}`);
  }
  if ((rule.path.startsWith("/api/") || rule.path.startsWith("/admin/")) && rule.access === "public") {
    throw new Error(`Protected namespace route cannot be public: ${rule.method} ${rule.path}`);
  }
  if (rule.access === "permission" && (!rule.permission || typeof rule.permission !== "string")) {
    throw new Error(`Permissioned route missing permission string: ${rule.method} ${rule.path}`);
  }
}

export function createApp({
  db,
  now = () => Date.now(),
  sessionTtlMs = SESSION_TTL_MS,
  cookieSecure = process.env.NODE_ENV === "production" || process.env.COOKIE_SECURE === "true",
  trustProxy = Number(process.env.TRUST_PROXY ?? (process.env.NODE_ENV === "production" ? 1 : 0)),
  allowedOrigins = process.env.ALLOWED_ORIGINS ?? "",
  rateLimit = { ipMaxAttempts: 20, emailMaxAttempts: 10, windowMs: 60_000 },
  ingestRateLimit = { maxAttempts: 60, windowMs: 60_000 },
  accessDeniedWindowMs = 60_000,
  encryptionKey = undefined,
  storage = undefined,
  exportMaxRows = EXPORT_MAX_ROWS,
  verifyPasswordFn = undefined,
  mailer = undefined,
  novaProvider = null,
  novaDailyLimit = NOVA_DAILY_LIMIT,
  registerRoutes = null,
} = {}) {
  resolveEncryptionKey(encryptionKey);
  const fileStorage = storage ?? createPostgresStorage(db);
  const app = express();
  app.set("trust proxy", trustProxy);
  app.use(express.json());

  const configuredOrigins = parseAllowedOrigins(allowedOrigins);

  // Reject state-changing requests carrying a disallowed Origin header.
  app.use((req, res, next) => {
    if (!MUTATING_METHODS.has(req.method)) return next();
    const rawOrigin = req.headers.origin;
    if (!rawOrigin) return next();
    let parsedOrigin = null;
    try {
      parsedOrigin = new URL(rawOrigin).origin;
    } catch {
      parsedOrigin = null;
    }
    const host = req.get("host");
    const selfOrigin = host ? `${req.protocol}://${host}` : null;
    if (parsedOrigin && (parsedOrigin === selfOrigin || configuredOrigins.has(parsedOrigin))) {
      return next();
    }
    return res.status(403).json({ ok: false, error: "Origin not allowed.", field: null });
  });

  const ipMax = rateLimit.ipMaxAttempts ?? rateLimit.maxAttempts ?? 20;
  const emailMax = rateLimit.emailMaxAttempts ?? rateLimit.maxAttempts ?? 10;
  const windowMs = rateLimit.windowMs ?? 60_000;

  const ipLimiter = createRateLimiter({ maxAttempts: ipMax, windowMs, now });
  const emailLimiter = createRateLimiter({ maxAttempts: emailMax, windowMs, now });
  const ingestLimiter = createRateLimiter({
    maxAttempts: ingestRateLimit.maxAttempts ?? 60,
    windowMs: ingestRateLimit.windowMs ?? 60_000,
    now,
  });
  const recordAccessDenied = createAccessDeniedRecorder({ windowMs: accessDeniedWindowMs });

  app.use(async (req, res, next) => {
    req.db = db;
    req.now = now;
    req.recordAccessDenied = recordAccessDenied;
    const cookies = parseCookies(req.headers.cookie);
    req.sessionToken = cookies[SESSION_COOKIE_NAME] ?? null;
    req.auth = await authenticateSessionToken(db, req.sessionToken, now());
    next();
  });

  const sendResult = (res, result) => {
    if (!result.ok) {
      return res.status(result.httpStatus ?? 400).json({
        ok: false,
        error: result.error,
        field: result.field ?? null,
      });
    }
    return res.json({ ok: true, record: result.record });
  };

  function guardFor(rule) {
    if (rule.access === "public") return [];
    if (rule.access === "auth-only") {
      return [requireAuth({ allowMustChange: Boolean(rule.allowMustChange) })];
    }
    if (rule.access === "source-key") {
      return [
        async (req, res, next) => {
          const auth = await authenticateSourceKey(db, req.headers.authorization, {
            rateLimiter: ingestLimiter,
            now: now(),
          });
          if (!auth.ok) {
            if (auth.httpStatus === 429 && auth.retryAfterSec) {
              res.setHeader("Retry-After", String(auth.retryAfterSec));
            }
            return res.status(auth.httpStatus ?? 401).json({
              ok: false,
              error: auth.error,
              field: auth.field ?? null,
            });
          }
          req.ingestSource = auth.source;
          req.ingestKey = auth.key;
          return next();
        },
      ];
    }
    if (!rule.extraPermissions && !rule.managerFallback && !rule.departmentFallback && !rule.custodianFallback) {
      return [requirePermission(rule.permission)];
    }

    const authGate = requireAuth();
    return [
      authGate,
      async (req, res, next) => {
        const accepted = [rule.permission, ...(rule.extraPermissions ?? [])];
        let allowed = accepted.some((p) => can(req.auth.permissions, p));

        if (!allowed && rule.managerFallback) {
          const isMgrOrDelegate =
            (await isPeopleManager(db, req.auth.user.id)) ||
            (await hasActiveDelegationTo(db, req.auth.user.id, officeNow(now()).date));
          allowed = isMgrOrDelegate;
        }

        if (!allowed && rule.departmentFallback) {
          const settings = await getPlaceSettings(db);
          allowed = Boolean(settings.manageDepartment && req.auth.user.department === settings.manageDepartment);
        }

        if (!allowed && rule.custodianFallback) {
          allowed = await isAnyFundCustodian(db, req.auth.user.id);
        }

        if (!allowed) {
          await recordAccessDenied(db, {
            actorId: req.auth.user.id,
            userId: req.auth.user.id,
            permission: rule.permission,
            method: req.method,
            routePattern: rule.path,
            path: req.originalUrl || req.path,
            detail: `Denied permission: ${rule.permission}`,
            now: now(),
          });
          return res.status(403).json({
            ok: false,
            error: "You don't have permission to do that.",
            field: null,
          });
        }
        return next();
      },
    ];
  }

  async function enforceAuthRateLimit(req, res, cleanEmail) {
    const ip = req.ip || req.socket?.remoteAddress || "unknown";
    const ipCheck = ipLimiter.check(`ip:${ip}`);
    const emailCheck = cleanEmail ? emailLimiter.check(`email:${cleanEmail}`) : { allowed: true, shouldAudit: false };

    if (!ipCheck.allowed || !emailCheck.allowed) {
      if (!ipCheck.allowed && ipCheck.shouldAudit) {
        await writeAudit(db, {
          actorId: null,
          userId: null,
          kind: "signin-rate-limited",
          detail: "Auth rate limit exceeded by IP.",
          meta: { keyType: "ip", key: `ip:${ip}`, retryAfterSec: ipCheck.retryAfterSec },
          now: new Date(now()),
        });
      }
      if (!emailCheck.allowed && emailCheck.shouldAudit) {
        await writeAudit(db, {
          actorId: null,
          userId: null,
          kind: "signin-rate-limited",
          detail: "Auth rate limit exceeded by email.",
          meta: { keyType: "email", key: `email:${capEmail(cleanEmail)}`, email: capEmail(cleanEmail), retryAfterSec: emailCheck.retryAfterSec },
          now: new Date(now()),
        });
      }
      const retryAfter = Math.max(ipCheck.retryAfterSec ?? 0, emailCheck.retryAfterSec ?? 0, 1);
      res.setHeader("Retry-After", String(retryAfter));
      res.status(429).json({ ok: false, error: MESSAGES.rateLimited, field: null });
      return false;
    }
    return true;
  }

  const handlers = {
    "POST /auth/login": async (req, res) => {
      const { email, password } = req.body ?? {};
      const cleanEmail = String(email ?? "").trim().toLowerCase();

      if (!(await enforceAuthRateLimit(req, res, cleanEmail))) return;

      const result = await loginWithPassword(db, {
        email,
        password,
        now: now(),
        sessionTtlMs,
        verifyPasswordFn,
      });

      if (!result.ok) {
        return res.status(result.httpStatus ?? 401).json({
          ok: false,
          error: result.error,
          field: result.field ?? null,
        });
      }

      res.setHeader(
        "Set-Cookie",
        buildCookieHeader(SESSION_COOKIE_NAME, result.token, {
          maxAgeSec: Math.floor(sessionTtlMs / 1000),
          secure: cookieSecure,
        })
      );
      return res.json({ ok: true, record: result.record });
    },

    "POST /auth/logout": async (req, res) => {
      const result = await logoutSession(db, {
        sessionId: req.auth?.sessionId ?? null,
        userId: req.auth?.user?.id ?? null,
        now: now(),
      });
      res.setHeader(
        "Set-Cookie",
        buildCookieHeader(SESSION_COOKIE_NAME, "", {
          maxAgeSec: 0,
          secure: cookieSecure,
        })
      );
      return res.json({ ok: true, record: result.record });
    },

    "POST /auth/set-password": async (req, res) => {
      const body = req.body ?? {};
      const token = body.token ?? "";
      const newPassword = body.newPassword ?? body.password ?? "";
      return sendResult(res, await setPasswordWithToken(db, { token, newPassword, now: now() }));
    },

    "GET /auth/me": (req, res) => {
      return res.json({
        ok: true,
        record: {
          user: req.auth.user,
          mustChange: req.auth.mustChange,
          permissions: req.auth.permissions,
        },
      });
    },

    "POST /auth/change-password": async (req, res) => {
      const body = req.body ?? {};
      const currentPassword = body.currentPassword ?? body.current ?? "";
      const newPassword = body.newPassword ?? body.password ?? "";
      return sendResult(
        res,
        await changeOwnPassword(db, {
          userId: req.auth.user.id,
          currentPassword,
          newPassword,
          currentSessionId: req.auth.sessionId,
          now: now(),
        })
      );
    },

    "POST /admin/users/:id/invite": async (req, res) => {
      return sendResult(
        res,
        await inviteUser(db, {
          actorId: req.auth.user.id,
          targetUserId: req.params.id,
          now: now(),
          mailer,
        })
      );
    },

    "POST /admin/users/:id/reset-password": async (req, res) => {
      return sendResult(
        res,
        await adminResetPassword(db, {
          actorId: req.auth.user.id,
          targetUserId: req.params.id,
          now: now(),
          mailer,
        })
      );
    },

    "POST /admin/users/:id/unlock": async (req, res) => {
      return sendResult(
        res,
        await unlockAccount(db, {
          actorId: req.auth.user.id,
          targetUserId: req.params.id,
          now: now(),
        })
      );
    },

    "POST /admin/users/:id/disable": async (req, res) => {
      return sendResult(
        res,
        await setAccountEnabled(db, {
          actorId: req.auth.user.id,
          targetUserId: req.params.id,
          enabled: false,
          now: now(),
        })
      );
    },

    "POST /admin/users/:id/enable": async (req, res) => {
      return sendResult(
        res,
        await setAccountEnabled(db, {
          actorId: req.auth.user.id,
          targetUserId: req.params.id,
          enabled: true,
          now: now(),
        })
      );
    },

    "PUT /rbac/users/:userId/overrides": async (req, res) => {
      const { grants = [], denies = [] } = req.body ?? {};
      return sendResult(
        res,
        await setPermissionOverrides(db, {
          actorId: req.auth.user.id,
          targetUserId: req.params.userId,
          grants,
          denies,
          now: new Date(now()),
        })
      );
    },

    "GET /api/audit": async (req, res) => {
      return sendResult(res, await listAuditEntries(db, req.query));
    },

    "GET /api/audit/export": async (req, res) => {
      const result = await streamAuditCsv(db, res, {
        actorId: req.auth.user.id,
        query: req.query,
        now: now(),
      });
      if (!result.ok) {
        return sendResult(res, result);
      }
      return undefined;
    },

    "POST /api/attendance/check-in": async (req, res) => {
      const body = req.body ?? {};
      const reading = body.lat !== undefined && body.lng !== undefined
        ? { lat: body.lat, lng: body.lng, accuracyM: body.accuracyM ?? body.accuracy }
        : body.reading ?? null;
      return sendResult(
        res,
        await checkIn(db, {
          userId: req.auth.user.id,
          userPerms: req.auth.permissions,
          placeRef: body.placeRef ?? body.place ?? null,
          reading,
          source: body.source ?? "manual",
          deviceToken: body.deviceToken ?? req.headers["x-device-token"] ?? null,
          deviceLabel: body.deviceLabel ?? req.headers["user-agent"] ?? "",
          now: now(),
        })
      );
    },

    "POST /api/attendance/check-out": async (req, res) => {
      const body = req.body ?? {};
      const reading = body.lat !== undefined && body.lng !== undefined
        ? { lat: body.lat, lng: body.lng, accuracyM: body.accuracyM ?? body.accuracy }
        : body.reading ?? null;
      return sendResult(
        res,
        await checkOut(db, {
          userId: req.auth.user.id,
          userPerms: req.auth.permissions,
          reading,
          source: body.source ?? "manual",
          deviceToken: body.deviceToken ?? req.headers["x-device-token"] ?? null,
          deviceLabel: body.deviceLabel ?? req.headers["user-agent"] ?? "",
          now: now(),
        })
      );
    },

    "GET /api/attendance/today": async (req, res) => {
      const today = officeNow(now()).date;
      const record = await getAttendanceDay(db, { userId: req.auth.user.id, date: today });
      return res.json({ ok: true, record });
    },

    "GET /api/attendance/days/:date": async (req, res) => {
      if (dayNo(req.params.date) === null) {
        return res.status(400).json({ ok: false, error: "Invalid date format (YYYY-MM-DD).", field: "date" });
      }
      const record = await getAttendanceDay(db, { userId: req.auth.user.id, date: req.params.date });
      return res.json({ ok: true, record });
    },

    "GET /api/places/choices": async (req, res) => {
      const choices = await getPlaceChoices(db, {
        userId: req.auth.user.id,
        userPerms: req.auth.permissions,
        date: officeNow(now()).date,
      });
      return res.json({ ok: true, record: { choices } });
    },

    "GET /api/places/settings": async (req, res) => {
      const settings = await getPlaceSettings(db);
      return res.json({ ok: true, record: settings });
    },

    "PUT /api/places/settings": async (req, res) => {
      return sendResult(
        res,
        await savePlaceSettings(db, {
          actorId: req.auth.user.id,
          changes: req.body ?? {},
          now: now(),
        })
      );
    },

    "PUT /api/places/users/:userId/home-eligible": async (req, res) => {
      return sendResult(
        res,
        await setHomeEligible(db, {
          actorId: req.auth.user.id,
          targetUserId: req.params.userId,
          eligible: req.body?.homeEligible ?? req.body?.eligible,
          now: now(),
        })
      );
    },

    "PUT /api/places/users/:userId/extra-offices": async (req, res) => {
      return sendResult(
        res,
        await setExtraOffices(db, {
          actorId: req.auth.user.id,
          targetUserId: req.params.userId,
          officeIds: req.body?.officeIds,
          now: now(),
        })
      );
    },

    "POST /api/places/temporary": async (req, res) => {
      const body = req.body ?? {};
      return sendResult(
        res,
        await requestTemporaryPlace(db, {
          userId: req.auth.user.id,
          name: body.name,
          from: body.from,
          to: body.to,
          reason: body.reason,
          now: now(),
        })
      );
    },

    "POST /api/places/temporary/:id/decide": async (req, res) => {
      const body = req.body ?? {};
      return sendResult(
        res,
        await decideTemporaryPlace(db, {
          actorId: req.auth.user.id,
          actorPerms: req.auth.permissions,
          placeId: req.params.id,
          decision: body.decision,
          note: body.note ?? "",
          expectedVersion: body.version,
          now: now(),
        })
      );
    },

    "GET /api/places/temporary-home": async (req, res) => {
      return sendResult(
        res,
        await currentTemporaryHome(db, {
          userId: req.auth.user.id,
          date: officeNow(now()).date,
        })
      );
    },

    "POST /api/places/temporary-home": async (req, res) => {
      const body = req.body ?? {};
      return sendResult(
        res,
        await setTemporaryHome(db, {
          userId: req.auth.user.id,
          name: body.name,
          from: body.from,
          to: body.to,
          reason: body.reason,
          now: now(),
        })
      );
    },

    "POST /api/places/temporary-home/:id/end": async (req, res) => {
      const body = req.body ?? {};
      return sendResult(
        res,
        await endTemporaryHome(db, {
          actorId: req.auth.user.id,
          placeId: req.params.id,
          expectedVersion: body.version,
          now: now(),
        })
      );
    },

    "GET /api/places/review": async (req, res) => {
      const places = await listPlacesToReview(db, { viewerId: req.auth.user.id, viewerPerms: req.auth.permissions });
      return res.json({ ok: true, record: { places } });
    },

    "POST /api/places/:id/review": async (req, res) => {
      const body = req.body ?? {};
      return sendResult(
        res,
        await decidePlaceReview(db, {
          actorId: req.auth.user.id,
          placeId: req.params.id,
          decision: body.decision,
          note: body.note ?? "",
          expectedVersion: body.version,
          now: now(),
        })
      );
    },

    "POST /api/places/:id/pin": async (req, res) => {
      const body = req.body ?? {};
      return sendResult(
        res,
        await pinPlace(db, {
          actorId: req.auth.user.id,
          actorPerms: req.auth.permissions,
          placeId: req.params.id,
          lat: body.lat,
          lng: body.lng,
          note: body.note ?? "",
          expectedVersion: body.version,
          now: now(),
        })
      );
    },

    "POST /api/places/:id/change-requests": async (req, res) => {
      return sendResult(
        res,
        await requestPlaceChange(db, {
          userId: req.auth.user.id,
          placeId: req.params.id,
          reason: req.body?.reason ?? "",
          now: now(),
        })
      );
    },

    "GET /api/places/change-requests/:id": async (req, res) => {
      const result = await getPlaceChange(db, {
        viewerId: req.auth.user.id,
        viewerPerms: req.auth.permissions,
        changeId: req.params.id,
        now: now(),
      });
      if (result === null || result === false) {
        return res.status(404).json({ ok: false, error: "Not found.", field: null });
      }
      return res.json({ ok: true, record: result });
    },

    "POST /api/places/change-requests/:id/decide": async (req, res) => {
      const body = req.body ?? {};
      return sendResult(
        res,
        await decidePlaceChange(db, {
          actorId: req.auth.user.id,
          actorRole: req.auth.user.role,
          actorPerms: req.auth.permissions,
          changeId: req.params.id,
          decision: body.decision,
          note: body.note ?? "",
          expectedVersion: body.version,
          now: now(),
        })
      );
    },

    "POST /api/places/change-requests/:id/complete": async (req, res) => {
      const body = req.body ?? {};
      return sendResult(
        res,
        await completePlaceChange(db, {
          actorId: req.auth.user.id,
          actorPerms: req.auth.permissions,
          changeId: req.params.id,
          how: body.how,
          lat: body.lat,
          lng: body.lng,
          note: body.note ?? "",
          expectedVersion: body.version,
          now: now(),
        })
      );
    },

    "POST /api/places/change-requests/:id/cancel": async (req, res) => {
      return sendResult(
        res,
        await cancelPlaceChange(db, {
          userId: req.auth.user.id,
          changeId: req.params.id,
          expectedVersion: req.body?.version,
          now: now(),
        })
      );
    },

    "GET /api/leave/holidays": async (_req, res) => {
      return sendResult(res, await listHolidays(db));
    },

    "POST /api/leave/holidays": async (req, res) => {
      const body = req.body ?? {};
      return sendResult(
        res,
        await addHoliday(db, {
          actorId: req.auth.user.id,
          date: body.date,
          name: body.name,
          kind: body.kind ?? "company",
          now: now(),
        })
      );
    },

    "DELETE /api/leave/holidays/:id": async (req, res) => {
      return sendResult(
        res,
        await removeHoliday(db, {
          actorId: req.auth.user.id,
          holidayId: req.params.id,
          now: now(),
        })
      );
    },

    "GET /api/leave/policy": async (_req, res) => {
      return sendResult(res, await getLeavePolicy(db));
    },

    "PUT /api/leave/policy": async (req, res) => {
      const body = req.body ?? {};
      return sendResult(
        res,
        await updateLeavePolicy(db, {
          actorId: req.auth.user.id,
          band: body.band,
          type: body.type,
          changes: body.changes ?? {},
          expectedVersion: body.version,
          now: now(),
        })
      );
    },

    "POST /api/leave/years/:year/close": async (req, res) => {
      return sendResult(
        res,
        await closeLeaveYear(db, {
          actorId: req.auth.user.id,
          year: Number(req.params.year),
          now: now(),
        })
      );
    },

    "POST /api/leave/openings": async (req, res) => {
      const body = req.body ?? {};
      return sendResult(
        res,
        await setLeaveOpening(db, {
          actorId: req.auth.user.id,
          userId: body.userId,
          type: body.type,
          year: body.year,
          asOf: body.asOf,
          adjust: body.adjust ?? 0,
          carriedIn: body.carriedIn ?? 0,
          now: now(),
        })
      );
    },

    "GET /api/leave/balances": async (req, res) => {
      const targetId = req.query.userId ? String(req.query.userId) : req.auth.user.id;
      if (targetId !== req.auth.user.id && !can(req.auth.permissions, "leave:approve") && !can(req.auth.permissions, "users:view")) {
        const targetRow = (await db.query("SELECT reporting_manager_id FROM users WHERE id = $1", [targetId])).rows[0];
        if (!targetRow || targetRow.reporting_manager_id !== req.auth.user.id) {
          return res.status(403).json({ ok: false, error: "You don't have permission to view these leave balances.", field: null });
        }
      }
      const today = officeNow(now()).date;
      const date = req.query.date ? String(req.query.date) : today;
      const year = req.query.year !== undefined ? Number(req.query.year) : null;
      const month = req.query.month !== undefined ? Number(req.query.month) : null;
      return sendResult(res, await getLeaveBalances(db, { userId: targetId, date, year, month }));
    },

    "GET /api/leave/requests": async (req, res) => {
      return sendResult(
        res,
        await listLeaveRequests(db, {
          viewerId: req.auth.user.id,
          viewerPerms: req.auth.permissions,
          status: req.query.status ? String(req.query.status) : null,
          userId: req.query.userId ? String(req.query.userId) : null,
        })
      );
    },

    "GET /api/leave/requests/:id": async (req, res) => {
      return sendResult(
        res,
        await getLeaveRequest(db, {
          viewerId: req.auth.user.id,
          viewerPerms: req.auth.permissions,
          requestId: req.params.id,
          now: now(),
        })
      );
    },

    "POST /api/leave/requests": async (req, res) => {
      const body = req.body ?? {};
      return sendResult(
        res,
        await applyLeave(db, {
          userId: req.auth.user.id,
          type: body.type,
          from: body.from,
          to: body.to,
          duration: body.duration ?? "full",
          reason: body.reason ?? "",
          contactPhone: body.contactPhone ?? "",
          acceptLossOfPay: body.acceptLossOfPay === true,
          now: now(),
        })
      );
    },

    "POST /api/leave/requests/:id/cancel": async (req, res) => {
      return sendResult(
        res,
        await cancelLeave(db, {
          actorId: req.auth.user.id,
          requestId: req.params.id,
          now: now(),
        })
      );
    },

    "POST /api/leave/requests/:id/decide": async (req, res) => {
      const body = req.body ?? {};
      return sendResult(
        res,
        await decideLeave(db, {
          actorId: req.auth.user.id,
          actorRole: req.auth.user.role,
          actorPerms: req.auth.permissions,
          requestId: req.params.id,
          decision: body.decision,
          note: body.note ?? "",
          expectedVersion: body.version,
          now: now(),
        })
      );
    },

    "GET /api/attendance/corrections": async (req, res) => {
      return sendResult(
        res,
        await listCorrections(db, {
          viewerId: req.auth.user.id,
          viewerPerms: req.auth.permissions,
          status: req.query.status ? String(req.query.status) : null,
          date: req.query.date ? String(req.query.date) : null,
        })
      );
    },

    "GET /api/attendance/corrections/:id": async (req, res) => {
      return sendResult(
        res,
        await getCorrection(db, {
          viewerId: req.auth.user.id,
          viewerPerms: req.auth.permissions,
          correctionId: req.params.id,
          now: now(),
        })
      );
    },

    "POST /api/attendance/corrections": async (req, res) => {
      const body = req.body ?? {};
      return sendResult(
        res,
        await requestCorrection(db, {
          userId: req.auth.user.id,
          date: body.date,
          kind: body.kind,
          sessionSeq: body.sessionSeq ?? body.session ?? 1,
          checkIn: body.checkIn ?? null,
          checkOut: body.checkOut ?? null,
          reason: body.reason ?? "",
          now: now(),
        })
      );
    },

    "POST /api/attendance/corrections/:id/cancel": async (req, res) => {
      return sendResult(
        res,
        await cancelCorrection(db, {
          actorId: req.auth.user.id,
          correctionId: req.params.id,
          now: now(),
        })
      );
    },

    "POST /api/attendance/corrections/:id/decide": async (req, res) => {
      const body = req.body ?? {};
      return sendResult(
        res,
        await decideCorrection(db, {
          actorId: req.auth.user.id,
          actorRole: req.auth.user.role,
          actorPerms: req.auth.permissions,
          correctionId: req.params.id,
          decision: body.decision,
          note: body.note ?? "",
          expectedVersion: body.version,
          now: now(),
        })
      );
    },

    "GET /api/employees": async (req, res) => {
      return sendResult(
        res,
        await listEmployees(db, {
          viewerId: req.auth.user.id,
          viewerPerms: req.auth.permissions,
          now: now(),
          encryptionKey,
        })
      );
    },

    "GET /api/employees/:id": async (req, res) => {
      return sendResult(
        res,
        await getEmployee(db, {
          viewerId: req.auth.user.id,
          viewerPerms: req.auth.permissions,
          targetId: req.params.id,
          now: now(),
          encryptionKey,
        })
      );
    },

    "POST /api/employees": async (req, res) => {
      return sendResult(
        res,
        await createEmployee(db, {
          actorId: req.auth.user.id,
          actorRole: req.auth.user.role,
          fields: req.body ?? {},
          now: now(),
          encryptionKey,
        })
      );
    },

    "PATCH /api/employees/:id": async (req, res) => {
      const body = req.body ?? {};
      return sendResult(
        res,
        await updateEmployee(db, {
          actorId: req.auth.user.id,
          actorRole: req.auth.user.role,
          actorPerms: req.auth.permissions,
          targetId: req.params.id,
          changes: body,
          expectedVersion: body.version,
          now: now(),
          encryptionKey,
        })
      );
    },

    "POST /api/employees/:id/reveal": async (req, res) => {
      return sendResult(
        res,
        await revealEmployeeField(db, {
          actorId: req.auth.user.id,
          actorPerms: req.auth.permissions,
          targetId: req.params.id,
          field: req.body?.field,
          now: now(),
          encryptionKey,
        })
      );
    },

    "POST /api/employees/:id/deactivate": async (req, res) => {
      const body = req.body ?? {};
      return sendResult(
        res,
        await deactivateEmployee(db, {
          actorId: req.auth.user.id,
          actorRole: req.auth.user.role,
          targetId: req.params.id,
          dateOfLeaving: body.dateOfLeaving,
          leavingTime: body.leavingTime ?? null,
          expectedVersion: body.version,
          now: now(),
        })
      );
    },

    "POST /api/employees/:id/reactivate": async (req, res) => {
      const body = req.body ?? {};
      return sendResult(
        res,
        await reactivateEmployee(db, {
          actorId: req.auth.user.id,
          actorRole: req.auth.user.role,
          targetId: req.params.id,
          rejoinDate: body.rejoinDate ?? null,
          expectedVersion: body.version,
          now: now(),
        })
      );
    },

    "DELETE /api/employees/:id": async (req, res) => {
      return sendResult(
        res,
        await deleteEmployee(db, {
          actorId: req.auth.user.id,
          actorRole: req.auth.user.role,
          targetId: req.params.id,
          now: now(),
        })
      );
    },

    "GET /api/departments": async (req, res) => {
      return sendResult(
        res,
        await listDepartments(db, { includeInactive: req.query.includeInactive === "true" })
      );
    },

    "POST /api/departments": async (req, res) => {
      const body = req.body ?? {};
      return sendResult(
        res,
        await createDepartment(db, {
          actorId: req.auth.user.id,
          code: body.code,
          name: body.name,
          head: body.head ?? "",
          now: now(),
        })
      );
    },

    "PUT /api/departments/:code": async (req, res) => {
      const body = req.body ?? {};
      return sendResult(
        res,
        await updateDepartment(db, {
          actorId: req.auth.user.id,
          code: req.params.code,
          changes: body,
          expectedVersion: body.version,
          now: now(),
        })
      );
    },

    "GET /api/offices": async (req, res) => {
      return sendResult(
        res,
        await listOffices(db, { includeInactive: req.query.includeInactive === "true" })
      );
    },

    "GET /api/offices/:id": async (req, res) => {
      return sendResult(res, await getOffice(db, req.params.id));
    },

    "POST /api/offices": async (req, res) => {
      return sendResult(
        res,
        await createOffice(db, {
          actorId: req.auth.user.id,
          fields: req.body ?? {},
          now: now(),
        })
      );
    },

    "PUT /api/offices/:id": async (req, res) => {
      const body = req.body ?? {};
      return sendResult(
        res,
        await updateOffice(db, {
          actorId: req.auth.user.id,
          officeId: req.params.id,
          changes: body,
          expectedVersion: body.version,
          now: now(),
        })
      );
    },

    "POST /api/offices/:id/deactivate": async (req, res) => {
      return sendResult(
        res,
        await setOfficeActive(db, {
          actorId: req.auth.user.id,
          officeId: req.params.id,
          active: false,
          expectedVersion: req.body?.version,
          now: now(),
        })
      );
    },

    "POST /api/offices/:id/reactivate": async (req, res) => {
      return sendResult(
        res,
        await setOfficeActive(db, {
          actorId: req.auth.user.id,
          officeId: req.params.id,
          active: true,
          expectedVersion: req.body?.version,
          now: now(),
        })
      );
    },

    "PUT /api/offices/assign/:userId": async (req, res) => {
      return sendResult(
        res,
        await assignEmployeeOffice(db, {
          actorId: req.auth.user.id,
          targetUserId: req.params.userId,
          officeId: req.body?.officeId,
          now: now(),
        })
      );
    },

    "GET /api/company": async (_req, res) => {
      return sendResult(res, await getCompany(db));
    },

    "PUT /api/company": async (req, res) => {
      const body = req.body ?? {};
      return sendResult(
        res,
        await updateCompany(db, {
          actorId: req.auth.user.id,
          changes: body,
          expectedVersion: body.version,
          now: now(),
        })
      );
    },

    "GET /api/expenses": async (req, res) => {
      return sendResult(
        res,
        await listExpenses(db, {
          viewerId: req.auth.user.id,
          viewerPerms: req.auth.permissions,
          status: req.query.status ? String(req.query.status) : null,
          userId: req.query.userId ? String(req.query.userId) : null,
        })
      );
    },

    "GET /api/expenses/:id": async (req, res) => {
      return sendResult(
        res,
        await getExpense(db, {
          viewerId: req.auth.user.id,
          viewerPerms: req.auth.permissions,
          claimId: req.params.id,
          now: now(),
        })
      );
    },

    "POST /api/expenses": async (req, res) => {
      const body = req.body ?? {};
      return sendResult(
        res,
        await submitExpense(db, {
          userId: req.auth.user.id,
          category: body.category,
          date: body.date,
          reason: body.reason ?? "",
          receipt: body.receipt ?? null,
          lines: body.lines ?? null,
          amountPaise: body.amountPaise,
          now: now(),
        })
      );
    },

    "POST /api/expenses/:id/cancel": async (req, res) => {
      return sendResult(
        res,
        await cancelExpense(db, {
          actorId: req.auth.user.id,
          claimId: req.params.id,
          expectedVersion: req.body?.version,
          now: now(),
        })
      );
    },

    "POST /api/expenses/:id/resubmit": async (req, res) => {
      const body = req.body ?? {};
      return sendResult(
        res,
        await resubmitExpense(db, {
          actorId: req.auth.user.id,
          claimId: req.params.id,
          expectedVersion: body.version,
          fields: body,
          now: now(),
        })
      );
    },

    "POST /api/expenses/:id/decide": async (req, res) => {
      const body = req.body ?? {};
      return sendResult(
        res,
        await decideExpense(db, {
          actorId: req.auth.user.id,
          actorRole: req.auth.user.role,
          actorPerms: req.auth.permissions,
          claimId: req.params.id,
          decision: body.decision,
          note: body.note ?? "",
          expectedVersion: body.version,
          now: now(),
        })
      );
    },

    "POST /api/expenses/:id/pay": async (req, res) => {
      const body = req.body ?? {};
      return sendResult(
        res,
        await payExpense(db, {
          actorId: req.auth.user.id,
          actorPerms: req.auth.permissions,
          claimId: req.params.id,
          reference: body.reference ?? "",
          note: body.note ?? "",
          expectedVersion: body.version,
          now: now(),
        })
      );
    },

    "GET /api/assets": async (req, res) => {
      return sendResult(
        res,
        await listAssets(db, {
          viewerId: req.auth.user.id,
          viewerPerms: req.auth.permissions,
          state: req.query?.state || null,
          category: req.query?.category || null,
        })
      );
    },

    "GET /api/assets/not-returned": async (req, res) => {
      return sendResult(
        res,
        await listAssetsNotReturned(db, {
          personId: req.query?.personId || null,
          viewerPerms: req.auth.permissions,
          now: now(),
        })
      );
    },

    "GET /api/assets/requests": async (req, res) => {
      return sendResult(
        res,
        await listAssetRequests(db, {
          viewerId: req.auth.user.id,
          viewerPerms: req.auth.permissions,
        })
      );
    },

    "POST /api/assets/requests": async (req, res) => {
      const body = req.body ?? {};
      return sendResult(
        res,
        await submitAssetRequest(db, {
          userId: req.auth.user.id,
          assetType: body.assetType,
          reason: body.reason,
          replacesTag: body.replacesTag ?? null,
          now: now(),
        }),
        201
      );
    },

    "GET /api/assets/requests/:id": async (req, res) => {
      return sendResult(
        res,
        await getAssetRequest(db, {
          viewerId: req.auth.user.id,
          viewerPerms: req.auth.permissions,
          requestId: req.params.id,
          now: now(),
        })
      );
    },

    "POST /api/assets/requests/:id/decide": async (req, res) => {
      const body = req.body ?? {};
      return sendResult(
        res,
        await decideAssetRequest(db, {
          actorId: req.auth.user.id,
          actorRole: req.auth.user.role,
          actorPerms: req.auth.permissions,
          requestId: req.params.id,
          decision: body.decision,
          note: body.note ?? "",
          expectedVersion: body.version,
          now: now(),
        })
      );
    },

    "POST /api/assets/requests/:id/fulfil": async (req, res) => {
      const body = req.body ?? {};
      return sendResult(
        res,
        await fulfilAssetRequest(db, {
          actorId: req.auth.user.id,
          actorPerms: req.auth.permissions,
          requestId: req.params.id,
          assetIdOrTag: body.assetId ?? body.tag,
          date: body.date ?? null,
          condition: body.condition ?? "good",
          notes: body.notes ?? "",
          expectedVersion: body.version,
          now: now(),
        })
      );
    },

    "POST /api/assets/requests/:id/cancel": async (req, res) => {
      const body = req.body ?? {};
      return sendResult(
        res,
        await cancelAssetRequest(db, {
          actorId: req.auth.user.id,
          requestId: req.params.id,
          expectedVersion: body.version,
          now: now(),
        })
      );
    },

    "POST /api/assets/requests/:id/close": async (req, res) => {
      const body = req.body ?? {};
      return sendResult(
        res,
        await closeAssetRequest(db, {
          actorId: req.auth.user.id,
          actorPerms: req.auth.permissions,
          requestId: req.params.id,
          note: body.note ?? "",
          expectedVersion: body.version,
          now: now(),
        })
      );
    },

    "POST /api/assets/maintenance/:id/close": async (req, res) => {
      const body = req.body ?? {};
      return sendResult(
        res,
        await closeMaintenance(db, {
          actorId: req.auth.user.id,
          actorPerms: req.auth.permissions,
          maintenanceId: req.params.id,
          date: body.date ?? null,
          costPaise: body.costPaise,
          notes: body.notes ?? "",
          expectedVersion: body.version,
          now: now(),
        })
      );
    },

    "GET /api/assets/:id": async (req, res) => {
      return sendResult(
        res,
        await getAsset(db, {
          viewerId: req.auth.user.id,
          viewerPerms: req.auth.permissions,
          assetId: req.params.id,
        })
      );
    },

    "POST /api/assets": async (req, res) => {
      return sendResult(
        res,
        await createAsset(db, {
          actorId: req.auth.user.id,
          actorPerms: req.auth.permissions,
          fields: req.body ?? {},
          now: now(),
        }),
        201
      );
    },

    "PUT /api/assets/:id": async (req, res) => {
      const body = req.body ?? {};
      return sendResult(
        res,
        await updateAsset(db, {
          actorId: req.auth.user.id,
          actorPerms: req.auth.permissions,
          assetId: req.params.id,
          changes: body,
          expectedVersion: body.version,
          now: now(),
        })
      );
    },

    "GET /api/assets/:id/depreciation": async (req, res) => {
      return sendResult(
        res,
        await getAssetDepreciation(db, {
          assetId: req.params.id,
          asOf: req.query?.asOf || undefined,
          schedule: req.query?.schedule === "true" || req.query?.schedule === "1",
        })
      );
    },

    "POST /api/assets/:id/assign": async (req, res) => {
      const body = req.body ?? {};
      return sendResult(
        res,
        await assignAsset(db, {
          actorId: req.auth.user.id,
          actorPerms: req.auth.permissions,
          assetId: req.params.id,
          personId: body.personId,
          date: body.date ?? null,
          condition: body.condition ?? "good",
          notes: body.notes ?? "",
          expectedVersion: body.version,
          now: now(),
        })
      );
    },

    "POST /api/assets/:id/return": async (req, res) => {
      const body = req.body ?? {};
      return sendResult(
        res,
        await returnAsset(db, {
          actorId: req.auth.user.id,
          actorPerms: req.auth.permissions,
          assetId: req.params.id,
          date: body.date ?? null,
          condition: body.condition ?? "good",
          notes: body.notes ?? "",
          expectedVersion: body.version,
          now: now(),
        })
      );
    },

    "POST /api/assets/:id/transfer": async (req, res) => {
      const body = req.body ?? {};
      return sendResult(
        res,
        await transferAsset(db, {
          actorId: req.auth.user.id,
          actorPerms: req.auth.permissions,
          assetId: req.params.id,
          toPersonId: body.toPersonId,
          date: body.date ?? null,
          condition: body.condition ?? "good",
          notes: body.notes ?? "",
          expectedVersion: body.version,
          now: now(),
        })
      );
    },

    "POST /api/assets/:id/maintenance": async (req, res) => {
      const body = req.body ?? {};
      return sendResult(
        res,
        await openMaintenance(db, {
          actorId: req.auth.user.id,
          actorPerms: req.auth.permissions,
          assetId: req.params.id,
          date: body.date ?? null,
          issue: body.issue,
          costPaise: body.costPaise ?? 0,
          vendorName: body.vendorName ?? "",
          nextServiceDue: body.nextServiceDue ?? null,
          notes: body.notes ?? "",
          expectedVersion: body.version,
          now: now(),
        }),
        201
      );
    },

    "POST /api/assets/:id/retire": async (req, res) => {
      const body = req.body ?? {};
      return sendResult(
        res,
        await retireAsset(db, {
          actorId: req.auth.user.id,
          actorPerms: req.auth.permissions,
          assetId: req.params.id,
          date: body.date ?? null,
          reason: body.reason,
          expectedVersion: body.version,
          now: now(),
        })
      );
    },

    "POST /api/assets/:id/dispose": async (req, res) => {
      const body = req.body ?? {};
      return sendResult(
        res,
        await disposeAsset(db, {
          actorId: req.auth.user.id,
          actorPerms: req.auth.permissions,
          assetId: req.params.id,
          date: body.date ?? null,
          reason: body.reason,
          saleValuePaise: body.saleValuePaise,
          saleValue: body.saleValue,
          expectedVersion: body.version,
          now: now(),
        })
      );
    },

    "POST /api/assets/:id/report": async (req, res) => {
      const body = req.body ?? {};
      return sendResult(
        res,
        await reportAssetIssue(db, {
          actorId: req.auth.user.id,
          assetId: req.params.id,
          issue: body.issue,
          now: now(),
        })
      );
    },

    "GET /api/stock/my": async (req, res) => {
      return sendResult(res, await listMyIssuedStock(db, { personId: req.auth.user.id }));
    },

    "GET /api/stock/not-returned": async (req, res) => {
      return sendResult(
        res,
        await listUnreturnedStock(db, {
          personId: req.query?.personId || null,
          now: now(),
        })
      );
    },

    "GET /api/stock/locations": async (_req, res) => {
      return sendResult(res, await listStockLocations(db));
    },

    "POST /api/stock/locations": async (req, res) => {
      return sendResult(
        res,
        await createStockLocation(db, {
          actorId: req.auth.user.id,
          fields: req.body ?? {},
          now: now(),
        })
      );
    },

    "PUT /api/stock/locations/:id": async (req, res) => {
      const body = req.body ?? {};
      return sendResult(
        res,
        await updateStockLocation(db, {
          actorId: req.auth.user.id,
          locationId: req.params.id,
          changes: body,
          expectedVersion: body.version,
          now: now(),
        })
      );
    },

    "GET /api/stock/items/low": async (_req, res) => {
      return sendResult(res, await listLowStock(db));
    },

    "GET /api/stock/items": async (req, res) => {
      return sendResult(
        res,
        await listStockItems(db, {
          category: req.query?.category || null,
          itemKind: req.query?.itemKind || null,
          activeOnly: req.query?.active === "true" || req.query?.active === "1",
          asOf: req.query?.asOf || null,
        })
      );
    },

    "GET /api/stock/items/:id": async (req, res) => {
      return sendResult(
        res,
        await getStockItem(db, {
          itemId: req.params.id,
          asOf: req.query?.asOf || null,
        })
      );
    },

    "POST /api/stock/items": async (req, res) => {
      return sendResult(
        res,
        await createStockItem(db, {
          actorId: req.auth.user.id,
          fields: req.body ?? {},
          now: now(),
        })
      );
    },

    "PUT /api/stock/items/:id": async (req, res) => {
      const body = req.body ?? {};
      return sendResult(
        res,
        await updateStockItem(db, {
          actorId: req.auth.user.id,
          itemId: req.params.id,
          changes: body,
          expectedVersion: body.version,
          now: now(),
        })
      );
    },

    "GET /api/stock/movements": async (req, res) => {
      return sendResult(
        res,
        await listStockMovements(db, {
          itemId: req.query?.itemId || null,
          locationId: req.query?.locationId || null,
          personId: req.query?.personId || null,
          kind: req.query?.kind || null,
        })
      );
    },

    "POST /api/stock/movements": async (req, res) => {
      return sendResult(
        res,
        await recordStockMovement(db, {
          actorId: req.auth.user.id,
          fields: req.body ?? {},
          now: now(),
        })
      );
    },

    "POST /api/stock/movements/:id/reverse": async (req, res) => {
      const body = req.body ?? {};
      return sendResult(
        res,
        await reverseStockMovement(db, {
          actorId: req.auth.user.id,
          movementId: req.params.id,
          reason: body.reason,
          date: body.date ?? null,
          now: now(),
        })
      );
    },

    "POST /api/stock/opening": async (req, res) => {
      const body = req.body ?? {};
      return sendResult(
        res,
        await recordOpeningBalance(db, {
          actorId: req.auth.user.id,
          itemId: body.itemId,
          locationId: body.locationId,
          qty: body.qty,
          quantity: body.quantity,
          date: body.date ?? null,
          reason: body.reason ?? "Opening balance",
          reference: body.reference ?? "",
          now: now(),
        })
      );
    },

    "GET /api/inventory": async (_req, res) => {
      return sendResult(res, await getInventorySummary(db));
    },

    "POST /api/inventory/movements": async (req, res) => {
      return sendResult(
        res,
        await recordStockMovement(db, {
          actorId: req.auth.user.id,
          fields: req.body ?? {},
          now: now(),
        })
      );
    },

    "PUT /api/inventory/items/:id": async (req, res) => {
      const body = req.body ?? {};
      return sendResult(
        res,
        await updateStockItem(db, {
          actorId: req.auth.user.id,
          itemId: req.params.id,
          changes: body,
          expectedVersion: body.version,
          now: now(),
        })
      );
    },

    "GET /api/licences/my": async (req, res) => {
      return sendResult(res, await listMySeats(db, { viewerId: req.auth.user.id }));
    },

    "GET /api/licences/expiring": async (req, res) => {
      const days = req.query?.days !== undefined ? Number(req.query.days) : 30;
      const includeExpired = req.query?.includeExpired === "true" || req.query?.includeExpired === "1";
      return sendResult(
        res,
        await listExpiringLicences(db, {
          viewerPerms: req.auth.permissions,
          days,
          includeExpired,
          now: now(),
        })
      );
    },

    "GET /api/licences/under-used": async (req, res) => {
      return sendResult(res, await listUnderUsedLicences(db, { viewerPerms: req.auth.permissions }));
    },

    "GET /api/licences/not-returned": async (req, res) => {
      return sendResult(
        res,
        await listLeaverSeats(db, {
          personId: req.query?.personId || null,
          now: now(),
        })
      );
    },

    "GET /api/licences/costs": async (_req, res) => {
      return sendResult(res, await getLicenceCostSummary(db));
    },

    "POST /api/licences/seats/:id/revoke": async (req, res) => {
      const body = req.body ?? {};
      return sendResult(
        res,
        await revokeSeat(db, {
          actorId: req.auth.user.id,
          seatId: req.params.id,
          expectedVersion: body.version,
          now: now(),
        })
      );
    },

    "GET /api/licences": async (req, res) => {
      return sendResult(
        res,
        await listLicences(db, {
          viewerPerms: req.auth.permissions,
          status: req.query?.status || null,
        })
      );
    },

    "GET /api/licences/:id": async (req, res) => {
      return sendResult(
        res,
        await getLicence(db, {
          viewerPerms: req.auth.permissions,
          licenceId: req.params.id,
          includeRevoked: req.query?.includeRevoked === "true" || req.query?.includeRevoked === "1",
        })
      );
    },

    "POST /api/licences": async (req, res) => {
      return sendResult(
        res,
        await createLicence(db, {
          actorId: req.auth.user.id,
          actorPerms: req.auth.permissions,
          fields: req.body ?? {},
          now: now(),
        })
      );
    },

    "PUT /api/licences/:id": async (req, res) => {
      const body = req.body ?? {};
      return sendResult(
        res,
        await updateLicence(db, {
          actorId: req.auth.user.id,
          actorPerms: req.auth.permissions,
          licenceId: req.params.id,
          changes: body,
          expectedVersion: body.version,
          now: now(),
        })
      );
    },

    "POST /api/licences/:id/renew": async (req, res) => {
      const body = req.body ?? {};
      return sendResult(
        res,
        await renewLicence(db, {
          actorId: req.auth.user.id,
          actorPerms: req.auth.permissions,
          licenceId: req.params.id,
          renewalDate: body.renewalDate,
          seats: body.seats,
          costPerYear: body.costPerYear,
          costPerYearPaise: body.costPerYearPaise,
          notes: body.notes,
          expectedVersion: body.version,
          now: now(),
        })
      );
    },

    "POST /api/licences/:id/assign": async (req, res) => {
      const body = req.body ?? {};
      return sendResult(
        res,
        await assignSeat(db, {
          actorId: req.auth.user.id,
          licenceId: req.params.id,
          personId: body.personId,
          notes: body.notes ?? "",
          expectedVersion: body.version,
          now: now(),
        })
      );
    },

    "GET /api/tasks": async (req, res) => {
      return sendResult(
        res,
        await listTasks(db, {
          viewerId: req.auth.user.id,
          viewerPerms: req.auth.permissions,
          kind: req.query?.kind || null,
          scope: req.query?.scope || "mine",
          status: req.query?.status || null,
          priority: req.query?.priority || null,
          personId: req.query?.personId || null,
          now: now(),
        })
      );
    },

    "GET /api/tasks/:id": async (req, res) => {
      return sendResult(
        res,
        await getTask(db, {
          viewerId: req.auth.user.id,
          viewerPerms: req.auth.permissions,
          taskId: req.params.id,
          now: now(),
        })
      );
    },

    "POST /api/tasks": async (req, res) => {
      return sendResult(
        res,
        await createTask(db, {
          actorId: req.auth.user.id,
          actorPerms: req.auth.permissions,
          fields: req.body ?? {},
          now: now(),
        })
      );
    },

    "PUT /api/tasks/:id": async (req, res) => {
      const body = req.body ?? {};
      return sendResult(
        res,
        await updateTask(db, {
          actorId: req.auth.user.id,
          actorPerms: req.auth.permissions,
          taskId: req.params.id,
          changes: body,
          expectedVersion: body.version,
          now: now(),
        })
      );
    },

    "DELETE /api/tasks/:id": async (req, res) => {
      return sendResult(
        res,
        await deletePersonalTask(db, {
          actorId: req.auth.user.id,
          taskId: req.params.id,
        })
      );
    },

    "POST /api/tasks/:id/status": async (req, res) => {
      const body = req.body ?? {};
      return sendResult(
        res,
        await setWorkTaskStatus(db, {
          actorId: req.auth.user.id,
          actorPerms: req.auth.permissions,
          taskId: req.params.id,
          status: body.status,
          note: body.note ?? "",
          expectedVersion: body.version,
          now: now(),
        })
      );
    },

    "POST /api/tasks/:id/reassign": async (req, res) => {
      const body = req.body ?? {};
      return sendResult(
        res,
        await reassignWorkTask(db, {
          actorId: req.auth.user.id,
          actorPerms: req.auth.permissions,
          taskId: req.params.id,
          assigneeId: body.assigneeId,
          note: body.note ?? "",
          expectedVersion: body.version,
          now: now(),
        })
      );
    },

    "POST /api/tasks/:id/cancel": async (req, res) => {
      const body = req.body ?? {};
      return sendResult(
        res,
        await cancelWorkTask(db, {
          actorId: req.auth.user.id,
          actorPerms: req.auth.permissions,
          taskId: req.params.id,
          reason: body.reason ?? "",
          expectedVersion: body.version,
          now: now(),
        })
      );
    },

    "POST /api/tasks/:id/reopen": async (req, res) => {
      const body = req.body ?? {};
      return sendResult(
        res,
        await reopenWorkTask(db, {
          actorId: req.auth.user.id,
          actorPerms: req.auth.permissions,
          taskId: req.params.id,
          reason: body.reason,
          expectedVersion: body.version,
          now: now(),
        })
      );
    },

    "POST /api/tasks/:id/comments": async (req, res) => {
      const body = req.body ?? {};
      return sendResult(
        res,
        await addWorkComment(db, {
          actorId: req.auth.user.id,
          actorPerms: req.auth.permissions,
          taskId: req.params.id,
          note: body.note ?? body.body,
          now: now(),
        })
      );
    },

    "GET /api/announcements/all": async (req, res) => {
      return sendResult(
        res,
        await listAnnouncements(db, {
          viewerUser: req.auth.user,
          viewerPerms: req.auth.permissions,
          includeAll: true,
          now: now(),
        })
      );
    },

    "GET /api/announcements": async (req, res) => {
      return sendResult(
        res,
        await listAnnouncements(db, {
          viewerUser: req.auth.user,
          viewerPerms: req.auth.permissions,
          includeAll: req.query?.all === "true" || req.query?.all === "1",
          now: now(),
        })
      );
    },

    "GET /api/announcements/:id": async (req, res) => {
      return sendResult(
        res,
        await getAnnouncement(db, {
          viewerUser: req.auth.user,
          viewerPerms: req.auth.permissions,
          announcementId: req.params.id,
          now: now(),
        })
      );
    },

    "POST /api/announcements": async (req, res) => {
      return sendResult(
        res,
        await createAnnouncement(db, {
          actorId: req.auth.user.id,
          fields: req.body ?? {},
          now: now(),
        })
      );
    },

    "PUT /api/announcements/:id": async (req, res) => {
      const body = req.body ?? {};
      return sendResult(
        res,
        await updateAnnouncement(db, {
          actorId: req.auth.user.id,
          announcementId: req.params.id,
          changes: body,
          expectedVersion: body.version,
          now: now(),
        })
      );
    },

    "POST /api/announcements/:id/pin": async (req, res) => {
      const body = req.body ?? {};
      return sendResult(
        res,
        await updateAnnouncement(db, {
          actorId: req.auth.user.id,
          announcementId: req.params.id,
          changes: { pinned: body.pinned === undefined ? true : Boolean(body.pinned) },
          expectedVersion: body.version,
          now: now(),
        })
      );
    },

    "POST /api/announcements/:id/publish": async (req, res) => {
      const body = req.body ?? {};
      return sendResult(
        res,
        await publishAnnouncement(db, {
          actorId: req.auth.user.id,
          announcementId: req.params.id,
          expectedVersion: body.version,
          now: now(),
        })
      );
    },

    "POST /api/announcements/:id/end": async (req, res) => {
      const body = req.body ?? {};
      return sendResult(
        res,
        await endAnnouncement(db, {
          actorId: req.auth.user.id,
          announcementId: req.params.id,
          expectedVersion: body.version,
          now: now(),
        })
      );
    },

    "POST /api/announcements/:id/read": async (req, res) => {
      return sendResult(
        res,
        await markAnnouncementRead(db, {
          viewerUser: req.auth.user,
          announcementId: req.params.id,
          now: now(),
        })
      );
    },

    "GET /api/inbox": async (req, res) => {
      return sendResult(
        res,
        await getRequestsInbox(db, {
          viewerUser: req.auth.user,
          viewerPerms: req.auth.permissions,
          scope: req.query?.scope ?? "all",
          type: req.query?.type ?? null,
          limit: req.query?.limit !== undefined ? Number(req.query.limit) : 50,
          offset: req.query?.offset !== undefined ? Number(req.query.offset) : 0,
          now: now(),
        })
      );
    },

    "POST /auth/unlock-request": async (req, res) => {
      const body = req.body ?? {};
      const cleanEmail = String(body.email ?? "").trim().toLowerCase();
      if (!(await enforceAuthRateLimit(req, res, cleanEmail))) return;

      // Public route accepts email only (userId ignored) and always returns 202 with identical message.
      const out = await requestPublicUnlock(db, {
        email: cleanEmail,
        reason: body.reason ?? "",
        now: now(),
      });
      return res.status(out.httpStatus ?? 202).json({ ok: true, message: out.message });
    },

    "GET /api/it/sla": async (_req, res) => {
      return sendResult(res, await getSlaSettings(db));
    },

    "PUT /api/it/sla": async (req, res) => {
      const body = req.body ?? {};
      return sendResult(
        res,
        await updateSlaSettings(db, {
          actorId: req.auth.user.id,
          changes: body,
          expectedVersion: body.version,
          now: now(),
        })
      );
    },

    "GET /api/it/activity": async (req, res) => {
      return sendResult(
        res,
        await listItActivity(db, {
          kind: req.query?.kind || null,
          reviewed: req.query?.reviewed === "true" ? true : req.query?.reviewed === "false" ? false : null,
          override: req.query?.override === "true" ? true : req.query?.override === "false" ? false : null,
        })
      );
    },

    "POST /api/it/activity/:id/review": async (req, res) => {
      const body = req.body ?? {};
      return sendResult(
        res,
        await markActivityReviewed(db, {
          actorId: req.auth.user.id,
          activityId: req.params.id,
          expectedVersion: body.version,
          now: now(),
        })
      );
    },

    "GET /api/it/exits-without-offboarding": async (_req, res) => {
      return sendResult(res, await listExitsWithoutOffboarding(db));
    },

    "POST /api/it/offboarding": async (req, res) => {
      const body = req.body ?? {};
      return sendResult(
        res,
        await openOffboardingRequest(db, {
          actorId: req.auth.user.id,
          subjectPersonId: body.personId ?? body.subjectPersonId,
          now: now(),
        })
      );
    },

    "GET /api/it/unlock-requests": async (req, res) => {
      return sendResult(
        res,
        await listUnlockRequests(db, {
          viewerId: req.auth.user.id,
          viewerPerms: req.auth.permissions,
          status: req.query?.status || null,
          now: now(),
        })
      );
    },

    "POST /api/it/unlock-requests": async (req, res) => {
      const body = req.body ?? {};
      return sendResult(
        res,
        await requestUnlock(db, {
          userId: body.userId ?? null,
          email: body.email ?? null,
          reason: body.reason ?? "",
          now: now(),
        })
      );
    },

    "POST /api/it/unlock-requests/:id/decide": async (req, res) => {
      const body = req.body ?? {};
      return sendResult(
        res,
        await decideUnlockRequest(db, {
          actorId: req.auth.user.id,
          actorRole: req.auth.user.role,
          actorPerms: req.auth.permissions,
          unlockId: req.params.id,
          decision: body.decision,
          note: body.note ?? "",
          expectedVersion: body.version,
          now: now(),
        })
      );
    },

    "POST /api/it/new-account": async (req, res) => {
      const body = req.body ?? {};
      return sendResult(
        res,
        await openNewAccountRequest(db, {
          actorId: req.auth.user.id,
          subjectPersonId: body.personId ?? body.subjectPersonId,
          now: now(),
        })
      );
    },

    "GET /api/it/requests": async (req, res) => {
      return sendResult(
        res,
        await listItRequests(db, {
          viewerId: req.auth.user.id,
          viewerRole: req.auth.user.role,
          viewerPerms: req.auth.permissions,
          state: req.query?.state || null,
          type: req.query?.type || null,
          mine: req.query?.mine === "true" || req.query?.mine === "1",
          assignedToMe: req.query?.assignedToMe === "true" || req.query?.assignedToMe === "1",
          queue: req.query?.queue === "true" || req.query?.queue === "1",
          now: now(),
        })
      );
    },

    "POST /api/it/requests": async (req, res) => {
      return sendResult(
        res,
        await createItRequest(db, {
          actorId: req.auth.user.id,
          actorRole: req.auth.user.role,
          actorPerms: req.auth.permissions,
          fields: req.body ?? {},
          now: now(),
        })
      );
    },

    "GET /api/it/requests/:id": async (req, res) => {
      return sendResult(
        res,
        await getItRequest(db, {
          viewerId: req.auth.user.id,
          viewerRole: req.auth.user.role,
          viewerPerms: req.auth.permissions,
          requestId: req.params.id,
          now: now(),
        })
      );
    },

    "POST /api/it/requests/:id/assign": async (req, res) => {
      const body = req.body ?? {};
      return sendResult(
        res,
        await assignItRequest(db, {
          actorId: req.auth.user.id,
          actorRole: req.auth.user.role,
          actorPerms: req.auth.permissions,
          requestId: req.params.id,
          assigneeId: body.assigneeId ?? body.assignedTo,
          expectedVersion: body.version,
          now: now(),
        })
      );
    },

    "POST /api/it/requests/:id/comments": async (req, res) => {
      const body = req.body ?? {};
      return sendResult(
        res,
        await addItComment(db, {
          actorId: req.auth.user.id,
          actorRole: req.auth.user.role,
          actorPerms: req.auth.permissions,
          requestId: req.params.id,
          note: body.note ?? body.body,
          now: now(),
        })
      );
    },

    "POST /api/it/requests/:id/prepare": async (req, res) => {
      const body = req.body ?? {};
      return sendResult(
        res,
        await prepareNewAccount(db, {
          actorId: req.auth.user.id,
          actorRole: req.auth.user.role,
          actorPerms: req.auth.permissions,
          requestId: req.params.id,
          fields: body,
          expectedVersion: body.version,
          now: now(),
        })
      );
    },

    "POST /api/it/requests/:id/submit": async (req, res) => {
      const body = req.body ?? {};
      return sendResult(
        res,
        await submitItForApproval(db, {
          actorId: req.auth.user.id,
          actorRole: req.auth.user.role,
          actorPerms: req.auth.permissions,
          requestId: req.params.id,
          note: body.note ?? "",
          expectedVersion: body.version,
          now: now(),
        })
      );
    },

    "POST /api/it/requests/:id/decide": async (req, res) => {
      const body = req.body ?? {};
      return sendResult(
        res,
        await decideItRequest(db, {
          actorId: req.auth.user.id,
          actorRole: req.auth.user.role,
          actorPerms: req.auth.permissions,
          requestId: req.params.id,
          decision: body.decision,
          note: body.note ?? "",
          breakGlass: body.breakGlass ?? "",
          expectedVersion: body.version,
          now: now(),
        })
      );
    },

    "POST /api/it/requests/:id/resume": async (req, res) => {
      const body = req.body ?? {};
      return sendResult(
        res,
        await resumeItRequest(db, {
          actorId: req.auth.user.id,
          actorRole: req.auth.user.role,
          actorPerms: req.auth.permissions,
          requestId: req.params.id,
          note: body.note ?? "",
          expectedVersion: body.version,
          now: now(),
        })
      );
    },

    "POST /api/it/requests/:id/cancel": async (req, res) => {
      const body = req.body ?? {};
      return sendResult(
        res,
        await cancelItRequest(db, {
          actorId: req.auth.user.id,
          actorRole: req.auth.user.role,
          actorPerms: req.auth.permissions,
          requestId: req.params.id,
          reason: body.reason ?? "",
          expectedVersion: body.version,
          now: now(),
        })
      );
    },

    "POST /api/it/requests/:id/resolve": async (req, res) => {
      const body = req.body ?? {};
      return sendResult(
        res,
        await resolveItRequest(db, {
          actorId: req.auth.user.id,
          actorRole: req.auth.user.role,
          actorPerms: req.auth.permissions,
          requestId: req.params.id,
          note: body.note ?? "",
          override: body.override ?? null,
          expectedVersion: body.version,
          now: now(),
        })
      );
    },

    "POST /api/it/requests/:id/checklist/:key/tick": async (req, res) => {
      const body = req.body ?? {};
      return sendResult(
        res,
        await tickOffboardingItem(db, {
          actorId: req.auth.user.id,
          actorRole: req.auth.user.role,
          actorPerms: req.auth.permissions,
          requestId: req.params.id,
          itemKey: req.params.key,
          override: body.override ?? null,
          expectedVersion: body.version,
          now: now(),
        })
      );
    },

    "POST /api/it/requests/:id/checklist/:key/waive": async (req, res) => {
      const body = req.body ?? {};
      return sendResult(
        res,
        await waiveOffboardingItem(db, {
          actorId: req.auth.user.id,
          actorRole: req.auth.user.role,
          actorPerms: req.auth.permissions,
          requestId: req.params.id,
          itemKey: req.params.key,
          reason: body.reason,
          expectedVersion: body.version,
          now: now(),
        })
      );
    },

    "GET /api/files": async (req, res) => {
      return sendResult(
        res,
        await listOwnerFiles(db, {
          viewerId: req.auth.user.id,
          viewerPerms: req.auth.permissions,
          ownerKind: req.query?.ownerKind ?? req.query?.kind ?? "",
          ownerId: req.query?.ownerId ?? "",
        })
      );
    },

    "POST /api/files": async (req, res) => {
      const parsed = await parseMultipartUpload(req);
      if (!parsed.ok) return sendResult(res, parsed);
      return sendResult(
        res,
        await uploadFile(db, fileStorage, {
          actorId: req.auth.user.id,
          actorPerms: req.auth.permissions,
          ownerKind: parsed.fields.ownerKind ?? parsed.fields.kind ?? "",
          ownerId: parsed.fields.ownerId ?? "",
          ownerSlot: parsed.fields.ownerSlot ?? parsed.fields.slot ?? null,
          docType: parsed.fields.docType ?? "",
          originalName: parsed.originalName,
          bytes: parsed.bytes,
          now: now(),
          encryptionKey,
        })
      );
    },

    "POST /api/files/cleanup": async (req, res) => {
      return sendResult(
        res,
        await cleanupUnreferencedFiles(db, fileStorage, {
          actorId: req.auth.user.id,
          now: now(),
        })
      );
    },

    "GET /api/files/:id": async (req, res, next) => {
      const out = await openFileForDownload(db, fileStorage, {
        viewerId: req.auth.user.id,
        viewerPerms: req.auth.permissions,
        fileId: req.params.id,
        now: now(),
      });
      if (!out.ok) return sendResult(res, out);
      const safeName = out.meta.originalName.replace(/["\\]/g, "_");
      res.setHeader("Content-Type", out.meta.mime);
      res.setHeader("Content-Disposition", `attachment; filename="${safeName}"`);
      res.setHeader("X-Content-Type-Options", "nosniff");
      res.setHeader("Cache-Control", "no-store");
      out.stream.on("error", next);
      out.stream.pipe(res);
      return undefined;
    },

    "DELETE /api/files/:id": async (req, res) => {
      return sendResult(
        res,
        await softDeleteFile(db, {
          actorId: req.auth.user.id,
          actorPerms: req.auth.permissions,
          fileId: req.params.id,
          now: now(),
          encryptionKey,
        })
      );
    },

    "POST /api/import/employees/dry-run": async (req, res) => {
      const parsed = await parseImportMultipart(req);
      if (!parsed.ok) return sendResult(res, parsed);
      return sendResult(
        res,
        await dryRunEmployeeImport(db, {
          actorId: req.auth.user.id,
          actorRole: req.auth.user.role,
          actorPerms: req.auth.permissions,
          originalName: parsed.originalName,
          bytes: parsed.bytes,
          now: now(),
          encryptionKey,
        })
      );
    },

    "POST /api/import/employees/commit": async (req, res) => {
      const body = req.body ?? {};
      return sendResult(
        res,
        await commitEmployeeImport(db, {
          actorId: req.auth.user.id,
          actorRole: req.auth.user.role,
          actorPerms: req.auth.permissions,
          token: body.token,
          fileSha256: body.fileSha256 ?? null,
          now: now(),
          encryptionKey,
        })
      );
    },

    "GET /api/import/employees/template": async (req, res) => {
      const out = await generateEmployeeTemplate(db, {
        actorId: req.auth.user.id,
        actorRole: req.auth.user.role,
        actorPerms: req.auth.permissions,
        format: req.query?.format ?? "csv",
        now: now(),
      });
      if (!out.ok) return sendResult(res, out);
      res.setHeader("Content-Type", out.mime);
      res.setHeader("Content-Disposition", `attachment; filename="${out.name}"`);
      res.setHeader("X-Content-Type-Options", "nosniff");
      return res.send(out.bytes);
    },

    "GET /api/import/history": async (req, res) => {
      return sendResult(
        res,
        await listImportHistory(db, {
          viewerPerms: req.auth.permissions,
          status: req.query?.status ?? null,
          limit: req.query?.limit,
          offset: req.query?.offset,
        })
      );
    },

    "GET /api/import/history/:id": async (req, res) => {
      return sendResult(
        res,
        await getImportHistoryRun(db, {
          viewerPerms: req.auth.permissions,
          runId: req.params.id,
        })
      );
    },

    ...Object.fromEntries(
      Object.keys(IMPORT_KIND_PERMS).flatMap((kind) => [
        [
          `POST /api/import/${kind}/dry-run`,
          async (req, res) => {
            const parsed = await parseImportMultipart(req);
            if (!parsed.ok) return sendResult(res, parsed);
            return sendResult(
              res,
              await dryRunOtherImport(db, kind, {
                actorId: req.auth.user.id,
                actorRole: req.auth.user.role,
                actorPerms: req.auth.permissions,
                originalName: parsed.originalName,
                bytes: parsed.bytes,
                now: now(),
                encryptionKey,
              })
            );
          },
        ],
        [
          `POST /api/import/${kind}/commit`,
          async (req, res) => {
            const body = req.body ?? {};
            return sendResult(
              res,
              await commitOtherImport(db, kind, {
                actorId: req.auth.user.id,
                actorRole: req.auth.user.role,
                actorPerms: req.auth.permissions,
                token: body.token,
                fileSha256: body.fileSha256 ?? null,
                now: now(),
                encryptionKey,
              })
            );
          },
        ],
        [
          `GET /api/import/${kind}/template`,
          async (req, res) => {
            const out = await generateOtherTemplate(kind, {
              actorPerms: req.auth.permissions,
              format: req.query?.format ?? "csv",
            });
            if (!out.ok) return sendResult(res, out);
            res.setHeader("Content-Type", out.mime);
            res.setHeader("Content-Disposition", `attachment; filename="${out.name}"`);
            res.setHeader("X-Content-Type-Options", "nosniff");
            return res.send(out.bytes);
          },
        ],
      ])
    ),

    ...Object.fromEntries(
      Object.keys(EXPORT_KIND_PERMS).map((kind) => [
        `GET /api/export/${kind}`,
        async (req, res, next) => {
          const filters = { ...req.query };
          delete filters.format;
          delete filters.includeSensitive;
          const out = await exportModuleData(db, kind, {
            viewerId: req.auth.user.id,
            viewerPerms: req.auth.permissions,
            format: req.query?.format ?? "csv",
            includeSensitive: req.query?.includeSensitive === "true" || req.query?.includeSensitive === "1",
            filters,
            maxRows: exportMaxRows,
            now: now(),
            encryptionKey,
          });
          if (!out.ok) return sendResult(res, out);
          res.setHeader("Content-Type", out.mime);
          res.setHeader("Content-Disposition", `attachment; filename="${out.filename}"`);
          res.setHeader("X-Content-Type-Options", "nosniff");
          res.setHeader("Cache-Control", "no-store");
          out.stream.on("error", next);
          out.stream.pipe(res);
          return undefined;
        },
      ])
    ),

    "GET /api/reports/:kind": async (req, res) =>
      sendResult(
        res,
        await getReport(db, req.params.kind, {
          viewerId: req.auth.user.id,
          viewerPerms: req.auth.permissions,
          filters: req.query ?? {},
          now: now(),
        })
      ),

    "GET /api/report-schedules": async (req, res) =>
      sendResult(res, await listReportSchedules(db, req.auth.user, req.query ?? {})),

    "POST /api/report-schedules": async (req, res) => {
      const out = await createReportSchedule(db, req.auth.user, req.auth.permissions, req.body ?? {}, {
        now: now(),
      });
      if (!out.ok) return sendResult(res, out);
      return res.status(out.httpStatus ?? 201).json({ ok: true, record: out.record });
    },

    "GET /api/report-schedules/:id": async (req, res) =>
      sendResult(res, await getReportSchedule(db, req.params.id, req.auth.user)),

    "PUT /api/report-schedules/:id": async (req, res) =>
      sendResult(
        res,
        await updateReportSchedule(
          db,
          req.params.id,
          req.auth.user,
          req.auth.permissions,
          req.body ?? {},
          { now: now() }
        )
      ),

    "POST /api/report-schedules/:id/pause": async (req, res) =>
      sendResult(
        res,
        await pauseReportSchedule(db, req.params.id, req.auth.user, req.body ?? {}, { now: now() })
      ),

    "POST /api/report-schedules/:id/resume": async (req, res) =>
      sendResult(
        res,
        await resumeReportSchedule(db, req.params.id, req.auth.user, req.body ?? {}, { now: now() })
      ),

    "DELETE /api/report-schedules/:id": async (req, res) =>
      sendResult(
        res,
        await deleteReportSchedule(
          db,
          req.params.id,
          req.auth.user,
          req.body?.version ?? req.query?.version,
          { now: now() }
        )
      ),
    "GET /api/employees/:id/manager-flag": async (req, res) => {
      const targetId = req.params.id;
      const canSeeAll = can(req.auth.permissions, "users:view") || can(req.auth.permissions, "users:edit");
      if (!canSeeAll && targetId !== req.auth.user.id) {
        const sub = (await db.query("SELECT reporting_manager_id FROM users WHERE id = $1", [targetId])).rows[0];
        if (!sub || sub.reporting_manager_id !== req.auth.user.id) {
          return res.status(404).json({ ok: false, error: "Employee not found.", field: "userId" });
        }
      }
      return sendResult(res, await getPeopleManagerFlag(db, targetId));
    },

    "PUT /api/employees/:id/manager-flag": async (req, res) => {
      const body = req.body ?? {};
      return sendResult(
        res,
        await setPeopleManager(db, {
          actorId: req.auth.user.id,
          targetUserId: req.params.id,
          value: body.value,
          expectedVersion: body.version,
          now: now(),
        })
      );
    },

    "GET /api/approvers/resolve": async (req, res) => {
      const requesterId = String(req.query?.requesterId ?? req.auth.user.id).trim();
      const kind = String(req.query?.kind ?? "leave").trim();
      const day = String(req.query?.day ?? officeNow(now()).date).trim();
      const canSeeAll =
        can(req.auth.permissions, "users:view") ||
        can(req.auth.permissions, "users:edit") ||
        can(req.auth.permissions, "leave:approve");
      const route = await approverFor(db, requesterId, kind, day);
      if (!canSeeAll && requesterId !== req.auth.user.id && route.approverId !== req.auth.user.id) {
        return res.status(404).json({ ok: false, error: "Employee not found.", field: "requesterId" });
      }
      return res.json({ ok: true, record: route });
    },

    "GET /api/approvers/route": async (req, res) => {
      const requesterId = String(req.query?.requesterId ?? req.auth.user.id).trim();
      const kind = String(req.query?.kind ?? "leave").trim();
      const sentOn = req.query?.sentOn ? String(req.query.sentOn).trim() : null;
      const day = String(req.query?.day ?? officeNow(now()).date).trim();
      const canSeeAll =
        can(req.auth.permissions, "users:view") ||
        can(req.auth.permissions, "users:edit") ||
        can(req.auth.permissions, "approvals:settings");
      const route = await routeFor(db, { userId: requesterId, kind, sentOn }, day);
      if (!canSeeAll && requesterId !== req.auth.user.id && !decidesRoute(route, req.auth.user.id)) {
        return res.status(404).json({ ok: false, error: "Route not found.", field: "requesterId" });
      }
      return res.json({ ok: true, record: route });
    },

    "GET /api/delegations": async (req, res) => {
      return sendResult(
        res,
        await listDelegations(db, {
          viewerId: req.auth.user.id,
          viewerPerms: req.auth.permissions,
          now: now(),
        })
      );
    },

    "POST /api/delegations": async (req, res) => {
      const body = req.body ?? {};
      const out = await createDelegation(db, {
        actorId: req.auth.user.id,
        actorPerms: req.auth.permissions,
        fromId: body.fromId ?? null,
        toId: body.toId,
        from: body.from,
        to: body.to,
        kinds: body.kinds ?? "all",
        note: body.note ?? "",
        now: now(),
      });
      if (!out.ok) return sendResult(res, out);
      return res.status(out.httpStatus ?? 201).json({ ok: true, record: out.record });
    },

    "POST /api/delegations/:id/end": async (req, res) => {
      const body = req.body ?? {};
      return sendResult(
        res,
        await endDelegation(db, {
          actorId: req.auth.user.id,
          actorPerms: req.auth.permissions,
          delegationId: req.params.id,
          expectedVersion: body.version,
          now: now(),
        })
      );
    },

    "GET /api/approval-settings": async (_req, res) => {
      return res.json({ ok: true, record: await getApprovalSettings(db) });
    },

    "PUT /api/approval-settings": async (req, res) => {
      const body = req.body ?? {};
      return sendResult(
        res,
        await updateApprovalSettings(db, {
          actorId: req.auth.user.id,
          sla: body.sla,
          maxDelegationDays: body.maxDelegationDays,
          fallbackRole: body.fallbackRole,
          expectedVersion: body.version,
          now: now(),
        })
      );
    },

    // Travel, Advances, Claim Links, Mileage & Expense Settings (TE1 part 1)
    "GET /api/trips": async (req, res) => {
      return sendResult(
        res,
        await listTrips(db, {
          viewerId: req.auth.user.id,
          viewerPerms: req.auth.permissions,
          status: req.query?.status || null,
          userId: req.query?.userId || null,
          now: now(),
        })
      );
    },

    "GET /api/trips/:id": async (req, res) => {
      return sendResult(
        res,
        await getTrip(db, {
          viewerId: req.auth.user.id,
          viewerPerms: req.auth.permissions,
          tripId: req.params.id,
          now: now(),
        })
      );
    },

    "POST /api/trips": async (req, res) => {
      const out = await requestTrip(db, {
        userId: req.auth.user.id,
        fields: req.body ?? {},
        now: now(),
      });
      if (!out.ok) return sendResult(res, out);
      return res.status(out.httpStatus ?? 201).json({ ok: true, record: out.record });
    },

    "POST /api/trips/:id/decide": async (req, res) => {
      const body = req.body ?? {};
      return sendResult(
        res,
        await decideTrip(db, {
          actorId: req.auth.user.id,
          actorRole: req.auth.user.role,
          actorPerms: req.auth.permissions,
          tripId: req.params.id,
          decision: body.decision,
          note: body.note ?? "",
          expectedVersion: body.version,
          now: now(),
        })
      );
    },

    "POST /api/trips/:id/cancel": async (req, res) => {
      const body = req.body ?? {};
      return sendResult(
        res,
        await cancelTrip(db, {
          actorId: req.auth.user.id,
          tripId: req.params.id,
          expectedVersion: body.version,
          now: now(),
        })
      );
    },

    "POST /api/trips/:id/close": async (req, res) => {
      const body = req.body ?? {};
      return sendResult(
        res,
        await closeTrip(db, {
          actorId: req.auth.user.id,
          actorPerms: req.auth.permissions,
          tripId: req.params.id,
          expectedVersion: body.version,
          now: now(),
        })
      );
    },

    "GET /api/advances/ledger": async (req, res) => {
      const viewerId = req.auth.user.id;
      const viewerPerms = req.auth.permissions;
      const targetUserId = String(req.query?.userId ?? viewerId).trim();
      const canAll =
        can(viewerPerms, "advances:manage") ||
        can(viewerPerms, "expenses:view") ||
        can(viewerPerms, "approvals:settings") ||
        can(viewerPerms, "users:view");
      let allowed = targetUserId === viewerId || canAll;
      if (!allowed) {
        const sub = (
          await db.query(`SELECT reporting_manager_id FROM users WHERE id = $1`, [targetUserId])
        ).rows[0];
        if (sub?.reporting_manager_id === viewerId) allowed = true;
        if (!allowed) {
          const today = officeNow(now()).date;
          const route = await routeFor(db, { userId: targetUserId, kind: "advance", sentOn: today }, today);
          if (decidesRoute(route, viewerId)) allowed = true;
        }
      }
      if (!allowed) {
        return res.status(404).json({ ok: false, error: "Ledger not found.", field: "userId" });
      }
      return sendResult(res, await getAdvanceLedger(db, { userId: targetUserId, now: now() }));
    },

    "GET /api/advances/old": async (_req, res) => {
      return sendResult(res, await listOldAdvances(db, { now: now() }));
    },

    "GET /api/advances": async (req, res) => {
      return sendResult(
        res,
        await listAdvances(db, {
          viewerId: req.auth.user.id,
          viewerPerms: req.auth.permissions,
          status: req.query?.status || null,
          userId: req.query?.userId || null,
          now: now(),
        })
      );
    },

    "GET /api/advances/:id": async (req, res) => {
      return sendResult(
        res,
        await getAdvance(db, {
          viewerId: req.auth.user.id,
          viewerPerms: req.auth.permissions,
          advanceId: req.params.id,
          now: now(),
        })
      );
    },

    "POST /api/advances": async (req, res) => {
      const body = req.body ?? {};
      const out = await requestAdvance(db, {
        userId: req.auth.user.id,
        amountPaise: body.amountPaise,
        reason: body.reason ?? "",
        tripId: body.tripId ?? null,
        now: now(),
      });
      if (!out.ok) return sendResult(res, out);
      return res.status(out.httpStatus ?? 201).json({ ok: true, record: out.record });
    },

    "POST /api/advances/:id/decide": async (req, res) => {
      const body = req.body ?? {};
      return sendResult(
        res,
        await decideAdvance(db, {
          actorId: req.auth.user.id,
          actorRole: req.auth.user.role,
          actorPerms: req.auth.permissions,
          advanceId: req.params.id,
          decision: body.decision,
          note: body.note ?? "",
          expectedVersion: body.version,
          now: now(),
        })
      );
    },

    "POST /api/advances/:id/cancel": async (req, res) => {
      const body = req.body ?? {};
      return sendResult(
        res,
        await cancelAdvance(db, {
          actorId: req.auth.user.id,
          advanceId: req.params.id,
          expectedVersion: body.version,
          now: now(),
        })
      );
    },

    "POST /api/advances/:id/pay": async (req, res) => {
      const body = req.body ?? {};
      return sendResult(
        res,
        await payAdvance(db, {
          actorId: req.auth.user.id,
          actorPerms: req.auth.permissions,
          advanceId: req.params.id,
          date: body.date ?? null,
          mode: body.mode,
          reference: body.reference ?? "",
          expectedVersion: body.version,
          now: now(),
        })
      );
    },

    "POST /api/advances/:id/recover": async (req, res) => {
      const body = req.body ?? {};
      return sendResult(
        res,
        await recordAdvanceRecovery(db, {
          actorId: req.auth.user.id,
          actorPerms: req.auth.permissions,
          advanceId: req.params.id,
          amountPaise: body.amountPaise,
          date: body.date ?? null,
          mode: body.mode,
          reference: body.reference ?? "",
          expectedVersion: body.version,
          now: now(),
        })
      );
    },

    "GET /api/claim-links/:claimId": async (req, res) => {
      const exp = await getExpense(db, {
        viewerId: req.auth.user.id,
        viewerPerms: req.auth.permissions,
        claimId: req.params.claimId,
        now: now(),
      });
      if (!exp.ok) return sendResult(res, exp);
      return res.json({ ok: true, record: await getClaimLink(db, req.params.claimId) });
    },

    "POST /api/claim-links": async (req, res) => {
      const body = req.body ?? {};
      const out = await linkClaim(db, {
        actorId: req.auth.user.id,
        claimId: body.claimId,
        tripId: body.tripId ?? null,
        advanceId: body.advanceId ?? null,
        now: now(),
      });
      if (!out.ok) return sendResult(res, out);
      return res.status(out.httpStatus ?? 201).json({ ok: true, record: out.record });
    },

    "GET /api/mileage": async (req, res) => {
      return sendResult(
        res,
        await listMileage(db, {
          viewerId: req.auth.user.id,
          viewerPerms: req.auth.permissions,
          userId: req.query?.userId || null,
        })
      );
    },

    "GET /api/mileage/:id": async (req, res) => {
      return sendResult(
        res,
        await getMileage(db, {
          viewerId: req.auth.user.id,
          viewerPerms: req.auth.permissions,
          mileageId: req.params.id,
        })
      );
    },

    "POST /api/mileage": async (req, res) => {
      const out = await submitMileage(db, {
        actorId: req.auth.user.id,
        fields: req.body ?? {},
        now: now(),
      });
      if (!out.ok) return sendResult(res, out);
      return res.status(out.httpStatus ?? 201).json({ ok: true, record: out.record });
    },

    "GET /api/expense-settings": async (_req, res) => {
      return res.json({ ok: true, record: await getExpenseSettings(db) });
    },

    "PUT /api/expense-settings": async (req, res) => {
      const body = req.body ?? {};
      return sendResult(
        res,
        await updateExpenseSettings(db, {
          actorId: req.auth.user.id,
          changes: body,
          expectedVersion: body.version,
          now: now(),
        })
      );
    },

    // Petty cash & Budgets (TE1 part 2)
    "GET /api/petty-cash/funds": async (req, res) => {
      return sendResult(
        res,
        await listFunds(db, {
          viewerId: req.auth.user.id,
          viewerPerms: req.auth.permissions,
          now: now(),
        })
      );
    },

    "POST /api/petty-cash/funds": async (req, res) => {
      const out = await setFund(db, {
        actorId: req.auth.user.id,
        actorPerms: req.auth.permissions,
        fields: req.body ?? {},
        now: now(),
      });
      if (!out.ok) return sendResult(res, out);
      return res.status(out.httpStatus ?? 201).json({ ok: true, record: out.record });
    },

    "GET /api/petty-cash/funds/:id": async (req, res) => {
      return sendResult(
        res,
        await getFund(db, {
          viewerId: req.auth.user.id,
          viewerPerms: req.auth.permissions,
          fundId: req.params.id,
          now: now(),
        })
      );
    },

    "PUT /api/petty-cash/funds/:id": async (req, res) => {
      const fields = { ...(req.body ?? {}), id: req.params.id };
      return sendResult(
        res,
        await setFund(db, {
          actorId: req.auth.user.id,
          actorPerms: req.auth.permissions,
          fields,
          now: now(),
        })
      );
    },

    "GET /api/petty-cash/funds/:id/counts": async (req, res) => {
      return sendResult(
        res,
        await listCounts(db, {
          viewerId: req.auth.user.id,
          viewerPerms: req.auth.permissions,
          fundId: req.params.id,
        })
      );
    },

    "POST /api/petty-cash/funds/:id/count": async (req, res) => {
      const out = await reconcileFund(db, {
        actorId: req.auth.user.id,
        actorPerms: req.auth.permissions,
        fundId: req.params.id,
        fields: req.body ?? {},
        now: now(),
      });
      if (!out.ok) return sendResult(res, out);
      return res.status(out.httpStatus ?? 201).json({ ok: true, record: out.record });
    },

    "POST /api/petty-cash/funds/:id/vouchers": async (req, res) => {
      const out = await recordVoucher(db, {
        actorId: req.auth.user.id,
        fundId: req.params.id,
        fields: req.body ?? {},
        now: now(),
      });
      if (!out.ok) return sendResult(res, out);
      return res.status(out.httpStatus ?? 201).json({ ok: true, record: out.record, topup: out.topup ?? null });
    },

    "POST /api/petty-cash/funds/:id/topups": async (req, res) => {
      const body = req.body ?? {};
      const out = await askTopup(db, {
        actorId: req.auth.user.id,
        fundId: req.params.id,
        note: body.note ?? "",
        now: now(),
      });
      if (!out.ok) return sendResult(res, out);
      return res.status(out.httpStatus ?? 201).json({ ok: true, record: out.record });
    },

    "GET /api/petty-cash/vouchers": async (req, res) => {
      return sendResult(
        res,
        await listVouchers(db, {
          viewerId: req.auth.user.id,
          viewerPerms: req.auth.permissions,
          fundId: req.query?.fundId || null,
          status: req.query?.status || null,
        })
      );
    },

    "GET /api/petty-cash/vouchers/:id": async (req, res) => {
      return sendResult(
        res,
        await getVoucher(db, {
          viewerId: req.auth.user.id,
          viewerPerms: req.auth.permissions,
          voucherId: req.params.id,
        })
      );
    },

    "POST /api/petty-cash/vouchers/:id/decide": async (req, res) => {
      const body = req.body ?? {};
      const out = await decideVoucher(db, {
        actorId: req.auth.user.id,
        actorPerms: req.auth.permissions,
        voucherId: req.params.id,
        decision: body.decision,
        note: body.note ?? "",
        expectedVersion: body.version,
        now: now(),
      });
      if (!out.ok) return sendResult(res, out);
      return res.json({ ok: true, record: out.record, topup: out.topup ?? null });
    },

    "GET /api/petty-cash/topups": async (req, res) => {
      return sendResult(
        res,
        await listTopups(db, {
          viewerId: req.auth.user.id,
          viewerPerms: req.auth.permissions,
          fundId: req.query?.fundId || null,
          status: req.query?.status || null,
        })
      );
    },

    "GET /api/petty-cash/topups/:id": async (req, res) => {
      return sendResult(
        res,
        await getTopup(db, {
          viewerId: req.auth.user.id,
          viewerPerms: req.auth.permissions,
          topupId: req.params.id,
        })
      );
    },

    "POST /api/petty-cash/topups/:id/decide": async (req, res) => {
      const body = req.body ?? {};
      const out = await decideTopup(db, {
        actorId: req.auth.user.id,
        actorPerms: req.auth.permissions,
        topupId: req.params.id,
        decision: body.decision,
        note: body.note ?? "",
        expectedVersion: body.version,
        now: now(),
      });
      if (!out.ok) return sendResult(res, out);
      return res.json({ ok: true, record: out.record, balancePaise: out.balancePaise });
    },

    "GET /api/budgets": async (req, res) => {
      const month = String(req.query?.month ?? officeNow(now()).date.slice(0, 7)).trim();
      return sendResult(res, await getBudgetAndSpent(db, month));
    },

    "GET /api/budgets/:month": async (req, res) => {
      return sendResult(res, await getBudgetAndSpent(db, req.params.month));
    },

    "PUT /api/budgets": async (req, res) => {
      const body = req.body ?? {};
      const out = await setBudget(db, {
        actorId: req.auth.user.id,
        month: body.month,
        department: body.department,
        category: body.category,
        amountPaise: body.amountPaise,
        expectedVersion: body.version,
        now: now(),
      });
      if (!out.ok) return sendResult(res, out);
      return res.json({ ok: true, changed: out.changed, record: out.record });
    },

    // Attendance source ingest & Nova AI provider (Step 18)
    "POST /api/ingest/punches": async (req, res) => {
      const body = req.body ?? {};
      return sendResult(
        res,
        await ingestPunchesBatch(db, {
          source: req.ingestSource,
          key: req.ingestKey,
          punches: body.punches,
          now: now(),
        })
      );
    },

    "GET /api/attendance-sources": async (_req, res) => {
      return sendResult(res, await listAttendanceSources(db));
    },

    "POST /api/attendance-sources": async (req, res) => {
      const body = req.body ?? {};
      const out = await createAttendanceSource(db, {
        actorId: req.auth.user.id,
        name: body.name,
        kind: body.kind ?? "biometric",
        officeId: body.officeId ?? null,
        maxLateDays: body.maxLateDays ?? 7,
        keyLabel: body.keyLabel ?? "default",
        now: now(),
      });
      if (!out.ok) return sendResult(res, out);
      return res.status(out.httpStatus ?? 201).json({ ok: true, record: out.record });
    },

    "PUT /api/attendance-sources/:id": async (req, res) => {
      const body = req.body ?? {};
      return sendResult(
        res,
        await updateAttendanceSource(db, {
          actorId: req.auth.user.id,
          sourceId: req.params.id,
          fields: body,
          expectedVersion: body.version,
          now: now(),
        })
      );
    },

    "POST /api/attendance-sources/:id/rotate-key": async (req, res) => {
      const body = req.body ?? {};
      const out = await rotateSourceKey(db, {
        actorId: req.auth.user.id,
        sourceId: req.params.id,
        label: body.label ?? "rotated",
        now: now(),
      });
      if (!out.ok) return sendResult(res, out);
      return res.status(out.httpStatus ?? 201).json({ ok: true, record: out.record });
    },

    "POST /api/attendance-sources/:id/keys/:keyId/revoke": async (req, res) => {
      return sendResult(
        res,
        await revokeSourceKey(db, {
          actorId: req.auth.user.id,
          sourceId: req.params.id,
          keyId: req.params.keyId,
          now: now(),
        })
      );
    },

    "GET /api/attendance-sources/:id/batches": async (req, res) => {
      return sendResult(
        res,
        await listIngestBatches(db, {
          sourceId: req.params.id,
          limit: req.query?.limit,
        })
      );
    },

    "GET /api/nova/status": async (req, res) => {
      return sendResult(
        res,
        await getNovaStatus(db, {
          actorId: req.auth.user.id,
          provider: novaProvider,
          dailyLimit: novaDailyLimit,
          now: now(),
        })
      );
    },

    "POST /api/nova/ask": async (req, res) => {
      const body = req.body ?? {};
      return sendResult(
        res,
        await askNova(db, {
          actorId: req.auth.user.id,
          actorPerms: req.auth.permissions,
          prompt: body.prompt,
          provider: novaProvider,
          dailyLimit: novaDailyLimit,
          now: now(),
        })
      );
    },
  };

  for (const rule of ROUTE_RULES) {
    validateRule(rule);
    const key = `${rule.method} ${rule.path}`;
    const handler = handlers[key];
    if (typeof handler !== "function") {
      throw new Error(`Missing handler for route rule: ${key}`);
    }
    app[rule.method.toLowerCase()](rule.path, ...guardFor(rule), handler);
  }

  app.locals.routeTable = ROUTE_RULES;

  if (typeof registerRoutes === "function") {
    registerRoutes(app, { requireAuth, requirePermission });
  }

  app.use((err, req, res, _next) => {
    if (err?.httpStatus === 409 || err?.status === 409) {
      return res.status(409).json({
        ok: false,
        error: err.message || "Please try again.",
        field: err.field ?? null,
      });
    }
    console.error(err);
    res.status(500).json({ ok: false, error: "Internal server error.", field: null });
  });

  return { app, ipLimiter, emailLimiter, routeTable: ROUTE_RULES };
}