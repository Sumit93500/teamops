# Working rules for an agent in this repo

Everything an agent needs to run a round here cold. [CLAUDE.md](../CLAUDE.md) is the short brief; this is the long form. The repo is `office-os`,
inside a workspace folder (`Target`) that also holds the round tooling and notes **outside** the repo (`Target/tools`, `Target/notes`,
`Target/baselines`). Work on branch `react-wip`; `main` is what is deployed. Read [README.md](../README.md), [ARCHITECTURE.md](../ARCHITECTURE.md)
and [DECISIONS.md](../DECISIONS.md) first.

## 1. Hard rules (each was learned from a broken round)

1. **Never start a shell call with `python -` or `python -c` plus a script**, and never put `python -` (a script on stdin) anywhere in a call.
   Write the script to a file and run the file. A script with `\r`, `\\` or Windows paths is written with the editor tool, never a heredoc
   (the heredoc eats backslashes).
2. **Never `npm ci` in place.** It deletes `node_modules` first. `tools/modules_guard.py ensure <folder>` installs a missing or half-written
   folder in a temporary one and moves it in only when complete; `tools/run-tests.py` calls it.
3. **Never stop, kill or clean up a process this session did not start.** Record the id of every process you start (`Start-Process -PassThru`, or
   the background task's own id) and stop only that id. Never match on a generic name or flag (`node.exe`, `python.exe`, `--headless`).
4. **Line endings.** New `.js` / `.jsx` files: CRLF, no final newline. The repo stores LF and the disk has CRLF, so compare with
   `git cat-file --filters`, not `git show`. An edit must keep the file's own line endings and its final newline (or lack of one). `sed -i`
   in Git Bash strips CRLF: edit repo files with a small Python script (read bytes, replace, write bytes).
5. **`assets/js` changes are additive only** (new files, new exports, optional new arguments, new fields written only when given). The old
   static site (`pages/`, `assets/css`, `assets/js` as the old pages use them) is frozen. Prove it by hash when a round says so.
6. **Never seed new people into `assets/js/data/users.js`.** It moves hundreds of checks (every headcount, summary and payroll run). A demo
   person who is needed is made on demand by a data function (see `data/demo-it.js`).
7. **Scope is frozen at the round's brief.** A new idea goes into the parking lot (`Target/notes/react-parking-lot.md`). A real scope question
   stops the round and goes to the user.
8. **Never touch Render, DNS or any deploy setting.** A push outside `app/` redeploys the live static site ([deploy.md](deploy.md)).
9. **Dates in probes: never `toISOString()` for a local label** (a UTC label is a day early in India). A test clock is a fixed instant, and
   every check names its zone.
10. **Reports are honest.** A failing check is reported with its output; a skipped step is said to be skipped; nothing is "done" that was not run.

## 2. The workspace

| where | what |
|---|---|
| `office-os/` | the repo (git). `app/` Vite + React; `assets/js` the data layer and the old site's scripts; `tests/`; `tools/`; `docs/` |
| `Target/tools/speed` | the gate (`gate/gate.py select <tree>` names the live suites whose inputs changed; `gate.py rebuild` makes a new traced map), shard runners |
| `Target/tools/edge`, `Target/tools/react` | Edge checks (`xmap`), the pixel baseline tool `xbase.mjs`, parity harness helpers, `contrast.mjs` |
| `Target/tools/round-recipe.md` | the recipe a round follows (below) |
| `Target/baselines/<round>` | recorded screenshots: 54 pages x 1280 / 412 x light / dark = 216 PNGs and `manifest.json` |
| `Target/notes/<round>-wip` | a round's plan, scripts (`build.py`, `apply.py`, `p_*.py`) and `src/` (the new files). Progress is saved here |
| `Target/notes/react-parking-lot.md` | the open items, one section per round, with the items that need a ruling |

## 3. The shape of a round

1. **Start.** `git fetch`; `git status` clean; HEAD == origin. Read `Target/tools/round-recipe.md`, the last rounds' sections of the parking lot
   and the round's brief. Check whether the work is already built (a re-pasted brief may be: look in the previous session's scratchpad and
   `Target/notes/<round>-wip`).
2. **Graphify before editing.** `python tools/graph.py` regenerates the code graph; ask it with
   `Target/tools/graph/venv/Scripts/graphify.exe explain "<node>" --graph docs/graph/raw/graph.json` (and `affected "<fn>()"`). Run it on every page,
   component and function the round will touch and save the answers in `Target/notes/<round>-graph-queries.txt`. See [graph.md](graph.md).
3. **Baseline.** Record the pixel baseline of the untouched build: a clean copy of the repo, `vite build`, then
   `node Target/tools/react/xbase.mjs record <dist> <repo root> Target/baselines/<ROUND>` (about 2 min; use a free `PORT`).
4. **Build in a scratch copy, not in the repo.** Copy the repo and its `node_modules` into the session's scratchpad (`robocopy`; do not use
   `/XD dist` as that also drops `node_modules/*/dist`: exclude the repo's own `app\dist` by full path). The round's folder in
   `Target/notes/<round>-wip` holds `scripts/build.py` (puts `edited-extra.txt`'s files back as in the repo, runs the `p_*.py` patches, installs
   `src/`), `scripts/plib.py` (a `patch(rel, [(old, new)])` helper that keeps line endings) and `scripts/apply.py` (copies every new or changed file
   of the build tree into the repo). New files are written in `src/`: `data` -> `assets/js/data`, `app` -> `app/src`, `tests` -> `tests`, `docs` -> `docs`.
5. **Gate.** `python Target/tools/speed/gate/gate.py select <build tree>`: the live suites whose inputs changed. A new suite is always selected.
6. **Run, in the PowerShell tool** (a run launched from Git Bash writes mojibake and the compares then differ falsely):
   - `python tools/run-tests.py --only <suites>` for the live suites (3 zones: Asia/Kolkata, UTC, America/Los_Angeles, 9 at a time);
   - `python tools/run-tests.py --react-only` for the React harnesses (Edge; one at a time: they share ports);
   - never rebuild or delete the suite folder (`tests/.suites`) or the build tree while a run is using it.
7. **Fix what moved.** A pin that moved on purpose is re-pinned in the suite and the reason is marked with the round's id; a pin that moved by
   accident is a bug in the build. Grep a rule's wording by fragment across all suites before claiming a pin is unique.
8. **Mutants.** For each new rule, break it on purpose in a copy and show a check fails (and that the unbroken build passes). A mutant that
   survives is a missing check: write the check, then the mutant must be caught.
9. **Dumps.** `node Target/notes/<round>-wip/scripts/dump.mjs` (or the last round's copy) writes every existing record the app works out
   for every seeded person at two clocks. Run it on the base tree and the build in the 3 zones: the pre-existing records must be
   byte-identical (the new stores' own reads may change on purpose).
10. **Pixels.** `node Target/tools/react/xbase.mjs compare <dist> <repo root> Target/baselines/<ROUND> <out>` with `ALLOW=<the round's pages>`.
    Known noise (not the round's): count-up layers racing the shot, a few 412 pages. Look at the changed screens **by eye** and count them:
    "screens reviewed N of M" must have N == M.
11. **Apply.** Run `scripts/apply.py --dry`, then without `--dry`, then check the repo's `git status` lists only the round's files.
12. **Test records.** After the full run: `python tools/gen-docs.py --run tests/.out --label "<round>" --result "<round>,<date>,<commit>,<passed>,<failed>,<total>,<note>"`
    refreshes `tests/TEST-CATALOG.md`, `tests/cases/*.csv`, `tests/suites.csv` and `tests/RESULTS.csv`. Then `python tools/check-docs.py` must flag nothing.
13. **Docs.** A new doc for a new area; the round's section in the touched docs; an entry in the parking lot; one line in `DECISIONS.md`;
    refresh the graph (`python tools/graph.py`) because the code changed. The graph report must be newer than the last commit that touched code.
14. **Commit and push** (section 4) only when everything below is true: every suite 0 failed, every mutant caught, dumps identical,
    `check-docs` clean, screens reviewed N == M.
15. **Notes.** Write the round into `Target/notes/<round>-wip` (what was built, what was ruled, the items for a ruling) and add the round's
    memory note. If the usage limit is near, stop cleanly and save progress there first.

## 4. Commit and push

- Only the round's own files: `git add <files>` by name, never `git add -A`. Do not commit secrets (`.env`, credentials).
- The message goes in a file and `git commit -F <file>`. (PowerShell: `git commit -F -` with a here-string commits nothing; use a file.)
  Never amend, never force-push, never skip hooks.
- Every message ends with the two trailer lines the user gives, **verbatim**. This repo's rounds use:
  `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>` and `Claude-Session: https://claude.ai/code/session_<id>` (the id is given in the brief).
- Push as an ff-only merge to `main`: `git fetch . react-wip:main`, then `git push origin main`.
- Verify: `git rev-parse HEAD main react-wip origin/main` all equal; `git rev-list --left-right --count origin/main...HEAD` is `0 0`;
  `git status --porcelain` is empty. Clean the tree before every push (a stray IDE edit once rode along).

## 5. Tool and shell traps

- **PowerShell 5.1:** `Set-Content -Encoding utf8` adds a BOM (use Python or the editor); variable names are case-insensitive (`$t` overwrites
  `$T`); an alias shadows a function of the same name (a helper called `H` is `Get-History`); `@('old', 'a' + "`n" + 'b')` binds the comma
  first; no `&&`. Bash: heredocs eat backslashes.
- **Python:** never `python -I` in a round script (it drops the script's own folder from the path).
- **Dates:** "today" in the app is the real clock; each suite fixes its own. Static samples with a date and a status drift. The leftovers A10
  line and the reset button's counts change with the real clock: expected noise, only PASS lines count.
- **Seeded attendance** has a check-in and check-out on every past day, so the store refuses a new correction there; add fixtures with
  explicit check-ins (a hire mid-month with no check-ins is a whole month of settled absences).
- **`leave-store.js` can't import `attendance-store.js`** (a load-time cycle); read the `attendance` key instead.
- **A removed attendance record on or after the seed date comes back** (the seed refills days).
- **The five suites that read the real repo** (departments and the like) read pages and css; an edit there moves them.
- **A page edit moves the layout pins** (the css pins are frozen by cssguard: a css edit costs 1). Count them before editing a shared file.
- **Process hygiene:** a suite folder rebuilt mid-run, a stale run folder inside a build tree, a base `dist` left from the last run: all gave
  false failures. Use a fresh build tree and a base build made from the clean repo.

## 6. What a finished round reports

Short. Pass/fail numbers (suites, checks, harness checks), the mutants (N of N caught), the dump reads, any permission count change, the pages
that changed, deviations from the brief, the items that need the user's ruling, and a hand-test checklist for the user.
