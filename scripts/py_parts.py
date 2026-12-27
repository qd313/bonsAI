"""Title: Back-end tests in groups

Purpose: Run every back-end test, in groups that run side by side, each in its own process with its own temp
    folder. Same setup as scripts/run_python_tests.py. Every group is a run of neighbouring files in the normal
    order, so a file still meets most of the neighbours it meets in the normal run.

Used for: the back-end part of scripts/land_checks.sh, or by hand:
    python scripts/py_parts.py [--repo <folder>] [--workers 8] [--groups 40] [--log <folder>]

Solves: the normal run takes one core and several minutes. The count at the end is compared with what normal
    discovery finds, so a file that was skipped or failed to load cannot pass unseen. A group that fails is run
    once more by itself at the end, and both results are printed: the first failure is never hidden.

Does not: run test files in subfolders of tests/ (it names them), or protect two runs from each other. The files
    that build the shared test library are one group. Never run two of these, or one beside the normal run, in
    the same repo folder: they would fight over that library file.
"""
import argparse, os, re, shutil, subprocess, sys, tempfile, time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

CHILD = r'''
import sys, types, unittest
from pathlib import Path
root = Path(sys.argv[1])
sys.path[:0] = [str(root / "tests"), str(root / "py_modules"), str(root)]
if "pwd" not in sys.modules:
    p = types.ModuleType("pwd"); p.getpwuid = lambda _u: types.SimpleNamespace(pw_dir="/tmp"); sys.modules["pwd"] = p
import no_real_network; no_real_network.install()
loader = unittest.TestLoader()
if sys.argv[2] == "--count":
    print("COUNT", loader.discover(str(root / "tests"), pattern="test_*.py").countTestCases()); sys.exit(0)
suite = unittest.TestSuite(loader.loadTestsFromName(m) for m in sys.argv[2:])
r = unittest.TextTestRunner(verbosity=2).run(suite)
sys.exit(0 if r.wasSuccessful() else 1)
'''


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--repo", default=".")
    ap.add_argument("--workers", type=int, default=8)
    ap.add_argument("--groups", type=int, default=40)
    ap.add_argument("--log", default=".scratch/py-parts")
    a = ap.parse_args()
    repo = Path(a.repo).resolve()
    log = Path(a.log).resolve()
    log.mkdir(parents=True, exist_ok=True)
    mods = sorted(p.stem for p in (repo / "tests").glob("test_*.py"))
    nested = [p for p in (repo / "tests").rglob("test_*.py") if p.parent != repo / "tests"]
    # These build one shared library file in the repo's build folder, once per process, so they stay in one process.
    shares = re.compile(r"knowledge_base_service_support|kb_service_tests|_ensure_seed_db|SEED_DB|knowledge-base-test")
    lib = [m for m in mods if shares.search((repo / "tests" / f"{m}.py").read_text(encoding="utf-8", errors="replace"))]
    rest = [m for m in mods if m not in lib]
    size = -(-len(rest) // a.groups)
    groups = [lib] + [rest[i:i + size] for i in range(0, len(rest), size)]

    def run(tag, names):
        tmp = tempfile.mkdtemp(prefix=f"py-parts-{tag}-")
        env = dict(os.environ, TEMP=tmp, TMP=tmp, TMPDIR=tmp, PYTHONIOENCODING="utf-8")
        t = time.time()
        try:
            r = subprocess.run([sys.executable, "-c", CHILD, str(repo), *names], cwd=repo, env=env, capture_output=True,
                               text=True, encoding="utf-8", errors="replace", timeout=900)
            out, code = r.stdout + r.stderr, r.returncode
        except subprocess.TimeoutExpired:
            out, code = "TIMED OUT after 900 s", 99
        finally:
            shutil.rmtree(tmp, ignore_errors=True)
        (log / f"{tag}.log").write_text(out, encoding="utf-8")
        ran = re.search(r"^Ran (\d+) tests", out, re.M)
        cnt = re.search(r"^COUNT (\d+)", out, re.M)
        bad = re.findall(r"^(?:FAIL|ERROR): .*", out, re.M)
        return dict(tag=tag, names=names, code=code, ran=int(ran[1]) if ran else 0, count=int(cnt[1]) if cnt else None,
                    bad=bad, secs=time.time() - t)

    start = time.time()
    with ThreadPoolExecutor(a.workers) as pool:
        expected = pool.submit(run, "count", ["--count"])
        done = list(pool.map(lambda g: run(f"g{g[0]:02d}", g[1]), enumerate(groups)))
        expected = expected.result()["count"]
    ran = sum(d["ran"] for d in done)
    failed = [d for d in done if d["code"]]
    for d in failed:
        print(f"FAILED {d['tag']} (exit {d['code']}): {d['names'][0]} .. {d['names'][-1]}")
        print("   " + "\n   ".join(d["bad"][:12]))
    still = []
    for d in failed:
        again = run(d["tag"] + "-again", d["names"])
        print(f"  {d['tag']} by itself: {'passes' if not again['code'] else 'FAILS AGAIN'}")
        if again["code"]:
            still.append(d["tag"])
    slow = sorted(done, key=lambda d: -d["secs"])[:4]
    print(f"ran {ran} of {expected} tests in {len(groups)} groups, {time.time() - start:.0f} s, {a.workers} at a time")
    print("slowest: " + ", ".join(f"{d['tag']} {d['secs']:.0f}s ({d['names'][0]})" for d in slow))
    if nested:
        print("NOTE: test files in subfolders, not run here:", [str(p) for p in nested][:5])
    ok = ran == expected and not still
    print("PY PARTS OK" if ok and not failed else "PY PARTS OK ON THE SECOND TRY, read the names above" if ok else "PY PARTS FAIL")
    sys.exit(0 if ok else 1)


main()
