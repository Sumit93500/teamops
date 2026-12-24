# Lists every localStorage (and sessionStorage) key the app uses, and the audit trail's kinds, into docs/data-shapes.md.
#   Keys are found in the code (assets/js and app/src): core/storage.js's save / load / remove calls, createCollection({ key }),
#   localStorage / sessionStorage calls, and "officeos:..." literals. A constant is read from the same file, else from the one file
#   that exports it. A key built at run time (a person's id, a page) is written with <...> in its place. The shape of each seeded key
#   is read by a node probe (tools/data-shapes-probe.mjs) that imports the data modules with an in-memory localStorage and lists
#   what their readers store.
# usage: python tools/data-shapes.py            writes docs/data-shapes.md
#        python tools/data-shapes.py --check    prints the keys the doc doesn't list (check-docs.py runs it); exit 1 if any
import json, os, re, subprocess, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DOC = os.path.join(ROOT, "docs", "data-shapes.md")
PREFIX = "officeos:"

def read(p): return open(p, encoding="utf-8").read()

def files():
    for base in ("assets/js", "app/src"):
        for d, _, fs in os.walk(os.path.join(ROOT, base)):
            for f in sorted(fs):
                if f.endswith((".js", ".jsx")): yield os.path.relpath(os.path.join(d, f), ROOT).replace("\\", "/")

CONST = re.compile(r"(?:export\s+)?(?:const|let)\s+([A-Za-z_$][\w$]*)\s*=\s*([\"'`])((?:(?!\2).){1,80})\2")
MULTI = re.compile(r",\s*([A-Za-z_$][\w$]*)\s*=\s*([\"'`])((?:(?!\2).){1,80})\2")
KEYFN = re.compile(r"(?:(?:const|let|,)\s*([A-Za-z_$][\w$]*)\s*=\s*(?:\([^)]*\)|[A-Za-z_$][\w$]*)\s*=>\s*|function\s+([A-Za-z_$][\w$]*)\s*\([^)]*\)\s*\{\s*return\s+)`([^`]{1,120})`")
STORE_IMPORT = re.compile(r"import\s*\{([^}]*)\}\s*from\s*[\"'][./]*(?:assets/js/)?(?:\.\./)*core/storage(?:\.js)?[\"']")
RAW = re.compile(r"(local|session)Storage\.(?:get|set|remove)Item\(\s*([^,)]+)")
COLL = re.compile(r"createCollection\(\s*\{\s*key:\s*([^,}]+)")
LIT = re.compile(r"[\"'`](officeos:[\w.:${}-]+)[\"'`]")

def scan():
    srcs = {f: read(os.path.join(ROOT, f)) for f in files()}
    local = {f: {**{m[1]: m[3] for m in MULTI.finditer(t)}, **{m[1]: m[3] for m in CONST.finditer(t)}} for f, t in srcs.items()}
    keyfn = {f: {(m[1] or m[2]): m[3] for m in KEYFN.finditer(t)} for f, t in srcs.items()}
    exported_fn = {}
    for f, fns in keyfn.items():
        for n, v in fns.items(): exported_fn.setdefault(n, set()).add(v)
    exported = {}
    for f, t in srcs.items():
        for m in re.finditer(r"export\s+const\s+([A-Za-z_$][\w$]*)\s*=\s*([\"'`])((?:(?!\2).){1,80})\2", t): exported.setdefault(m[1], set()).add(m[3])
    keys, unresolved = {}, []

    def tmpl(s): return re.sub(r"\$\{[^}]*\}", "<id>", s)

    HELPER = re.compile(r"(?:function\s+([A-Za-z_$][\w$]*)\s*\(\s*([A-Za-z_$][\w$]*)|(?:const|let|,)\s*([A-Za-z_$][\w$]*)\s*=\s*\(?\s*([A-Za-z_$][\w$]*)[^)=]*\)?\s*=>)")

    def helper_keys(param, f):
        # load(key) inside a box helper whose first parameter is key: the literals its callers pass (boxOf("x"), store("x"))
        out = []
        for h in HELPER.finditer(srcs[f]):
            name, first = (h[1], h[2]) if h[1] else (h[3], h[4])
            if first != param: continue
            for g, src in srcs.items():
                if g != f and name not in src: continue
                for c in re.finditer(r"(?<![\w$.])" + re.escape(name) + r"\(\s*(?:([\"'`])([\w.:${}-]+)\1|([A-Z_][A-Z0-9_]*)\s*[,)])", src):
                    if c[2]: out.append(tmpl(c[2]))
                    elif c[3] in local[g]: out.append(tmpl(local[g][c[3]]))       # store(CKEY), CKEY a constant there
        return out

    def resolve(arg, f):
        """The keys a storage call's first argument can be (a list; empty when this tool can't read it)."""
        arg = arg.strip()
        m = re.fullmatch(r"([\"'`])(.*)\1", arg)
        if m: return [tmpl(m[2])]
        m = re.fullmatch(r"([A-Za-z_$][\w$]*)", arg)
        if m:
            v = local[f].get(m[1])
            if v is None and len(exported.get(m[1], ())) == 1: v = next(iter(exported[m[1]]))
            if v is not None: return [tmpl(v)]
            out = []
            for c in re.finditer(r"(?:const|let)\s+" + re.escape(m[1]) + r"\s*=\s*([A-Za-z_$][\w$]*\()", srcs[f]):   # const sk = colsKey(...)
                out += resolve(c[1], f)
            return out or helper_keys(m[1], f)
        m = re.fullmatch(r"([A-Za-z_$][\w$]*)\[[^\]]+\]", arg)                                  # KEYS[name]: the map's values
        if m:
            o = re.search(re.escape(m[1]) + r"\s*=\s*\{([^}]*)\}", srcs[f])
            if o: return [tmpl(v) for v in re.findall(r":\s*[\"'`]([\w.:-]+)[\"'`]", o[1])]
        if re.fullmatch(r"[\w$.\[\]]+\.key", arg):                                                # s.key, kind.key: every key: "x" here
            return [tmpl(v) for v in re.findall(r"\bkey:\s*[\"'`]([\w.:-]+)[\"'`]", srcs[f])]
        m = re.match(r"([A-Za-z_$][\w$]*)\(", arg)                                                 # a key function: hiddenKey(userId)
        if m:
            v = keyfn[f].get(m[1])
            if v is None and len(exported_fn.get(m[1], ())) == 1: v = next(iter(exported_fn[m[1]]))
            if v is not None: return [tmpl(v)]
        m = re.fullmatch(r"([A-Za-z_$][\w$]*)\s*\+\s*.+", arg)                                       # PREFIX + id
        if m:
            v = local[f].get(m[1])
            if v is not None: return [tmpl(v) + "<id>"]
        return []

    def add(k, f, how, store="local"):
        if k is None: return
        if k.startswith(PREFIX): k = k[len(PREFIX):]
        elif how not in ("storage.js", "collection") and store == "local": return                       # some other app's key, not ours
        if not k or k.startswith("<"): return
        e = keys.setdefault((store, k), {"files": set(), "how": set()})
        e["files"].add(f); e["how"].add(how)

    for f, t in srcs.items():
        if f == "assets/js/core/storage.js": continue
        im = STORE_IMPORT.search(t)
        if im:
            names = {}
            for part in im[1].split(","):
                part = part.strip()
                if not part: continue
                a = part.split(" as ")
                names[a[-1].strip()] = a[0].strip()
            for alias in names:
                for m in re.finditer(r"(?<![\w$.])" + re.escape(alias) + r"\(\s*([^,)]+)", t):
                    ks = resolve(m[1], f)
                    if not ks: unresolved.append(f"{f}: {alias}({m[1].strip()[:40]})")
                    for k in ks: add(k, f, "storage.js")
        for m in COLL.finditer(t):
            ks = resolve(m[1], f)
            if not ks: unresolved.append(f"{f}: createCollection({m[1].strip()[:40]})")
            for k in ks: add(k, f, "collection")
        for m in RAW.finditer(t):
            store = m[1]
            ks = resolve(m[2], f)
            if not ks: unresolved.append(f"{f}: {store}Storage({m[2].strip()[:40]})"); continue
            for k in ks:
                if store == "session": keys.setdefault(("session", k), {"files": set(), "how": set()})["files"].add(f); keys[("session", k)]["how"].add("raw")
                else: add(k, f, "raw")
        for m in LIT.finditer(t):
            if not m[1].endswith(":"): add(tmpl(m[1]), f, "literal")
        for name, v in local[f].items():                                   # const P = "officeos:"; `${P}prefs:${id}`
            if v == PREFIX:
                for m in re.finditer(r"`\$\{" + re.escape(name) + r"\}([\w.:${}-]+)`", t):
                    if not m[1].endswith(":"): add(PREFIX + tmpl(m[1]), f, "literal")
    return keys, unresolved

def audit_kinds():
    t = read(os.path.join(ROOT, "assets/js/data/audit-trail.js"))
    m = re.search(r"AUDIT_KINDS\s*=\s*\[(.*?)\]", t, re.S)
    return re.findall(r"[\"']([\w-]+)[\"']", m[1]) if m else []

def probe():
    try:
        out = subprocess.run(["node", os.path.join(ROOT, "tools", "data-shapes-probe.mjs"), ROOT], capture_output=True, text=True, timeout=300).stdout
        return json.loads(out.strip().splitlines()[-1])
    except Exception:
        return {}

def write():
    keys, unresolved = scan()
    shapes = probe()
    kinds = audit_kinds()
    nl = "\r\n" if os.path.exists(DOC) and b"\r\n" in open(DOC, "rb").read() else "\n"
    L = ["# Data shapes: every stored key", "",
         "Made by `tools/data-shapes.py` (do not edit by hand; run it again after a change). Every key is stored in the browser's",
         "localStorage under the prefix `officeos:` (a few in sessionStorage, last table). **Existing records are never rewritten:** a",
         "field a newer round adds is simply missing from an older record, and a missing field means \"none\" (no value, off, not set).",
         "`tools/check-docs.py` flags a key in the code that this page doesn't list.", "",
         "How a key is written: **collection** = `createCollection` in `assets/js/data/collection.js` (`{ version, nextNum, records }`, ids",
         "with a prefix); **storage.js** = `save` / `load` in `assets/js/core/storage.js` (one JSON value); **raw** = localStorage",
         "directly (the React app's own preferences). `<id>` stands for a person's id (or a page) the key is made with. The shape column",
         "is what the data layer stores when it is first read (a seed or the defaults). An empty one is stored only on the first change",
         "(until then its seed lives in the module named) or only by a person's action (an export, a filter, a tab, a column choice, a wish):",
         "read its shape in that module.", "",
         "| key | written by | how | shape on first use |", "|---|---|---|---|"]
    for (store, k), e in sorted(keys.items(), key=lambda x: x[0][1]):
        if store != "local": continue
        fs = sorted(e["files"])
        where = ", ".join(f"`{f}`" for f in fs[:3]) + (f" and {len(fs) - 3} more" if len(fs) > 3 else "")
        how = "collection" if "collection" in e["how"] else "storage.js" if "storage.js" in e["how"] else "raw" if "raw" in e["how"] else "literal"
        L.append(f"| {k} | {where} | {how} | {shapes.get(k, '')} |")
    L += ["", "## sessionStorage (this tab only)", "", "| key | written by |", "|---|---|"]
    for (store, k), e in sorted(keys.items(), key=lambda x: x[0][1]):
        if store == "session": L.append(f"| {k} | " + ", ".join(f"`{f}`" for f in sorted(e["files"])) + " |")
    L += ["", "## The audit trail's kinds", "",
          "Each row of the `audit-trail` key is `{ id, at, actorId, userId, kind, detail }`. Its kinds, in `AUDIT_KINDS` order",
          f"(`assets/js/data/audit-trail.js`, {len(kinds)} in all): `nova-action` (Round C) is a change Nova made after the person pressed",
          "Confirm; its detail is the action's name only (open-page, check-in, check-out, apply-leave, add-task, raise-ticket, decide-leave,",
          "mark-read).", "", ", ".join(kinds), ""]
    if unresolved:
        L += ["## Keys made by an expression", "", "These calls build their key at run time from a variable this tool can't read; each one's key",
              "is listed above where the variable's values are constants elsewhere.", ""] + [f"- {u}" for u in sorted(set(unresolved))] + [""]
    open(DOC, "w", encoding="utf-8", newline="").write(nl.join(L))
    print(f"data-shapes: {sum(1 for s, _ in keys if s == 'local')} local keys, {sum(1 for s, _ in keys if s == 'session')} session, "
          f"{len(kinds)} audit kinds, {len(shapes)} shapes read, {len(set(unresolved))} expressions -> docs/data-shapes.md")

def check():
    keys, _ = scan()
    doc = read(DOC) if os.path.exists(DOC) else ""
    listed = set(re.findall(r"^\| ([^|`]+?) \|", doc, re.M))
    missing = sorted(k for (_, k) in keys if k not in listed)
    for k in missing: print(f"data-shapes: the key {k} is not in docs/data-shapes.md (python tools/data-shapes.py)")
    kinds = audit_kinds()
    kmiss = [k for k in kinds if k not in doc]
    for k in kmiss: print(f"data-shapes: the audit kind {k} is not in docs/data-shapes.md (python tools/data-shapes.py)")
    return 1 if missing or kmiss else 0

if __name__ == "__main__":
    sys.exit(check() if "--check" in sys.argv else write() or 0)
