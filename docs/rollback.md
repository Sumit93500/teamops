# Rolling back POLISH-2

Written before the round's first change (2026-12-31), for whoever has to undo it. Nothing here needs a tool besides git.

## The restore point

`f68d4f8` (CI-FIX), the last commit before POLISH-2. It is on GitHub twice, and neither ref ever moves:

- the tag `pre-polish2`
- the branch `backup/pre-polish2`

## Undo one step

Every step is its own commit, "POLISH-2 <step>: ...". Find it and revert it; the others stay:

```bash
git log --oneline pre-polish2..HEAD
git revert <commit>          # makes a new commit that undoes that one
```

Revert newest first when undoing more than one. A later step that touched the same lines shows up as a conflict: revert that one too.

## Undo the whole round

If main was **not** pushed yet, only the local branches move:

```bash
git switch react-wip
git reset --hard pre-polish2     # drops the round's local commits and any uncommitted edit
```

If main **was** pushed, undo it with one new commit. No history is rewritten, so nobody's clone breaks:

```bash
git switch main
git pull --ff-only
git revert --no-commit pre-polish2..HEAD
git commit -m "Roll back POLISH-2 to f68d4f8"
git diff --stat pre-polish2 HEAD     # prints nothing: the files are the restore point's again
git push origin main
```

Last resort, only if the revert itself can't be made: put main back on the tag. This rewrites main's history:

```bash
git push --force-with-lease origin pre-polish2^{commit}:main
```

## Redeploy

The live site ([deploy.md](deploy.md)) is a Render static site that publishes the repo root: the push to main redeploys it by itself. If it
doesn't, open the service on Render and choose Manual Deploy, then the commit. Cloudflare may serve the old page for up to 5 minutes. To check:
the sign-in page opens and a demo role signs in.

People's data is in their own browser and is not touched by a rollback. The round adds three storage keys, `officeos:error-log`,
`officeos:rows:<id>` (compact rows) and `officeos:tour:<id>` (the tour was seen); the older code ignores them.

## Baseline, measured on f68d4f8

| what | value |
|---|---|
| CI on GitHub (run 3) | green; the test set 347 s, the whole job 7 min 0 s |
| CI set on the Windows laptop | 185 / 0 in 368 s, one harness at a time (polish1 116 s, a11y 34 s, e1 191 s, rd2fix A 26 s) |
| the gate (old suites, 3 time zones) | 29,192 / 0 on 3961717 (2026-12-29, the last full run; `tests/RESULTS.csv`); 29,315 / 0 after RD2 |
| tracked files | 1,201 |
| lines (text files) | 233,781: app/src 49,017 · assets/js 49,643 · assets/css 3,026 · pages 13,638 · tests/live 86,389 |

The final numbers are in the round's report and in [testing.md](testing.md).
