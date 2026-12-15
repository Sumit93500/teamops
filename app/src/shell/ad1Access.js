// AD1: who may open the Admin's Report catalog (the app's own page), for the sidebar and search; the page draws its own guard from the same
// rule (ui/OwnPage.jsx allowed) and the data layer checks again. The Audit log keeps the old route and its permission (config/routes.js).
import { can } from "../../../assets/js/core/rbac.js";
import { REPORT_CATALOG } from "../routes.js";

export const isAd1Page = (page) => page === REPORT_CATALOG;
export const mayOpenAd1Page = (page) => isAd1Page(page) && can("settings:edit");
const BOOK = "M4 5a2 2 0 0 1 2-2h13v15H6a2 2 0 0 0-2 2zM4 20a2 2 0 0 0 2 2h13M9 8h6M9 12h4";
export const AD1_ITEMS = [{ label: "Report catalog", icon: "chart", iconPath: BOOK, href: REPORT_CATALOG, permission: "settings:edit" }];