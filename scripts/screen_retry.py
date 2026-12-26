"""Title: Which screen tests to run again

Purpose: After a red screen-test run, print the test files to run again by themselves, or FULL when the whole
    set must run again.

Used for: scripts/land_checks.sh, or by hand: python scripts/screen_retry.py <screen log>

Solves: on a busy PC a run goes red from time-outs alone, and running the whole set again costs as much as the
    first time. A file is named when one of its tests failed, or, when vitest's own message channel timed out
    ("onTaskUpdate", a full PC), when it took over 20 s (only such a file can block its worker that long). Any
    other error outside a test, more than 12 failed files, or a log without its closing totals means FULL.

Does not: run anything, or call a failure harmless. The files named must then pass by themselves, all of them.
"""
import re
import sys

sys.stdout.reconfigure(newline="\n")  # a Windows line end would stick to the last name in bash
text = re.sub(r"\x1b\[[0-9;]*m", "", open(sys.argv[1], encoding="utf-8", errors="replace").read())
total = re.search(r"Test Files .*\((\d+)\)", text)
failed = set(re.findall(r"^ *FAIL +(\S+\.test\.tsx?)", text, re.M))
errors = re.search(r"^ *Errors +(\d+) error", text, re.M)
own = text.count('Error: [vitest-worker]: Timeout calling "onTaskUpdate"')
slow = {f for f, ms in re.findall(r"[✓❯] (\S+\.test\.tsx?) \(.*?\) (\d+)ms", text) if int(ms) > 20000}
if not total or len(failed) > 12 or (errors and int(errors.group(1)) != own) or (not failed and not own):
    print("FULL")
else:
    print(" ".join(sorted(failed | (slow if own else set()))) or "FULL")
