// The topbar, as the old pages show it once app.js has run: the menu button (phone), "Workspace / <page title>", the search,
// and the actions in the old order: Appearance (ui/theme.js), the search opener, the bell, the account menu (initials, My
// account, Sign out). Its text is right on the first paint: the title comes from the page's own HTML at build time and the
// initials from the session. A dropdown opens on its button, closes on a click elsewhere or Esc (focus back on its button).
// The bell: whoever may open the Approvals Inbox gets "Waiting for you: n" and the dot above 0; it opens the inbox until
// round 3 brings the approval card. Anyone else keeps the old placeholder ("Notifications isn't available in this demo.").
// Round 3: the bell opens the old list of what waits and its read-only cards; the phone's back arrow (a detail page, 560px
// and under) goes to the breadcrumb's parent, as ui/phone.js addBack.
import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { THEMES, ACCENTS, SWATCHES, usePrefs, setPref } from "../data/prefs.js";
import { AccentChooser } from "../ui/AccentChooser.jsx";   // RT2
import { canOpenPage } from "../../../assets/js/core/guard.js";
import { waitingCount } from "../data/waiting.js";
import { itNoticesFor } from "../../../assets/js/data/it-desk.js";   // IT2
import { syncTaskNotices, taskNoticesFor } from "../../../assets/js/data/tasks-store.js";   // TD1
import { syncAnnouncementNotices, announcementNoticesFor } from "../../../assets/js/data/announcements.js";   // SD1
import { bump } from "../data/bus.js";
import { movedUpNotices } from "../data/approvalRoutes.js";   // MG1
import { decisionNotices } from "../data/decisionNotices.js";
import { remindersFor } from "../../../assets/js/data/attendance-reminders.js";   // RD1 (F3): attendance reminders, in-app only   // FIN (28): decisions on their own requests
import { useData, useSession, signOutNow } from "../data/hooks.js";
import { pageUrl, ABOUT, APPEARANCE, HELP } from "../routes.js";
import { COMPANY } from "../data/company.js";
import { CompanyMark } from "./Brand.jsx";
import { useToast } from "../ui/Toast.jsx";
import { SearchBox, SearchOpener } from "./Search.jsx";
import { initialsFrom } from "./media.js";
import { SelfAvatar } from "../ui/avatar.jsx";   // FS1: the photo, else the initials
import { SIGN_OUT_ICON } from "./Sidebar.jsx";
import { toggleBellPanel, useBellOpen } from "../ui/ApprovalCard.jsx";
import { bellOn } from "../../../assets/js/data/notification-settings.js";   // AD2
import { helpdeskNoticesFor } from "../../../assets/js/data/helpdesk.js";   // HD1
import { perfNewsCount } from "../data/perfNews.js";   // PM1
import { surveysWaiting } from "../../../assets/js/data/surveys.js";   // EN1
import { recNews } from "../data/recNews.js";   // RC1
import { payNews } from "../data/payNews.js";   // PY2
import { wishNews } from "../data/wishNews.js";   // CE1 (Round B)
import { nudgesFor } from "../../../assets/js/data/company-documents.js";   // OX1
import { motionMs } from "../ui/motion.js";   // SD2
import { reminderCount } from "../ui/corehr.jsx";   // CH1

const INBOX = "requests/approvals-inbox.html";
const PALETTE = "M12 3a9 9 0 1 0 0 18c1.1 0 2-.9 2-2 0-.5-.2-1-.5-1.3-.3-.4-.5-.8-.5-1.2 0-1.1.9-2 2-2h2.5a4.5 4.5 0 0 0 4.5-4.5C22 6.1 17.5 3 12 3M7.5 12h.01M9.5 7.5h.01M14.5 7.5h.01";
const Icon = ({ d }) => <svg className="icon" viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>;

// A1: the Appearance menu reads and writes the one preference store (data/prefs.js), as the Appearance page and Settings do.
const applyTheme = (v) => setPref("theme", v);

// RT2: the one place (with the Appearance page) to choose the theme and the accent: a cream floating panel (a bottom sheet on a phone).
// The older accents (ACCENTS) are no longer offered but a stored one still applies and is named under the chooser.
function ThemeMenu({ open }) {
  const prefs = usePrefs();
  const { theme, accent } = prefs;
  const named = SWATCHES.find(([v]) => v === accent)?.[1] ?? ACCENTS.find(([v]) => v === accent)?.[1] ?? (accent === "custom" ? `Your colour ${prefs.accentHex}` : "Deep teal (default)");
  return (
    <div className="dropdown__menu theme-menu" role={open ? "dialog" : undefined} aria-label={open ? "Appearance" : undefined} onClick={(e) => e.stopPropagation()}>
      <div className="theme-menu__title">Theme</div>
      <div className="theme-menu__themes" role="group" aria-label="Theme">
        {THEMES.map(([value, label]) => (
          <button key={value} className="theme-menu__theme" type="button" data-theme-choice={value} aria-pressed={String(value === theme)}
            onClick={() => applyTheme(value)}>{label}</button>
        ))}
      </div>
      <div className="theme-menu__title">Accent colour</div>
      <AccentChooser idPrefix="tm" />
      <div className="theme-menu__current" aria-live="polite">{named}</div>
      <Link className="theme-menu__more" to={pageUrl(APPEARANCE)} id="appearance-more">All appearance settings</Link>
    </div>
  );
}

const BELL = "M18 8a6 6 0 0 0-12 0c0 7-3 8-3 8h18s-3-1-3-8M13.7 20a2 2 0 0 1-3.4 0";

function Bell() {
  const { userId, role } = useSession();
  const showToast = useToast();
  const inbox = useData(() => canOpenPage(INBOX), [userId, role?.key]);
  const n = useData(() => waitingCount(userId, role?.key), [userId, role?.key]);
  // AD2: each optional source counts only while it may show in this person's bell (data/notification-settings.js); the notices are still written
  const u = useData(() => (bellOn(userId, "it-requests") ? itNoticesFor(userId, { unreadOnly: true }).length : 0), [userId]);   // IT2: updates on their own IT requests, counted apart from what waits for a decision
  const t = useData(() => (bellOn(userId, "tasks") ? taskNoticesFor(userId, { unreadOnly: true }).length : 0), [userId]);   // TD1: updates on their tasks
  useEffect(() => { if (userId && syncTaskNotices(Date.now())) bump(); }, [userId]);   // TD1: made lazily, once per task, kind and date
  const a = useData(() => (bellOn(userId, "announcements") ? announcementNoticesFor(userId, { unreadOnly: true }).length : 0), [userId]);   // SD1: new announcements
  useEffect(() => { if (userId && syncAnnouncementNotices(userId, Date.now())) bump(); }, [userId]);   // SD1: made lazily, once per person and post
  const e = useData(() => movedUpNotices(userId, { unreadOnly: true }).length, [userId]);   // MG1: their own requests that moved up a step
  const dc = useData(() => decisionNotices(userId, { unreadOnly: true }).length, [userId]);   // FIN (28): every decision on their own requests, read once
  const rm = useData(() => (bellOn(userId, "reminders") ? reminderCount(userId) : 0), [userId]);   // CH1: reminders not dismissed (HR, the Admin; a manager their team's)
  const dn = useData(() => (bellOn(userId, "documents") ? nudgesFor(userId).length : 0), [userId]);   // OX1: company documents HR asks them to read
  const hd = useData(() => (bellOn(userId, "helpdesk") ? helpdeskNoticesFor(userId).length : 0), [userId]);   // HD1: replies and results on helpdesk tickets
  const pf = useData(() => (bellOn(userId, "performance") ? perfNewsCount(userId) : 0), [userId]);   // PM1: feedback, requests for it and goals to answer, as a number
  const sv = useData(() => (bellOn(userId, "surveys") ? surveysWaiting(userId) : 0), [userId]);   // EN1: open surveys not yet answered
  const rc = useData(() => recNews(userId).length, [userId]);   // RC1: interviews, scorecards due and hiring decisions
  const pn = useData(() => payNews(userId).length, [userId]);   // PY2: failed payments, approved settlements
  const wn = useData(() => wishNews(userId), [userId]);   // CE1: wishes on their wall
  const ar = useData(() => remindersFor(userId, { unreadOnly: true }).length, [userId]);   // RD1 (F3): "please check in" reminders not yet read
  const open = useBellOpen();
  // SD2: a wiggle, once, when the count of new things goes up (not on the first draw)
  const total = n + u + t + a + e + dc + rm + dn + hd + pf + sv + rc + pn + wn + ar, seen = useRef(null), [wiggle, setWiggle] = useState(false);
  useEffect(() => {
    const before = seen.current; seen.current = total;
    if (before === null || total <= before) return undefined;
    const ms = motionMs("--dur") ? 600 : 0;
    if (!ms) return undefined;
    setWiggle(true);
    const timer = window.setTimeout(() => setWiggle(false), ms);
    return () => window.clearTimeout(timer);
  }, [total]);
  // F2: no bell for someone with no approvals inbox (it only said it wasn't available); SD1: unless they have something new to read
  if (!inbox && !(n || u || t || a || e || rm || dn || hd || pf || sv || rc || pn || wn || ar)) return null;   // OX1: a checklist task counts too
  // The list of what waits, and each item's card (ui/ApprovalCard.jsx, round 13b: drawn on <body> by the shell's CardHost).
  // F1: open or not is one store (useBellOpen), so aria-expanded / -controls always say what's on screen.
  const onClick = (e) => toggleBellPanel(e.currentTarget);
  return (
    <button className={`topbar__icon-btn topbar__icon-btn--dot${wiggle ? " m-wiggle" : ""}`} type="button" aria-haspopup="dialog" aria-expanded={String(open)} aria-controls={open ? "bell-panel" : undefined}
      aria-label={`Waiting for you: ${n}${u ? `, ${u} new ${u === 1 ? "update" : "updates"} on your IT requests` : ""}${t ? `, ${t} new ${t === 1 ? "update" : "updates"} on your tasks` : ""}${a ? `, ${a} new ${a === 1 ? "announcement" : "announcements"}` : ""}${e ? `, ${e} of your requests moved up` : ""}${rm ? `, ${rm} ${rm === 1 ? "reminder" : "reminders"}` : ""}${dn ? `, ${dn} ${dn === 1 ? "document" : "documents"} to read` : ""}${hd ? `, ${hd} helpdesk ${hd === 1 ? "update" : "updates"}` : ""}${pf ? `, ${pf} new in performance` : ""}${sv ? `, ${sv} ${sv === 1 ? "survey" : "surveys"} to answer` : ""}${rc ? `, ${rc} recruitment ${rc === 1 ? "update" : "updates"}` : ""}${pn ? `, ${pn} payroll ${pn === 1 ? "update" : "updates"}` : ""}${wn ? `, ${wn} ${wn === 1 ? "wish" : "wishes"} for you` : ""}${ar ? `, ${ar} attendance ${ar === 1 ? "reminder" : "reminders"}` : ""}`} title={`Waiting for you: ${n}${u ? `, ${u} new ${u === 1 ? "update" : "updates"} on your IT requests` : ""}`} data-waiting={n > 0 || u > 0 || a > 0 || e > 0 || rm > 0 || dn > 0 || hd > 0 || pf > 0 || sv > 0 || rc > 0 || wn > 0 || ar > 0 ? "" : undefined}
      onClick={onClick}><Icon d={BELL} /></button>
  );
}

const HELP_ICON = "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01";   // FIN F24: the Help page
const BACK_ICON = <svg className="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5M12 19l-7-7 7-7" /></svg>;

export default function Topbar({ title, back, drawerOpen, toggleDrawer, toggleRef }) {
  const { user, session } = useSession();
  const navigate = useNavigate();
  const [menu, setMenu] = useState(null);   // "theme" | "account" | null
  const [searching, setSearching] = useState(false);
  const triggers = { theme: useRef(null), account: useRef(null) };
  // SD2: a menu that closes animates out (is-closing) for the short duration; at once with motion off
  const lastMenu = useRef(null), [closingMenu, setClosingMenu] = useState(null);
  useEffect(() => {
    const before = lastMenu.current; lastMenu.current = menu;
    const ms = motionMs("--dur-fast");
    if (!before || before === menu || !ms) return undefined;
    setClosingMenu(before);
    const timer = window.setTimeout(() => setClosingMenu(null), ms);
    return () => window.clearTimeout(timer);
  }, [menu]);
  const menuClass = (name) => `dropdown${menu === name ? " is-open" : closingMenu === name ? " is-open is-closing" : ""}`;
  const prefs = usePrefs();
  const openerRef = useRef(null), inputRef = useRef(null);
  const label = session?.userLabel ?? null;

  useEffect(() => {
    const close = () => setMenu(null);
    const onKey = (e) => {
      if (e.key !== "Escape") return;
      setMenu((open) => { if (open) triggers[open].current?.focus(); return null; });
    };
    document.addEventListener("click", close);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("click", close); document.removeEventListener("keydown", onKey); };
  }, []);   // eslint-disable-line react-hooks/exhaustive-deps

  const toggle = (name) => (e) => { e.stopPropagation(); setMenu((open) => (open === name ? null : name)); };
  const openSearch = () => { setSearching(true); inputRef.current?.focus(); inputRef.current?.select(); };

  return (
    <header className={`topbar${searching ? " is-searching" : ""}`}>
      {back && <Link className="topbar__back" to={pageUrl(back)} aria-label="Back">{BACK_ICON}</Link>}
      <button className="topbar__menu-toggle" type="button" aria-label={drawerOpen ? "Close menu" : "Open menu"} aria-controls="sidebar"
        aria-expanded={String(drawerOpen)} ref={toggleRef} onClick={toggleDrawer}>
        <svg className="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16" /></svg>
      </button>
      {/* D2a: the company's name (data/company.js) in the place "Workspace" had, a link to About; on a phone, its mark */}
      <Link className="topbar__brand" to={pageUrl(ABOUT)} aria-label={`About ${COMPANY.name}`}><CompanyMark /></Link>
      <div className="topbar__left">
        <span className="topbar__company-crumb"><Link className="topbar__company" to={pageUrl(ABOUT)}>{COMPANY.name}</Link></span><span>/</span><strong title={typeof title === "string" ? title : undefined} /* RD2: a phone cuts a long title (RT4a's ellipsis); the whole of it here */>{title}</strong>
      </div>
      <SearchBox searching={searching} setSearching={setSearching} openerRef={openerRef} inputRef={inputRef} />
      <div className="topbar__actions">
        <div className={menuClass("theme")}>
          <button className="topbar__icon-btn" type="button" aria-label="Appearance" title="Appearance" aria-expanded={String(menu === "theme")}
            ref={triggers.theme} onClick={toggle("theme")}><Icon d={PALETTE} /></button>
          <ThemeMenu open={menu === "theme" || closingMenu === "theme"} />
        </div>
        <SearchOpener searching={searching} open={openSearch} openerRef={openerRef} />
        {canOpenPage(HELP) && <Link className="topbar__icon-btn" to={pageUrl(HELP)} id="topbar-help" aria-label="Help" title="Help"><Icon d={HELP_ICON} /></Link>}{/* FIN F24 */}
        <Bell />
        <div className={menuClass("account")}>
          <button type="button" aria-label="Account menu" aria-expanded={String(menu === "account")} ref={triggers.account} onClick={toggle("account")}>
            <SelfAvatar cls="avatar" label={label ?? ""} initials={initialsFrom(label)} textless />{/* POLISH-1 (D16): initials drawn by CSS, so the button's name is its label (axe) */}
          </button>
          <div className="dropdown__menu">
            <Link className="dropdown__item" to={pageUrl("account/my-profile.html")}>
              <Icon d="M16 20v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2M9.5 10a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7" />
              My account
            </Link>
            {/* SD2: the person's motion choice, at hand (Appearance has it too, as "Motion") */}
            <button className="dropdown__switch" type="button" role="switch" id="reduce-motion" aria-checked={String(prefs.motion === "reduce")}
              onClick={(e) => { e.stopPropagation(); setPref("motion", prefs.motion === "reduce" ? "device" : "reduce"); }}>
              <span>Reduce motion</span><span className="dropdown__switch-track" aria-hidden="true"><span className="dropdown__switch-knob" /></span>
            </button>
            <div className="dropdown__divider" />
            <button className="dropdown__item dropdown__item--danger" type="button" data-signout
              onClick={() => { signOutNow(); navigate(pageUrl("auth/login.html")); }}>
              <Icon d={SIGN_OUT_ICON} />
              Sign out
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
