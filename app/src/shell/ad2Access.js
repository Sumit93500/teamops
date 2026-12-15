// AD2: who may open the Admin's new pages, for the sidebar and search; each page draws its own guard from its data module (ui/OwnPage.jsx allowed),
// which checks again. Approval workflows and My notifications take back the old site's routes, under the app's own rule: the old permission
// (workflows:view) reads the old sample page. My notifications is everyone's.
import { can } from "../../../assets/js/core/rbac.js";
import { WORKFLOWS, NOTIFICATIONS_ADMIN, ATTENDANCE_SOURCES, MY_NOTIFICATIONS } from "../routes.js";

const ADMIN = [WORKFLOWS, NOTIFICATIONS_ADMIN, ATTENDANCE_SOURCES];
export const isAd2Page = (page) => page === MY_NOTIFICATIONS || ADMIN.includes(page);
export const mayOpenAd2Page = (page) => page === MY_NOTIFICATIONS || (ADMIN.includes(page) && can("settings:edit"));

const FLOW = "M5 4h6v5H5zM13 15h6v5h-6zM8 9v5a3 3 0 0 0 3 3h2";
const BELL = "M18 8a6 6 0 0 0-12 0c0 7-3 8-3 8h18s-3-1-3-8M13.7 20a2 2 0 0 1-3.4 0";
const DEVICE = "M7 3h10v18H7zM11 17h2M10 8h4M10 11h4";
export const AD2_ITEMS = [
  { label: "Approval workflows", icon: "approvals", iconPath: FLOW, href: WORKFLOWS, permission: "settings:edit" },
  { label: "Notifications", icon: "bell", iconPath: BELL, href: NOTIFICATIONS_ADMIN, permission: "settings:edit" },
  { label: "Attendance sources", icon: "attendance", iconPath: DEVICE, href: ATTENDANCE_SOURCES, permission: "settings:edit" },
];