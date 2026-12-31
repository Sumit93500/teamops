# The fast, stable test set that GitHub Actions runs on every push and pull request to main (.github/workflows/ci.yml); also runs locally.
# It runs the React harnesses below one after another against a built app (app/dist), each on its own port, and prints each one's
# passed / failed count and time, then the total. Exit 1 on any failure. The set and its timing are recorded in docs/testing.md.
#   usage: python tools/ci-tests.py [--dist app/dist] [--only polish1,a11y]
# On GitHub Actions (GITHUB_ACTIONS set) each failing harness also prints one ::error:: annotation with its first FAIL line, and a
# results table is added to the run's summary page ($GITHUB_STEP_SUMMARY).
# Why these: they cover the round's own changes and the app's most used paths (sign-in and its states, the shell, the rail and its
# reachability per role, Nova's clearance, forms and the date field, tables and the phone filters, the accessibility scan), they need no
# old-site tree or frozen baseline, they use a fixed clock and fresh storage, and together they finish in a few minutes.
import argparse, os, re, subprocess, sys, time

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REACT = os.path.join(ROOT, "tests", "live", "react")
SET = [  # harness, ONLY letters ("" = its own default)
    ("polish1.mjs", ""),
    ("a11y.mjs", ""),
    ("e1.mjs", ""),
    ("rd2fix.mjs", "A"),
]
COUNT = re.compile(r"(\d+) passed, (\d+) failed")
COUNT2 = re.compile(r"passed (\d+), failed (\d+)")   # the harnesses' own summary line ("<name>: passed N, failed M")

def escaped(s):   # a workflow command's message: % and line breaks must be encoded
    return s.replace("%", "%25").replace("\r", "%0D").replace("\n", "%0A")

def first_failure(text, code):
    lines = [re.sub(r"\x1b\[[0-9;]*m", "", x).rstrip() for x in text.splitlines() if x.strip()]
    for x in lines:
        if x.startswith("FAIL"): return x[:300]
    # a crash before any FAIL line: Node prints the source line, a caret, then the error; add the harness line it came from
    at = next((m.group(1) for m in (re.search(r"([\w.-]+\.mjs:\d+)", x) for x in lines if x.lstrip().startswith("at ")) if m), "")
    for i, x in enumerate(lines[:-1]):
        if x.strip().startswith("^"): return (lines[i + 1].strip() + (f" ({at})" if at else ""))[:300]
    return (lines[-1] if lines else f"no output (exit {code})")[:300]

def summary(rows, total_p, total_f, secs):
    path = os.environ.get("GITHUB_STEP_SUMMARY")
    if not path: return
    with open(path, "a", encoding="utf-8") as f:
        f.write("### CI test set\n\n| harness | passed | failed | seconds |\n|---|---:|---:|---:|\n")
        for h, p, fl, took in rows: f.write(f"| {h} | {p} | {fl} | {took:.0f} |\n")
        f.write(f"| **total** | **{total_p}** | **{total_f}** | **{secs:.0f}** |\n")

def main():
    actions = bool(os.environ.get("GITHUB_ACTIONS"))
    rows = []
    ap = argparse.ArgumentParser()
    ap.add_argument("--dist", default=os.path.join(ROOT, "app", "dist"))
    ap.add_argument("--only", default="")
    a = ap.parse_args()
    want = [x for x in a.only.split(",") if x]
    jobs = [(h, o) for h, o in SET if not want or h.replace(".mjs", "") in want]
    out = os.path.join(ROOT, "tests", ".out", "ci")
    os.makedirs(out, exist_ok=True)
    total_p = total_f = 0
    bad = []
    t_all = time.time()
    for i, (h, only) in enumerate(jobs):
        env = dict(os.environ, PORT=str(9940 + i))
        if only: env["ONLY"] = only
        t0 = time.time()
        shots = os.path.join(out, h.replace(".mjs", ""))
        r = subprocess.run(["node", os.path.join(REACT, h), a.dist, ROOT, shots], cwd=ROOT, env=env, capture_output=True, text=True, encoding="utf-8", errors="replace")
        text = (r.stdout or "") + (r.stderr or "")
        with open(os.path.join(out, h.replace(".mjs", ".txt")), "w", encoding="utf-8") as f: f.write(text)
        m = COUNT2.findall(text) or COUNT.findall(text)
        p, fl = (int(m[-1][0]), int(m[-1][1])) if m else (0, 1)
        if r.returncode and not fl: fl = 1   # a crash counts as a failure
        total_p += p; total_f += fl
        took = time.time() - t0
        print(f"  {h:<14} {p:>4} passed, {fl} failed  ({took:.0f} s)", flush=True)
        rows.append((h, p, fl, took))
        if fl and actions: print(f"::error title={h}::{escaped(first_failure(text, r.returncode))}", flush=True)
        if fl:
            bad.append(h)
            for line in text.splitlines():
                if line.startswith("FAIL"): print("    " + line[:300])
    print(f"\nCI set: {total_p} passed, {total_f} failed in {time.time() - t_all:.0f} s{'  (failed: ' + ', '.join(bad) + ')' if bad else ''}")
    summary(rows, total_p, total_f, time.time() - t_all)
    sys.exit(1 if total_f else 0)

if __name__ == "__main__":
    main()
