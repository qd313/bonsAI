"""Read-only survey of the bonsAI repo for the refactor plan. Prints compact tables."""
import collections
import os
import re
import subprocess
import sys

ROOT = sys.argv[1]
os.chdir(ROOT)
FILES = subprocess.run(["git", "ls-files"], capture_output=True, text=True).stdout.splitlines()


def read(p):
    try:
        with open(p, "r", encoding="utf-8", errors="replace") as f:
            return f.read()
    except Exception:
        return ""


def is_screen_code(p):
    return p.startswith("src/") and p.endswith((".ts", ".tsx")) and ".test." not in p and not p.startswith("src/test-harness/")


def is_screen_test(p):
    return p.startswith("src/") and p.endswith((".ts", ".tsx")) and (".test." in p or p.startswith("src/test-harness/"))


def is_be_code(p):
    return (p == "main.py" or p.startswith("py_modules/")) and p.endswith(".py")


def is_be_test(p):
    return p.startswith("tests/") and p.endswith(".py")


HIST = re.compile(r"(\bplan \d{2,3}[a-g]?\b|\b20\d\d-\d\d-\d\d\b|\bD\d{2,3}\b|\bP\d{2,3}[A-Z]?-[A-Z0-9-]+|\blane [A-Z]{1,2}\d*\b)", re.I)


def ts_comment_stats(text):
    """Return (total, comment_lines, history_comment_lines) for a TS file. Rough: line and block comments."""
    total = comment = hist = 0
    in_block = False
    for line in text.splitlines():
        total += 1
        s = line.strip()
        is_c = False
        if in_block:
            is_c = True
            if "*/" in s:
                in_block = False
        elif s.startswith("//"):
            is_c = True
        elif s.startswith("/*"):
            is_c = True
            if "*/" not in s:
                in_block = True
        elif s.startswith("{/*"):
            is_c = True
        if is_c:
            comment += 1
            if HIST.search(s):
                hist += 1
    return total, comment, hist


def py_comment_stats(text):
    total = comment = hist = 0
    in_doc = False
    quote = None
    for line in text.splitlines():
        total += 1
        s = line.strip()
        is_c = False
        if in_doc:
            is_c = True
            if quote in s:
                in_doc = False
        elif s.startswith("#"):
            is_c = True
        elif s.startswith(('"""', "'''", 'r"""')):
            is_c = True
            q = '"""' if '"""' in s else "'''"
            if s.count(q) == 1:
                in_doc = True
                quote = q
        if is_c:
            comment += 1
            if HIST.search(s):
                hist += 1
    return total, comment, hist


def section(title):
    print()
    print("=== " + title)


# 1. comment share and history noise
section("1. Explanations and history notes inside code")
for label, pred, fn in (
    ("screen code", is_screen_code, ts_comment_stats),
    ("screen tests", is_screen_test, ts_comment_stats),
    ("back-end code", is_be_code, py_comment_stats),
    ("back-end tests", is_be_test, py_comment_stats),
):
    t = c = h = 0
    n = 0
    worst = []
    for p in FILES:
        if pred(p):
            a, b, d = fn(read(p))
            t += a
            c += b
            h += d
            n += 1
            worst.append((d, p))
    worst.sort(reverse=True)
    print(f"{label:16} files {n:4d}  lines {t:7d}  comment lines {c:6d} ({100*c/max(t,1):.0f}%)  comment lines naming a plan/date/decision/row {h:5d}")
    print("   most history notes: " + "; ".join(f"{p.split('/')[-1]}={d}" for d, p in worst[:6]))

# 2. biggest files by raw lines
section("2. Biggest code files (all lines)")
for label, pred in (("screen code", is_screen_code), ("back-end code", is_be_code), ("screen tests", is_screen_test), ("back-end tests", is_be_test)):
    rows = sorted(((read(p).count("\n"), p) for p in FILES if pred(p)), reverse=True)
    over = [r for r in rows if r[0] > 400]
    over800 = [r for r in rows if r[0] > 800]
    print(f"{label}: {len(rows)} files; over 400 lines: {len(over)}; over 800: {len(over800)}")
    for n, p in rows[:12]:
        print(f"   {n:5d}  {p}")

# 3. tests: repeated set-up
section("3. Screen tests: repeated stand-ins")
mock_decky_ui = mock_decky_api = 0
small = 0
per_dir = collections.Counter()
per_subject = collections.Counter()
for p in FILES:
    if p.startswith("src/") and ".test." in p:
        t = read(p)
        if re.search(r'vi\.mock\(\s*["\']@decky/ui["\']', t):
            mock_decky_ui += 1
        if re.search(r'vi\.mock\(\s*["\']@decky/api["\']', t):
            mock_decky_api += 1
        if t.count("\n") < 60:
            small += 1
        parts = p.split("/")
        per_dir["/".join(parts[:3])] += 1
        base = parts[-1].split(".")[0]
        per_subject[base] += 1
n_tests = sum(1 for p in FILES if p.startswith("src/") and ".test." in p)
print(f"screen test files: {n_tests}; with their own vi.mock('@decky/ui'): {mock_decky_ui}; with vi.mock('@decky/api'): {mock_decky_api}; under 60 lines: {small}")
print("test files per subject (top 15): " + "; ".join(f"{k}={v}" for k, v in per_subject.most_common(15)))
print("subjects with 5 or more test files: " + str(sum(1 for v in per_subject.values() if v >= 5)) + ", holding " + str(sum(v for v in per_subject.values() if v >= 5)) + " files")
print("test files per feature folder (top 12): " + "; ".join(f"{k.replace('src/features/','')}={v}" for k, v in per_dir.most_common(12)))

section("3b. Back-end tests")
be_tests = [p for p in FILES if is_be_test(p)]
print(f"files: {len(be_tests)}; under 60 lines: {sum(1 for p in be_tests if read(p).count(chr(10)) < 60)}")
pref = collections.Counter()
for p in be_tests:
    name = p.split("/")[-1]
    m = re.match(r"test_([a-z0-9]+_[a-z0-9]+)", name)
    pref[m.group(1) if m else name] += 1
print("by two-word prefix (top 15): " + "; ".join(f"{k}={v}" for k, v in pref.most_common(15)))

# 4. docs
section("4. Documents")
doc_groups = collections.OrderedDict()
for p in FILES:
    if p.startswith("docs/") or p in ("AGENTS.md", "CLAUDE.md", "README.md", "CHANGELOG.md"):
        parts = p.split("/")
        g = "/".join(parts[:2]) if len(parts) > 2 else "docs (top level) + root guides"
        d = doc_groups.setdefault(g, [0, 0, 0])
        d[0] += 1
        d[1] += read(p).count("\n") if p.endswith((".md", ".html", ".json", ".tsv", ".txt", ".css", ".js")) else 0
        d[2] += os.path.getsize(p)
for g, d in doc_groups.items():
    print(f"   {g:38} files {d[0]:4d}  lines {d[1]:7d}  KB {d[2]/1024:7.0f}")

section("4b. Plans in docs/planning: status words in the first 15 lines")
for p in sorted(FILES):
    if p.startswith("docs/planning/") and p.endswith(".md") and p.count("/") == 2:
        head = "\n".join(read(p).splitlines()[:15])
        m = re.search(r"\*\*Status:?\*\*:?\s*([^\n]{0,110})", head)
        st = m.group(1) if m else "(no status line)"
        print(f"   {p.split('/')[-1][:52]:52} {read(p).count(chr(10)):5d} lines | {st}")

section("4c. Old model names in living guides and helper files")
pat = re.compile(r"(Fable 5\.1|Fable 5\b(?!\.)|Opus 5\b(?!\.)|Sonnet 5\b(?!\.)|Haiku 4\.5|Opus 4|Sonnet 4)")
for p in FILES:
    if (p.endswith(".md") and (p.count("/") <= 1 and (p.startswith("docs/") or "/" not in p))) or p.startswith(".claude/agents/") or p.startswith("docs/agents/") or p.startswith(".claude/hooks/"):
        hits = pat.findall(read(p))
        if hits:
            c = collections.Counter(hits)
            print(f"   {p}: " + ", ".join(f"{k} x{v}" for k, v in c.items()))

section("4d. Relative links in living documents that point nowhere")
link = re.compile(r"\]\(([^)#\s]+)(#[^)]*)?\)")
broken = collections.Counter()
examples = {}
for p in FILES:
    if p.endswith(".md") and (p.startswith("docs/") and p.count("/") == 1 or "/" not in p or p.startswith("docs/agents/")):
        base = os.path.dirname(p)
        for m in link.finditer(read(p)):
            target = m.group(1)
            if re.match(r"^[a-z]+:", target):
                continue
            full = os.path.normpath(os.path.join(base, target))
            if not os.path.exists(full):
                broken[p] += 1
                examples.setdefault(p, target)
for p, n in broken.most_common(20):
    print(f"   {p}: {n} (for example {examples[p]})")
print(f"   total broken: {sum(broken.values())} in {len(broken)} files")

# 5. scripts with no mention anywhere else
section("5. Scripts nobody else mentions (by file name, outside the script itself and its own test)")
all_text_files = [p for p in FILES if p.endswith((".md", ".json", ".py", ".mjs", ".ts", ".tsx", ".sh", ".ps1", ".yml", ".yaml", ".toml", ".cfg", ".txt")) or p.startswith(".githooks/")]
blob = {}
for p in all_text_files:
    if p.startswith("data/") or p.startswith("docs/demos/"):
        continue
    try:
        if os.path.getsize(p) > 3_000_000:
            continue
    except OSError:
        continue
    blob[p] = read(p)
scripts = [p for p in FILES if p.startswith("scripts/") and p.endswith((".py", ".mjs", ".sh", ".ps1")) and ".test." not in p and "/testFixtures/" not in p]
unref = []
doc_only = []
for s in scripts:
    name = s.split("/")[-1]
    stem = name.rsplit(".", 1)[0]
    users = []
    for p, t in blob.items():
        if p == s:
            continue
        if p.startswith("scripts/") and p.split("/")[-1].startswith(stem + ".test"):
            continue
        if name in t or (s.endswith(".py") and re.search(r"\b" + re.escape(stem) + r"\b", t) and p.endswith(".py")):
            users.append(p)
    code_users = [u for u in users if not u.endswith(".md")]
    if not users:
        unref.append((read(s).count("\n"), s))
    elif not code_users:
        doc_only.append((read(s).count("\n"), s, len(users)))
print(f"scripts counted: {len(scripts)}; total lines {sum(read(s).count(chr(10)) for s in scripts)}")
print(f"mentioned nowhere: {len(unref)} files, {sum(n for n, _ in unref)} lines")
for n, s in sorted(unref, reverse=True)[:25]:
    print(f"   {n:5d}  {s}")
print(f"mentioned only in documents: {len(doc_only)} files, {sum(n for n, _, _ in doc_only)} lines")
for n, s, k in sorted(doc_only, reverse=True)[:30]:
    print(f"   {n:5d}  {s}  (in {k} documents)")

section("6. Helper files")
for p in sorted(FILES):
    if p.startswith(".claude/agents/"):
        t = read(p)
        m = re.search(r"^model:\s*(.+)$", t, re.M)
        e = re.search(r"^effort:\s*(.+)$", t, re.M)
        print(f"   {p.split('/')[-1]:34} {t.count(chr(10)):4d} lines  model={m.group(1) if m else '-'}  effort={e.group(1) if e else '-'}")


section("0. Files and lines by area (the table in the survey's section 1)")


def area(p):
    low = p.lower()
    if low.startswith("src/"):
        if low.endswith((".ts", ".tsx")):
            return "screen tests and test helpers" if is_screen_test(p) else "screen code"
        return "screen other"
    if is_be_code(p):
        return "back-end code"
    if is_be_test(p):
        return "back-end tests"
    if low.startswith("tests/"):
        return "tests: contracts and data"
    for prefix, name in (
        ("scripts/", "scripts"),
        ("docs/planning/", "docs/planning"),
        ("docs/demos/", "docs/demos"),
        ("docs/audit/", "docs/audit"),
        ("docs/archive/", "docs/archive"),
        ("docs/", "docs top level"),
        (".claude/agents/", ".claude/agents"),
        ("packages/", "tool server"),
        ("assets/", "assets"),
        ("data/", "data"),
    ):
        if low.startswith(prefix):
            return name
    return "everything else"


totals = collections.defaultdict(lambda: [0, 0, 0])
for p in FILES:
    row = totals[area(p)]
    row[0] += 1
    row[1] += read(p).count("\n") if p.endswith((".md", ".py", ".ts", ".tsx", ".mjs", ".js", ".jsx", ".json", ".sh", ".ps1", ".html", ".css", ".svg", ".txt", ".tsv", ".yml", ".yaml")) else 0
    try:
        row[2] += os.path.getsize(p)
    except OSError:
        pass
for name, row in sorted(totals.items(), key=lambda kv: -kv[1][1]):
    print(f"   {name:32} files {row[0]:5d}  lines {row[1]:8d}  KB {row[2] / 1024:8.0f}")
print(f"   {'whole repo':32} files {len(FILES):5d}")
