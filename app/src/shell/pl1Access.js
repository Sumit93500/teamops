// PL1: the Policy Library page and the About page in the sidebar's Help and Learning group, for the sidebar and search. Policies needs
// policies:read (everyone; data/policies.js checks every read and write again); About is for anyone signed in (the app's own page, D2a).
import { can } from "../../../assets/js/core/rbac.js";
import { POLICIES, ABOUT } from "../routes.js";

export const POLICY_ICON = "M6 2h9l5 5v15H6zM14 2v6h6M9 13h8M9 17h6";
export const INFO ="M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20M12 16v-4M12 8h.01";
export const isPl1Page = (page) => page === POLICIES;
export const mayOpenPl1Page = (page) => isPl1Page(page) && can("policies:read");
export const PL1_NAV = {
  [POLICIES]: { label: "Policies", icon: "file", iconPath: POLICY_ICON, href: POLICIES, permission: "policies:read" },
  [ABOUT]: { label: "About", icon: "help", iconPath: INFO, href: ABOUT, permission: "dashboard:view" },
};