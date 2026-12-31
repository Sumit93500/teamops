// HD1: the knowledge base on the Help page (data/knowledge.js): search and categories for everyone; HR (helpdesk:manage) writes,
// publishes and drafts the articles. Plain text with line breaks and links.
import { useState } from "react";
import { Link } from "react-router-dom";
import { publishedArticles, allArticles, saveArticle, TITLE_MAX, BODY_MAX } from "../../../assets/js/data/knowledge.js";
import { HELPDESK_CATEGORIES } from "../../../assets/js/data/helpdesk.js";
import { formatDay } from "../../../assets/js/ui/leave-view.js";
import { can } from "../../../assets/js/core/rbac.js";
import { Card, Pill } from "../components/Layout.jsx";
import { Field, Input, Select, TextArea } from "../components/Form.jsx";
import { FilterBar, FilterSearch, FilterSelect } from "../components/Controls.jsx";
import Modal from "../components/Modal.jsx";
import { useData, useSession } from "../data/hooks.js";
import { bump } from "../data/bus.js";
import { useToast } from "./Toast.jsx";
import { Words } from "./helpdesk.jsx";
import { pageUrl } from "../routes.js";
import "../design/hd1.css";
import { EmptyLine } from "../components/EmptyState.jsx";   // POLISH-2 (H3)

function ArticleDialog({ article, onClose }) {
  const { userId } = useSession();
  const toast = useToast();
  const [v, setV] = useState({ title: article?.title ?? "", category: article?.category ?? "", tags: (article?.tags ?? []).join(", "), body: article?.body ?? "", status: article?.status ?? "published" });
  const [error, setError] = useState(null);
  const set = (k) => (e) => { setV((s) => ({ ...s, [k]: e.target.value })); setError(null); };
  const err = (k) => (error?.field === k ? error.error : null);
  const save = (e) => {
    e.preventDefault();
    const r = saveArticle(userId, { ...v, id: article?.id });
    if (!r.ok) { setError(r); document.getElementById(`article-${r.field}`)?.focus(); return; }
    bump(); toast(v.status === "draft" ? "Draft saved." : "Article published.", "success"); onClose();
  };
  return (
    <Modal open onClose={onClose} id="article-modal" title={article ? "Change the article" : "New help article"}
      footer={<><button type="button" className="ds-btn" onClick={onClose}>Cancel</button><button type="submit" form="article-form" className="ds-btn ds-btn--primary">Save</button></>}>
      <form id="article-form" className="ds-stack" noValidate onSubmit={save}>
        {error && !error.field && <p className="ds-note ds-note--danger" role="alert">{error.error}</p>}
        <div className="ds-form-grid">
          <Field id="article-title" label="Title" required full error={err("title")}><Input id="article-title" value={v.title} maxLength={TITLE_MAX} onChange={set("title")} error={err("title")} /></Field>
          <Field id="article-category" label="Category" required error={err("category")}><Select id="article-category" value={v.category} onChange={set("category")} options={HELPDESK_CATEGORIES} placeholder="Choose" error={err("category")} /></Field>
          <Field id="article-status" label="Status" error={err("status")}><Select id="article-status" value={v.status} onChange={set("status")} options={[["published", "Published"], ["draft", "Draft"]]} /></Field>
          <Field id="article-tags" label="Tags" full hint="Comma separated" error={err("tags")}><Input id="article-tags" value={v.tags} onChange={set("tags")} error={err("tags")} /></Field>
        </div>
        <Field id="article-body" label="Answer" required error={err("body")}><TextArea id="article-body" rows={8} maxLength={BODY_MAX} value={v.body} onChange={set("body")} error={err("body")} /></Field>
      </form>
    </Modal>
  );
}

export function KnowledgeBase() {
  const { userId } = useSession();
  const manage = can("helpdesk:manage");
  const [q, setQ] = useState(""), [category, setCategory] = useState(""), [editing, setEditing] = useState(null);
  const all = useData(() => (manage ? allArticles(userId) ?? [] : publishedArticles()), [userId, manage]);
  const shown = all.filter((a) => (!category || a.category === category) && `${a.title} ${a.body} ${a.tags.join(" ")}`.toLowerCase().includes(q.trim().toLowerCase()));
  return (
    <Card id="kb" title="Help articles" meta={all.length ? `${shown.length} of ${all.length}` : "None yet"}
      actions={manage ? <button type="button" className="ds-btn ds-btn--sm" id="article-new" onClick={() => setEditing({})}>New article</button> : null}>
      <div className="ds-stack">
        {all.length > 0 && (
          <FilterBar label="Article filters" active={Boolean(q || category)} onClearAll={() => { setQ(""); setCategory(""); }}>
            <FilterSearch label="Search" value={q} onChange={setQ} placeholder="Search the answers" />
            <FilterSelect label="Category" value={category} onChange={setCategory} options={HELPDESK_CATEGORIES} allLabel="All categories" />
          </FilterBar>
        )}
        {!all.length ? <EmptyLine className="ds-hint">HR hasn't written an article yet.</EmptyLine> : !shown.length ? <EmptyLine className="ds-hint">No article matches.</EmptyLine> : (
          <ul className="help-faq hd-articles">
            {shown.map((a) => (
              <li key={a.id} data-article={a.id} data-status={a.status}>
                <details>
                  <summary>{a.title}{a.status === "draft" && <> <Pill tone="warning">Draft</Pill></>}</summary>
                  <p className="hd-meta">{`${a.category}, updated ${formatDay(a.updatedOn, true)}${a.tags.length ? `, ${a.tags.join(", ")}` : ""}`}</p>
                  <p className="hd-body"><Words text={a.body} /></p>
                  {manage && <button type="button" className="ds-btn ds-btn--sm" aria-label={`Edit ${a.title}`} onClick={() => setEditing(a)}>Edit</button>}
                </details>
              </li>
            ))}
          </ul>
        )}
        <p className="ds-hint">Not here? <Link to={`${pageUrl("requests/my-requests.html")}?tab=helpdesk`} id="kb-ask">Ask HR with a helpdesk ticket</Link>.</p>
      </div>
      {editing && <ArticleDialog article={editing.id ? editing : null} onClose={() => setEditing(null)} />}
    </Card>
  );
}