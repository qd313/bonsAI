"""Title: Put the guard on a test file run by name

Purpose: Python imports a file of this name by itself at start-up when its folder is on PYTHONPATH. That is how
a test is run by name (`PYTHONPATH="py_modules;tests" python -m unittest -b <module>`), which goes through
neither test runner.

Used for: tests/no_real_network.py, for runs by name and for the Python programs a test starts.

Solves: a helper's own test file reaching the PC's AI where the full check would have refused it.

Does not: touch anything that is neither a unittest run nor started by one, so a measuring script that is meant to
ask the AI still can.
"""
import os
import sys

# A test run by name, or a Python program that a watched test run started.
if ("-m", "unittest") in zip(sys.orig_argv, sys.orig_argv[1:]) or os.environ.get("BONSAI_TEST_GUARD_NOTES"):
    import no_real_network

    no_real_network.install()
