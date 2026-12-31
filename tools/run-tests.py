# Runs the live suites (tests/live) on this repo and prints passed / failed (total) per area. tests/run.cmd and tests/run.sh call it.
#
# What it does:
#   1. builds the run folder tests/.suites (git-ignored): the archive tests/archive/old-suites.tar.gz unpacked (the frozen baselines
#      the suites compare against; repeats are hard links), the live suites copied over it (__REPO__ in them becomes this checkout's
#      path), and assets/js copied to .suites/js (the suites read the code under test from there, as in the round folders);
#   2. makes sure tests/node_modules is complete (jsdom for the suites, playwright-core for the React harnesses) through tools/modules_guard.py:
#      a complete folder is left alone, a missing or half-written one is installed in a temporary folder and moved in (CV1c);
#   3. takes the jobs from tests/live/run-suites.ps1, the runner the rounds used (a suite name, its arguments, and the time zones:
#      the suites in its time-zone loop run in Asia/Kolkata, UTC and America/Los_Angeles); only the live suites' jobs run;
#   4. runs them N at a time (default 9, the rounds' 3 shards x 3 zones), longest first, each output to tests/.out/<job>.txt;
#   5. with --react (or REACT=1): makes sure app/node_modules is complete the same way, builds app/ and runs the React harnesses in tests/live/react against it, the repo root being the
#      old site they compare with (needs Playwright's bundled Chromium, never system Edge). POLISH-2 (D): side by side, --lanes at a time (default 6):
#      two harnesses that name the same port never run together; one that reads PORT gets its own pair; the longest first; a harness split into
#      parts (its own sections, REACT below) is counted as one. A harness is run once more only when it fell over an infrastructure timeout (the
#      browser, the page load or the port, never a check that failed: tools/infra.py), and the run says so;
#   6. prints passed / failed (total) per area (tests/suites.csv) and writes tests/.out/summary.csv; exits 1 on any failure.
# usage: python tools/run-tests.py [--zones Asia/Kolkata,UTC,America/Los_Angeles] [--workers 9] [--react | --react-only] [--lanes 6] [--only s1,s2] [--harness h1,h2]
import argparse, concurrent.futures as cf, csv, json, os, re, shutil, subprocess, sys, tarfile, threading, time
from infra import INFRA, infra   # POLISH-2 (D): which stopped harness may be run once more
import modules_guard   # CV1c: never `npm ci` in place (it deletes node_modules first; a stopped run left app/node_modules empty)

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TESTS = os.path.join(ROOT, "tests")
RUN, OUT = os.path.join(TESTS, ".suites"), os.path.join(TESTS, ".out")
ZONES = ["Asia/Kolkata", "UTC", "America/Los_Angeles"]
COUNT = re.compile(r"(\d+) passed, (\d+) failed")
REACT = [  # harness, ONLY letters (the harness's own default when empty; "AB|CD": two parts)
    ("smoke.mjs", ""), ("gallery.mjs", ""), ("shell.mjs", "DRQTNFPBAS"), ("dash.mjs", "AEZHFYMS"), ("att.mjs", "X"), ("leave.mjs", ""),
    ("pay.mjs", "SQPX"), ("pay4.mjs", ""), ("leave4.mjs", ""), ("p5.mjs", ""), ("fin.mjs", ""), ("req.mjs", "IKMCPX"), ("access.mjs", ""), ("rest.mjs", ""), ("design.mjs", ""), ("charts.mjs", ""), ("users.mjs", ""), ("locs.mjs", ""), ("att3.mjs", ""), ("side.mjs", "DTARK|LCMWE"), ("prefs.mjs", ""), ("f1.mjs", ""), ("e1.mjs", ""), ("sh1.mjs", ""), ("f2.mjs", ""), ("cv1.mjs", ""), ("cv1c.mjs", ""), ("fs1.mjs", ""), ("as2.mjs", ""), ("it2.mjs", ""), ("i1.mjs", ""), ("td1.mjs", ""), ("i2.mjs", ""), ("sd1.mjs", ""), ("nova.mjs", ""), ("sd2.mjs", ""), ("at1.mjs", ""), ("qf1.mjs", ""), ("ci1.mjs", ""), ("ci2.mjs", ""), ("mg1.mjs", ""), ("ci3.mjs", ""), ("te1.mjs", ""), ("ch1.mjs", ""), ("fx1.mjs", ""), ("rs1.mjs", ""), ("cd1.mjs", ""), ("ox1.mjs", ""), ("hd1.mjs", ""), ("pm1.mjs", ""), ("pm2.mjs", ""), ("en1.mjs", ""), ("ad1.mjs", ""), ("ad2.mjs", ""), ("rc1.mjs", ""), ("py1.mjs", ""), ("py2.mjs", ""), ("md1.mjs", ""), ("rt2.mjs", ""), ("back.mjs", ""), ("status.mjs", ""), ("ft1.mjs", ""), ("rt3.mjs", ""), ("pl1.mjs", ""), ("rt4a.mjs", ""), ("rt4b.mjs", ""), ("roundb.mjs", ""), ("ch2.mjs", ""), ("banner3.mjs", ""), ("tabs2.mjs", ""), ("zorder.mjs", ""), ("nv2.mjs", ""), ("festivals.mjs", ""), ("clip2.mjs", ""), ("tl1.mjs", ""), ("tl2.mjs", ""), ("finr.mjs", ""), ("qafix.mjs", ""), ("qafix2.mjs", ""), ("rd1.mjs", ""), ("rd2.mjs", ""), ("rd2d.mjs", ""), ("rd2fix.mjs", ""), ("polish1.mjs", ""), ("a11y.mjs", ""),
]
# Left out on purpose: att Y (my attendance's earlier months) and pay R, V (payroll run, payslip view). Rounds 9b, 11 and 13c gave
# those months "No data in this range.", which the old site doesn't have, so they match only a reference tree with the new wording
# (the round folders' rertree), not this repo's old pages. Against the old pages they fail by design (5 and 14 checks).

def jobs_from_runner(live):
    """(name, [args], tz or None) for each Run line of run-suites.ps1 whose suite is live."""
    lines = open(os.path.join(TESTS, "live", "run-suites.ps1"), encoding="utf-8-sig").read().splitlines()
    tokens = lambda s: [x[0] or ("$" + x[1]) for x in re.findall(r'"([^"]+)"|\$(\w+)', s)]
    out, loop = [], False
    for l in lines:
        if l.startswith("foreach ($tz in "):
            loop = True
            continue
        # foreach ($r in "admin", "fin") { Run "user-profile-$r" @("user-profile.mjs", $r) }: one job per value
        m = re.match(r'\s*foreach \(\$(\w+) in ([^)]+)\) \{ Run "([^"]+)" @\(([^)]*)\) \}', l)
        if m:
            var = "$" + m[1]
            for r in re.findall(r'"([^"]+)"', m[2]):
                out.append((m[3].replace(var, r), [r if a == var else a for a in tokens(m[4])], None))
            continue
        m = re.search(r'\bRun "([^"]+)" @\(([^)]*)\)', l)
        if not m:
            continue
        args = tokens(m[2])
        if loop:
            for tz in ZONES:
                out.append((m[1].replace("$t", tz.replace("/", "-")), args, tz))
        else:
            out.append((m[1], args, None))
    return [j for j in out if j[1][0] in live]

def need_modules(folder):
    try:
        modules_guard.ensure(folder)
    except RuntimeError as e:
        print(f"ERROR: {e}", flush=True)
        sys.exit(1)

def prepare(fresh):
    stamp = os.path.join(RUN, ".archive-stamp")
    arch = os.path.join(TESTS, "archive", "old-suites.tar.gz")
    want = str(os.path.getmtime(arch)) + str(os.path.getsize(arch))
    if fresh or not os.path.exists(stamp) or open(stamp).read() != want:
        shutil.rmtree(RUN, ignore_errors=True)
        os.makedirs(RUN)
        with tarfile.open(arch) as t:
            t.extractall(RUN, filter="tar")
        open(stamp, "w").write(want)
    # The copies in tests/live say __REPO__ where the round folders' suites had this machine's repo path (five suites read
    # the real pages; a few name a default pages folder): it becomes this checkout's path, so they read the repo under test.
    repo = ROOT.replace("\\", "/").encode()
    for f in os.listdir(os.path.join(TESTS, "live")):
        p = os.path.join(TESTS, "live", f)
        if os.path.isfile(p):
            open(os.path.join(RUN, f), "wb").write(open(p, "rb").read().replace(b"__REPO__", repo))
    open(os.path.join(RUN, "package.json"), "w").write('{"type":"module"}')
    shutil.rmtree(os.path.join(RUN, "js"), ignore_errors=True)
    shutil.copytree(os.path.join(ROOT, "assets", "js"), os.path.join(RUN, "js"))
    need_modules(TESTS)

def run_job(job):
    name, args, tz = job
    env = dict(os.environ)
    env.pop("TZ", None)
    if tz:
        env["TZ"] = tz
    cmd = ["node"] + [os.path.join(ROOT, "pages") if a == "$Pages" else a for a in args]
    t0 = time.time()
    r = subprocess.run(cmd, cwd=RUN, env=env, capture_output=True, text=True, encoding="utf-8", errors="replace")
    text = r.stdout + r.stderr
    open(os.path.join(OUT, name + ".txt"), "w", encoding="utf-8").write(text)
    p = sum(int(m[0]) for m in COUNT.findall(text))
    f = sum(int(m[1]) for m in COUNT.findall(text))
    if r.returncode and not f:
        f = 1   # a crash: no total, so it counts as a failure (summ.py's lesson)
    return name, args[0], p, f, time.time() - t0, r.returncode

class Lanes:
    """Runs the jobs `lanes` at a time. A job starts when none of its ports (or a shared build folder) is in use, so no lane sits waiting for one."""
    def __init__(self, dist, lanes):
        self.dist, self.lanes, self.cv, self.busy, self.pairs = dist, lanes, threading.Condition(), set(), list(range(9940, 9958, 2))

    def needs(self, h):
        t = open(os.path.join(TESTS, "live", "react", h), encoding="utf-8").read()
        fixed = set(re.findall(r'(?<![\d.])99\d\d(?![\d.])', "\n".join(l for l in t.splitlines() if "127.0.0.1" in l or "spa-serve" in l or "PORT" in l)))
        if "spa-serve" in t: fixed |= set(re.findall(r'"(99\d\d)"', t))
        return (None if "process.env.PORT" in t else fixed) , ({"build"} if "vite" in t and "build" in t else set())

    def run(self, jobs):
        """jobs: [(name, harness, only, seconds it took last time)] -> {name: (passed, failed, seconds, exit, text)}"""
        left, out = sorted(jobs, key=lambda j: -j[3]), {}
        need = {j[1]: self.needs(j[1]) for j in jobs}
        def lane():
            while True:
                with self.cv:
                    while True:
                        if not left: return
                        pick = pair = None
                        for j in left:
                            ports, more = need[j[1]]
                            if ports is None:
                                pair = next((p for p in self.pairs if str(p) not in self.busy and str(p + 1) not in self.busy), None)
                                if pair is None: continue
                                held = {str(pair), str(pair + 1)} | more
                            else: held = ports | more
                            if not held & self.busy: pick = j; break
                        if pick: break
                        self.cv.wait()
                    left.remove(pick); self.busy |= held
                try: out[pick[0]] = self.one(pick, None if need[pick[1]][0] is not None else pair)
                finally:
                    with self.cv: self.busy -= held; self.cv.notify_all()
        ts = [threading.Thread(target=lane) for _ in range(self.lanes)]
        for t in ts: t.start()
        for t in ts: t.join()
        return out

    def one(self, job, port):
        name, h, only, _ = job
        env = dict(os.environ)
        env.pop("TZ", None)
        if only: env["ONLY"] = only
        if port: env["PORT"] = str(port)
        shots = os.path.join(OUT, "react-shots", name)
        args = [self.dist, ROOT] if h == "smoke.mjs" else [self.dist, shots] if h in ("gallery.mjs", "design.mjs", "charts.mjs") else [self.dist, ROOT, shots]
        t0, again = time.time(), ""
        for go in (1, 2):
            r = subprocess.run(["node", os.path.join(TESTS, "live", "react", h), *args], cwd=os.path.join(TESTS, "live", "react"), env=env,
                               capture_output=True, text=True, encoding="utf-8", errors="replace")
            text = r.stdout + r.stderr
            if go == 1 and r.returncode and infra(text):
                again = "run again after an infrastructure timeout: " + next((l.strip() for l in text.splitlines()[::-1] if INFRA.search(l)), "")[:160]
                open(os.path.join(OUT, f"react-{name}.first.txt"), "w", encoding="utf-8").write(text)
                continue
            break
        m = re.findall(r"passed (\d+), failed (\d+)", text)
        p, f = (int(m[-1][0]), int(m[-1][1])) if m else (0, 1)
        if r.returncode and not f: f = 1   # a crash after its total
        open(os.path.join(OUT, f"react-{name}.txt"), "w", encoding="utf-8").write(text)
        first = next((l for l in text.splitlines() if l.startswith("FAIL")), "") if f else ""
        print(f"  react {name:16} {p} passed, {f} failed ({time.time() - t0:.0f} s){'  ' + again if again else ''}{chr(10) + '      ' + first[:220] if first else ''}", flush=True)
        return p, f, time.time() - t0, r.returncode, (again + "\n" if again else "") + text

def run_react(lanes, want):
    """The React harnesses, side by side, against app/dist and the repo root."""
    shutil.rmtree(os.path.join(ROOT, "app", "dist"), ignore_errors=True)
    need_modules(os.path.join(ROOT, "app"))
    subprocess.run("npm run build", cwd=os.path.join(ROOT, "app"), shell=True, check=True, capture_output=True)
    if not modules_guard.complete(os.path.join(ROOT, "app")):
        print("ERROR: app/node_modules is not complete after the build", flush=True)
        sys.exit(1)
    dist, results = os.path.join(ROOT, "app", "dist"), []
    tfile = os.path.join(TESTS, "live", "timings.json")
    took = json.load(open(tfile)) if os.path.exists(tfile) else {}
    jobs, parts = [], {}
    for h, only in REACT:
        n = h[:-4]
        if want and n not in want: continue
        split = only.split("|")
        parts[n] = [n if len(split) == 1 else f"{n}-{o}" for o in split]
        jobs += [(name, h, o, took.get(f"react-{name}", 120.0)) for name, o in zip(parts[n], split)]
    done = Lanes(dist, lanes).run(jobs)
    for n, names in parts.items():
        rs = [done[x] for x in names]
        open(os.path.join(OUT, f"react-{n}.txt"), "w", encoding="utf-8").write("\n".join(r[4] for r in rs))
        results.append((f"react-{n}", n + ".mjs", sum(r[0] for r in rs), sum(r[1] for r in rs), sum(r[2] for r in rs), max(abs(r[3]) for r in rs)))
    json.dump({x: round(r[2], 1) for x, r in done.items()}, open(os.path.join(OUT, "react-times.json"), "w"), indent=0)
    return results

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--zones", default=",".join(ZONES))
    ap.add_argument("--workers", type=int, default=9)
    ap.add_argument("--react", action="store_true", default=os.environ.get("REACT") == "1")
    ap.add_argument("--only", default="")
    ap.add_argument("--fresh", action="store_true", help="unpack the archive again")
    ap.add_argument("--react-only", action="store_true", help="only the React harnesses")
    ap.add_argument("--lanes", type=int, default=6, help="React harnesses at a time")
    ap.add_argument("--harness", default="", help="only these React harnesses")
    a = ap.parse_args()
    if a.react_only:
        a.react, a.only = True, "-"
    zones = a.zones.split(",")
    live = {f for f in os.listdir(os.path.join(TESTS, "live")) if f.endswith(".mjs")}
    if a.only:
        live &= {s if s.endswith(".mjs") else s + ".mjs" for s in a.only.split(",")}
    t0 = time.time()
    prepare(a.fresh)
    if not a.react_only:   # a React-only run keeps the suites' outputs beside its own
        shutil.rmtree(OUT, ignore_errors=True)
    os.makedirs(OUT, exist_ok=True)
    jobs = [j for j in jobs_from_runner(live) if j[2] is None or j[2] in zones]
    timing = {}
    tfile = os.path.join(TESTS, "live", "timings.json")
    if os.path.exists(tfile):
        timing = json.load(open(tfile))
    jobs.sort(key=lambda j: -timing.get(j[0], 8.0))
    print(f"{len(jobs)} suite runs ({len(live)} live suites; zones {', '.join(zones)}), {a.workers} at a time", flush=True)
    with cf.ThreadPoolExecutor(a.workers) as ex:
        results = list(ex.map(run_job, jobs))
    if a.react:
        t1 = time.time()
        results += run_react(a.lanes, {h.replace(".mjs", "") for h in a.harness.split(",") if h})
        print(f"  react: {time.time() - t1:.0f} s, {a.lanes} at a time", flush=True)
    area = {}
    sfile = os.path.join(TESTS, "suites.csv")
    if os.path.exists(sfile):
        area = {r["suite"]: r["area"] for r in csv.DictReader(open(sfile, encoding="utf-8"))}
    by = {}
    for name, suite, p, f, sec, rc in results:
        # the React harnesses are their own area (shell, dash and leave share a name with old suites)
        k = "react" if name.startswith("react-") else area.get(suite.replace(".mjs", ""), "other")
        b = by.setdefault(k, [0, 0, 0])
        b[0] += p; b[1] += f; b[2] += 1
    with open(os.path.join(OUT, "summary.csv"), "w", newline="", encoding="utf-8") as fh:
        w = csv.writer(fh)
        w.writerow(["job", "suite", "passed", "failed", "seconds", "exit"])
        for r in sorted(results):
            w.writerow([r[0], r[1], r[2], r[3], f"{r[4]:.1f}", r[5]])
    print(f"\n{'area':12} {'passed':>8} {'failed':>7} {'(total)':>9}  runs")
    tp = tf = 0
    for k in sorted(by):
        p, f, n = by[k]
        tp += p; tf += f
        print(f"{k:12} {p:8,} {f:7,} {'(' + format(p + f, ',') + ')':>9}  {n}")
    print(f"{'ALL':12} {tp:8,} {tf:7,} {'(' + format(tp + tf, ',') + ')':>9}  {len(results)}   {time.time() - t0:.0f} s")
    bad = [r for r in results if r[3]]
    for r in bad[:20]:
        print(f"FAILED: {r[0]} ({r[3]} failed) -> tests/.out/{r[0]}.txt")
    sys.exit(1 if bad else 0)

if __name__ == "__main__":
    main()
