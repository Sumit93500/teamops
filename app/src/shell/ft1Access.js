// FT1: who may open Connected apps and one app's page, for the sidebar and search; each page draws its own guard from data/integrations.js, which
// checks again. integrations:manage (the Admin only, not overridable per person).
import { can } from "../../../assets/js/core/rbac.js";
import { CONNECTED_APPS, CONNECTED_APP } from "../routes.js";

export const isFt1Page = (page) => page === CONNECTED_APPS || page === CONNECTED_APP;
export const mayOpenFt1Page = (page) => isFt1Page(page) && can("integrations:manage");

const PLUG = "M9 2v6M15 2v6M7 8h10v4a5 5 0 0 1-10 0zM12 17v5";
export const FT1_ITEMS = [
  { label: "Connected apps", icon: "system", iconPath: PLUG, href: CONNECTED_APPS, permission: "integrations:manage" },
];