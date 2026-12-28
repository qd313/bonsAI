"""The guard that keeps tests away from real addresses (tests/no_real_network.py) is itself checked here."""
import io
import socket
import subprocess
import sys
import threading
import unittest
import urllib.error
import urllib.request
from pathlib import Path

import no_real_network
from backend.knowledge.ollama_embed_service import embed_texts
from backend.ollama.ollama_memory_guard import read_available_mb

no_real_network.install()

AI_URL = "http://127.0.0.1:11434/api/tags"


def _outcome_of(body) -> tuple[unittest.TestResult, list[dict]]:
    """Run `body` as a test of its own, and take back what the guard noted so that only the inner test fails."""
    case = type("Inner", (unittest.TestCase,), {"test_body": lambda self: body()})("test_body")
    start = len(no_real_network.caught)
    result = unittest.TextTestRunner(stream=io.StringIO()).run(case)
    noted = no_real_network.caught[start:]
    del no_real_network.caught[start:]
    return result, noted


class NoRealNetworkTests(unittest.TestCase):
    def test_asking_the_pcs_ai_fails_the_test_even_when_the_code_swallows_it(self):
        def body():
            try:
                urllib.request.urlopen(AI_URL, timeout=1)
            except urllib.error.URLError:
                pass  # what the plugin does: no answer, carry on

        result, noted = _outcome_of(body)

        self.assertFalse(result.wasSuccessful())
        self.assertEqual(1, len(result.errors))
        self.assertIn("127.0.0.1:11434", result.errors[0][1])
        self.assertIn("Inner.test_body", result.errors[0][1])
        self.assertEqual(["127.0.0.1:11434"], [entry["address"] for entry in noted])

    def test_a_name_on_the_internet_is_refused_before_it_is_looked_up(self):
        def body():
            with self.assertRaises(urllib.error.URLError):
                urllib.request.urlopen("https://ollama.com/library", timeout=1)

        result, noted = _outcome_of(body)

        self.assertFalse(result.wasSuccessful())
        self.assertEqual(["ollama.com (a name lookup)"], [entry["address"] for entry in noted])

    def test_no_test_reads_how_much_memory_this_pc_has_free(self):
        # On Linux every question first asked the real AI for its model list; on Windows the file is not there anyway.
        with self.assertRaisesRegex(FileNotFoundError, "hidden from tests"):
            open("/proc/meminfo", encoding="ascii")
        self.assertIsNone(read_available_mb())

    def test_an_address_on_the_home_network_is_refused(self):
        def body():
            with socket.socket() as sock:
                sock.settimeout(1)
                sock.connect_ex(("192.168.1.10", 8080))

        _result, noted = _outcome_of(body)

        self.assertEqual(["192.168.1.10:8080"], [entry["address"] for entry in noted])

    def test_an_attempt_from_a_second_thread_fails_the_test_too(self):
        def ask():
            try:
                socket.create_connection(("127.0.0.1", 11434), timeout=1)
            except OSError:
                pass

        def body():
            thread = threading.Thread(target=ask)
            thread.start()
            thread.join(5)

        result, _noted = _outcome_of(body)

        self.assertFalse(result.wasSuccessful())

    def test_a_python_program_the_test_starts_is_watched_too(self):
        program = "import socket\ntry:\n    socket.create_connection(('127.0.0.1', 11434), 1)\nexcept OSError:\n    pass\n"

        def body():
            subprocess.run([sys.executable, "-c", program], check=True, timeout=60)

        result, noted = _outcome_of(body)

        self.assertFalse(result.wasSuccessful())
        self.assertEqual(["127.0.0.1:11434"], [entry["address"] for entry in noted])
        self.assertIn("in a program it started", result.errors[0][1])

    def test_the_real_ai_program_and_its_like_are_not_started(self):
        def body():
            for command in (["ollama", "list"], ["systemctl", "--user", "restart", "x"], ["curl", "--version"]):
                with self.assertRaises(FileNotFoundError):
                    subprocess.run(command, check=False, timeout=60)

        _result, noted = _outcome_of(body)

        self.assertEqual(
            [f"to start the program {name}" for name in ("ollama", "systemctl", "curl")],
            [entry["address"] for entry in noted],
        )

    def test_only_a_named_test_may_ask_the_pcs_ai_for_meaning_numbers(self):
        def body():
            with self.assertRaises(Exception):
                embed_texts("127.0.0.1", ["a question"])

        result, noted = _outcome_of(body)

        self.assertFalse(result.wasSuccessful())
        self.assertIn("127.0.0.1:11434", [entry["address"] for entry in noted])

    def test_every_test_file_named_for_meaning_numbers_exists(self):
        folder = Path(__file__).parent
        self.assertEqual([], [name for name in no_real_network.MEANING_TESTS if not (folder / f"{name}.py").is_file()])

    def test_a_small_server_the_test_opened_itself_is_allowed(self):
        def body():
            with socket.socket() as listener:
                listener.bind(("127.0.0.1", 0))
                listener.listen(1)
                with socket.create_connection(listener.getsockname(), timeout=5):
                    pass

        result, noted = _outcome_of(body)

        self.assertTrue(result.wasSuccessful(), result.errors)
        self.assertEqual([], noted)


if __name__ == "__main__":
    unittest.main()
