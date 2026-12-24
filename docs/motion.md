# Motion (SD2)

Built in SD2 (2026-11-29). One motion system for the whole app: `app/src/design/motion.css` draws it, and `app/src/ui/motion.js` is its script side.

## The rules

- **Only `transform` and `opacity`** are animated or transitioned. Nothing animates width, height, top, left or anything else that moves the layout.
  - Since SD2, the desktop sidebar changes width at once (S1 animated the grid's columns); its labels fade in.
  - A progress bar grows by `scaleX` instead of animating its width.
- **600 ms at most** for every animation, except the ambient loops below.
- **No infinite animation** except Nova's idle glow, the live dot, NovaMark's breathing halo (`nm-breathe`; Round B: the orb is back), and (Round B) the check-in banner's aurora (`hb-flow-a` / `-b` / `-c`, transform and opacity; Round C: 10 to 16 s, 40 to 60 s once checked out), its rising lights (`hb-rise`, 5 to 9 s; Round C), the shift bar's NOW ring (`hb-now`, 2 s, on its own `::after` layer; Round C, block 1, in place of the live clock's second hand `hb-sec`) and, before a check-in, the Check in button's breathe (`hb-breathe`, `hb-glow`, 2.4 s). RT1's banner drift and the endless "checked in" pulse went in RT4b; RT4b's roster dots' wave (`b4-wave`) and its ripple went in Round B: the check-in moment (a glint round the hours ring, a tick, one ripple from the button) plays once, about 900 ms (Round C: one ripple and the worked time's numbers flashing, `hb-flash`; the ring went). NovaMark's listening and thinking loops (`nm-bar`, `nm-dot`) run only in those states. They rest (`animation-play-state: paused`) while the tab is hidden (`<html data-tab-hidden>`, set by `ui/motion.js`) and stop with reduced motion.
- **RT1:** the rise-in moves 16 px, with steps of 80 ms (0.1 s at most); a card with nothing to press in it lifts 3 px on hover (`rt1.css`: a card holding a button or a field never lifts, because the card would slide away from the pointer).
- **RT2:** the rise-in moves 12 px and the first 12 items follow 40 ms apart; a card with nothing to press in it lifts 4 px (a card holding a button, link or field never lifts). Nothing starts hidden.
- **RT2's exceptions to "only transform and opacity"**, each short and off with motion: a sidebar group opens and closes by `grid-template-rows` (0fr to 1fr, `--dur`), so the groups below move with it instead of jumping; a change of accent fades colours (background, text, border, fill, stroke, shadow) for 0.4 s (`<html data-accent-fade>`, set by `prefs.js` only when motion is on); tabs change colour as they are picked.
- **RT2's timers** may run longer than 600 ms because they show time: a toast's draining line lasts as long as the toast, and a busy button's spinner turns at most 10 times (6 s). Both are hidden with reduced motion.
- **RT2's ambient loop:** an empty state's icon floats (`rt2-float`, 3.6 s, transform only); it rests while the tab is hidden, like the others.
- **No animation library.** CSS keyframes and a few lines of script.
- **Off means off.** No animation runs at all, and every transition is instant, when:
  - the device asks for reduced motion (`prefers-reduced-motion`);
  - the person turns on **Reduce motion** in the account menu (the same preference as Appearance's "Motion: Always reduce", stored per person in `data/prefs.js`, `<html data-motion="reduce">`);
  - `<html data-motion="off">` is set: the test harnesses set it (`tests/live/edge/lib/local-fonts.mjs`, opt out with `{ motion: true }`), so every screenshot and read is the same on every run. The person's preference never removes "off".

`tests/live/react/sd2.mjs` M checks all of this. It reads `motion.css` itself (the keyframes' properties, every transition, every duration) and counts running animations with `document.getAnimations()`.

## Tokens

| token | value | for |
|---|---|---|
| `--dur-fast` | 120 ms | presses, menus, exits |
| `--dur` | 220 ms | hovers, dialogs, toasts, list rows |
| `--dur-slow` | 420 ms | page enter, charts drawing in, count-ups |
| `--ease-out`, `--ease-in-out`, `--ease-spring` | cubic-bezier curves | enter, exit, a little overshoot |
| `--stagger` | 60 ms | sections appearing one after another (six steps at most) |

With motion off, all of them are 0.

## What moves

| where | how |
|---|---|
| a page | its content fades in and rises 8 px (`.content > *`); a dashboard's sections follow one after another (`.m-stagger`) |
| a number | counts up once when it first appears (`CountUp`, in `StatCard` and `KpiCard`). The final value is the element's text from the first paint, and so what a screen reader reads. The counting copy is a separate `aria-hidden` layer laid over it and removed when it ends, so no in-between value is left and nothing moves |
| charts | bars grow from their base, area lines sweep in from the left, donut sectors and the dashboards' rings turn into place; once, when drawn |
| a card or a pill you can open | lifts 2 px on hover: a shadow layer fades in (`.m-lift`) |
| a button | scales to 0.98 while pressed |
| focus | on the new pieces (dashboard pills and rows, Nova's cards), a ring draws in (`.m-ring`); the global focus outline stays as it was |
| the sidebar | a group that opens drops its items in; a marker slides to the page you're on (`.nav__indicator`, measured from its own offset parent so nothing else moves) |
| dialogs, menus, toasts, the drawer | in and out: a dialog pops in and out (`Modal`), the header's menus drop in and out, a toast slides out before it goes; the phone drawer slides |
| loading | a chart still loading shows a shimmer that runs five times and stops (`.ds-skeleton`) |
| the to-do | ticking a task off draws a strike through its title and slides the row out before it moves to Done |
| the bell | wiggles once when something new arrives |
| the dashboard hero | its soft shapes settle into place once (600 ms; they don't drift: the rule against loops wins) |
| RT2: a page | fades in and rises 12 px; its first 12 sections follow 40 ms apart |
| RT2: a table row | nudges 2 px on hover; a status pill pops once when its value changes |
| RT2: a button | lifts on hover (the primary's accent shadow grows), presses to 0.97, a ripple spreads from the pointer (`ui/motion.js`, only with motion on), shows a spinner while busy |
| RT2: the bell, a decision | the bell wiggles; a success toast draws its check mark, an approval bursts a few dots; the toast springs in with a draining line |
| RT2: tabs, switches, menus, dialogs | the picked tab pops; a switch's knob springs; dropdowns spring down; a dialog scales in from 0.96 over a dimmed, blurred page |
| RT2: numbers, charts, loading, empty | KPIs count up; bars and rings draw in; a skeleton shimmers; an empty state's icon floats |
| RT2: the sidebar | a group opens by its rows and its chevron turns; its items rise 40 ms apart, only when a person opens it (not on a page load); the marker slides to the current page; a hovered item nudges 4 px; a star pops when pinned |
| Nova | the orb's glow breathes and its online dot pulses (the two loops); the panel pops in; a new message rises; the typing dots bounce once |

## The script side: `app/src/ui/motion.js`

`motionOn()`, `motionMs(name)` (0 while motion is off), `useExit(open)` (keeps something drawn for its exit animation), `partway(text, p)` and `CountUp`. Exits wait `motionMs(...)`, so with motion off everything closes at once, exactly as before SD2.

## Build size

`motion.css` and `motion.js` add a few kilobytes and no dependency; the number for this round is in DECISIONS.md (SD2).
