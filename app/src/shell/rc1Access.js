// RC1: who may open the recruitment pages (docs/recruitment.md). The pages draw their own guard (ui/OwnPage.jsx allowed) or say "not found" for a record that
// isn't the person's; the sidebar and the search use this too. The data functions check every read and write again.
//   Recruitment     recruitment:manage (HR; the Admin)
//   My openings     everyone signed in; in the sidebar for a people manager, or someone who has asked for an opening
//   My interviews   everyone signed in; in the sidebar only while the person is on an interview
//   My referrals    everyone signed in
//   one opening, candidate or offer   everyone signed in: the page reads only what the data layer gives this person
import { getCurrentUserId } from "../../../assets/js/core/auth.js";
import { can } from "../../../assets/js/core/rbac.js";
import { mayRaise, myRequisitions } from "../../../assets/js/data/rec-requisitions.js";
import { myInterviews } from "../../../assets/js/data/rec-interviews.js";
import { RECRUITMENT, MY_OPENINGS, MY_INTERVIEWS, MY_REFERRALS, OPENING, CANDIDATE, OFFER } from "../routes.js";

const signedIn = () => Boolean(getCurrentUserId());
const PAGES = { [RECRUITMENT]: () => can("recruitment:manage"), [MY_OPENINGS]: signedIn, [MY_INTERVIEWS]: signedIn, [MY_REFERRALS]: signedIn, [OPENING]: signedIn, [CANDIDATE]: signedIn, [OFFER]: signedIn };
export const isRc1Page = (page) => Object.hasOwn(PAGES, page);
export const mayOpenRc1Page = (page) => isRc1Page(page) && PAGES[page]();

const CASE = "M4 8h16v11H4zM9 8V5h6v3M4 13h16", WHEN = "M8 2v4M16 2v4M3 9h18M5 4h14a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2M9 14l2 2 4-4", ADD = "M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M2 21a7 7 0 0 1 14 0M19 8v6M16 11h6";
// the sidebar items (shell/appNav.js places them)
export const RC1_ITEMS = [
  { label: "Recruitment", icon: "brief", iconPath: CASE, href: RECRUITMENT, permission: "recruitment:manage" },
  { label: "My openings", icon: "brief", iconPath: CASE, href: MY_OPENINGS, alsoIf: (userId) => mayRaise(userId) || myRequisitions(userId).length > 0 },
  { label: "My interviews", icon: "calendar", iconPath: WHEN, href: MY_INTERVIEWS, alsoIf: (userId) => myInterviews(userId).length > 0 },
  { label: "My referrals", icon: "people", iconPath: ADD, href: MY_REFERRALS, permission: "dashboard:view" },
];