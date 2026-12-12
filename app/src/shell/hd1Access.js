// HD1: who may open the app's own Helpdesk and Learning pages (docs/helpdesk-learning.md). The pages draw their own guard (ui/OwnPage.jsx)
// from the same rule; the sidebar uses it too. The data functions check again.
//   one ticket       everyone signed in: the page shows it only to its raiser or a queue member who may see it
//   Helpdesk queue   helpdesk:manage (HR; the Admin). Grievances inside it need helpdesk:grievances (data/helpdesk.js)
//   Learning         everyone signed in (the Team and Manage tabs have their own rules)
import { getCurrentUserId } from "../../../assets/js/core/auth.js";
import { can } from "../../../assets/js/core/rbac.js";
import { HELPDESK_TICKET, HELPDESK_QUEUE, LEARNING } from "../routes.js";

const signedIn = () => Boolean(getCurrentUserId());
export const HD1_PAGES = { [HELPDESK_TICKET]: signedIn, [HELPDESK_QUEUE]: () => can("helpdesk:manage"), [LEARNING]: signedIn };
export const isHd1Page = (page) => Object.hasOwn(HD1_PAGES, page);
export const mayOpenHd1Page = (page) => isHd1Page(page) && HD1_PAGES[page]();

const BUOY = "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8M4.9 4.9l4.3 4.3M14.8 14.8l4.3 4.3M14.8 9.2l4.3-4.3M4.9 19.1l4.3-4.3";
const CAP = "M22 10 12 5 2 10l10 5 10-5zM6 12v5c3 3 9 3 12 0v-5";
// the sidebar items (shell/appNav.js places them)
export const HD1_ITEMS = [
  { label: "Helpdesk", icon: "help", iconPath: BUOY, href: HELPDESK_QUEUE, permission: "helpdesk:manage" },
  { label: "Learning", icon: "tasks", iconPath: CAP, href: LEARNING, permission: "dashboard:view" },
];