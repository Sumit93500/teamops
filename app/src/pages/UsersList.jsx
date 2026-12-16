// users/users-list.html (L1), built in the design system. What the old page (pages/users-list.js) does, in its words:
// every employee from the live store; status tabs All / Active / On leave / Inactive with their counts; search by name,
// email or ID; department and role filters (all combine); 10 a page; ?dept=<code> from Departments' "View people";
// Export (I1: the shared export dialog, export:employees; it was the filtered rows through ui/csv-export.js, "users-<date>.csv"); Import
// (I1: import:employees); Edit with users:edit; Add employee with users:create;
// Reset demo data for Admin and HR only, after the same question, then a reload. New with the design: Clear All.
import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { getAllUsers, getAllDepartments, resetDemoData } from "../../../assets/js/data/store.js";
import { DEPARTMENTS } from "../../../assets/js/data/users.js";
import { ROLES } from "../../../assets/js/config/roles.js";
import { resetLeaveData } from "../../../assets/js/data/leave-store.js";
import { resetAttendanceData } from "../../../assets/js/data/attendance-store.js";
import { resetPayrollData } from "../../../assets/js/data/payroll-store.js";
import { resetExpenseData } from "../../../assets/js/data/expenses-store.js";
import { resetAssetRegister } from "../../../assets/js/data/asset-register.js";   // AS2: the new register, ledger, licences and IT desk
import { resetStockData } from "../../../assets/js/data/stock-ledger.js";
import { resetLicences } from "../../../assets/js/data/licences.js";
import { resetItDesk } from "../../../assets/js/data/it-store.js";
import { resetAssetRequestData } from "../../../assets/js/data/asset-requests-store.js";
import { resetLocationData } from "../../../assets/js/data/locations-store.js";
import { resetShiftData } from "../../../assets/js/data/overtime-store.js";   // SH1
import { resetCredentials, accountOf } from "../../../assets/js/data/credentials.js";
import { resetUnlockRequests } from "../../../assets/js/data/unlock-requests.js";   // F2
import { resetMailOutbox } from "../../../assets/js/data/mail-outbox.js";
import { resetPayInputs } from "../../../assets/js/data/pay-inputs-store.js";   // PY1
import { resetAuditTrail } from "../../../assets/js/data/audit-trail.js";
import { resetEmployeeRecords } from "../../../assets/js/data/employee-record.js";
import { resetPayRules } from "../../../assets/js/data/pay-rules.js";
import { resetPayStructures } from "../../../assets/js/data/pay-structure.js";
import { resetPaySettings } from "../../../assets/js/data/pay-settings.js";
import { resetLeavePolicy } from "../../../assets/js/data/leave-policy.js";   // P4: the pay rules, templates, start dates and the leave policy are demo data too
import { useData, useSession, useCan } from "../data/hooks.js";
import { pageUrl, IMPORT_EMPLOYEES } from "../routes.js";
import { ExportDialog } from "../ui/impex.jsx";   // I1
import { useToast } from "../ui/Toast.jsx";
import Frame from "../ui/Frame.jsx";
import Table from "../components/Table.jsx";
import { useConfirm } from "../components/Confirm.jsx";
import { PageHeader, Card, Pill } from "../components/Layout.jsx";
import { FilterBar, FilterSearch, FilterSelect } from "../components/Controls.jsx";
import { Person } from "../components/Form.jsx";
import { Icon } from "../components/icons.jsx";

const PAGE = "users/users-list.html";
export const STATUS = { "active": { label: "Active", tone: "success" }, "on-leave": { label: "On leave", tone: "info" }, "inactive": { label: "Inactive", tone: "" } };
const TABS = [["all", "All"], ["active", "Active"], ["on-leave", "On leave"], ["inactive", "Inactive"]];
export const RESET_CONFIRM = "This discards every change made to users, departments, leave, holidays, attendance, salaries, salary changes, payroll runs, expense claims, inventory, asset requests, deleted people's names, the company profile, offices, home locations and registered devices in this browser. Continue?";
const PLUS = "M12 5v14M5 12h14";
const UPLOAD = "M12 16V4M7 9l5-5 5 5M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3", DOWNLOAD = "M12 4v12M7 11l5 5 5-5M4 20h16";   // I1

// Live departments first, so ones added later have names too; the built-in list covers any other code.
export const departmentName = (code) => getAllDepartments().find((d) => d.code === code)?.name ?? DEPARTMENTS.find((d) => d.code === code)?.name ?? code ?? "";
export const roleLabel = (key) => ROLES[key]?.label ?? key ?? "";
export const statusLabel = (status) => STATUS[status]?.label ?? status ?? "";
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

function Content() {
  const { role, userId } = useSession();
  const toast = useToast();
  const canEdit = useCan("users:edit"), canCreate = useCan("users:create");
  const confirm = useConfirm();
  const [params] = useSearchParams();
  const users = useData(() => { const now = Date.now(); return getAllUsers().map((u) => ({ ...u, locked: accountOf(u.id, now).status === "locked" })); });   // F2: locked sign-ins
  const departments = useData(() => getAllDepartments());
  const [status, setStatus] = useState("all");
  const [query, setQuery] = useState("");
  const [dept, setDept] = useState(() => { const p = params.get("dept"); return p && getAllDepartments().some((d) => d.code === p) ? p : ""; });
  const [roleKey, setRoleKey] = useState("");
  const [signIn, setSignIn] = useState("");   // F2: "locked"
  const [page, setPage] = useState(1);
  const reset = (f) => (v) => { f(v); setPage(1); };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return users.filter((u) => (status === "all" || u.status === status) && (!dept || u.department === dept) && (!roleKey || u.role === roleKey) && (!signIn || u.locked)
      && (!q || [u.name, u.email, u.id].some((v) => String(v ?? "").toLowerCase().includes(q))));
  }, [users, status, query, dept, roleKey, signIn]);
  const counts = { all: users.length, active: 0, "on-leave": 0, inactive: 0 };
  users.forEach((u) => { if (u.status in counts) counts[u.status] += 1; });

  // I1: Export is the shared export (data/export.js) for export:employees: the filtered rows or everyone, CSV or Excel, only the fields the
  // exporter may see, masked as on the profile; Import goes to Import employees (import:employees)
  const [exporting, setExporting] = useState(false);
  const canExport = useCan("export:employees"), canImport = useCan("import:employees");
  const filterWords = [status !== "all" && `Status: ${statusLabel(status)}`, dept && `Department: ${departmentName(dept)}`, roleKey && `Role: ${roleLabel(roleKey)}`,
    signIn && "Sign-in: locked", query.trim() && `Search: "${query.trim()}"`].filter(Boolean).join("; ");
  const resetAll = async () => {
    if (!(await confirm({ message: RESET_CONFIRM, confirmLabel: "Reset demo data", danger: true }))) return;
    resetDemoData(); resetLeaveData(); resetAttendanceData(); resetPayrollData(); resetExpenseData(); resetAssetRegister(); resetStockData(); resetLicences(); resetItDesk(); resetAssetRequestData();   // AS2: the new register, ledger and IT desk (the old inventory store is the old site's: not touched) resetLocationData(); resetShiftData(); resetPayRules(); resetPayStructures(); resetPaySettings(); resetLeavePolicy();
    resetPayInputs();   // PY1
    resetCredentials(); resetUnlockRequests(); resetMailOutbox(); resetAuditTrail(); resetEmployeeRecords();   // E1: sign-in accounts, the outbox, the audit trail, the extra record fields
    window.location.reload();
  };

  const columns = [
    { key: "name", label: "Employee", render: (u) => <Person name={u.name} sub={u.email} to={pageUrl(`users/user-profile.html?id=${encodeURIComponent(u.id)}`)} /> },
    { key: "id", label: "ID" },
    { key: "designation", label: "Designation", render: (u) => u.designation ?? "" },
    { key: "department", label: "Department", render: (u) => departmentName(u.department) },
    { key: "role", label: "Role", render: (u) => <Pill tone="info">{roleLabel(u.role)}</Pill> },
    { key: "status", label: "Status", render: (u) => <span className="ds-chips"><Pill tone={STATUS[u.status]?.tone ?? ""}>{statusLabel(u.status)}</Pill>{u.locked && <Pill tone="danger" data-locked={u.id}>Locked</Pill>}</span> },
    { key: "actions", label: "Actions", actions: true, render: (u) => (canEdit ? <Link className="ds-btn ds-btn--sm" to={pageUrl(`users/user-form.html?id=${encodeURIComponent(u.id)}`)}>Edit</Link> : null) },
  ];

  return (
    <>
      <PageHeader title="Users" subtitle={`${plural(users.length, "employee", "employees")} across ${plural(departments.length, "department", "departments")}`}
        actions={<>
          {["admin", "hr"].includes(role?.key) && <button type="button" className="ds-btn ds-btn--ghost" onClick={resetAll}>Reset demo data</button>}
          {canImport && <Link className="ds-btn" id="import-link" to={pageUrl(IMPORT_EMPLOYEES)}><Icon d={UPLOAD} />Import</Link>}
          {canExport && <button type="button" className="ds-btn" id="export-open" onClick={() => setExporting(true)}><Icon d={DOWNLOAD} />Export</button>}
          {canCreate && <Link className="ds-btn ds-btn--primary" to={pageUrl("users/user-form.html")}><Icon d={PLUS} />Add employee</Link>}
        </>} />
      <Card id="users-card">
        <div className="ds-stack">
          <div className="ds-tabs" role="tablist" aria-label="Status">
            {TABS.map(([key, label]) => (
              <button key={key} type="button" role="tab" className="ds-tabs__tab" aria-selected={String(status === key)} data-status={key} onClick={() => reset(setStatus)(key)}>
                {label}<span className="ds-tabs__count">{counts[key]}</span>
              </button>
            ))}
          </div>
          <FilterBar label="Filter users" active={Boolean(query || dept || roleKey || signIn)} onClearAll={() => { setQuery(""); setDept(""); setRoleKey(""); setSignIn(""); setPage(1); }}>
            <FilterSearch label="Search users" value={query} onChange={reset(setQuery)} placeholder="Search by name or ID" />
            <FilterSelect label="Department" value={dept} onChange={reset(setDept)} allLabel="All departments" options={departments.map((d) => ({ value: d.code, label: d.name }))} />
            <FilterSelect label="Role" value={roleKey} onChange={reset(setRoleKey)} allLabel="All roles" options={Object.values(ROLES).map((r) => ({ value: r.key, label: r.label }))} />
            <FilterSelect label="Sign-in" value={signIn} onChange={reset(setSignIn)} allLabel="Any sign-in" options={[{ value: "locked", label: `Locked (${users.filter((u) => u.locked).length})` }]} />
          </FilterBar>
          <Table bare tableClass="table table--tight" columns={columns} rows={filtered} page={page} onPageChange={setPage} empty="No employees match these filters." tableId="users-table" />
        </div>
      </Card>
      {canExport && <ExportDialog open={exporting} onClose={() => setExporting(false)} module="employees" userId={userId} total={users.length}
        matching={filterWords ? filtered.map((u) => u.id) : null} filters={filterWords} onDone={(r) => toast(`Downloaded ${r.name} (${r.rows} ${r.rows === 1 ? "row" : "rows"}).`, "success")} />}
    </>
  );
}

export default function UsersList() {
  return <Frame page={PAGE}><Content /></Frame>;
}