// MD1: who may open the Master data page, for the sidebar and search; the page draws its own guard from its data module (ui/OwnPage.jsx allowed), which checks
// again. settings:edit (the Admin) or departments:edit (HR, who already edit the people lists). The Data quality tab is users:edit; the Seed pack tab settings:edit.
import { can } from "../../../assets/js/core/rbac.js";
import { MASTER_DATA, masterListOf } from "../routes.js";
import { LIST_KEYS } from "../../../assets/js/data/master-data.js";   // RD2-fix: the master lists' own pages

// RD2-fix: the hub and each master list's own page (system/master-data/<list>.html), the same rule
export const isMd1Page = (page) => page === MASTER_DATA || LIST_KEYS.includes(masterListOf(page));
export const mayOpenMd1Page = (page) => isMd1Page(page) && (can("settings:edit") || can("departments:edit"));

const LAYERS = "M12 3l9 5-9 5-9-5zM3 12l9 5 9-5M3 16l9 5 9-5";
export const MD1_ITEMS = [
  { label: "Master data", icon: "system", iconPath: LAYERS, href: MASTER_DATA, permission: "departments:edit" },
];