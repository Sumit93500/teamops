# Type-checks the data layer (assets/js/data, config, core) with TypeScript, reading the JSDoc types (assets/js/data/types.js); nothing is built.
# POLISH-2 (step C). A ratchet: the errors that were there on day one are listed in tests/typecheck-baseline.json, one entry per file, code and
# message with how many times it occurs (no line numbers, so moving code is not an error). A NEW error fails; a fixed one is reported.
#   usage: python tools/typecheck.py            the check (GitHub Actions runs it after the build); exit 1 on a new error
#          python tools/typecheck.py --update   writes the baseline again after errors were fixed; it refuses to add errors
#          python tools/typecheck.py --all      prints every error, known ones too
# To lower the baseline: fix or annotate some errors in one file, run it with --update, commit the file and the baseline together.
# TypeScript is in tests/ (tests/package.json, pinned); the options are tests/tsconfig.check.json (strict is off for now).
import collections, json, os, re, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TESTS = os.path.join(ROOT, "tests")
TSC = os.path.join(TESTS, "node_modules", "typescript", "bin", "tsc")
BASE = os.path.join(TESTS, "typecheck-baseline.json")
# Also (POLISH-2 H): the React app is read once for names that do not exist (a leftover after a rename throws only when that line runs, and the build
# does not notice). No baseline: none is allowed.
NAMES = {"TS2304", "TS2552", "TS2305", "TS2300", "TS2451", "TS2614", "TS2724"}
GIVEN = {"__APP_BUILD__"}   # put in by the build (app/vite.config.js)
LINE = re.compile(r"^(?:\.\./)*(\S+?)\((\d+),\d+\): error (TS\d+): (.*)$")

def names():
    r = subprocess.run(["node", TSC, "-p", "tsconfig.names.json", "--pretty", "false"], cwd=TESTS, capture_output=True, text=True, encoding="utf-8")
    bad = [m for m in map(LINE.match, r.stdout.splitlines()) if m and m[3] in NAMES and not any(g in m[4] for g in GIVEN)]
    if r.returncode and not LINE.search(r.stdout.split("\n")[0] or ""):
        sys.exit("typecheck: TypeScript itself failed on the app\n" + r.stdout[-500:] + r.stderr[-500:])
    for m in bad:
        print(f"{m[1]}:{m[2]} {m[3]} {m[4]}")
        if os.environ.get("GITHUB_ACTIONS"):
            print(f"::error file={m[1]},line={m[2]},title=A name that does not exist::{m[3]} {m[4][:200]}")
    print(f"typecheck: app/src, {len(bad)} name(s) that do not exist")
    return len(bad)

def main():
    if not os.path.exists(TSC):
        sys.exit("TypeScript is not installed: run npm install in tests/")
    r = subprocess.run(["node", TSC, "-p", "tsconfig.check.json", "--pretty", "false"], cwd=TESTS, capture_output=True, text=True, encoding="utf-8")
    found, where, other = collections.Counter(), collections.defaultdict(list), []
    for l in r.stdout.splitlines():
        m = LINE.match(l)
        if m:
            k = f"{m[1]} {m[3]} {m[4][:160]}"
            found[k] += 1
            where[k].append(l)
        elif l.startswith("error"):
            other.append(l)
    if other or (r.returncode and not found):   # a broken configuration must not look like a clean run
        sys.exit("typecheck: TypeScript itself failed\n" + "\n".join(other or [r.stdout[-500:] + r.stderr[-500:]]))
    base = collections.Counter(json.load(open(BASE, encoding="utf-8"))["errors"]) if os.path.exists(BASE) else None
    new = {k: n - (base or {}).get(k, 0) for k, n in found.items() if n > (base or {}).get(k, 0)}
    gone = sum(max(0, n - found.get(k, 0)) for k, n in (base or {}).items())
    if "--all" in sys.argv:
        print(r.stdout)
    if "--update" in sys.argv:
        if base is not None and new:
            sys.exit(f"typecheck: not updated, {sum(new.values())} new error(s): fix them first\n" + "\n".join(l for k in new for l in where[k]))
        json.dump({"about": "Known type errors: tools/typecheck.py", "total": sum(found.values()), "errors": dict(sorted(found.items()))}, open(BASE, "w", encoding="utf-8", newline="\n"), indent=1, ensure_ascii=False)
        print(f"typecheck: baseline written, {sum(found.values())} known errors")
        return
    for k in new:
        for l in where[k]:
            print(l)
            if os.environ.get("GITHUB_ACTIONS"):
                m = LINE.match(l)
                print(f"::error file={m[1]},line={m[2]},title=New type error::{m[3]} {m[4][:200]}")
    print(f"typecheck: {sum(found.values())} errors, {sum((base or {}).values())} known, {sum(new.values())} new, {gone} fixed" + (" (python tools/typecheck.py --update lowers the baseline)" if gone and not new else ""))
    sys.exit(1 if names() + len(new) else 0)

if __name__ == "__main__":
    main()
