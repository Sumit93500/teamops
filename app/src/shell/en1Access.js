// EN1: who may open the app's own Recognition and Engagement pages (docs/engagement.md): everyone signed in. What is run by
// engagement:manage (and a manager's own-team polls) is drawn only for them; the data functions check every read and write again.
import { getCurrentUserId } from "../../../assets/js/core/auth.js";
import { RECOGNITION, ENGAGEMENT } from "../routes.js";

export const isEn1Page = (page) => page === RECOGNITION || page === ENGAGEMENT;
export const mayOpenEn1Page = (page) => isEn1Page(page) && Boolean(getCurrentUserId());
const STAR = "M12 2l3 6 6 1-4.5 4.4 1 6.6L12 17l-5.5 3 1-6.6L3 9l6-1z";
const CHAT = "M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z";
// the sidebar items (shell/appNav.js places them)
export const EN1_ITEMS = [
  { label: "Recognition", icon: "people", iconPath: STAR, href: RECOGNITION, permission: "dashboard:view" },
  { label: "Engagement", icon: "megaphone", iconPath: CHAT, href: ENGAGEMENT, permission: "dashboard:view" },
];