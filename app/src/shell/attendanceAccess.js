// AT1: who may open each of the app's own attendance pages. The pages draw their own guard (ui/OwnPage.jsx allowed) from the same rule; the
// sidebar and the search use these too. The data functions check the permissions and the relation again.
//   Attendance requests  attendance:regularize or shifts:view (everyone): your fixes and shift requests; your team's to decide
//   Roster               shifts:view (everyone): yourself and your team; HR and the Admin everyone (attendance:view-all)
//   Bulk attendance      attendance:bulk-mark (HR, Admin)
import { can } from "../../../assets/js/core/rbac.js";
import { ATT_REQUESTS, ROSTER, BULK_ATTENDANCE } from "../routes.js";

export const ATT_PAGES = { [ATT_REQUESTS]: () => can("attendance:regularize") || can("shifts:view"), [ROSTER]: () => can("shifts:view"), [BULK_ATTENDANCE]: () => can("attendance:bulk-mark") };
export const isAttPage = (page) => Object.hasOwn(ATT_PAGES, page);
export const mayOpenAttPage = (page) => isAttPage(page) && ATT_PAGES[page]();

const ROSTER_ICON = "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4M8 14h3M13 14h3M8 17h3";
// the sidebar items (shell/appNav.js puts them in Time & Attendance)
export const ATT_ITEMS = [
  { label: "Attendance requests", icon: "clock", href: ATT_REQUESTS, permission: "attendance:regularize", anyOf: ["shifts:view"] },
  { label: "Roster", icon: "calendar", iconPath: ROSTER_ICON, href: ROSTER, permission: "shifts:view" },
  { label: "Bulk attendance", icon: "users", href: BULK_ATTENDANCE, permission: "attendance:bulk-mark" },
];