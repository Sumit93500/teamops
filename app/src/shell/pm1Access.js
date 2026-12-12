// PM1: who may open the app's own Performance page (docs/performance-1.md): everyone signed in. My team shows for someone with direct reports,
// Cycles for performance:manage (HR; the Admin); the data functions check every read and write again.
import { getCurrentUserId } from "../../../assets/js/core/auth.js";
import { PERFORMANCE } from "../routes.js";

export const isPm1Page = (page) => page === PERFORMANCE;
export const mayOpenPm1Page = (page) => isPm1Page(page) && Boolean(getCurrentUserId());
const TREND = "M3 17l6-6 4 4 8-8M15 7h6v6";
// the sidebar item (shell/appNav.js places it)
export const PM1_ITEMS = [{ label: "Performance", icon: "reports", iconPath: TREND, href: PERFORMANCE, permission: "dashboard:view" }];