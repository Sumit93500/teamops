// data/claim-links.js (TE1, 2026-12-08): which trip and which advance an expense claim belongs to. Claims themselves are never edited
// (data/expenses-store.js and its records stay as they are); the link is kept beside them, written once when the claim is sent.
//   "officeos:claim-links"  { version: 1, links: { [claimId]: { tripId | null, advanceId | null, at } } }
// Read by data/travel.js (claimed against the estimate), data/advances.js (settlement) and data/budgets.js. A read never writes.
import { load, save } from "../core/storage.js";
import { allExpenses } from "./expenses-store.js";

const KEY = "claim-links";
const box = () => { const b = load(KEY); return b && b.version === 1 && b.links && typeof b.links === "object" && !Array.isArray(b.links) ? b : { version: 1, links: {} }; };
const copy = (v) => JSON.parse(JSON.stringify(v));
export const LIVE_CLAIM = ["pending", "approved", "paid"];     // a claim that still counts as claimed
export const DONE_CLAIM = ["approved", "paid"];                // a claim that has been approved

export const linkOf = (claimId) => { const l = box().links[claimId]; return l ? copy(l) : null; };
export const allLinks = () => copy(box().links);
// writes a claim's link once (a second link for the same claim is refused)
export function writeLink(claimId, tripId, advanceId) {
  const b = box();
  if (b.links[claimId]) return false;
  b.links[claimId] = { tripId: tripId || null, advanceId: advanceId || null, at: new Date().toISOString() };
  return save(KEY, b);
}
// the claims linked to a trip or an advance, with their links
export function claimsLinkedTo(field, id) {
  if (!id) return [];
  const links = box().links;
  return allExpenses().filter((c) => links[c.id]?.[field] === id);
}
const sum = (claims, statuses) => claims.filter((c) => statuses.includes(c.status)).reduce((s, c) => s + c.amount, 0);
export const claimedOf = (claims) => sum(claims, LIVE_CLAIM);
export const approvedOf = (claims) => sum(claims, DONE_CLAIM);