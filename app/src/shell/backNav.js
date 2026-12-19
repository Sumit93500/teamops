// RT2: the history-aware Back, for every detail, edit and create page (shell/BackLink.jsx draws it; PageHeader and the shell place it).
//   THE ORIGIN RULE: a page reached by in-app navigation remembers where the person came from (the history entry's key -> the page before
//   it: its path, its title and its list view state). Back then goes back in history, and that page returns as it was left: its fields
//   (search, filters, sort selects), its tab, its page number and its scroll. The label names it: "Back to <its title>".
//   With no in-app origin (a deep link, a refresh, a new tab), Back goes to the route's PARENT (backLinks.js's BACK_LINKS, then PARENTS
//   below), "Back to <the parent's title>"; a parent the person may not open gives way to their dashboard. A top-level page (one in the
//   sidebar for some role, a dashboard, the account pages the top bar opens) has no Back.
//   No loop: Back only ever goes BACK in history or UP the parent tree, which has no cycle (rt2.mjs walks it).
//   After a save: returnTo() goes to the origin by REPLACING the form's entry (so the browser's back button can't reopen the form).
//   Find a page lists the last 5 pages visited first (per person, in data/prefs.js's store; cleared on sign-out).
import { sidebarPages, BACK_LINKS, pageOfPath } from "./backLinks.js";
import { pageUrl, ABOUT, APPEARANCE, HELP, RATES_RULES, LEAVE_POLICY_PAGE, MAIL_OUTBOX, PUBLIC_PAGES, MY_NOTIFICATIONS } from "../routes.js";

// ---------- which pages are top-level, and every other page's parent ----------
export const TOP_EXTRA = [ABOUT, APPEARANCE, HELP, "account/my-profile.html", MY_NOTIFICATIONS, "account/notifications.html", "auth/set-password.html"];
export const isTopLevel = (page) => !page || sidebarPages().has(page) || page.startsWith("dashboard/") || page === "it/dashboard.html" || TOP_EXTRA.includes(page)
  || PUBLIC_PAGES.includes(page) || page.startsWith("auth/");
// the pages CI1's BACK_LINKS didn't list: page -> { page, label } of the parent (label = the parent's title)
export const PARENTS = {
  "leave/holidays.html": () => ({ page: "calendar/calendar.html", label: "Calendar" }),
  "payroll/payslip-view.html": () => ({ page: "payroll/payslips.html", label: "My payslips" }),
  [RATES_RULES]: () => ({ page: "payroll/payroll-run.html", label: "Payroll run" }),
  [LEAVE_POLICY_PAGE]: () => ({ page: "leave/leave-approvals.html", label: "Leave approvals" }),
  [MAIL_OUTBOX]: () => ({ page: "system/settings.html", label: "Settings" }),
};
// -> { page, label } (page may carry a ?query) or null
export function parentOf(page, ctx = {}) {
  const f = BACK_LINKS[page] ?? PARENTS[page];
  if (!f) return null;
  try { return f({ userId: ctx.userId, search: new URLSearchParams(ctx.search ?? "") }) ?? null; } catch { return null; }
}

// ---------- the trail: one entry per history entry (location.key) ----------
const trail = new Map();   // key -> { path, page, title, origin: key | null, view: snapshot | null }
let lastKey = null, restoreNext = null;
const strip = (t) => String(t ?? "").split(" | ")[0].trim();
export function recordVisit(location, action) {
  const { key, pathname, search } = location;
  if (!trail.has(key)) {
    const prev = lastKey && trail.get(lastKey);
    const origin = action === "PUSH" && prev ? lastKey : action === "REPLACE" && prev ? prev.origin : null;
    trail.set(key, { path: pathname + search, page: pageOfPath(pathname), title: "", origin, view: null });
  } else if (action === "POP" && trail.get(key).view) restoreNext = key;   // back (or forward) to a page left with a view: restore it
  lastKey = key;
  noteRecent(pageOfPath(pathname));
}
export function setTitle(key, title) { const e = trail.get(key); if (e && title) e.title = strip(title); }
export function originOf(key) {
  const e = trail.get(key), o = e?.origin != null ? trail.get(e.origin) : null;
  return o && o.path !== e.path ? { key: e.origin, path: o.path, page: o.page, title: o.title || strip(document.title) } : null;
}
export const currentKey = () => lastKey;

// ---------- list view state: what the person set on a page, kept for its history entry ----------
const SKIP = 'input[type="password"], input[type="file"], input[type="hidden"], [readonly], [disabled], [data-no-restore], .modal *, .dropdown__menu *';
// a field's key that survives the page drawing again: its own id (not React's useId, which changes), its name, else its label
const autoId = (id) => !id || /^[:\u00ab_]r/.test(id);   // React's useId: :r1:, \u00abr1\u00bb, _r_1_
const fieldKey = (el) => (!autoId(el.id) ? `#${el.id}` : el.name ? `@${el.name}` : `~${el.type}:${(el.labels?.[0]?.textContent ?? el.getAttribute("aria-label") ?? el.placeholder ?? "").trim()}`);
const fieldsOf = (root) => [...root.querySelectorAll("input, select, textarea")].filter((el) => !el.matches(SKIP) && fieldKey(el).length > 3);
export function snapshot() {
  const root = document.getElementById("main"), e = trail.get(lastKey);
  if (!root || !e) return;
  const fields = fieldsOf(root).map((el) => ({ key: fieldKey(el), type: el.type, value: el.value, checked: el.checked }));
  const tabs = [...root.querySelectorAll('[role="tab"][aria-selected="true"]')].map((t) => t.id || t.textContent.trim());
  const pageBtn = root.querySelector('.pagination [aria-current="page"], .ds-pagination [aria-current="page"]')?.textContent.trim() ?? null;
  e.view = { fields, tabs, pageBtn, scroll: window.scrollY };
}
const setValue = (el, v) => {
  const proto = el instanceof HTMLSelectElement ? HTMLSelectElement.prototype : el instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
  Object.getOwnPropertyDescriptor(proto, "value").set.call(el, v);
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
};
function applyView(view) {
  const root = document.getElementById("main");
  if (!root) return false;
  for (const t of view.tabs) {
    const tab = [...root.querySelectorAll('[role="tab"]')].find((x) => (x.id && x.id === t) || x.textContent.trim() === t);
    if (tab && tab.getAttribute("aria-selected") !== "true") tab.click();
  }
  const now = new Map(fieldsOf(root).map((el) => [fieldKey(el), el]));
  for (const f of view.fields) {
    const el = now.get(f.key);
    if (!el) continue;
    if (f.type === "checkbox" || f.type === "radio") { if (el.checked !== f.checked) el.click(); }
    else if (el.value !== f.value) setValue(el, f.value);
  }
  if (view.pageBtn) {
    const b = [...root.querySelectorAll(".pagination button, .ds-pagination button")].find((x) => x.textContent.trim() === view.pageBtn);
    if (b && b.getAttribute("aria-current") !== "page") b.click();
  }
  return true;
}
// after the page has drawn: its tabs first (they may draw the fields), then the fields, then the page number, then the scroll
export function restoreIfDue(key) {
  if (restoreNext !== key) return;
  restoreNext = null;
  const view = trail.get(key)?.view;
  if (!view) return;
  let tries = 0;
  const go = () => {
    if (!document.getElementById("main")?.children.length && tries++ < 20) { window.setTimeout(go, 50); return; }
    applyView(view);
    window.setTimeout(() => { applyView({ ...view, tabs: [] }); window.scrollTo(0, view.scroll); trail.get(key) && (trail.get(key).view = view); }, 60);
  };
  window.setTimeout(go, 0);
}
let watching = false;
export function watchView() {
  if (watching) return;
  watching = true;
  let t = 0;
  const later = () => { window.clearTimeout(t); t = window.setTimeout(snapshot, 80); };
  // a link pressed in the page: snapshot now (a pending one would land on the next page)
  for (const ev of ["input", "change", "click"]) document.addEventListener(ev, (e) => { if (!e.target?.closest?.("#main")) return; if (ev === "click" && e.target.closest("a[href]")) { window.clearTimeout(t); snapshot(); } else later(); }, true);
  window.addEventListener("scroll", later, { passive: true });
}

// ---------- Back pressed, and the return after a save ----------
export function goBack(navigate) {
  const o = originOf(lastKey);
  if (o) { restoreNext = o.key; navigate(-1); return true; }
  return false;
}
// After a successful save or create: back to the origin by replacing this entry (its view restored), else to `fallback` (a URL), replacing too.
export function returnTo(navigate, fallback) {
  const o = originOf(lastKey);
  if (o) {
    const view = trail.get(o.key)?.view ?? null, origin = trail.get(o.key)?.origin ?? null;
    navigate(o.path, { replace: true, state: { rt2Return: true } });
    window.setTimeout(() => { const e = trail.get(lastKey); if (e) { e.view = view; e.origin = origin; restoreNext = lastKey; restoreIfDue(lastKey); } }, 0);
    return;
  }
  navigate(fallback, { replace: true });
}

// ---------- recent pages, for Find a page ----------
const RKEY = () => { try { const s = JSON.parse(localStorage.getItem("officeos:session") ?? "null"); return s?.employeeId ? `officeos:recent:${s.employeeId}` : null; } catch { return null; } };
export function recentPages() {
  const k = RKEY();
  if (!k) return [];
  try { const v = JSON.parse(localStorage.getItem(k) ?? "[]"); return Array.isArray(v) ? v.filter((x) => typeof x === "string") : []; } catch { return []; }
}
function noteRecent(page) {
  const k = RKEY();
  if (!k || !page || page.startsWith("auth/") || page.startsWith("errors/")) return;
  try { localStorage.setItem(k, JSON.stringify([page, ...recentPages().filter((p) => p !== page)].slice(0, 5))); } catch { /* blocked: none kept */ }
}
export function clearRecent(employeeId) { try { if (employeeId) localStorage.removeItem(`officeos:recent:${employeeId}`); } catch { /* blocked */ } }
export const backUrl = (p) => pageUrl(p);