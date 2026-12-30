// data/search-data.js (CD1, 2026-12-11): the data side of the header search (docs/calendar-directory-reports.md). The app's shell/searchResults.js
// puts these together with the pages the person may open and the requests waiting for their decision (which it reads from data/waiting.js).
// Every group is built ONLY from what the person may see, by the same checks the screens use; nothing is fetched wide and filtered after:
//   searchPeople     the directory's rows (data/directory.js): active people, the directory's fields only; a link to the profile only when the
//                    viewer may open it (employee-record.js profileLinkable), else to the directory
//   searchEmployees  HR and the Admin (users:view): anyone on record, inactive people too, by name, id, email or designation (only the ones the
//                    People group did not already give)
//   searchLetters    HR (letters:issue): the letters issued, by number, template or person
//   myMore           the person's OWN trips, advances and the letters issued to them (the app adds leave, corrections, claims and asset requests
//                    from data/own-requests.js)
// Each result: { kind, label, meta, page, id? , q? } (the app turns page + id into a link).
// Recent searches: "officeos:search-recent:<userId>" { version: 1, list: [text] } (last 5, newest first, one list per person; the person clears them).
//
//   MAX_EACH  RECENT_MAX  searchPeople(viewerId, q)  searchEmployees(viewerId, q)  searchLetters(viewerId, q)  myMore(viewerId, q)
//   recentSearches(userId)  addRecentSearch(userId, text)  clearRecentSearches(userId)
import { dayText } from "./day-text.js";   // QA-FIX2 (#50): dates in messages and the audit trail as the pages write them (23 Dec 2026)
import { load, save, remove } from "../core/storage.js";
import { getUser, getAllUsers } from "./store.js";
import { hasPermission } from "../config/roles.js";
import { profileLinkable } from "./employee-record.js";
import { directoryRows } from "./directory.js";
import { issuedLetters, lettersFor, letterPerson } from "./letters.js";
import { tripsFor, TRIP_STATUS } from "./travel.js";
import { advancesFor, ADVANCE_STATUS } from "./advances.js";
import { searchTickets, TICKET_STATUS, ticketLabel } from "./helpdesk.js";   // HD1; FT1 ticketLabel
import { searchOwnGoals, GOAL_STATUS } from "./perf-goals.js";   // PM1
import { searchCandidates } from "./rec-candidates.js";   // RC1

export const MAX_EACH = 5, RECENT_MAX = 5, QUERY_MAX = 60;
export const TICKET_PAGE = "helpdesk/ticket.html";   // HD1
export const PERFORMANCE_PAGE = "performance/performance.html";   // PM1
export const PROFILE_PAGE = "users/user-profile.html", DIRECTORY_PAGE = "users/directory.html", LETTERS_PAGE = "users/letters.html";
const active = (id) => { const u = id ? getUser(id) : null; return u && u.status !== "inactive" ? u : null; };
const has = (text, q) => String(text ?? "").toLowerCase().includes(q);
const norm = (q) => String(q ?? "").trim().toLowerCase();
const money = (n) => `₹${Number(n).toLocaleString("en-IN")}`;

export function searchPeople(viewerId, query) {
  const q = norm(query);
  const rows = q ? directoryRows(viewerId, { q }) : null;
  if (!rows) return [];
  return rows.slice(0, MAX_EACH).map((r) => ({ kind: "person", label: r.name, meta: [r.designation, r.department, r.workPhone].filter(Boolean).join(" · ") || "Person",
    ...(r.linkable ? { page: PROFILE_PAGE, id: r.id } : { page: DIRECTORY_PAGE, q: r.name }) }));
}

export function searchEmployees(viewerId, query) {
  const v = active(viewerId), q = norm(query);
  if (!v || !q || !hasPermission(v, "users:view")) return [];
  const already = new Set((directoryRows(viewerId, { q }) ?? []).slice(0, MAX_EACH).map((r) => r.id));
  return getAllUsers().filter((u) => !already.has(u.id) && (has(u.name, q) || has(u.id, q) || has(u.email, q) || has(u.designation, q)))
    .sort((a, b) => a.name.localeCompare(b.name)).slice(0, MAX_EACH)
    .map((u) => ({ kind: "employee", label: u.name, meta: `${u.id}${u.status === "inactive" ? ", inactive" : ""}`, page: PROFILE_PAGE, id: u.id }));
}

export function searchLetters(viewerId, query) {
  const q = norm(query);
  const list = q ? issuedLetters(viewerId) : null;   // null for anyone without letters:issue
  if (!list) return [];
  return list.filter((l) => has(l.number, q) || has(l.templateName, q) || has(letterPerson(l), q)).slice(0, MAX_EACH)
    .map((l) => ({ kind: "letter", label: `${l.number}, ${l.templateName}`, meta: `Letter to ${letterPerson(l)}${l.voidedAt ? ", voided" : ""}`, page: LETTERS_PAGE }));
}

export function myMore(viewerId, query) {
  const v = active(viewerId), q = norm(query);
  if (!v || !q) return [];
  const trips = tripsFor(v.id).map((t) => ({ kind: "request", label: `Trip to ${t.to}, ${dayText(t.start)}`, meta: `My trip, ${TRIP_STATUS[t.status] ?? t.status}`, words: "trip travel request", page: "requests/my-requests.html" }));
  const advances = advancesFor(v.id).map((a) => ({ kind: "request", label: `Advance ${money(a.amount)}`, meta: `My advance, ${ADVANCE_STATUS[a.status] ?? a.status}`, words: "advance request", page: "requests/my-requests.html" }));
  const letters = (lettersFor(v.id, v.id) ?? []).map((l) => ({ kind: "request", label: `${l.templateName}, ${l.number}`, meta: "A letter issued to me", words: "letter", page: "account/my-profile.html" }));
  const tickets = searchTickets(v.id, q).own.map((t) => ({ kind: "request", label: `${ticketLabel(t.id)}, ${t.subject}`, meta: `My helpdesk ticket, ${TICKET_STATUS[t.status]}`, words: `helpdesk ticket ${t.category} ${t.id}`, page: TICKET_PAGE, id: t.id }));   // HD1
  const goals = searchOwnGoals(v.id, q).map((g) => ({ kind: "goal", label: g.title, meta: `My goal, ${GOAL_STATUS[g.status]}`, words: g.id, page: PERFORMANCE_PAGE, id: g.id }));   // PM1: only their own
  return [...tickets, ...goals, ...trips, ...advances, ...letters].filter((x) => has(`${x.label} ${x.meta} ${x.words}`, q)).slice(0, MAX_EACH).map(({ words, ...rest }) => rest);
}

// HD1: HR's helpdesk queue (only the tickets they may see: never a grievance without helpdesk:grievances, never a name on an anonymous one)
export function searchHelpdesk(viewerId, query) {
  return searchTickets(viewerId, query).queue.map((t) => ({ kind: "ticket", label: `${ticketLabel(t.id)}, ${t.subject}`, meta: `Helpdesk, ${t.requesterName}, ${TICKET_STATUS[t.status]}`, page: TICKET_PAGE, id: t.id }));
}

// RC1: candidates, by the recruitment scope (rec-store.js relationTo): recruiters, the opening's hiring manager, an interviewer of theirs; empty for anyone else
export const CANDIDATE_PAGE = "recruitment/candidate.html";
export const searchCandidateRows = (viewerId, query) => searchCandidates(viewerId, query).slice(0, MAX_EACH).map((c) => ({ kind: "candidate", label: c.name, meta: ["Candidate", c.currentRole].filter(Boolean).join(", "), page: CANDIDATE_PAGE, id: c.id }));

// ---------- recent searches ----------
const rkey = (userId) => `search-recent:${userId}`;
export function recentSearches(userId) {
  if (!active(userId)) return [];
  const b = load(rkey(userId));
  return b && b.version === 1 && Array.isArray(b.list) ? b.list.filter((s) => typeof s === "string" && s).slice(0, RECENT_MAX) : [];
}
export function addRecentSearch(userId, text) {
  const t = String(text ?? "").replace(/\s+/g, " ").trim().slice(0, QUERY_MAX);
  if (!active(userId) || t.length < 2) return recentSearches(userId);
  const list = [t, ...recentSearches(userId).filter((s) => s.toLowerCase() !== t.toLowerCase())].slice(0, RECENT_MAX);
  save(rkey(userId), { version: 1, list });
  return list;
}
export function clearRecentSearches(userId) {
  if (active(userId)) remove(rkey(userId));
  return [];
}