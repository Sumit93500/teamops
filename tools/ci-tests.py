# The fast, stable test set that GitHub Actions runs on every push and pull request to main (.github/workflows/ci.yml); also runs locally.
# It runs the React harnesses below against a built app (app/dist), each on its own ports, and prints each one's passed / failed count
# and time, then the total. Exit 1 on any failure. The set and its timing are recorded in docs/testing.md.
# POLISH-2 (D2): they run side by side (each has its own server, browser and storage), three at a time; the two long ones are split by their
# own sections (ONLY). No check is changed or left out: a harness run in two parts asks its closing check (no page errors) once per part.
#   usage: python tools/ci-tests.py [--dist app/dist] [--only polish1,a11y] [--workers 3]   (--workers 1: one after another, as before)
# On GitHub Actions (GITHUB_ACTIONS set) each failing harness also prints one ::error:: annotation with its first FAIL line, and a
# results table is added to the run's summary page ($GITHUB_STEP_SUMMARY).
# Why these: they cover the round's own changes and the app's most used paths (sign-in and its states, the shell, the rail and its
# reachability per role, Nova's clearance, forms and the date field, tables and the phone filters, the accessibility scan), they need no
# old-site tree or frozen baseline, they use a fixed clock and fresh storage, and together they finish in a few minutes.
import argparse, concurrent.futures as cf, os, re, subprocess, sys, threading, time
from infra import infra   # POLISH-2 (D): a harness whose browser or page never came up runs once more; a failed check never does

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REACT = os.path.join(ROOT, "tests", "live", "react")
SET = [  # harness, ONLY letters ("" = its own default); longest first, so the lanes end together. e1's G builds the demo-off app
    ("e1.mjs", "LNFRDP"),
    ("e1.mjs", "MATKEWXGB"),
    ("polish1.mjs", "NRIDAU"),
    ("polish1.mjs", "J"),
    ("polish1.mjs", "CESTBFHKLP"),
    ("a11y.mjs", ""),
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

def summary(rows, total_p, total_f, secs, fails):
    path = os.environ.get("GITHUB_STEP_SUMMARY")
    if not path: return
    with open(path, "a", encoding="utf-8") as f:
        f.write("### CI test set\n\n| harness | passed | failed | seconds |\n|---|---:|---:|---:|\n")
        for h, p, fl, took in rows: f.write(f"| {h} | {p} | {fl} | {took:.0f} |\n")
        f.write(f"| **total** | **{total_p}** | **{total_f}** | **{secs:.0f}** |\n")
        # CI-FIX 2: every failing check in full (up to 4000 characters a line), a block per harness; the ::error annotation is cut short
        for name, lines in fails:
            f.write(f"\n#### {name}\n\n~~~~text\n" + "\n".join(x[:4000].replace("~~~~", "~ ~ ~ ~") for x in lines) + "\n~~~~\n")

def main():
    actions = bool(os.environ.get("GITHUB_ACTIONS"))
    rows = []
    ap = argparse.ArgumentParser()
    ap.add_argument("--dist", default=os.path.join(ROOT, "app", "dist"))
    ap.add_argument("--only", default="")
    ap.add_argument("--workers", type=int, default=3)
    a = ap.parse_args()
    want = [x for x in a.only.split(",") if x]
    jobs = [(h, o) for h, o in SET if not want or h.replace(".mjs", "") in want]
    out = os.path.join(ROOT, "tests", ".out", "ci")
    os.makedirs(out, exist_ok=True)
    total_p = total_f = 0
    bad, fails = [], []
    t_all = time.time()
    lock = threading.Lock()
    names = [h for h, _ in jobs]
    def one(job):
        nonlocal total_p, total_f
        i, (h, only) = job
        env = dict(os.environ, PORT=str(9940 + 2 * i))   # two ports each: e1 serves a second build
        if only: env["ONLY"] = only
        t0 = time.time()
        part = f"-{only}" if names.count(h) > 1 else ""
        name = h.replace(".mjs", "") + part
        shots = os.path.join(out, name)
        r = subprocess.run(["node", os.path.join(REACT, h), a.dist, ROOT, shots], cwd=ROOT, env=env, capture_output=True, text=True, encoding="utf-8", errors="replace")
        text = (r.stdout or "") + (r.stderr or "")
        if r.returncode and infra(text):
            print(f"  {name:<18} run again after an infrastructure timeout", flush=True)
            r = subprocess.run(["node", os.path.join(REACT, h), a.dist, ROOT, shots], cwd=ROOT, env=env, capture_output=True, text=True, encoding="utf-8", errors="replace")
            text = (r.stdout or "") + (r.stderr or "")
        with open(os.path.join(out, name + ".txt"), "w", encoding="utf-8") as f: f.write(text)
        m = COUNT2.findall(text) or COUNT.findall(text)
        p, fl = (int(m[-1][0]), int(m[-1][1])) if m else (0, 1)
        if r.returncode and not fl: fl = 1   # a crash counts as a failure
        took = time.time() - t0
        with lock:
            total_p += p; total_f += fl
            print(f"  {name:<18} {p:>4} passed, {fl} failed  ({took:.0f} s)", flush=True)
            rows.append((name, p, fl, took))
            if fl and actions: print(f"::error title={name}::{escaped(first_failure(text, r.returncode))}", flush=True)
            if fl:
                bad.append(name)
                lines = [re.sub(r"\x1b\[[0-9;]*m", "", x).rstrip() for x in text.splitlines()]
                crash = [x for x in lines if x.strip()][-15:]   # no FAIL line: it stopped by itself; the end of its output
                fails.append((name, [x for x in lines if x.startswith("FAIL")] or crash or [f"no output (exit {r.returncode})"]))
                for line in text.splitlines():
                    if line.startswith("FAIL"): print("    " + line[:300], flush=True)
    with cf.ThreadPoolExecutor(max(1, a.workers)) as ex:
        list(ex.map(one, enumerate(jobs)))
    print(f"\nCI set: {total_p} passed, {total_f} failed in {time.time() - t_all:.0f} s{'  (failed: ' + ', '.join(bad) + ')' if bad else ''}")
    summary(rows, total_p, total_f, time.time() - t_all, sorted(fails))
    sys.exit(1 if total_f else 0)

if __name__ == "__main__":
    main()
