// CD1: who may open the app's own Calendar, Directory, Org chart and Reports pages (docs/calendar-directory-reports.md). The pages draw their own guard
// (ui/OwnPage.jsx allowed) from the same rule; the sidebar and the search use it too. The data functions check again.
//   Calendar, Directory, Org chart   everyone signed in (the data layer scopes what each person sees)
//   Reports                          anyone who may run at least one report (data/reports.js reportsFor)
import { getCurrentUserId } from "../../../assets/js/core/auth.js";
import { reportsFor } from "../../../assets/js/data/reports.js";
import { CALENDAR, DIRECTORY, ORG_CHART, REPORTS_PAGE } from "../routes.js";

const signedIn = () => Boolean(getCurrentUserId());
export const CD1_PAGES = { [CALENDAR]: signedIn, [DIRECTORY]: signedIn, [ORG_CHART]: signedIn, [REPORTS_PAGE]: () => reportsFor(getCurrentUserId()).length > 0 };
export const isCd1Page = (page) => Object.hasOwn(CD1_PAGES, page);
export const mayOpenCd1Page = (page) => isCd1Page(page) && CD1_PAGES[page]();

const CAL = "M7 3v3M17 3v3M4 8h16M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zM8 12h2M12 12h2M8 16h2";
const BOOK = "M5 4h10a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h10M9 8h5";
const TREE = "M12 3v5M5 14v-3a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v3M9 3h6v5H9zM2 14h6v6H2zM16 14h6v6h-6zM9 14h6v6H9z";
const BARS = "M4 20V10M10 20V4M16 20v-7M22 20H2";
// the sidebar items (shell/appNav.js places them: Calendar in Time & Attendance, Directory and Org chart in People, Reports in Main)
export const CD1_ITEMS = [
  { label: "Calendar", icon: "calendar", iconPath: CAL, href: CALENDAR, permission: "dashboard:view" },
  { label: "Directory", icon: "people", iconPath: BOOK, href: DIRECTORY, permission: "dashboard:view" },
  { label: "Org chart", icon: "people", iconPath: TREE, href: ORG_CHART, permission: "dashboard:view" },
  { label: "Reports", icon: "chart", iconPath: BARS, href: REPORTS_PAGE, alsoIf: (userId) => reportsFor(userId).length > 0 },
];