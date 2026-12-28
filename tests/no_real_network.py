"""Title: No test may reach a real address, on this PC or anywhere else

Purpose: Refuses every connection a test tries to make, and every name it tries to look up, unless it goes to
a small server the test run itself opened on 127.0.0.1. It refuses starting the real `ollama`, `curl`, `wget`
and `systemctl` too. The refused test is failed by name, with the address and the lines of the repo that asked,
even when the code under test caught the refusal and carried on. A Python program a test starts is watched the
same way, and what it was refused fails the test that started it.

Used for: every back-end test run. `install()` is called by scripts/py_parts.py (the full check),
scripts/run_python_tests.py (`npm run test:py`, and CI) and tests/sitecustomize.py (a file run by name, and the
Python programs a test starts).

Solves: tests that asked the PC's own AI (port 11434) for its model list, and one that could start or restart
it, so that their answer depended on what was installed or running there, and a test could turn red, or pass for
the wrong reason, on one PC only.

How much memory is free is this PC's own business too: /proc/meminfo looks missing to every test. It is there on Linux
only (GitHub's test PC, a Deck), and there each question first asked the real AI for its model list. A test about
memory gives its own number.

One thing is let through, on purpose (MEANING_TESTS below): the numbers for meaning search, asked of the PC's own
AI while a small test library is built and searched. Those tests measure the real model and skip where there is
none, so a pretend one would leave them proving nothing.

Does not: watch a program that is not Python (beyond refusing the four named above), a child that is given its
own environment, or an asyncio connection, which on Windows goes round the signal used here. The plugin's code
opens no asyncio connection.
"""
from __future__ import annotations

import atexit
import ipaddress
import os
import socket
import sys
import tempfile
import traceback
import unittest
from pathlib import Path

_TESTS = Path(__file__).resolve().parent
_ROOT = str(_TESTS.parent)
_INTERNET = (socket.AF_INET, socket.AF_INET6)
_OUTSIDE = "outside any one test (a file or class being set up, or a thread that outlived its test)"
# The PC's own AI. Refused even if this process once opened a server with that number.
_AI_PORT = 11434
_PROGRAMS = ("ollama", "curl", "wget", "systemctl")
_FREE_MEMORY = "/proc/meminfo"
# Set for the Python programs a test starts: where they write what they were refused, and which ports they may use.
_NOTES_VAR = "BONSAI_TEST_GUARD_NOTES"
_PORTS_VAR = "BONSAI_TEST_GUARD_PORTS"
# Where meaning numbers are asked for.
_MEANING_CODE = ("build_rag_db.py", "ollama_embed_service.py")
# The test files that measure the real meaning model, each by name. Only the two files above may ask it, for them.
# Building the test library is let through by the build script's own name, whichever test asked for the build.
MEANING_TESTS = frozenset({
    "test_kb_game_tip_meaning",
    "test_knowledge_base_aliases_type_recall_cards",
    "test_knowledge_base_compat_meaning_search",
    "test_knowledge_base_context_chips_coverage",
    "test_knowledge_base_modes_and_named_titles",
    "test_knowledge_base_routing_and_game_tips",
})


class RealNetworkRefused(ConnectionRefusedError):
    """What the code under test sees: the same kind of error as a port with nothing behind it."""


class RealProgramRefused(FileNotFoundError):
    """What the code under test sees: the same kind of error as a program that is not installed."""


# One entry per refused attempt: {"test", "address", "from", "told"}.
caught: list[dict] = []
_own_ports: set[int] = set()
_current = _OUTSIDE
_last_finished = ""
_installed = False
# The notes file; `_in_child` says whether this process writes it (a started program) or reads it (the test run).
_notes = ""
_notes_read = 0
_in_child = False


def allow_port(port: int) -> None:
    """A test's own server that runs in a second program: the test names the port it was given."""
    if int(port) == _AI_PORT:
        raise ValueError("the PC's AI is not a test's own server")
    _own_ports.add(int(port))
    os.environ[_PORTS_VAR] = f"{os.environ.get(_PORTS_VAR, '')} {int(port)}".strip()


def _is_this_pc(host: object) -> bool:
    text = str(host or "").strip("[]").split("%")[0].lower()
    if text in ("localhost", "localhost."):
        return True
    try:
        return ipaddress.ip_address(text).is_loopback
    except ValueError:
        return False


def _is_number(host: str) -> bool:
    try:
        ipaddress.ip_address(host.strip("[]").split("%")[0])
        return True
    except ValueError:
        return False


def _frames() -> list:
    return [frame for frame in traceback.extract_stack() if frame.filename != __file__]


def _meaning_numbers_wanted() -> bool:
    """Is this the library being built, or a named library test searching it by meaning?"""
    names = [Path(frame.filename).name for frame in _frames()]
    if "build_rag_db.py" in names:
        return True
    if not any(name in _MEANING_CODE for name in names):
        return False
    return _current.split(".")[0] in MEANING_TESTS or any(name[:-3] in MEANING_TESTS for name in names)


def _asked_from() -> str:
    lines = [
        f"{frame.filename[len(_ROOT) + 1:]}:{frame.lineno}".replace("\\", "/")
        for frame in _frames()
        if frame.filename.startswith(_ROOT)
    ]
    return " > ".join(lines[-4:])


def _note(test: str, address: str, asked_from: str) -> dict:
    entry = {"test": test, "address": address, "from": asked_from, "told": False}
    caught.append(entry)
    return entry


def _refuse(address: str, error: type[OSError] = RealNetworkRefused) -> None:
    test = _current
    if test == _OUTSIDE and _last_finished:
        test = f"{_OUTSIDE}; the last test to finish was {_last_finished}"
    entry = _note(test, address, _asked_from())
    if _in_child:
        with open(_notes, "a", encoding="utf-8") as notes:
            notes.write(f"{address}\t{entry['from']}\n")
    raise error(_words(entry))


def _words(entry: dict) -> str:
    return (
        f"A test may not reach a real address. {entry['test']} tried {entry['address']}. "
        f"Asked from: {entry['from'] or 'outside the repo'}. Give it a stand-in (tests/no_real_network.py)."
    )


def _program_name(executable: object, argv: object) -> str:
    """The program a start would run, without its folder or ending. `argv` is one string on Windows."""
    first = executable
    if not first:
        if isinstance(argv, (str, bytes)):
            text = os.fsdecode(argv).strip()
            first = text[1:].split('"')[0] if text.startswith('"') else text.split(" ")[0]
        else:
            first = next(iter(argv), "")
    return os.fsdecode(first)


def _watch(event: str, args: tuple) -> None:
    if event == "open":
        if args[0] == _FREE_MEMORY:
            raise FileNotFoundError(f"{_FREE_MEMORY} is hidden from tests (tests/no_real_network.py)")
    elif event == "socket.connect":
        sock, address = args
        if sock.family not in _INTERNET:
            return
        host, port = address[0], address[1]
        if _is_this_pc(host):
            if port in _own_ports and port != _AI_PORT:
                return
            if port == _AI_PORT and _meaning_numbers_wanted():
                return
        _refuse(f"{host}:{port}")
    elif event in ("socket.getaddrinfo", "socket.gethostbyname"):
        host = args[0]
        if isinstance(host, bytes):
            host = host.decode("ascii", "replace")
        # A number is only turned into itself here; the connect that follows is judged above.
        if not host or _is_this_pc(host) or _is_number(host) or host == socket.gethostname():
            return
        _refuse(f"{host} (a name lookup)")
    elif event == "subprocess.Popen":
        program = _program_name(args[0], args[1])
        name = os.path.basename(program.replace("\\", "/")).lower().removesuffix(".exe")
        # A pretend one that a test wrote into its own temporary folder, and names by that folder, is the test's own.
        own = os.path.dirname(program) and os.path.abspath(program).startswith(tempfile.gettempdir())
        if name in _PROGRAMS and not own:
            _refuse(f"to start the program {name}", RealProgramRefused)


def _hear_from_children() -> None:
    """Take over what the Python programs this run started were refused."""
    global _notes_read
    if _in_child or not _notes:
        return
    try:
        with open(_notes, encoding="utf-8") as notes:
            notes.seek(_notes_read)
            fresh = notes.read()
            _notes_read = notes.tell()
    except OSError:
        return
    for line in fresh.splitlines():
        address, _, asked_from = line.partition("\t")
        _note(f"{_current}, in a program it started,", address, asked_from)


def _untold() -> list[dict]:
    _hear_from_children()
    return [entry for entry in caught if not entry["told"]]


def _watch_children_too() -> None:
    global _notes, _in_child
    inherited = os.environ.get(_NOTES_VAR)
    if inherited:
        _notes, _in_child = inherited, True
        _own_ports.update(int(port) for port in os.environ.get(_PORTS_VAR, "").split())
        return
    handle, _notes = tempfile.mkstemp(prefix="bonsai-test-guard-", suffix=".txt")
    os.close(handle)
    atexit.register(lambda: Path(_notes).unlink(missing_ok=True))
    os.environ[_NOTES_VAR] = _notes
    # Last on the path, so that nothing a child imports is found anywhere new first.
    os.environ["PYTHONPATH"] = os.pathsep.join(filter(None, [os.environ.get("PYTHONPATH"), str(_TESTS)]))


def install() -> None:
    """Start watching, once per process. It cannot be taken off again."""
    global _installed
    if _installed:
        return
    _installed = True
    _watch_children_too()
    real_bind = socket.socket.bind
    real_run = unittest.TestCase.run
    real_was_successful = unittest.TestResult.wasSuccessful
    real_print_errors = unittest.TextTestResult.printErrors

    def bind(self, address):
        real_bind(self, address)
        if self.family in _INTERNET:
            _own_ports.add(self.getsockname()[1])

    def run(self, result=None):
        global _current, _last_finished
        _hear_from_children()
        before, start = _current, len(caught)
        _current = self.id()
        try:
            out = real_run(self, result)
            _hear_from_children()
        finally:
            _current, _last_finished = before, self.id()
        fresh = [entry for entry in caught[start:] if not entry["told"]]
        if fresh and out is not None:
            for entry in fresh:
                entry["told"] = True
            error = AssertionError("\n".join(_words(entry) for entry in fresh))
            # The test is over, so its buffered output is gone: with `-b` still on, unittest would crash looking for it.
            buffered, out.buffer = out.buffer, False
            try:
                out.addError(self, (AssertionError, error, None))
            finally:
                out.buffer = buffered
        return out

    def was_successful(self):
        return real_was_successful(self) and not _untold()

    def print_errors(self):
        real_print_errors(self)
        for entry in _untold():
            self.stream.writeln(f"ERROR: {_words(entry)}")

    socket.socket.bind = bind
    unittest.TestCase.run = run
    unittest.TestResult.wasSuccessful = was_successful
    unittest.TextTestResult.printErrors = print_errors
    sys.addaudithook(_watch)
