"""Title: Stand-in fcntl, decky and pwd modules, and a pretend home folder, for backend tests

Purpose: main.py and several backend services import `fcntl` (POSIX file locking, not present
on a Windows dev box), `decky` (the Deck's own plugin-loader module, only present on a real
Deck) and, on some import paths, `pwd` (POSIX user-database lookups, also absent on Windows)
at module load time. Any test that imports main.py or a backend service which reaches for one
of these needs it faked out first, or the import itself fails before the test can run.
use_pretend_home() is for a test that installs a knowledge library into a temporary folder: the plugin
refuses a folder outside the home folder, and the system's temporary folder is outside it on Linux
(GitHub's runner uses /tmp), though inside it on Windows.
ride_out_held_files() is for a test that saves a real settings file: on Windows another program (a virus
scanner, the search indexer) can hold a just-written file for a moment, and the rename over it is then
refused with "Access is denied". The Deck's Linux allows that rename, so the plugin does not retry.
Used for: Called at module level, before importing main or a backend service, by every test
file that needs one or more of these stubbed with the plain, no-op version. Both
install_fcntl_and_decky_stubs() and install_pwd_stub() are idempotent (they check sys.modules
first, the same way each test file used to), so calling either from more than one test file in
the same process is safe -- whichever one runs first wins, and the rest are no-ops.
Solves: The same ~17-line stub block, byte for byte, was copied into thirteen test files (a
back-end-test duplication scripts/ratchet.py's duplicate_lines_be_tests counts), and a shorter
`pwd` stub was separately copied into three more. A few other test files stub `decky` with a
deliberately different value (an extra `HOME` attribute, a different settings directory, no
`DECKY_PLUGIN_SETTINGS_DIR`) for a reason specific to that test; those are left alone rather
than forced onto this shared, plain version.
Does not: Stub anything else main.py or a backend service might need (a temp settings dir, a
database path, ...) -- each test file still sets up whatever is specific to it, same as before.
"""

from __future__ import annotations

import os
import sys
import tempfile
import time
import types
import unittest
from unittest.mock import patch


def install_fcntl_and_decky_stubs() -> None:
    """Install plain, no-op `fcntl` and `decky` modules if nothing has claimed them yet."""
    if "fcntl" not in sys.modules:
        _fcntl = types.ModuleType("fcntl")
        _fcntl.LOCK_EX = 2
        _fcntl.LOCK_NB = 4
        _fcntl.LOCK_UN = 8
        _fcntl.flock = lambda *_a, **_k: False
        sys.modules["fcntl"] = _fcntl

    if "decky" not in sys.modules:
        _decky = types.ModuleType("decky")
        _decky.DECKY_PLUGIN_SETTINGS_DIR = "/tmp"
        _decky.logger = types.SimpleNamespace(
            info=lambda *a, **k: None,
            warning=lambda *a, **k: None,
            error=lambda *a, **k: None,
            exception=lambda *a, **k: None,
        )
        sys.modules["decky"] = _decky


def use_pretend_home(case: unittest.TestCase) -> str:
    """Give `case` a home folder of its own until it ends, and return its path.

    Make the test's library folder inside it (`tempfile.TemporaryDirectory(dir=...)`). The plugin's rule
    about where a library may live stays as it is; only what counts as "home" changes.
    """
    home = tempfile.TemporaryDirectory()
    case.addCleanup(home.cleanup)
    env = patch.dict(os.environ, {"HOME": home.name, "USERPROFILE": home.name})
    env.start()
    case.addCleanup(env.stop)
    return home.name


def ride_out_held_files(add_cleanup, seconds: float = 2.0) -> None:
    """Until the clean-up `add_cleanup` runs, try `os.replace` again for up to `seconds` when it is refused.

    Pass `self.addCleanup`, or `unittest.addModuleCleanup` from `setUpModule`. A refusal that lasts longer
    than that still raises.
    """
    real_replace = os.replace

    def replace(src, dst, *args, **kwargs):
        deadline = time.monotonic() + seconds
        while True:
            try:
                return real_replace(src, dst, *args, **kwargs)
            except PermissionError:
                if time.monotonic() >= deadline:
                    raise
                time.sleep(0.05)

    patcher = patch("os.replace", replace)
    patcher.start()
    add_cleanup(patcher.stop)


def install_pwd_stub() -> None:
    """Install a plain, no-op `pwd` module if nothing has claimed it yet."""
    if "pwd" not in sys.modules:
        _pwd = types.ModuleType("pwd")
        _pwd.getpwuid = lambda _uid: types.SimpleNamespace(pw_dir="/tmp")
        sys.modules["pwd"] = _pwd
