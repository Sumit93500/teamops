// data/knowledge.js (HD1, 2026-12-12): the knowledge base on the Help page (docs/helpdesk-learning.md). Plain text only; no AI.
//   "officeos:kb-articles"   { version: 1, next, list: [{ id "KB-n", title, category, body, tags [], status published | draft, updatedOn, updatedBy }] }
//   "officeos:kb-deflected"  { version: 1, list: [{ userId, key, articleId, at }] }  one per person and draft ticket (key: the subject typed)
// Everybody signed in reads the published articles; drafts are for helpdesk:manage, which writes them.
//   publishedArticles({ q, category })  allArticles(viewerId)  suggestArticles(subject)  saveArticle(actorId, fields)
//   recordDeflection(userId, articleId, subject)  deflectionCount(viewerId)
import { load, save } from "../core/storage.js";
import { getUser } from "./store.js";
import { hasPermission } from "../config/roles.js";
import { todayLocal } from "./approvers.js";
import { FULL } from "./stored-file.js";
import { HELPDESK_CATEGORIES } from "./helpdesk.js";
import { logEvent } from "./audit-trail.js";

const KEY = "kb-articles", DKEY = "kb-deflected";
export const TITLE_MAX = 120, BODY_MAX = 6000, TAGS_MAX = 8, SUGGEST_MAX = 3;
/** @returns {import("./types.js").Fail} */
const fail = (error, field) => ({ ok: false, error, ...(field ? { field } : {}) });
const copy = (v) => JSON.parse(JSON.stringify(v));
const iso = () => new Date().toISOString();
const line = (s) => String(s ?? "").replace(/\s+/g, " ").trim();
const active = (id) => { const u = id ? getUser(id) : null; return u && u.status !== "inactive" ? u : null; };
const box = () => { const b = load(KEY); return b && b.version === 1 && Array.isArray(b.list) && Number.isInteger(b.next) ? b : { version: 1, next: 1, list: [] }; };
const dBox = () => { const b = load(DKEY); return b && b.version === 1 && Array.isArray(b.list) ? b : { version: 1, list: [] }; };
const manages = (id) => { const u = active(id); return Boolean(u) && hasPermission(u, "helpdesk:manage"); };
const byTitle = (a, b) => a.title.localeCompare(b.title) || a.id.localeCompare(b.id);
const published = () => box().list.filter((a) => a.status === "published");

export function publishedArticles({ q = "", category = "" } = {}) {
  const needle = String(q).trim().toLowerCase();
  return copy(published().filter((a) => (!category || a.category === category) && (!needle || `${a.title} ${a.body} ${a.tags.join(" ")}`.toLowerCase().includes(needle))).sort(byTitle));
}
export const allArticles = (viewerId) => (manages(viewerId) ? copy([...box().list].sort(byTitle)) : null);

// Up to three published articles that share words with a ticket's subject: a word in the title counts 3, in the tags 2, in the body 1.
const STOP = new Set(["the", "and", "for", "with", "from", "are", "was", "can", "how", "what", "when", "where", "why", "not", "about", "please", "need", "my"]);
const words = (s) => [...new Set(String(s ?? "").toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 2 && !STOP.has(w)))];
export function suggestArticles(subject, limit = SUGGEST_MAX) {
  const q = words(subject);
  if (!q.length) return [];
  return copy(published().map((a) => {
    const title = words(a.title), tags = words(a.tags.join(" ")), body = words(a.body);
    const score = q.reduce((n, w) => n + (title.includes(w) ? 3 : 0) + (tags.includes(w) ? 2 : 0) + (body.includes(w) ? 1 : 0), 0);
    return { a, score };
  }).filter((x) => x.score >= 2).sort((x, y) => y.score - x.score || byTitle(x.a, y.a)).slice(0, limit).map((x) => x.a));
}

export function saveArticle(actorId, f = {}, today = todayLocal()) {
  if (!manages(actorId)) return fail("You can't change the help articles.");
  const title = line(f.title), body = String(f.body ?? "").replace(/\r\n?/g, "\n").trim();
  if (title.length < 4 || title.length > TITLE_MAX || /[<>]/.test(title)) return fail(`Give it a title (4 to ${TITLE_MAX} characters, no < or >).`, "title");
  if (!HELPDESK_CATEGORIES.includes(f.category)) return fail("Choose a category.", "category");
  if (body.length < 10 || body.length > BODY_MAX || /<[a-z!/]/i.test(body)) return fail(`Write the answer in plain text (10 to ${BODY_MAX.toLocaleString("en-IN")} characters, no HTML).`, "body");
  if (!["published", "draft"].includes(f.status)) return fail("Choose published or draft.", "status");
  const tags = [...new Set((Array.isArray(f.tags) ? f.tags : String(f.tags ?? "").split(",")).map((t) => line(t).toLowerCase()).filter(Boolean))];
  if (tags.length > TAGS_MAX || tags.some((t) => t.length > 30 || /[<>]/.test(t))) return fail(`Use up to ${TAGS_MAX} short tags.`, "tags");
  const b = box(), values = { title, category: f.category, body, tags, status: f.status, updatedOn: today, updatedBy: actorId };
  let a;
  if (f.id) {
    a = b.list.find((x) => x.id === f.id);
    if (!a) return fail("That article wasn't found.");
    Object.assign(a, values);
  } else {
    a = { id: `KB-${b.next}`, ...values };
    b.list.push(a);
    b.next += 1;
  }
  if (!save(KEY, b)) return fail(FULL);
  logEvent({ actorId, userId: null, kind: "kb-article-saved", detail: `${a.id}: ${a.status}` });
  return { ok: true, id: a.id };
}

// "This solved it": counted once for a person and the subject they were typing.
export function recordDeflection(userId, articleId, subject) {
  if (!active(userId)) return fail("You can't do that.");
  if (!published().some((a) => a.id === articleId)) return fail("That article wasn't found.");
  const key = words(subject).sort().join(" ");
  const b = dBox();
  if (!b.list.some((d) => d.userId === userId && d.key === key)) {
    b.list.push({ userId, key, articleId, at: iso() });
    if (!save(DKEY, b)) return fail(FULL);
  }
  return { ok: true };
}
export const deflectionCount = (viewerId) => (manages(viewerId) ? dBox().list.length : null);