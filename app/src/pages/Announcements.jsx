// Announcements (SD1, restored): the posts meant for you (everyone's and your department's), pinned first, newest first. HR and the Admin
// (announcements:create) also post, edit, pin and take down, and see what was taken down or has ended. Opening the page marks the bell's
// announcement notices read. Data: data/announcements.js (the store decides who sees what; this only draws it).
// OX1: an office audience, importance (a colour and a word), a start date, drafts, "needs a read confirmation", the words before an edit, a search,
// what is new to you, and "42 of 60 read" for whoever posted it. Drafts, scheduled and ended posts are the poster's own.
import { localDayOf } from "../../../assets/js/data/day-text.js";   // QA-FIX 45: the local day, not the UTC one
import { useEffect, useRef, useState } from "react";
import { announcementsFor, allAnnouncements, postAnnouncement, editAnnouncement, setAnnouncementPinned, endAnnouncement, markAnnouncementRead, mayPost, audienceCount, saveAnnouncementDraft, publishAnnouncement, readStateOf, confirmAnnouncement, readCountOf, IMPORTANCE, ANNOUNCEMENT_LIMITS } from "../../../assets/js/data/announcements.js";
import { getUser } from "../../../assets/js/data/store.js";
import { audienceChoices, audienceWords } from "../../../assets/js/data/audience.js";
import { formatDay, localDateOf } from "../../../assets/js/ui/leave-view.js";
import Frame from "../ui/Frame.jsx";
import { PageHeader, Card, Pill } from "../components/Layout.jsx";
import { EmptyState } from "../components/Basics.jsx";
import { FilterBar, FilterSearch } from "../components/Controls.jsx";
import { useConfirm } from "../components/Confirm.jsx";
import { useData, useSession } from "../data/hooks.js";
import { bump } from "../data/bus.js";
import { useToast } from "../ui/Toast.jsx";
import { AskDialog } from "../ui/it.jsx";
import "../design/posts.css";
import { EmptyLine } from "../components/EmptyState.jsx";   // POLISH-2 (H3)

const PAGE = "announcements/announcements.html";
const dateOf = (iso) => formatDay(localDayOf(iso), true);
const nameOf = (id) => getUser(id)?.name ?? "Someone";

const audienceText = (a) => (a === "everyone" ? "To everyone" : `To ${audienceWords(a)}`);
// a web address in the message becomes a link; everything else is plain text
const Words = ({ text }) => String(text).split(/(https?:\/\/[^\s<>]+[^\s<>.,;:!?)\]])/).map((s, i) => (i % 2 ? <a key={i} href={s} target="_blank" rel="noopener noreferrer">{s}</a> : s));
const OFF = { ended: "Taken down", expired: "Ended", draft: "Draft", scheduled: "Scheduled" };

function Post({ p, poster, onEdit, fresh = false, confirmed = null }) {
  const { userId } = useSession();
  const toast = useToast();
  const confirm = useConfirm();
  const run = (r, ok) => { if (!r.ok) toast(r.error, "danger"); else { bump(); toast(ok, "success"); } };
  const takeDown = async () => {
    if (!(await confirm({ message: `Take down "${p.title}"? Nobody will see it any more, and it can't come back.`, confirmLabel: "Take down", danger: true }))) return;
    run(endAnnouncement(userId, p.id), "Taken down.");
  };
  const state = OFF[p.state] ?? null;
  const count = useData(() => (p.sample || p.state !== "live" ? null : readCountOf(userId, p.id)), [userId, p.id]);
  const ask = p.needsConfirm && p.state === "live" && p.postedBy !== userId;
  return (
    <article className={`post${p.pinned ? " post--pinned" : ""}${state ? " post--off" : ""}`} data-post={p.id} data-importance={p.importance ?? "normal"} aria-labelledby={`${p.id}-title`}>
      <header className="post__head">
        <h2 className="post__title" id={`${p.id}-title`}>{p.title}</h2>
        <div className="post__chips">
          {fresh && <Pill tone="success">New</Pill>}
          {p.importance && p.importance !== "normal" && <Pill tone={p.importance === "urgent" ? "danger" : "warning"}>{IMPORTANCE[p.importance]}</Pill>}
          {p.pinned && <Pill tone="info">Pinned</Pill>}
          {state && <Pill tone="">{state}</Pill>}
        </div>
      </header>
      <p className="post__body"><Words text={p.body} /></p>
      {ask && <div className="post__confirm">{confirmed ? <Pill tone="success">{`You confirmed on ${formatDay(localDateOf(confirmed), true)}`}</Pill>
        : <button type="button" className="ds-btn ds-btn--primary ds-btn--sm" data-confirm={p.id} onClick={() => run(confirmAnnouncement(userId, p.id), "Recorded: you have read it.")}>I have read this</button>}</div>}
      {poster && p.history?.length > 0 && <details className="post__history"><summary>{`Earlier words (${p.history.length})`}</summary>{p.history.map((h, i) => <div key={i}><strong>{h.title}</strong><small>{`Until ${dateOf(h.at)}, changed by ${nameOf(h.by)}`}</small><p>{h.body}</p></div>)}</details>}
      <footer className="post__foot">
        <span className="post__meta">{nameOf(p.postedBy)}, {dateOf(p.postedAt)}. {audienceText(p.audience)}{p.startsOn ? `, from ${formatDay(p.startsOn, true)}` : ""}{p.expiresOn ? `, until ${formatDay(p.expiresOn, true)}` : ""}.{p.editedAt ? " Edited." : ""}{count && <strong className="post__count" data-read-count="">{` ${count.read} of ${count.total} read${p.needsConfirm ? `, ${count.confirmed} confirmed` : ""}.`}</strong>}</span>
        {poster && !p.endedAt && (
          <span className="post__actions">
            {p.state === "draft" && <button type="button" className="ds-btn ds-btn--primary ds-btn--sm" data-publish={p.id} onClick={() => run(publishAnnouncement(userId, p.id), "Posted.")}>Publish</button>}
            <button type="button" className="ds-btn ds-btn--sm" onClick={() => onEdit(p)}>Edit</button>
            <button type="button" className="ds-btn ds-btn--sm" onClick={() => run(setAnnouncementPinned(userId, p.id, !p.pinned), p.pinned ? "Unpinned." : "Pinned to the top.")}>{p.pinned ? "Unpin" : "Pin"}</button>
            <button type="button" className="ds-btn ds-btn--sm" onClick={takeDown}>Take down</button>
          </span>
        )}
      </footer>
    </article>
  );
}

function Content() {
  const { userId } = useSession();
  const toast = useToast();
  const [dialog, setDialog] = useState(null);   // null | "new" | a post
  const [q, setQ] = useState("");
  const d = useData(() => {
    const poster = mayPost(userId);
    const all = poster ? allAnnouncements(userId) : [];
    return { poster, live: announcementsFor(userId), off: all.filter((p) => ["ended", "expired"].includes(p.state) && p.postedBy === userId), next: all.filter((p) => ["draft", "scheduled"].includes(p.state) && p.postedBy === userId), reads: readStateOf(userId) };
  }, [userId]);
  // seen here: these posts are read (the bell's notices too); "New" stays on them until the person leaves the page
  const unread = d.live.filter((p) => !p.sample && p.postedBy !== userId && !d.reads.read[p.id]).map((p) => p.id), seen = useRef(new Set());
  unread.forEach((id) => seen.current.add(id));
  useEffect(() => { if (unread.length) { unread.forEach((id) => markAnnouncementRead(userId, id)); bump(); } }, [unread.join(), userId]);   // eslint-disable-line react-hooks/exhaustive-deps
  const audienceOptions = audienceChoices().map(([v, label]) => [v, `${label} (${audienceCount(v)}${v === "everyone" ? " people" : ""})`]);
  const find = q.trim().toLowerCase(), live = find ? d.live.filter((p) => `${p.title} ${p.body}`.toLowerCase().includes(find)) : d.live;
  const draftOf = (v) => ({ ...v, pinned: v.pinned === "yes", needsConfirm: v.needsConfirm === "yes", expiresOn: v.expiresOn || null, startsOn: v.startsOn || null });
  const edit = dialog && dialog !== "new" ? dialog : null;
  return (
    <>
      <PageHeader title="Announcements" subtitle={d.poster ? "News for everyone, a department or an office. Pinned posts stay at the top." : "News for everyone, and for your department and office"}
        actions={d.poster ? <button type="button" className="ds-btn ds-btn--primary" id="post-open" onClick={() => setDialog("new")}>Post an announcement</button> : null} />
      <div className="ds-stack">
        {d.live.length === 0 ? <EmptyState title="No announcements right now." text={d.poster ? "Post one: it reaches everyone, a department or an office." : "When HR or an Admin posts one, it shows here and in your bell."} />
          : <>
            <FilterBar label="Find an announcement" active={Boolean(q)} onClearAll={() => setQ("")}><FilterSearch label="Search" value={q} onChange={setQ} placeholder="Words in a title or message" /></FilterBar>
            {live.length === 0 && <EmptyLine className="ds-hint" id="posts-none">No announcement matches.</EmptyLine>}
            <div className="posts" id="posts">{live.map((p) => <Post key={p.id} p={p} poster={d.poster} fresh={seen.current.has(p.id)} confirmed={d.reads.confirmed[p.id] ?? null} onEdit={setDialog} />)}</div>
          </>}
        {d.next.length > 0 && (
          <Card id="posts-next" title="Drafts and scheduled" meta={`${d.next.length}`}>
            <div className="posts">{d.next.map((p) => <Post key={p.id} p={p} poster onEdit={setDialog} />)}</div>
          </Card>
        )}
        {d.poster && d.off.length > 0 && (
          <Card id="posts-off" title="Taken down or ended" meta={`${d.off.length}`}>
            <div className="posts">{d.off.map((p) => <Post key={p.id} p={p} poster={false} onEdit={setDialog} />)}</div>
          </Card>
        )}
      </div>
      {dialog && (
        <AskDialog id={edit ? "post-edit" : "post-new"} title={edit ? "Edit the announcement" : "Post an announcement"} submitLabel={edit ? "Save" : "Post"} size="lg"
          fields={[
            { name: "title", label: "Title", required: true, maxLength: ANNOUNCEMENT_LIMITS.title, value: edit?.title ?? "", full: true },
            { name: "body", label: "Message", kind: "textarea", required: true, rows: 5, maxLength: ANNOUNCEMENT_LIMITS.body, value: edit?.body ?? "" },
            { name: "audience", label: "Send to", kind: "select", options: audienceOptions, value: edit?.audience ?? "everyone", placeholder: null },
            { name: "importance", label: "Importance", kind: "select", options: Object.entries(IMPORTANCE), value: edit?.importance ?? "normal", placeholder: null },
            { name: "pinned", label: "Pin to the top", kind: "select", options: [["no", "No"], ["yes", "Yes"]], value: edit?.pinned ? "yes" : "no", placeholder: null },
            { name: "expiresOn", label: "Show until", kind: "date", value: edit?.expiresOn ?? "", hint: "Optional: the last day it shows." },
            { name: "startsOn", label: "Show from", kind: "date", value: edit?.startsOn ?? "", hint: "Optional: empty shows it at once." },
            { name: "needsConfirm", label: "Ask each person to confirm they read it", kind: "select", options: [["no", "No"], ["yes", "Yes"]], value: edit?.needsConfirm ? "yes" : "no", placeholder: null },
            ...(edit ? [] : [{ name: "publish", label: "Publish", kind: "select", options: [["now", "Now"], ["draft", "Keep as a draft"]], value: "now", placeholder: null }]),
          ]}
          run={({ publish, ...v }) => (edit ? editAnnouncement(userId, edit.id, draftOf(v)) : publish === "draft" ? saveAnnouncementDraft(userId, draftOf(v)) : postAnnouncement(userId, draftOf(v)))}
          onClose={() => setDialog(null)} onDone={(r) => toast(edit ? "Saved." : r.record.draft ? "Kept as a draft. Only you can see it." : "Posted. The people it's for will see it in their bell.", "success")} />
      )}
    </>
  );
}

export default function Announcements() {
  return <Frame page={PAGE}><Content /></Frame>;
}