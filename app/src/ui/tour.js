// POLISH-2 (H8): the first-visit tour's memory and words: three steps for each role (the home, the menu, the search and Nova). Seen once per person
// ("officeos:tour:<employeeId>": "seen"); Help starts it again. ui/Tour.jsx draws it.
import { load, save } from "../../../assets/js/core/storage.js";
const key = (id) => `tour:${id}`;
const ASK = "officeos:tour-now";   // Help's press, kept for this browser tab only
export const tourSeen = (id) => load(key(id)) === "seen";
export const markTourSeen = (id) => save(key(id), "seen");
export function askTour() { try { sessionStorage.setItem(ASK, "1"); } catch { /* no session storage: the tour just doesn't start */ } }
export function tourAsked() { try { return sessionStorage.getItem(ASK) === "1"; } catch { return false; } }
export function clearTourAsk() { try { sessionStorage.removeItem(ASK); } catch { /* nothing kept */ } }

const HOME = {
  admin: "Today's rhythm shows who is in. Needs you lists what waits for your decision; approve a simple request right there.",
  hr: "Today's rhythm shows who is in. Needs you lists the leave and corrections waiting for you.",
  fin: "The expense claims waiting for you come first, then pay and spending. Pay approved claims from Expenses.",
  mgr: "Your team today comes first, then the requests from your team that need you.",
  it: "The open IT requests come first, then what needs you: licences ending, laptops due back, people leaving.",
  emp: "Your next steps come first, then your requests and leave balances.",
};
export function tourSteps(role, phone) {
  return [
    { key: "home", title: "This is your home", text: `${HOME[role] ?? HOME.emp} Check in from Your day${phone ? ", at the top" : ", on the right"}.`, at: "#dash-hello" },
    { key: "menu", title: "Everything else is in the menu", text: phone ? "The bar at the bottom has the pages you use most. More opens the whole menu." : "Point at an icon to see its pages, or widen the menu with the arrow. Open pages stay as tabs along the top.", at: phone ? "#bottom-bar" : "#sidebar" },
    { key: "find", title: "Search, or ask Nova", text: phone ? "Search finds a page or a person by name. Nova, the round button, answers questions about your work and can fill in a request for you." : "Press Ctrl K and type a page or a person's name. Nova, the round button at the corner, answers questions about your work and can fill in a request for you.", at: phone ? ".topbar__search-open" : "#topbar-search" },
  ];
}