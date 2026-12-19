// CI1: which pages get a "Back to <parent>" link, and where it goes. THE RULE: a back link is for a CHILD page only, a page reached from a parent
// page (a detail, an edit, a sub-page of a section), and the label names the real parent ("Back to My leave"). A page that is opened from the
// sidebar never has one, whatever is listed here (sidebarPages() is checked first), and a page not listed here has none.
//
// BACK_LINKS: the child page -> (ctx) => { page, label } of its parent. ctx: { userId, search: URLSearchParams, may(href) }.
import { APP_NAV } from "./appNav.js";
import { mayOpenOx1Page } from "./ox1Access.js";   // OX1
import { getTicket, ticketIdFrom } from "../../../assets/js/data/helpdesk.js";   // HD1; FT1: ?id=HD-0042 too
import { HELPDESK_TICKET, HELPDESK_QUEUE, CONNECTED_APPS, CONNECTED_APP } from "../routes.js";
import { isRecruiter, isHiringManager } from "../../../assets/js/data/rec-store.js";   // RC1
import { candidateFor } from "../../../assets/js/data/rec-candidates.js";
import { offerFor } from "../../../assets/js/data/rec-offers.js";
import { RECRUITMENT, MY_OPENINGS, MY_INTERVIEWS, OPENING, CANDIDATE, OFFER } from "../routes.js";
import { isPayFinance, maySetPay } from "../../../assets/js/data/pay-inputs-store.js";   // PY2
import { PAYROLL_INPUTS, SETTLEMENT } from "../routes.js";
const INBOX_LINK = { page: "requests/approvals-inbox.html", label: "Approvals inbox" };
import { getVisit } from "../../../assets/js/data/visits-store.js";
import { getItRequest } from "../../../assets/js/data/it-desk.js";
import { pageUrl, MY_VISITS, TEAM_VISITS, VISIT_PAGE, IT_REQUEST, IT_REQUESTS, IT_MINE, MY_LOCATIONS, PLACE_REQUEST, ONBOARDING, ONBOARDING_PLAN, EXITS, EXIT_PLAN } from "../routes.js";

const PAGES = { myLeave: "leave/my-leave.html", users: "users/users-list.html", roles: "access/roles-list.html", profile: "account/my-profile.html" };

export const BACK_LINKS = {
  "leave/apply-leave.html": () => ({ page: PAGES.myLeave, label: "My leave" }),
  "users/user-form.html": () => ({ page: PAGES.users, label: "Users" }),
  "users/user-profile.html": () => ({ page: PAGES.users, label: "Users" }),
  "access/role-editor.html": () => ({ page: PAGES.roles, label: "Roles & permissions" }),
  "account/change-password.html": () => ({ page: PAGES.profile, label: "My profile" }),
  [ONBOARDING_PLAN]: () => (mayOpenOx1Page(ONBOARDING) ? { page: ONBOARDING, label: "Onboarding" } : null),   // OX1: HR comes from the list; an owner from their bell or inbox
  [EXIT_PLAN]: () => (mayOpenOx1Page(EXITS) ? { page: EXITS, label: "Exit" } : null),
  [CONNECTED_APP]: () => ({ page: CONNECTED_APPS, label: "Connected apps" }),   // FT1
  [PLACE_REQUEST]: () => ({ page: MY_LOCATIONS, label: "My locations" }),   // CI2
  [HELPDESK_TICKET]: ({ userId, search }) => {   // HD1: HR back to the queue, the raiser to their own tickets
    const raw = search.get("id") ?? "", t = getTicket(userId, ticketIdFrom(raw) ?? raw);
    return t && !t.own ? { page: HELPDESK_QUEUE, label: "Helpdesk" } : { page: "requests/my-requests.html?tab=helpdesk", label: "My requests" };
  },
  // RC1: a recruiter back to Recruitment, the hiring manager to their openings, an interviewer to their interviews, an approver to the inbox
  [OPENING]: ({ userId, search }) => (isRecruiter(userId) ? { page: RECRUITMENT, label: "Recruitment" } : isHiringManager(userId, search.get("id") ?? "") ? { page: MY_OPENINGS, label: "My openings" } : INBOX_LINK),
  [CANDIDATE]: ({ userId, search }) => {
    const rel = candidateFor(userId, search.get("id") ?? "")?.relation, opening = search.get("opening");
    if (opening && (rel === "recruiter" || rel === "manager")) return { page: `${OPENING}?id=${opening}`, label: "the opening" };
    return rel === "recruiter" ? { page: `${RECRUITMENT}?tab=candidates`, label: "Candidates" } : rel === "manager" ? { page: MY_OPENINGS, label: "My openings" } : { page: MY_INTERVIEWS, label: "My interviews" };
  },
  [OFFER]: ({ userId, search }) => {
    const rel = offerFor(userId, search.get("id") ?? "")?.relation;
    return rel === "all" ? { page: `${RECRUITMENT}?tab=offers`, label: "Offers" } : rel === "manager" ? { page: MY_OPENINGS, label: "My openings" } : INBOX_LINK;
  },
  [SETTLEMENT]: ({ userId }) => (isPayFinance(userId) || maySetPay(userId) ? { page: `${PAYROLL_INPUTS}?tab=settlements`, label: "Settlements" } : { page: "requests/my-requests.html", label: "My requests" }),   // PY2
  [VISIT_PAGE]: ({ userId, search }) => {
    const v = getVisit(search.get("id") ?? "");
    return v && v.personId !== userId ? { page: TEAM_VISITS, label: "Team visits" } : { page: MY_VISITS, label: "My visits" };
  },
  [IT_REQUEST]: ({ userId, search }) => {
    const r = getItRequest(userId, search.get("id") ?? "");
    return r && r.requesterId !== userId ? { page: IT_REQUESTS, label: "IT requests" } : { page: IT_MINE, label: "My IT requests" };
  },
};

export const CHILD_PAGES = Object.keys(BACK_LINKS);
// every page that is in the sidebar for some role (a page opened from the sidebar is never a child)
export const sidebarPages = () => new Set(APP_NAV.flatMap((g) => g.items.map((i) => i.href)));
export const pageOfPath = (pathname) => (String(pathname).startsWith("/pages/") ? String(pathname).slice("/pages/".length) : null);

// -> { to, label } or null
export function backLinkFor(pathname, search, ctx) {
  const page = pageOfPath(pathname);
  if (!page || !BACK_LINKS[page] || sidebarPages().has(page)) return null;
  const parent = BACK_LINKS[page]({ ...ctx, search: new URLSearchParams(search) });
  return parent ? { to: pageUrl(parent.page), label: parent.label } : null;
}