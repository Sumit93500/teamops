# POLISH-2 (A1): writes docs/static-retirement-audit.md, one row per static page (pages/**/*.html): its React route, how the route
# covers it, the tests that still read it, and whether it may be retired now.
#   usage: python tools/static-audit.py [--map <the traced gate's map.json>]
# The live suites' reads come from the gate's traced map (which files each suite opened, not a guess by name); without the map the column
# says so. The React harnesses open the old pages as their parity reference, found by the page's name in the harness's text.
import argparse, json, os, re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MAP = os.path.join(os.path.dirname(ROOT), "tools", "speed", "gate", "map.json")
FROZEN = "payroll/"   # the payroll pages' suites are frozen until the payroll test of 8 January 2027
# a route that isn't the page's own React page: what it does instead (app/src/router.jsx, shell/placeholders.js)
SPECIAL = {
    "attendance/mark-attendance.html": "redirect to the person's home (CI1), where Check in is",
    "recruitment/candidates.html": "redirect to Recruitment's Candidates tab (RC1)",
}

def read(*p):
    with open(os.path.join(ROOT, *p), encoding="utf-8") as f: return f.read()

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--map", default=MAP)
    a = ap.parse_args()
    pages = sorted(os.path.relpath(os.path.join(d, f), os.path.join(ROOT, "pages")).replace("\\", "/")
                   for d, _, fs in os.walk(os.path.join(ROOT, "pages")) for f in fs if f.endswith(".html"))
    router, routes = read("app", "src", "router.jsx"), read("app", "src", "routes.js")
    conf = read("assets", "js", "config", "routes.js")
    placeholders = set(re.findall(r'"([a-z-]+/[a-z0-9-]+\.html)"', read("app", "src", "shell", "placeholders.js").split("PLACEHOLDER_PAGES")[1].split("]")[0]))
    public = set(re.findall(r'"([a-z-]+/[a-z0-9-]+\.html)"', routes.split("PUBLIC_PAGES = [")[1].split("]")[0]))
    routed = set(re.findall(r'^\s*"([a-z-]+/[a-z0-9-]+\.html)":', conf, re.M))
    ported = set(re.findall(r'^\s*"([a-z-]+/[a-z0-9-]+\.html)":', router, re.M))
    const = {v: k for k, v in re.findall(r'export const (\w+) = "([a-z-]+/[a-z0-9-]+\.html)"', routes)}
    suites = json.load(open(a.map, encoding="utf-8"))["suites"] if os.path.exists(a.map) else None
    reads = {}
    for s, v in (suites or {}).items():
        for f in v["files"]:
            m = re.search(r"pages/([a-z-]+/[a-z0-9-]+\.html)$", f.replace("\\", "/"))
            if m and not f.startswith("S/"): reads.setdefault(m[1], set()).add(s[:-4])
    rdir = os.path.join(ROOT, "tests", "live", "react")
    harness = {f[:-4]: open(os.path.join(rdir, f), encoding="utf-8").read() for f in sorted(os.listdir(rdir)) if f.endswith(".mjs")}
    rows, covered = [], 0
    for p in pages:
        html = read("pages", *p.split("/"))
        scripts = re.findall(r'src="[./]*assets/js/(pages/[a-z0-9-]+\.js)"', html)
        if p in SPECIAL: route = SPECIAL[p]; full = "yes (redirect)"
        elif p in placeholders: route = "the neutral Rebuilding page (F2)"; full = "yes (the old page is only a sample)"
        elif p in public: route = "yes"; full = "yes"
        elif p in ported or p in const: route = "yes"; full = "yes"
        else: route = "NO"; full = "NO"
        if p not in public and p not in routed: full += "; not in config/routes.js"
        covered += route != "NO"
        s = sorted(reads.get(p, []))
        h = [n for n, t in harness.items() if p in t]
        why = ["live site"] + (["frozen payroll suites"] if p.startswith(FROZEN) else []) + ([f"{len(s)} suites"] if s else []) + ["build titles"]
        rows.append((p, ", ".join(scripts) or "-", route, full, s, h, "keep: " + ", ".join(why)))
    every = sorted({x for r in rows for x in r[4]})
    out = ["# Static pages: the retirement audit (POLISH-2, step A1)", "",
        "Written by `python tools/static-audit.py`; run it again after any change to the pages, the router or the traced map.", "",
        "## Result", "",
        f"- **{len(pages)} static pages; {covered} have a React route on the same URL.** None is without one.",
        "- **None may be moved yet.** Every page is held by at least the first reason below:",
        "  1. **The live site is still these files.** Render publishes the repo root ([deploy.md](deploy.md)); checked 2026-12-31, the live sign-in",
        "     page is `pages/auth/login.html` with `assets/js/pages/login.js`. A push to main without `pages/` takes the live site down.",
        "     The ruling of 2026-11-11 (DECISIONS.md) sets the order: cut over, tag `static-final`, remove `pages/` a week later.",
        "  2. **The React build reads every page.** `app/vite.config.js` (`virtual:page-meta`) takes each page's title, breadcrumb and shell flag from",
        "     its HTML at build time.",
        f"  3. **{len(every)} live suites open them** (traced), among them the payroll suites, frozen until the payroll test of 8 January; the React",
        "     parity harnesses open them as the old site they compare with.",
        "- **The 4 exempt routes** ([redesign-coverage.md](redesign-coverage.md)): `/` and `/gallery` have no page under `pages/` (the root `index.html` is the live",
        "  site's entry); `attendance/mark-attendance.html` and `recruitment/candidates.html` are redirects in the app. None needs its static page once",
        "  the app is live.", "",
        "## What to do, in order, to retire them", "",
        "1. Cut over the Render service to `app/` ([cutover-checklist.md](cutover-checklist.md), [deploy.md](deploy.md)); tag `static-final`.",
        "2. Write the page titles the build reads into a file in `app/` (one JSON made from today's pages), so the build no longer reads `pages/`.",
        "3. After the payroll test, port the store checks that only run through a static page, then move the page suites.",
        "4. Move `pages/`, `assets/js/pages/` and the static-only `assets/js/ui` files to `_retired/`, run everything, then delete.", "",
        "## Page by page", "", "Live suites are named up to six; the count is the full number (the traced run of 2026-12-29, 3961717).",
        "**covered** means the app serves the same URL with a built page, a redirect or the agreed neutral page. Text, behaviour and role access were",
        "compared page by page by the parity harnesses in the rounds that ported them (docs/react-app.md); this audit did not compare features again.", "",
        "| page | script | React route | covered | live suites that open it | React harnesses that name it | now |", "|---|---|---|---|---|---|---|"]
    for p, sc, r, f, s, h, k in rows:
        st = "map not found" if suites is None else (f"{len(s)}: {', '.join(s[:6])}{' ...' if len(s) > 6 else ''}" if s else "0")
        out.append(f"| `{p}` | {sc} | {r} | {f} | {st} | {len(h)} | {k} |")
    # the shared UI files
    src = "".join(open(os.path.join(d, f), encoding="utf-8").read() for d, _, fs in os.walk(os.path.join(ROOT, "app", "src")) for f in fs if f.endswith((".js", ".jsx")))
    data = {f: read("assets", "js", d, f) for d in ("data", "core", "config") for f in os.listdir(os.path.join(ROOT, "assets", "js", d)) if f.endswith(".js")}
    used = set(re.findall(r'''from ["'][^"']*assets/js/ui/([a-z0-9-]+\.js)''', src))
    used |= {m for t in data.values() for m in re.findall(r'''from ["']\.\./ui/([a-z0-9-]+\.js)''', t)}
    ui = sorted(os.listdir(os.path.join(ROOT, "assets", "js", "ui")))
    todo = list(used)
    while todo:   # what those import in turn
        for m in re.findall(r'''from ["']\./([a-z0-9-]+\.js)''', read("assets", "js", "ui", todo.pop())):
            if m not in used: used.add(m); todo.append(m)
    out += ["", "## assets/js/ui", "", f"- **Shared with the React app or the data layer (keep after the cutover too), {len(used)}:** " + ", ".join(f"`{x}`" for x in sorted(used)) + ".",
        f"- **Static pages only (goes with them), {len(ui) - len(used)}:** " + ", ".join(f"`{x}`" for x in ui if x not in used) + ".",
        "- `assets/js/pages/` (every file) and `assets/js/app.js`: static pages only; nothing in `app/src` or the data layer imports them.",
        "- `assets/css/`: `app/src/main.jsx` imports `style.css`, so it stays.", ""]
    path = os.path.join(ROOT, "docs", "static-retirement-audit.md")
    with open(path, "w", encoding="utf-8", newline="\r\n") as f: f.write("\n".join(out))
    print(f"{len(pages)} pages, {covered} with a route, {len(every)} live suites open them; no route: {[r[0] for r in rows if r[2] == 'NO']}; ui shared {len(used)} of {len(ui)}")

if __name__ == "__main__":
    main()
