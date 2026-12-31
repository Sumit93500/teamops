# Testing

Three layers, from fastest to fullest. All run on one computer with no paid service.

## 1. The CI set (every push and pull request to main)

`.github/workflows/ci.yml` runs on a free GitHub-hosted Ubuntu runner: install (`npm ci` in `app/` and `tests/`, Chromium for
playwright-core), build the React app (`npx vite build`), then `python tools/ci-tests.py`. Locally the same set runs with
`python tools/ci-tests.py` after a build (`cd app && npx vite build`).

| harness | what it covers |
|---|---|
| `tests/live/react/polish1.mjs` | POLISH-1: Nova's clearance, rail and flyouts, reachability per role, icons, sign-in states, demo tools, list filters on a phone, the date picker, Admin home, Settings, tabs, the error boundary |
| `tests/live/react/a11y.mjs` | the axe-core scan: 6 pages in light and dark at 1440 and sign-in at 390; fails on any serious or critical finding ([accessibility.md](accessibility.md)) |
| `tests/live/react/e1.mjs` | sign-in, forgot password, the lock, sign-out, the demo switch (a build with demo off) |
| `tests/live/react/rd2fix.mjs` (section A) | the sidebar's groups and folds |

Why these: they cover the most used paths and the newest changes, need no old-site tree or frozen baseline, use a fixed clock and
fresh storage, and run in a few minutes. Outputs go to `tests/.out/ci/` (kept 7 days as the run's artifact on GitHub).

**Timing (measured 2026-12-31, local Windows laptop, built app):** 175 checks, 0 failed, in 333 s (polish1 86 s, a11y 33 s, e1 188 s, rd2fix A 26 s). On GitHub add about 2 to 3 minutes for the install and
the build, so about 8 to 9 minutes in all; the job's limit is 15 minutes and the target under 10. Not yet timed on GitHub itself (nothing is pushed in POLISH-1).

**When CI fails:** the run's page shows, without a login, an annotation naming the failed step, and for the test step one per failing
harness with its first FAIL line (or the crash's message and line), plus a results table on the run's summary. The full output is the
`ci-out` artifact.

**Lock files:** the runner uses npm 10. A lock written on Windows by another npm can lack Linux-side optional packages, and `npm ci`
then stops with "not in sync": refresh it with `npx npm@10 install --package-lock-only` in that folder.

## 2. The lean set (each round)

The round's own harness, the harnesses of every page it edited, the old failures it touched and the a11y scan. Runs as lanes in
parallel, each on its own port (9940-9999). A round lists its set in its notes.

## 3. The full run (before a release)

`python tools/run-tests.py` runs the live suites (jsdom, about 29,000 checks); `--react` adds every React harness (about 4.5 hours
in all). `tests/TEST-CATALOG.md`, `tests/cases/*.csv` and `tests/RESULTS.csv` hold the records (`python tools/gen-docs.py --run ...`).

## Known open failures

See [known-issues.md](known-issues.md).
