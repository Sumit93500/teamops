// SD1: the layout every dashboard shares, from one config per role (ui/dashConfig.js). SD2 redesigned it:
//   the hero         ONLY on the person's home dashboard (their role's landing page): a soft mesh (Round B: the aurora and the hours ring, ui/heroBanner.jsx; Round C: the worked time, rising lights and the shift bar), "Good morning, Sneha" with a wave,
//                    chips for today's attendance ("Checked in at 9:12 AM ✓"), the shift and the office date, and the Check in / Check out panel
//                    (CI1: the only place it is offered). Any other page framed here (a dashboard that isn't the person's home) has the
//                    shared PageHeader instead.
//   numbers          the page's own key numbers (its StatStrip), passed in
//   Needs you        what waits on the person, a row each: a status dot, the area's icon, the words, the count
//   Do next          the role's main pages, by permission, with counts; a page offered above isn't repeated. RT4a: a 2-column grid of
//                    equal tiles (a small icon, the module's colour as a thin accent, the label, "· 3" or "· draft"), 6 at most; no
//                    card at all when Needs you and the cards already offer everything
//                    (QF1: My to-do always, with its open count and the overdue ones in red)
//   My team today    for someone with direct reports: who is in, late, on leave or not in yet, and the team's overdue tasks
//   Announcements    three one-line items at most (pinned first, a date chip), and View all
//   Recognition      PM1: the latest three public praises, only when there are any (the bell never lists them)
//   Celebrations     CE1 (Round B): today's birthdays and anniversaries, the next 7 days and the person's own wishes (ui/celebrations.jsx),
//                    only when there is any; on the home dashboard the person's own day has its banner, and the day's first open a burst
//   then the page's own cards and charts (children), on the same grid
// ONE ACTION, ONE PLACE: dashConfig.js dashPlan() hands out each destination once (hero, then Needs you, then the cards' links, then
// the tiles). The grid: one alignment, rows of equal height; 768 stacks in a fixed order, 412 in priority order (hero, Needs you,
// Do next, numbers, announcements, the rest).
import { localDayOf } from "../../../assets/js/data/day-text.js";   // QA-FIX 45: the local day, not the UTC one
import { Link, useLocation } from "react-router-dom";
import { shiftDayFor } from "../../../assets/js/data/shift-days.js";
import { officeNow } from "../../../assets/js/data/shift-engine.js";
import { announcementsFor, mayPost } from "../../../assets/js/data/announcements.js";
import { directReportsOf } from "../../../assets/js/data/reporting.js";
import { getUser } from "../../../assets/js/data/store.js";
import { ICONS } from "../../../assets/js/ui/icons.js";
import { formatDay, weekdayName, todayIso } from "../../../assets/js/ui/leave-view.js";
import { useData, useSession, useCan } from "../data/hooks.js";
import { usePrefs } from "../data/prefs.js";   // FIN 29
import { pageUrl, ANNOUNCEMENTS } from "../routes.js";
import { PageHeader } from "../components/Layout.jsx";
import { ShiftLine } from "./shifts.jsx";
import { initialsFrom } from "../shell/media.js";
import { dashCounts, dashPlan, TEAM_ATTENDANCE, TONE_DOM } from "./dashConfig.js";
import CheckInPanel from "./CheckInPanel.jsx";   // CI1
import { CardOpen } from "./cardOpen.jsx";   // FIN A2
import { WaitingTop } from "./ApprovalCard.jsx";   // FIN A4
import { RemindersCard } from "./corehr.jsx";   // FIN A3: in the row of three
import { VisitsToday } from "./visits.jsx";
import { RECOGNITION, ENGAGEMENT } from "../routes.js";
import { bannerState, periodOf, useMinute, useCheckInMoment, HeroAurora, WorkedTime, useFestival, festivalStyle, accentChosen } from "./heroBanner.jsx";   // Round B: the check-in banner v2 (Round C: v3)
import { RecognitionCard } from "./feedback.jsx";   // PM1
import { PollCard } from "./polls.jsx";   // EN1
import { dashboardPoll } from "../../../assets/js/data/polls.js";
import { recognition } from "../../../assets/js/data/feedback.js";
import { CelebrationsCard, CelebrationBanner, Confetti, useCelebrationBurst, useCelebrationState } from "./celebrations.jsx";   // CE1 (Round B)
import HomeLayout from "./HomeLayout.jsx";   // POLISH-2 (H11): the one layout of every home
import AdminHome from "./AdminHome.jsx";
import RoleHome from "./RoleHome.jsx";   // RD2-A: the HR, Finance, Employee, Manager and IT homes   // RD1: the Admin's home (greeting, Today's rhythm, Your day, Not in yet, Needs you, payroll, stock, tiles)
import "../design/dash.css";
import { EmptyLine } from "../components/EmptyState.jsx";   // POLISH-2 (H3)

const Icon = ({ d }) => <svg className="icon" viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>;
export const greetingFor = (minutes) => (minutes < 12 * 60 ? "Good morning" : minutes < 17 * 60 ? "Good afternoon" : "Good evening");
const firstName = (name) => String(name ?? "").trim().split(/\s+/)[0] ?? "";
// "09:12" -> "9:12 AM" (office time, as the day records it)
export const clock12 = (hm) => { const [h, m] = String(hm ?? "").split(":").map(Number); if (!Number.isFinite(h)) return hm ?? ""; return `${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`; };

// Today's attendance in words, from the person's day under its rules (data/shift-days.js): null when attendance isn't kept for them.
// AT1: where the day stands in a few words: "Checked out 6:10 PM", "On leave", "Weekly off", "Holiday: Diwali".
export function todayWords(day) {
  if (!day || ["no-data", "not-joined", "left"].includes(day.status)) return null;
  if (day.checkIn && day.checkOut) return { text: `Checked out ${clock12(day.checkOut)}`, tone: "success" };
  if (day.checkIn) return { text: `Checked in at ${clock12(day.checkIn)}`, tick: true, tone: "success" };
  if (day.status === "on-leave") return { text: "On leave", tone: "info" };
  if (day.status === "holiday") return { text: day.holiday?.name ? `Holiday: ${day.holiday.name}` : "Holiday", tone: "info" };
  if (["weekend", "weekly-off"].includes(day.status)) return { text: "Weekly off", tone: "info" };
  if (day.status === "on-site" || day.status === "visit-planned") return { text: "On a visit today", tone: "info" };
  return { text: day.overdue ? "Not checked in yet, and it's past your start" : "Not checked in yet", tone: day.overdue ? "warning" : "neutral" };
}
const TODAY_DOM = { success: "attendance", warning: "alert", info: "leave", neutral: "neutral" };
// AT1: does today still need a punch? Not on a day off (holiday, weekend, weekly off), on a day of leave, after the check-out, or when
// attendance isn't kept; yes while checked in (the check-out), on a working day and on a visit day (its check-in is on Mark attendance).
export function markNeeded(day) {
  if (!day || ["no-data", "not-joined", "left"].includes(day.status)) return false;
  if (day.checkIn) return !day.checkOut;
  return !["on-leave", "holiday", "weekend", "weekly-off"].includes(day.status);
}

// Is this page the person's home (their role's landing)? The hero is drawn there only.
export function useHome() {
  const { role } = useSession();
  const { pathname } = useLocation();
  return Boolean(role?.landing) && pathname === pageUrl(role.landing);
}

function useToday(userId) {
  const canMark = useCan("attendance:mark");
  const today = todayIso();
  const d = useData(() => { const day = shiftDayFor(userId, today); return { day, words: todayWords(day), needed: markNeeded(day) || Boolean(day?.checkIn && day?.checkOut) }; }, [userId, today]);
  // AT1: the button only when today still needs a punch (one action, one place: the hero); the chip says where the day stands
  // CI1: the hero holds the Check in / Check out panel (ui/CheckInPanel.jsx) while today needs a punch, and after the check-out (the fix link)
  return { today, words: d.words, showPanel: canMark && d.needed, day: d.day };   // RT4b: the day, for the banner's arc
}

function Hero({ actions, today, words, showPanel, day }) {
  const { user, role, userId } = useSession();
  const minutes = officeNow().minutes;
  const state = bannerState(day);   // RT4b
  const minute = useMinute();   // Round B: the office minute, once a minute (the aurora's period, the worked time while checked in, the shift bar)
  const moment = useCheckInMoment(state);
  const prefs = usePrefs();   // FIN 29: a chosen accent keeps the banner on festival days
  const fest = useFestival(minute);   // Round C, block 2: a festival's lead-up or day (data/festivals.js); null on any other day
  const worked = Boolean(words) && (state === "due" || Boolean(day?.checkIn));   // a working day: not on a day off or leave
  return (
    <section className="dh-hero" id="dash-hello" aria-labelledby="dash-greeting" data-banner={state} data-period={periodOf(minute)} data-moment={moment.on ? "" : undefined}
      data-festival={fest?.id} data-festival-kind={fest?.kind} data-festival-phase={fest?.phase} data-banner-source={fest ? (accentChosen(prefs) ? "accent" : "festival") : undefined} style={festivalStyle(fest, accentChosen(prefs))}>
      <HeroAurora period={periodOf(minute)} state={state} festival={fest} />{/* Round B: the aurora, in place of RT4b's day arc and roster dots */}
      <div className="dh-hero__main">
        <div className={`dh-hero__head${worked ? " has-time" : ""}`}>
          <h1 id="dash-greeting">{fest?.greeting ?? greetingFor(minutes)}, {firstName(user?.name)}</h1><span className="dh-wave" aria-hidden="true">👋</span>
          {worked && <WorkedTime day={day} state={state} minute={minute} />}{/* Round C: in place of the hours ring */}
        </div>
        <div className="dh-hero__meta">   {/* TE1 (CI3): the role, the date and the chips on one line */}
        <p className="dh-hero__role" id="dash-role">{role?.label ?? ""}{user?.designation && user.designation !== role?.label ? `, ${user.designation}` : ""}</p>
        <ul className="dh-chips" aria-label="Today">
          <li><span className="dom-chip dh-chip" data-dom="neutral" id="dash-date">{weekdayName(today)}, {formatDay(today, true)}</span></li>
          {fest && <li><span className="dom-chip dh-chip hb-chip-fest" data-dom="neutral" id="dash-festival" data-phase={fest.phase}><span className="hb-fest-chip__mark" aria-hidden="true" />{fest.chip}</span></li>}{/* Round C, block 2 */}
          {words && (
            <li><span className="dom-chip dh-chip" data-dom={TODAY_DOM[words.tone]} id="dash-today" role="status">
              <span className="dh-chip__dot" aria-hidden="true" />{words.text}{words.tick && <span className="dh-chip__tick" aria-hidden="true"> ✓</span>}
            </span></li>
          )}
          {worked && day?.checkIn && <li><span className="dom-chip dh-chip" data-dom="neutral" id="dash-in-at" data-in={day.checkIn}>In at {day.checkIn}</span></li>}{/* FIN A1: the shift bar is gone; the check-in time is a chip */}
          {!showPanel && <li className="dh-chips__shift"><ShiftLine userId={userId} id="dash-shift" compact /></li>}   {/* CI2: in the panel while it shows */}
        </ul>
        </div>
        {showPanel && actions ? <div className="dh-hero__actions dh-hello__actions dh-hero__actions--under">{actions}</div> : null}   {/* TE1 (CI3): under the greeting beside the card */}
      </div>
      <div className="dh-hero__actions dh-hello__actions">
        {!showPanel && actions}
        {showPanel && <CheckInPanel userId={userId} />}
      </div>
    </section>
  );
}

const ITEM_ICON = { approvals: ICONS.check, "tasks-overdue": ICONS.tick, "tasks-today": ICONS.tick, "team-overdue": ICONS.list, "it-awaiting": ICONS.laptop, "it-overdue": ICONS.laptop,
  "it-unassigned": ICONS.laptop, exits: ICONS.swap, licences: ICONS.tag, "it-updates": ICONS.laptop, "my-pending": ICONS.chat };

function Attention({ items }) {
  return (
    <section className="dh-panel" id="dash-attention" aria-labelledby="dash-attention-title">
      <header className="dh-panel__head"><h2 className="dh-h2" id="dash-attention-title">Needs you</h2>{items.length > 0 && <span className="dh-panel__count" aria-hidden="true">{items.length}</span>}</header>
      {items.length === 0 ? <p className="dh-empty" id="dash-attention-none"><span className="dh-empty__mark" aria-hidden="true">✓</span>Nothing needs you right now.</p> : (
        <ul className="dh-rows dh-list">
          {items.map((a) => (
            <li key={a.id} data-attention={a.id} className={`dh-row dh-list__item dh-list__item--${a.tone}`} data-dom={a.dom ?? TONE_DOM[a.tone]}>
              <Link to={pageUrl(a.href)} className="dh-row__link m-ring">
                <span className={`dh-dot dh-dot--${a.tone}`} aria-hidden="true" />
                <span className="dh-blob dh-blob--sm" aria-hidden="true"><Icon d={ITEM_ICON[a.kind ?? a.id] ?? ICONS.default} /></span>
                <span className="dh-row__text">{a.text}</span>
                <span className="dh-row__go" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

// a tile's name for screen readers: "Approvals, 3"; QF1, a tile that also counts overdue ones: "My to-do, 5 open, 2 overdue"; RT4a: "Payroll run, draft"
const tileName = (t) => (t.late ? `${t.label}, ${t.count ?? 0} open, ${t.late} overdue` : t.count ? `${t.label}, ${t.count}` : t.status ? `${t.label}, ${t.status}` : undefined);
// RT4a: equal tiles in two columns; the caller leaves the card out when there is no tile
export function Tiles({ tiles }) {
  return (
    <section className="dh-panel dh-next" aria-labelledby="dash-next-title" id="dash-next">
      <header className="dh-panel__head"><h2 className="dh-h2" id="dash-next-title">Do next</h2></header>
      <ul className="dh-tiles dh-tiles--grid">
        {tiles.map((t) => (
          <li key={t.key}>
            <Link className="dh-tile m-ring" to={pageUrl(t.href)} data-tile={t.key} data-dom={t.dom} aria-label={tileName(t)}>
              <span className="dh-tile__icon" aria-hidden="true"><Icon d={ICONS[t.icon] ?? ICONS.default} /></span>
              <span className="dh-tile__text">
                <span className="dh-tile__label">{t.label}</span>
                {t.count ? <span className="dh-tile__count" aria-hidden="true">{t.count}</span> : t.status ? <span className="dh-tile__count dh-tile__status" aria-hidden="true">{t.status}</span> : null}
                {t.late ? <span className="dh-tile__late" data-dom="alert" aria-hidden="true">{t.late} overdue</span> : null}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

// The newest announcements meant for the person: three one-line items at most, pinned first.
export const POSTS_MAX = 3;
const INBOX_PAGE = "requests/approvals-inbox.html";   // FIN A4
export function AnnouncementsCard({ limit = POSTS_MAX }) {
  const { userId } = useSession();
  const d = useData(() => ({ posts: announcementsFor(userId).slice(0, Math.min(limit, POSTS_MAX)), poster: mayPost(userId) }), [userId, limit]);
  return (
    <section className="dh-panel dh-posts-card" id="dash-announcements" aria-labelledby="dash-announcements-title">
      <header className="dh-panel__head">
        <h2 className="dh-h2" id="dash-announcements-title">Announcements</h2>
        <Link className="dh-panel__link" to={pageUrl(ANNOUNCEMENTS)} id="dash-announcements-all">{d.poster ? "Post or view all" : "View all"}</Link>
      </header>
      {d.posts.length === 0 ? <EmptyLine className="dh-empty">No announcements right now.</EmptyLine> : (
        <ul className="dh-posts">
          {d.posts.map((p) => (
            <li key={p.id} className={`dh-post${p.pinned ? " is-pinned" : ""}`} data-importance={p.importance ?? "normal"}>
              <span className="dh-post__emoji" aria-hidden="true">📣</span>
              {p.importance && p.importance !== "normal" && <span className="dh-imp">{p.importance === "urgent" ? "Urgent" : "Important"}</span>}{/* OX1 */}
              {p.pinned && <span className="dh-pin">Pinned</span>}
              <span className="dh-post__title" title={p.title}>{p.title}</span>
              <span className="dom-chip dh-post__date" data-dom="neutral">{formatDay(localDayOf(p.postedAt))}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

// A manager's team today: their direct reports' day, in words and as faces with a dot.
const TEAM_STATE = (day) => {
  if (!day || ["no-data", "not-joined", "left"].includes(day.status)) return null;
  if (day.status === "on-leave") return ["leave", "On leave"];
  if (["holiday", "weekend", "weekly-off"].includes(day.status)) return ["off", "Day off"];
  if (day.checkIn) return day.late ? ["late", `Late, in at ${clock12(day.checkIn)}`] : ["in", `In at ${clock12(day.checkIn)}`];
  return ["out", day.overdue ? "Not in yet, past the start" : "Not in yet"];
};
const TEAM_WORDS = { in: "In", late: "Late", leave: "On leave", out: "Not in yet", off: "Day off" };
export function TeamToday({ taskOverdue }) {
  const { userId } = useSession();
  const today = todayIso();
  const team = useData(() => directReportsOf(userId).filter((u) => u.status !== "inactive").map((u) => ({ id: u.id, name: getUser(u.id)?.name ?? u.name, state: TEAM_STATE(shiftDayFor(u.id, today)) })).filter((p) => p.state), [userId, today]);
  const counts = Object.fromEntries(Object.keys(TEAM_WORDS).map((k) => [k, team.filter((p) => p.state[0] === k).length]));
  return (
    <section className="dh-panel dh-team" id="dash-team" aria-labelledby="dash-team-title">
      <header className="dh-panel__head">
        <h2 className="dh-h2" id="dash-team-title">My team today</h2>
        <Link className="dh-panel__link" to={pageUrl(TEAM_ATTENDANCE)} id="dash-team-all">Team attendance</Link>
      </header>
      <ul className="dh-team__counts" aria-label="Your team today">
        {Object.entries(TEAM_WORDS).filter(([k]) => counts[k] > 0 || k === "in" || k === "out").map(([k, w]) => (
          <li key={k} className={`dh-team__count dh-team__count--${k}`}><strong data-num>{counts[k]}</strong><span>{w}</span></li>
        ))}
      </ul>
      <ul className="dh-faces" aria-label="Who is in">
        {team.map((p) => (
          <li key={p.id} className={`dh-face dh-face--${p.state[0]}`} title={`${p.name}: ${p.state[1]}`}>
            <span className="dh-face__avatar" aria-hidden="true">{initialsFrom(p.name)}</span>
            <span className="dh-face__name">{p.name.split(" ")[0]}</span>
            <span className="visually-hidden">: {p.state[1]}</span>
          </li>
        ))}
      </ul>
      {taskOverdue > 0 && <p className="dh-team__note" data-dom="tasks"><span className="dh-dot dh-dot--warning" aria-hidden="true" />{taskOverdue} {taskOverdue === 1 ? "team task is" : "team tasks are"} overdue</p>}
    </section>
  );
}

// kind: admin | hr | fin | emp; numbers: the page's StatStrip (or null); actions: the page's own buttons (Export, Add employee);
// title / subtitle: the PageHeader's when this isn't the person's home; cards: the page's own cards, an ordered list for ui/HomeLayout.jsx
// (POLISH-2 H11: on the person's home they join the home's cards in ONE layout; elsewhere they have a layout of their own under the grid)
export default function DashFrame({ kind, numbers = null, actions = null, title = "Dashboard", subtitle = "", cards = [] }) {
  const { userId, role } = useSession();
  const home = useHome();
  const { today, words, showPanel, day } = useToday(userId);
  const c = useData(() => dashCounts(userId, role?.key), [userId, role?.key]);
  const team = kind === "emp" && c.manager;
  const praise = useData(() => recognition(userId).length > 0, [userId]);
  const poll = useData(() => Boolean(dashboardPoll(userId)), [userId]);   // EN1
  const waitTop = home && c.waiting > 0;   // FIN A4: the approvals sit under the greeting; their page is the block's, so no tile or row repeats it
  const plan = dashPlan(kind, c, { hero: waitTop ? [INBOX_PAGE] : [], cards: [ANNOUNCEMENTS, ...(team ? [TEAM_ATTENDANCE] : [])] });
  const cel = useCelebrationState(today);   // CE1: the card only when it has something; the burst once a day on the home dashboard
  const burst = useCelebrationBurst(home && cel.today, today);
  const rd1 = home && kind === "admin";
  const rd2 = home && kind !== "admin";   // RD2-A: every other role's home is ui/RoleHome.jsx (its own layout)
  const wall = rd2 && kind === "emp";   // the employee homes' Wall holds the announcements, celebrations, recognition and poll   // RD1: the Admin's home is ui/AdminHome.jsx in place of the hero, the numbers, Needs you and Do next
  // POLISH-2 (H11): what every home shares, after its own cards (their priorities are 5 to 70), then the page's cards (100 up, or the place they ask for)
  const rest = !home ? [] : [
    { id: "celebration-banner", priority: 12, size: "wide", el: <CelebrationBanner today={today} /> },
    numbers && { id: "numbers", priority: 75, size: "wide", cls: "dh-cell--kpis", el: numbers },
    { id: "reminders", priority: 80, el: <CardOpen label="Reminders"><RemindersCard /></CardOpen> },
    !wall && { id: "announcements", priority: 81, el: <CardOpen to={pageUrl(ANNOUNCEMENTS)} label="Announcements"><AnnouncementsCard /></CardOpen> },
    { id: "visits", priority: 82, el: <CardOpen label="Visits"><VisitsToday /></CardOpen> },
    praise && !wall && { id: "recognition", priority: 83, el: <CardOpen to={pageUrl(RECOGNITION)} label="Recognition"><RecognitionCard /></CardOpen> },
    poll && !wall && { id: "poll", priority: 84, el: <CardOpen to={`${pageUrl(ENGAGEMENT)}?tab=polls`} label="Polls"><PollCard /></CardOpen> },
    cel.card && !wall && { id: "celebrations", priority: 85, cls: "dh-cell--celebrate", el: <CelebrationsCard today={today} sparkle={burst === "sparkle"} /> },
    // H2: home: false is a card whose rows the home already shows (Needs you, My requests, Leave balance); a number is its priority on the home
    ...cards.filter((x) => x && x.home !== false).map((x) => (typeof x.home === "number" ? { ...x, priority: x.home } : x)),
  ].filter(Boolean);
  return (
    <div className={`dh${home ? " dh--home" : ""}${rd1 || rd2 ? " dh--rd1" : ""}`} data-dash={kind} data-home={home ? "" : undefined}>
      {rd1 ? <AdminHome actions={actions} attention={plan.items} rest={rest} /> : rd2 ? <RoleHome kind={kind} actions={actions} plan={plan} c={c} cel={{ card: cel.card, praise, poll }} burst={burst} rest={rest} /> : home ? <Hero actions={actions} today={today} words={words} showPanel={showPanel} day={day} />
        : <PageHeader title={title} subtitle={subtitle} actions={actions} />}
      {waitTop && !rd1 && !rd2 && <WaitingTop inbox={pageUrl(INBOX_PAGE)} />}
      {burst === "confetti" && <Confetti mode="confetti" />}
      {!home && <><div className={`dh-grid m-stagger${team ? " dh-grid--team" : ""}`}>
        {numbers && <div className="dh-cell dh-cell--kpis">{numbers}</div>}{/* RD1: kept on the Admin home too (Export reads its .stat cards) */}
        {!rd1 && !rd2 && <div className="dh-cell dh-cell--needs"><Attention items={plan.items} /></div>}
        {plan.tiles.length > 0 && !rd1 && !rd2 && <div className="dh-cell dh-cell--next"><Tiles tiles={plan.tiles} /></div>}{/* RT4a: no card when nothing is left */}
        {team && !rd2 && <div className="dh-cell dh-cell--team"><CardOpen to={pageUrl(TEAM_ATTENDANCE)} label="Team attendance"><TeamToday taskOverdue={c.tasks?.team?.overdue ?? 0} /></CardOpen></div>}
        {/* FIN A3: Reminders, Announcements and On site today in one row of equal cards, one header style; A2: each opens its page */}
        <div className="dh-cell dh-cell--posts"><div className="fin-trio" id="dash-trio">
          <CardOpen label="Reminders"><RemindersCard /></CardOpen>
          {!wall && <CardOpen to={pageUrl(ANNOUNCEMENTS)} label="Announcements"><AnnouncementsCard /></CardOpen>}
          <CardOpen label="Visits"><VisitsToday /></CardOpen>
        </div></div>
        {praise && !wall && <div className="dh-cell dh-cell--praise"><CardOpen to={pageUrl(RECOGNITION)} label="Recognition"><RecognitionCard /></CardOpen></div>}
        {poll && !wall && <div className="dh-cell dh-cell--praise"><CardOpen to={`${pageUrl(ENGAGEMENT)}?tab=polls`} label="Polls"><PollCard /></CardOpen></div>}
        {cel.card && !wall && <div className="dh-cell dh-cell--celebrate"><CelebrationsCard today={today} sparkle={burst === "sparkle"} /></div>}
      </div>
      <HomeLayout className="dh-more" items={cards.filter(Boolean)} /></>}
    </div>
  );
}