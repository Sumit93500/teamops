// OX1: who may open the app's own Onboarding, Exit and Documents pages (docs/onboarding-exit-documents.md). The pages draw their own guard
// (ui/OwnPage.jsx allowed) from the same rule; the sidebar and the search use it too. The data functions check again.
//   Onboarding       onboarding:manage (HR; the Admin)        Exit   exit:manage (HR; the Admin)
//   one plan         everyone signed in: the page shows only the tasks the viewer owns (HR every one), or says it isn't theirs
//   My onboarding    everyone signed in; in the sidebar only while the person has a plan
//   Documents        everyone signed in (the data layer scopes the company documents; My documents are the person's own)
import { getCurrentUserId } from "../../../assets/js/core/auth.js";
import { can } from "../../../assets/js/core/rbac.js";
import { myOnboarding } from "../../../assets/js/data/onboarding.js";
import { ONBOARDING, ONBOARDING_PLAN, MY_ONBOARDING, EXITS, EXIT_PLAN, DOCUMENTS } from "../routes.js";

const signedIn = () => Boolean(getCurrentUserId());
export const OX1_PAGES = { [ONBOARDING]: () => can("onboarding:manage"), [ONBOARDING_PLAN]: signedIn, [MY_ONBOARDING]: signedIn, [EXITS]: () => can("exit:manage"), [EXIT_PLAN]: signedIn, [DOCUMENTS]: signedIn };
export const isOx1Page = (page) => Object.hasOwn(OX1_PAGES, page);
export const mayOpenOx1Page = (page) => isOx1Page(page) && OX1_PAGES[page]();
// where a plan's task is worked on: the joiner's own on My onboarding, every other on the plan's page
export const taskPage = (t, viewerId) => (t.what === "exit" ? `${EXIT_PLAN}?id=${t.planId}` : t.userId === viewerId ? MY_ONBOARDING : `${ONBOARDING_PLAN}?id=${t.planId}`);

const JOIN = "M15 20v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2M9 10a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7M19 8v6M16 11h6";
const LIST = "M9 6h11M9 12h11M9 18h11M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2";
const LEAVE = "M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4M10 8l-4 4 4 4M6 12h9";
const FOLDER = "M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM8 13h8";
// the sidebar items (shell/appNav.js places them)
export const OX1_ITEMS = [
  { label: "Documents", icon: "file", iconPath: FOLDER, href: DOCUMENTS, permission: "dashboard:view" },
  { label: "My onboarding", icon: "tasks", iconPath: LIST, href: MY_ONBOARDING, alsoIf: (userId) => Boolean(myOnboarding(userId)) },
  { label: "Onboarding", icon: "people", iconPath: JOIN, href: ONBOARDING, permission: "onboarding:manage" },
  { label: "Exit", icon: "people", iconPath: LEAVE, href: EXITS, permission: "exit:manage" },
];