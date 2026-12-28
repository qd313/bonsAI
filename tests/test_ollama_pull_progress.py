"""Title: What the setup's status and log say while a model that comes in several parts downloads

Purpose: A model comes from Ollama in several parts, each with its own size and its own count, and `ollama pull`
redraws one line per part. These tests replay what the real program prints and check what the download bar is told.

Used for: ollama_pull_progress.py through run_local_setup and run_ollama_pull in local_ollama_setup_service.py.

Solves: The bar showed whichever part was printed last, so a small part that was as good as done stood there as
"991 MB of 991 MB, about 0s left" while the download ran on.

Does not: Download anything. The two recordings in tests/fixtures (ollama_pull_two_parts.ansi and
ollama_pull_failed.ansi) are the bytes `ollama pull` 0.40.26 wrote to a pipe on Windows while a stand-in server on
this PC answered /api/pull with the stream of Ollama's API: "pulling manifest", one status per part with "digest",
"total" and "completed" (one part first without "completed", one already on disk), "verifying sha256 digest",
"writing manifest", "success". The failed one ends with the server's {"error": ...} line.
"""

from __future__ import annotations

import asyncio
import io
import json
import re
import sys
import threading
import time
import unittest
from pathlib import Path
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "py_modules"))
sys.path.insert(0, str(Path(__file__).resolve().parent))

from backend_module_stubs import install_fcntl_and_decky_stubs, install_pwd_stub  # noqa: E402

install_fcntl_and_decky_stubs()
install_pwd_stub()

from backend.ollama import local_ollama_setup_service as setup  # noqa: E402
from backend.ollama.ollama_pull_progress import PullProgress  # noqa: E402

S = setup.__name__
FIXTURES = Path(__file__).resolve().parent / "fixtures"
SIZES = {"a": 5_105_000_000, "b": 991_000_000, "c": 11_000, "d": 500}
UNITS = {"B": 1, "KB": 1e3, "MB": 1e6, "GB": 1e9}
SHOWN = re.compile(r"^Downloading (\d+)% ([\d.]+) (\w+)/([\d.]+) (\w+)(?: [\d.]+ \w+/s)?(?: (\d[\dhms]*))?$")


class _Reply(io.BytesIO):
    url = "https://registry.ollama.ai/v2/library/big/manifests/4b"


def _registry(*_args, **_kwargs):
    """The model registry's manifest for the recorded model: every part with its digest and size."""
    parts = [{"digest": "sha256:" + c * 64, "size": size} for c, size in SIZES.items()]
    return _Reply(json.dumps({"layers": parts[:2] + parts[3:], "config": parts[2]}).encode())


def _no_registry(*_args, **_kwargs):
    raise OSError("no answer")


def run_setup(recording: str, registry=_registry, tags=("big:4b",)):
    """Run a plain download of `tags` over a recording; out: the status's progress line after each output line, the log, the state."""
    seen: list[str] = []
    logged: list[str] = []
    state: dict = {"phase": "running", "pull_tags": list(tags)}
    text = (FIXTURES / recording).read_text(encoding="utf-8")
    code = 1 if "failed" in recording else 0

    class Proc:
        def __init__(self, *_a, **_k):
            self.stdout = self._lines()

        def _lines(self):
            for line in io.StringIO(text, newline=None):
                yield line
                seen.append(state["progress_text"])

        def wait(self, timeout=None):
            return code

        def poll(self):
            return code

        def kill(self):
            pass

        terminate = kill

    logger = type("L", (), {"info": lambda _s, fmt, *a: logged.append(fmt % a), "exception": lambda *_a: None})()

    async def go() -> None:
        with (
            patch(f"{S}.resolve_ollama_executable", return_value="/x/ollama"),
            patch(f"{S}.probe_ollama_http_ok", return_value=True),
            patch(f"{S}.ensure_ollama_server_listening_before_pull", return_value=True),
            patch(f"{S}.ensure_ollama_cli_home_ready", return_value=True),
            patch(f"{S}.list_installed_ollama_tags", return_value=list(tags)),
            patch("backend.ollama.ollama_server_restart._model_list_answers", return_value=True),
            patch(f"{S}.subprocess.Popen", Proc),
            patch(f"{S}.record_result"),
            patch(f"{S}.sys.platform", "linux"),
            patch("backend.ollama.ollama_catalog_service.urlopen_with_ca_fallback", registry),
        ):
            await setup.run_local_setup(profile="custom", state=state, logger=logger, cancel_event=asyncio.Event())

    asyncio.run(go())
    return seen, logged, state


def _bytes(number: str, unit: str) -> float:
    return float(number) * UNITS[unit]


class TheBarSpeaksOfTheWholeModel(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.seen = run_setup("ollama_pull_two_parts.ansi")[0]
        cls.numbers = [SHOWN.match(t) for t in cls.seen if t.startswith("Downloading")]

    def test_every_line_names_the_size_of_the_whole_model(self):
        self.assertTrue(self.numbers)
        for m in self.numbers:
            self.assertIsNotNone(m)
            self.assertEqual((m[4], m[5]), ("6.1", "GB"), m[0])

    def test_it_never_goes_backwards(self):
        shares = [int(m[1]) for m in self.numbers]
        far = [_bytes(m[2], m[3]) for m in self.numbers]
        self.assertEqual(shares, sorted(shares))
        self.assertEqual(far, sorted(far))

    def test_it_says_no_zero_time_and_is_not_full_while_a_part_is_still_coming(self):
        for m in self.numbers:
            self.assertNotEqual(m[6], "0s", m[0])
            if int(m[1]) < 100:
                self.assertNotEqual((m[2], m[3]), (m[4], m[5]), m[0])
        full = [i for i, m in enumerate(self.numbers) if m[1] == "100"]
        self.assertTrue(full)
        self.assertLess(int(self.numbers[full[0] - 1][1]), 100)

    def test_the_part_already_on_disk_and_the_resumed_part_count_from_the_start(self):
        first_big = next(m for m in self.numbers if int(m[1]) > 0)
        self.assertEqual(_bytes(first_big[2], first_big[3]), 1.2e9)

    def test_a_time_is_shown_when_the_speed_is_known(self):
        self.assertTrue([m for m in self.numbers if m[6]])

    def test_after_the_last_byte_it_says_the_download_is_being_checked_and_stays_there(self):
        at = self.seen.index("Checking the download")
        self.assertEqual(set(self.seen[at:]), {"Checking the download"})


class TheLogGetsAHandfulOfLines(unittest.TestCase):
    def _lines(self, recording: str, **kw):
        _seen, logged, state = run_setup(recording, **kw)
        return [line.split("local_ollama_setup: ", 1)[1] for line in logged if "local_ollama_setup: " in line], state

    def test_start_each_tenth_and_end_and_no_redrawn_lines(self):
        lines, _state = self._lines("ollama_pull_two_parts.ansi")
        self.assertLess(len(lines), 25, lines)
        self.assertFalse([line for line in lines if "\x1b" in line])
        tenths = [line for line in lines if line.startswith("[bonsAI] Download ")]
        self.assertGreaterEqual(len(tenths), 5, lines)
        self.assertEqual(len(tenths), len(set(tenths)))
        self.assertIn("6.1 GB", tenths[-1])
        for once in ("pulling manifest", "verifying sha256 digest", "writing manifest", "success"):
            self.assertEqual(lines.count(once), 1, once)

    def test_an_error_keeps_its_real_text(self):
        lines, state = self._lines("ollama_pull_failed.ansi")
        self.assertEqual(state["phase"], "failed")
        self.assertIn("Error: max retries exceeded: unexpected EOF", lines)

    def test_an_error_on_the_same_line_as_a_redraw_is_kept_every_time(self):
        written: list[str] = []
        meter = PullProgress(dict, written.append)
        line = "\x1b[1Gpulling aaaaaaaaaaaa:  24% \u2595\u258f 1.2 GB/5.1 GB\x1b[K Error: write: no space left on device"
        for _ in range(3):
            meter.feed(line)
        self.assertEqual(written.count("Error: write: no space left on device"), 3, written)


class WithoutTheRegistry(unittest.TestCase):
    def test_no_total_and_no_time_are_claimed(self):
        seen = run_setup("ollama_pull_two_parts.ansi", registry=_no_registry)[0]
        shown = [t for t in seen if t and t != "Checking the download"]
        self.assertTrue(shown)
        for text in shown:
            self.assertRegex(text, r"^Downloaded [\d.]+ \w+ so far$")


class WhileTheSizesAreLookedUp(unittest.TestCase):
    def test_cancel_does_not_wait_for_a_registry_that_hangs(self):
        hang = threading.Event()
        self.addCleanup(hang.set)
        meter = PullProgress(lambda: hang.wait(20) and {} or {}, lambda _line: None, cancelled=lambda: True)
        began = time.monotonic()
        self.assertEqual("Downloaded 1.0 GB so far", meter.feed("pulling 6e4c38e1172f: 31% 1.0 GB/3.2 GB 25 MB/s 1m28s"))
        self.assertLess(time.monotonic() - began, 1.0)

    def test_a_slow_registry_is_still_waited_for(self):
        def slow():
            time.sleep(0.3)
            return {"6e4c38e1172f": 3_200_000_000}

        meter = PullProgress(slow, lambda _line: None, cancelled=lambda: False)
        self.assertIn("/3.2 GB", meter.feed("pulling 6e4c38e1172f: 31% 1.0 GB/3.2 GB 25 MB/s 1m28s"))


class ASetOfTwoModels(unittest.TestCase):
    def test_the_second_model_starts_from_its_own_numbers(self):
        seen, _logged, state = run_setup("ollama_pull_two_parts.ansi", tags=("big:4b", "other:4b"))
        self.assertEqual(state["phase"], "done")
        lines = len(seen) // 2
        self.assertEqual(seen[:lines], seen[lines:])


if __name__ == "__main__":
    unittest.main()
