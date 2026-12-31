// AD1: who may open the Admin's Report catalog (the app's own page), for the sidebar and search; the page draws its own guard from the same
// rule (ui/OwnPage.jsx allowed) and the data layer checks again. POLISH-2 (E): the Error log, for whoever sees the whole audit log (Admins). The Audit log keeps the old route and its permission (config/routes.js).
import { can } from "../../../assets/js/core/rbac.js";
import { getCurrentUserId } from "../../../assets/js/core/auth.js";
import { mayOpenErrorLog } from "../../../assets/js/data/error-log.js";
import { REPORT_CATALOG, ERROR_LOG } from "../routes.js";

export const isAd1Page = (page) => page === REPORT_CATALOG || page === ERROR_LOG;
export const mayOpenAd1Page = (page) => isAd1Page(page) && (page === ERROR_LOG ? mayOpenErrorLog(getCurrentUserId()) : can("settings:edit"));
const WARN = "M12 3 2.5 20h19zM12 10v4M12 17h.01";
const BOOK = "M4 5a2 2 0 0 1 2-2h13v15H6a2 2 0 0 0-2 2zM4 20a2 2 0 0 0 2 2h13M9 8h6M9 12h4";
export const AD1_ITEMS = [{ label: "Report catalog", icon: "chart", iconPath: BOOK, href: REPORT_CATALOG, permission: "settings:edit" },
  { label: "Error log", icon: "list", iconPath: WARN, href: ERROR_LOG, permission: "settings:edit" /* the whole log needs it too (seesWholeLog): with audit:view alone HR saw a link to a 403 */ }];