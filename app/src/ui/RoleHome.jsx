// RD2-A: the role homes other than the Admin's (ui/AdminHome.jsx), each with its own layout from RD1's pieces (components/Kit.jsx and the
// Admin home's own cards, reused, not rebuilt). Drawn by ui/DashFrame.jsx on the person's own home only, in place of the old hero, Needs
// you and Do next; the page's Key numbers strip and detail cards stay below it. Real data only (data/homeData.js and the stores):
//   emp       Quick access (Your day: check in / out and the shift's progress; leave balances; upcoming holidays; my pending requests) and
//             the Wall (announcements, celebrations: birthdays and work anniversaries this week, day and month only; recognition; the poll)
//   manager   an employee with direct reports: their team today (own reports only), Not in yet, Needs you (F4 inline Approve), 1:1s, the
//             review cycle; then the employee's Quick access
//   it        the IT role's home (its landing is the employee dashboard): assets, Running low, IT requests, access items, Needs you
//   hr        attendance exceptions (F1/F2/F5/F8: Today's rhythm and Not in yet), Needs you, people movements, the review cycle
//   fin       claims to decide / pay / outstanding, the payroll steps (F7), the Tally export, Needs you
// Every card title and tile goes to its page only when the person may open it (Kit's Card / StatTile / MaybeLink: tileTarget).
// Omitted, because the data does not exist: a due-back date for assets ("Due back" counts assets still held by people who have left),
// work anniversaries' year (never shown), a separate "access request" kind (the IT request types stand for it).
import { useMemo } from "react";
import { officeNow } from "../../../assets/js/data/shift-engine.js";
import { formatDay, weekdayName, nameOf } from "../../../assets/js/ui/leave-view.js";
import { rupees } from "../../../assets/js/ui/money.js";
import { useData, useSession } from "../data/hooks.js";
import { waitingFor } from "../data/waiting.js";
import { rhythmToday } from "../data/rhythmData.js";
import { myBalances, nextHolidays, myPending, managerOneOnOnes, reviewCycle, peopleMoves, assetCounts, claimMoney } from "../data/homeData.js";
import { pageUrl, ANNOUNCEMENTS, RECOGNITION, ENGAGEMENT, PERFORMANCE, ONBOARDING, EXITS, IT_REQUESTS, IT_LICENCES, IT_OFFBOARDING } from "../routes.js";
import { Card, StatTile, Chip, Avatar, ProgressBar, Steps, EmptyState, MaybeLink } from "../components/Kit.jsx";
import { useLiveTick, Rhythm, YourDay, NotInYet, NeedsYou, PayrollAndStock } from "./AdminHome.jsx";
import { greetingFor, AnnouncementsCard, TeamToday, Tiles } from "./DashFrame.jsx";
import { CardOpen } from "./cardOpen.jsx";
import { RecognitionCard } from "./feedback.jsx";   // the Wall's recognition (shown when the person has praise to read)
import { PollCard } from "./polls.jsx";
import { CelebrationsCard } from "./celebrations.jsx";
import { useFestival } from "./heroBanner.jsx";   // RD2: the festival greeting in the hello
import { TallyButton } from "./tally.jsx";

const INBOX = "requests/approvals-inbox.html", MY_REQ = "requests/my-requests.html", TEAM = "attendance/team-attendance.html", USERS = "users/users-list.html";
const firstName = (n) => String(n ?? "").trim().split(/\s+/)[0] ?? "";
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
const dayWords = (iso) => `${weekdayName(iso).slice(0, 3)}, ${formatDay(iso)}`;

// ---------- the greeting (the Admin home's, the same ids) ----------
export function Hello({ now, summary, actions }) {
  const { user, role } = useSession();
  const fest = useFestival(now.minutes);   // Round C's festival greeting and chip (data/festivals.js; its switch in Settings); RD2: words only, no decorations
  return (
    <header className="rd-hello m-stagger" id="dash-hello" data-festival={fest?.id} data-festival-kind={fest?.kind} data-festival-phase={fest?.phase}>
      <div>
        <p className="rd-eyebrow"><span id="dash-date">{weekdayName(now.date)}, {formatDay(now.date, true)}</span> · <span id="dash-role">{role?.label ?? ""}</span></p>
        <h1 id="dash-greeting">{fest?.greeting ?? greetingFor(now.minutes)}, <span className="rd-hello__name">{firstName(user?.name)}</span></h1>
        {fest ? <p className="rd-hello__fest"><Chip id="dash-festival" data-phase={fest.phase}>{fest.chip}</Chip></p> : null}
        {summary ? <p className="rd-hello__sum" id="dash-summary">{summary}</p> : null}
      </div>
      {actions ? <div className="rd-hello__actions">{actions}</div> : null}
    </header>
  );
}

// ---------- Quick access ----------
function Balances({ userId, today }) {
  const rows = useData(() => myBalances(userId, today), [userId, today]);
  if (!rows.length) return null;
  return (
    <Card id="home-balances" className="rd-quick" title="Leave balance" link={pageUrl("leave/my-leave.html")} linkText="Apply →">
      <ul className="rd-rows">
        {rows.map((b) => (
          <li key={b.type} className="rd-row rd-bal" data-leave={b.type}>
            <span className="rd-row__text"><strong>{b.label}</strong><small>{b.pending ? `${plural(b.pending, "day", "days")} waiting` : b.per === "month" ? "this month" : "this year"}</small></span>
            <ProgressBar value={Math.max(0, b.left)} max={b.allowance || 1} label={`${b.label}: ${b.left} of ${b.allowance} days left`} />
            <span className="rd-row__when"><b data-num>{b.left}</b> of {b.allowance}</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}

function Holidays({ today }) {
  const rows = useData(() => nextHolidays(today, 3), [today]);
  return (
    <Card id="home-holidays" className="rd-quick" title="Upcoming holidays" link={pageUrl("leave/holidays.html")}>
      {rows.length === 0 ? <EmptyState title="No holidays coming up" text="The company calendar has none left this year." /> : (
        <ul className="rd-rows">
          {rows.map((h) => (
            <li key={h.date} className="rd-row rd-hol">
              <span className="rd-date" aria-hidden="true"><b>{formatDay(h.date).split(" ")[0]}</b><small>{formatDay(h.date).split(" ")[1]}</small></span>
              <span className="rd-row__text"><strong>{h.name}</strong><small>{dayWords(h.date)}</small></span>
              {h.optional ? <Chip tone="info">Optional</Chip> : null}
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

function MyPending({ userId, tick }) {
  const d = useData(() => myPending(userId, 4), [userId, tick]);
  return (
    <Card id="home-requests" className="rd-quick" title="My requests" count={d.total || null} link={`${pageUrl(MY_REQ)}?tab=pending`} linkText={d.total > 4 ? `All ${d.total} →` : undefined}>
      {d.rows.length === 0 ? <EmptyState id="home-requests-none" title="Nothing waiting" text="Requests you send wait here until they are decided." /> : (
        <ul className="rd-rows">
          {d.rows.map((r) => (
            <li key={r.key} className="rd-row" data-request={r.key}>
              <span className="rd-row__text"><strong>{r.words}</strong>{r.detail ? <small>{r.detail}</small> : null}</span>
              <span className="rd-row__when">{r.sent ? `Sent ${formatDay(r.sent)}` : ""}</span>
              <Chip tone="wa" icon="M12 7v5l3 2M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z">Pending</Chip>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

// ---------- the Wall: only what exists (announcements, celebrations, recognition, the poll) ----------
function Wall({ today, cel, burst }) {
  return (
    <section className="rd-wall" id="home-wall" aria-labelledby="home-wall-title">
      <h2 className="rd-wall__title" id="home-wall-title">Wall</h2>
      <CardOpen to={pageUrl(ANNOUNCEMENTS)} label="Announcements"><AnnouncementsCard /></CardOpen>
      {cel.card && <CelebrationsCard today={today} sparkle={burst === "sparkle"} />}
      {cel.praise && <CardOpen to={pageUrl(RECOGNITION)} label="Recognition"><RecognitionCard /></CardOpen>}
      {cel.poll && <CardOpen to={`${pageUrl(ENGAGEMENT)}?tab=polls`} label="Polls"><PollCard /></CardOpen>}
    </section>
  );
}

// ---------- Manager ----------
function OneOnOnes({ userId, today }) {
  const d = useData(() => managerOneOnOnes(userId, today), [userId, today]);
  return (
    <Card id="home-ones" className="rd-ones" title="1:1s" count={d.due.length || null} link={`${pageUrl(PERFORMANCE)}?section=ones`} linkText="All 1:1s →">
      {d.planned.length === 0 && d.due.length === 0 ? <EmptyState title="No 1:1s planned" text="Plan one with a report from Performance." /> : (
        <ul className="rd-rows">
          {d.due.slice(0, 3).map((x) => (
            <li key={`due-${x.reportId}`} className="rd-row" data-one-due={x.reportId}>
              <Avatar id={x.reportId} name={nameOf(x.reportId)} />
              <span className="rd-row__text"><strong>{nameOf(x.reportId)}</strong><small>{x.last ? `Last held ${formatDay(x.last)}` : "Not held yet"}</small></span>
              <span className="rd-row__when is-bad">Due since {formatDay(x.date)}</span>
            </li>
          ))}
          {d.planned.map((x) => (
            <li key={x.id} className="rd-row" data-one={x.id}>
              <Avatar id={x.withId} name={x.withName} />
              <span className="rd-row__text"><strong>{x.withName}</strong><small>Planned</small></span>
              <span className="rd-row__when">{x.on === today ? "Today" : dayWords(x.on)}</span>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

function Cycle({ userId, today, id = "home-cycle" }) {
  const c = useData(() => reviewCycle(userId, today), [userId, today]);
  if (!c) return null;
  return (
    <Card id={id} className="rd-cycle" title="Review cycle" link={`${pageUrl(PERFORMANCE)}?section=review`}
      extra={c.open !== null ? <span className="rd-card__meta">{plural(c.open, "cycle open", "cycles open")}</span> : null}>
      {c.cycle ? (
        <>
          <p className="rd-cycle__name"><strong>{c.cycle.name}</strong><span>{c.phase ? `Now: ${c.steps.find((s) => s.state === "current")?.name}` : today > c.cycle.end ? "Ended" : "Not started"} · ends {formatDay(c.cycle.end)}</span></p>
          <Steps steps={c.steps} id={`${id}-steps`} label={`${c.cycle.name}: ${c.phase ?? "no phase today"}`} />
        </>
      ) : <EmptyState title="No cycle you take part in" text="Open cycles are run from Performance." />}
    </Card>
  );
}

// ---------- HR ----------
function Moves({ userId, today }) {
  const m = useData(() => peopleMoves(userId, today), [userId, today]);
  const month = today.slice(0, 7);
  return (
    <Card id="home-moves" className="rd-moves" title="People movements">
      <div className="rd-tiles">
        <StatTile id="move-joined" label="Joined this month" value={m.joined} to={`${pageUrl(USERS)}?status=current&joined=${month}`} tone="ok" />
        {m.leaving !== null && <StatTile id="move-leaving" label="Leaving this month" value={m.leaving} to={`${pageUrl(EXITS)}?view=leaving&month=${month}`} tone="mut" />}
        {m.resignations !== null && <StatTile id="move-resign" label="Resignations waiting" value={m.resignations} to={`${pageUrl(EXITS)}?view=waiting`} tone={m.resignations ? "wa" : "mut"} />}
        {m.onboarding !== null && <StatTile id="move-onboarding" label="Onboarding" value={m.onboarding} to={pageUrl(ONBOARDING)} tone="info" sub={{ text: `${plural(m.joiningWeek, "joins", "join")} this week`, good: null }} />}
        {m.offboarding !== null && <StatTile id="move-offboarding" label="Offboarding" value={m.offboarding} to={pageUrl(EXITS)} tone="mut" />}
      </div>
    </Card>
  );
}

// ---------- Finance ----------
function Claims({ userId, role }) {
  const m = useData(() => claimMoney(userId, role?.key), [userId, role?.key]);
  return (
    <Card id="home-claims" className="rd-claims" title="Expenses" link={pageUrl("finance/expenses.html")}>
      <div className="rd-tiles">
        <StatTile id="claims-decide" label="To approve" value={m.toDecide} to={`${pageUrl(INBOX)}?tab=pending&type=expense`} tone={m.toDecide ? "wa" : "mut"} />
        {m.toPay && <StatTile id="claims-pay" label="To pay" value={m.toPay.count} to={`${pageUrl("finance/expenses.html")}?tab=approved`} tone={m.toPay.count ? "info" : "mut"} sub={{ text: rupees(m.toPay.amount), good: null }} />}
        {m.outstanding && <StatTile id="claims-out" label="Outstanding" value={m.outstanding.count} to={pageUrl("finance/expenses.html")} tone="mut" sub={{ text: `${rupees(m.outstanding.amount)} not decided yet`, good: null }} />}
      </div>
    </Card>
  );
}

function Tally() {
  return (
    <Card id="home-tally" className="rd-tally" title="Tally export">
      <p className="rd-muted">Vouchers for Tally from the approved payroll and the paid claims, as a file.</p>
      <div className="rd-tally__acts">
        <TallyButton kind="range" id="home-tally-range" label="Export a period" className="btn" />
        <MaybeLink to={pageUrl("payroll/payroll-run.html")} className="rd-card__link">Payroll run →</MaybeLink>
      </div>
    </Card>
  );
}

// ---------- IT ----------
function Assets({ userId }) {
  const a = useData(() => assetCounts(userId), [userId]);
  if (!a) return null;
  return (
    <Card id="home-assets" className="rd-assets" title="Assets" link={pageUrl("inventory/items.html")}>
      <div className="rd-tiles">
        <StatTile id="assets-store" label="In stock" value={a.inStore} to={`${pageUrl("inventory/items.html")}?status=in-store`} tone="ok" />
        <StatTile id="assets-assigned" label="Assigned" value={a.assigned} to={`${pageUrl("inventory/items.html")}?status=assigned`} tone="info" />
        <StatTile id="assets-due" label="Due back" value={a.dueBack} to={pageUrl(IT_OFFBOARDING)} tone={a.dueBack ? "wa" : "mut"} sub={{ text: "held by people who left", good: null }} />
        <StatTile id="assets-low" label="Low stock" value={a.low} to={`${pageUrl("inventory/stock-movements.html")}?stock=low`} tone={a.low ? "bad" : "mut"} />
      </div>
    </Card>
  );
}

function ItRequests({ c }) {
  if (!c.it) return null;
  const it = c.it;
  return (
    <Card id="home-it" className="rd-itreq" title="IT requests" link={`${pageUrl(IT_REQUESTS)}?view=open`}>
      <div className="rd-tiles">
        <StatTile id="it-open" label="Open" value={it.open} to={`${pageUrl(IT_REQUESTS)}?view=open`} tone="info" />
        <StatTile id="it-mine" label="My queue" value={it.mine} to={`${pageUrl(IT_REQUESTS)}?view=mine`} tone="mut" />
        <StatTile id="it-unassigned" label="Nobody on it" value={it.unassigned} to={`${pageUrl(IT_REQUESTS)}?view=unassigned`} tone={it.unassigned ? "wa" : "mut"} />
        <StatTile id="it-overdue" label="Overdue" value={it.overdue} to={`${pageUrl(IT_REQUESTS)}?view=overdue`} tone={it.overdue ? "bad" : "mut"} />
      </div>
    </Card>
  );
}

const ACCESS = [["new-account", "New accounts"], ["password-reset", "Password resets"], ["account-unlock", "Unlocks"], ["software-request", "Software"]];
function Access({ c }) {
  if (!c.it) return null;
  const rows = [...ACCESS.map(([k, words]) => ({ id: k, words, n: c.it.byType?.[k] ?? 0, to: `${pageUrl(IT_REQUESTS)}?view=open` })),
    { id: "licences", words: "Licences renewing in 30 days", n: c.expiring, to: pageUrl(IT_LICENCES) }, { id: "exits", words: "Leavers with no offboarding", n: c.exits, to: pageUrl(IT_OFFBOARDING) }];
  return (
    <Card id="home-access" className="rd-access" title="Access">
      <ul className="rd-rows">
        {rows.map((r) => (
          <li key={r.id} className="rd-row" data-access={r.id}>
            <MaybeLink to={r.to} className="rd-row__text rd-row__go"><strong>{r.words}</strong></MaybeLink>
            <span className={`rd-row__when${r.n ? " is-warn" : ""}`}><b data-num>{r.n}</b></span>
          </li>
        ))}
      </ul>
    </Card>
  );
}

// ---------- the homes ----------
export default function RoleHome({ kind, actions, plan, c, cel, burst }) {
  const { role, userId } = useSession();
  const tick = useLiveTick();
  const now = useMemo(() => officeNow(), [tick]);   // eslint-disable-line react-hooks/exhaustive-deps
  const today = now.date;
  const variant = kind === "emp" ? (role?.key === "it" ? "it" : c.manager ? "manager" : "emp") : kind;
  const sum = useData(() => {
    const waiting = Object.values(waitingFor(userId, role?.key)).reduce((n, l) => n + l.length, 0);
    const t = variant === "hr" || variant === "manager" ? rhythmToday(userId) : null;
    return { waiting, inNow: t ? t.chips.present + t.chips.late : 0, due: t ? t.chips.due : 0, mine: myPending(userId, 0).total, next: nextHolidays(today, 1)[0] ?? null,
      money: variant === "fin" ? claimMoney(userId, role?.key) : null };
  }, [userId, role?.key, today, tick, variant]);
  const decisions = <><MaybeLink to={pageUrl(INBOX)}><b>{plural(sum.waiting, "decision", "decisions")}</b></MaybeLink> {sum.waiting === 1 ? "is" : "are"} waiting</>;
  const summary = {
    emp: <><MaybeLink to={`${pageUrl(MY_REQ)}?tab=pending`}><b>{plural(sum.mine, "request", "requests")}</b></MaybeLink> waiting on others{sum.next ? <> · next holiday <b>{sum.next.name}</b>, {formatDay(sum.next.date)}</> : null}</>,
    manager: <>{decisions} · <b>{sum.inNow} of {sum.due}</b> in your team are in</>,
    hr: <>{decisions} · <b>{sum.inNow} of {sum.due}</b> are in</>,
    fin: <>{decisions}{sum.money?.toPay ? <> · <b>{rupees(sum.money.toPay.amount)}</b> to pay</> : null}</>,
    it: <>{decisions}{c.it ? <> · <b>{plural(c.it.open, "IT request", "IT requests")}</b> open</> : null}</>,
  }[variant];
  const needs = <NeedsYou userId={userId} role={role} attention={plan.items} />;
  const tiles = plan.tiles.length > 0 ? <div className="rd-next"><Tiles tiles={plan.tiles} /></div> : null;
  const quick = (
    <div className="rd-col rd-quickcol" aria-label="Quick access">
      <YourDay userId={userId} tick={tick} />
      <Balances userId={userId} today={today} />
      <Holidays today={today} />
    </div>
  );
  return (
    <div className={`rd-home rd-home--${variant}`} id="rd-home" data-home="" data-variant={variant}>
      <Hello now={now} summary={summary} actions={actions} />
      {variant === "emp" && (
        <div className="rd-grid rd-grid--emp m-stagger">
          {quick}
          <div className="rd-col rd-wallcol">{(sum.waiting > 0 || plan.items.length > 0) && needs}{tiles}<MyPending userId={userId} tick={tick} /><Wall today={today} cel={cel} burst={burst} /></div>
        </div>
      )}
      {variant === "manager" && (
        <>
          <div className="rd-grid rd-grid--top m-stagger">
            <div className="rd-col rd-col--day"><YourDay userId={userId} tick={tick} />{tiles}<NotInYet userId={userId} tick={tick} /></div>{/* RD2 (addendum 4): first, for the phone */}
            <div className="rd-col rd-col--wide"><CardOpen to={pageUrl(TEAM)} label="Team attendance"><TeamToday taskOverdue={c.tasks?.team?.overdue ?? 0} /></CardOpen>{needs}</div>
          </div>
          <div className="rd-grid rd-grid--three m-stagger">
            <OneOnOnes userId={userId} today={today} />
            <Cycle userId={userId} today={today} />
            <MyPending userId={userId} tick={tick} />
          </div>
          <div className="rd-grid rd-grid--emp m-stagger">
            <div className="rd-col rd-quickcol"><Balances userId={userId} today={today} /><Holidays today={today} /></div>
            <div className="rd-col rd-wallcol"><Wall today={today} cel={cel} burst={burst} /></div>
          </div>
        </>
      )}
      {variant === "hr" && (
        <>
          <div className="rd-grid rd-grid--top m-stagger">
            <div className="rd-col rd-col--day"><YourDay userId={userId} tick={tick} /><NotInYet userId={userId} tick={tick} /></div>{/* RD2 (addendum 4): first, for the phone */}
            <Rhythm userId={userId} tick={tick} />
          </div>
          <div className="rd-grid rd-grid--mid m-stagger">
            {needs}
            <div className="rd-col rd-col--side"><Moves userId={userId} today={today} /><Cycle userId={userId} today={today} /></div>
          </div>
          {tiles}
        </>
      )}
      {variant === "fin" && (
        <>
          <div className="rd-grid rd-grid--top m-stagger">
            <div className="rd-col rd-col--day"><YourDay userId={userId} tick={tick} /><Tally /></div>{/* RD2 (addendum 4): first, for the phone */}
            <div className="rd-col rd-col--wide"><Claims userId={userId} role={role} /><PayrollAndStock userId={userId} today={today} show={{ pay: true, low: false }} /></div>
          </div>
          <div className="rd-grid rd-grid--mid m-stagger">{needs}{tiles ? <div className="rd-col rd-col--side">{tiles}</div> : null}</div>
        </>
      )}
      {variant === "it" && (
        <>
          <div className="rd-grid rd-grid--top m-stagger">
            <div className="rd-col rd-col--day"><YourDay userId={userId} tick={tick} />{tiles}<Access c={c} /></div>{/* RD2 (addendum 4): first, for the phone */}
            <div className="rd-col rd-col--wide"><ItRequests c={c} /><Assets userId={userId} /><PayrollAndStock userId={userId} today={today} show={{ pay: false, low: true }} /></div>
          </div>
          <div className="rd-grid rd-grid--emp m-stagger">
            <div className="rd-col rd-quickcol">{needs}<MyPending userId={userId} tick={tick} /><Balances userId={userId} today={today} /></div>
            <div className="rd-col rd-wallcol"><Wall today={today} cel={cel} burst={burst} /></div>
          </div>
        </>
      )}
    </div>
  );
}
