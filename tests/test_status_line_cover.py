"""Title: A protected name never stands in the AI's short line about what it is doing

Purpose: While the AI works it writes a short line (its ``<bonsai-status>`` mark), drawn as plain text on the
waiting screen. A boss's name in it must read as "[hidden]", in every spelling, as it does in the thinking.
Used for: response_verify.build_live_spoiler_cover and backend/ask/ollama_stream_delta.py, read the way the
panel's poll reads them (main.py's background status).
Solves: The line was handed to the screen untouched, so a protected boss's name could be read in it, plain
spelling and all.
"""
from __future__ import annotations

import json
import sys
import threading
import unittest
from pathlib import Path
from unittest.mock import patch

_ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(_ROOT))
sys.path.insert(0, str(_ROOT / "py_modules"))
sys.path.insert(0, str(Path(__file__).resolve().parent))

from backend_module_stubs import install_fcntl_and_decky_stubs, install_pwd_stub  # noqa: E402

install_fcntl_and_decky_stubs()
install_pwd_stub()

from backend.answer.response_verify import build_live_spoiler_cover  # noqa: E402
from backend.ask.ollama_stream_delta import make_delta_publisher  # noqa: E402
from backend.spoilers.name_reading import reads_as_name  # noqa: E402
from fake_ollama_stream import ask_with_fake_pieces  # noqa: E402
from main import Plugin  # noqa: E402

RID = 7
NAME = "Soul Master"
SPELLINGS = json.loads((_ROOT / "tests" / "contracts" / "protected-name-spellings.json").read_text("utf-8"))


def _cover(**turn):
    facts = {
        "consent": False,
        "strategy_domain": True,
        "app_id": "367520",
        "app_name": "Hollow Knight",
        "question": "how do I beat him",
        "system_content": "",
        "names_to_cover": (NAME,),
    }
    return build_live_spoiler_cover(**{**facts, **turn})


class _Screen(Plugin):
    """The real plugin, with one question open and its status polled the way the panel polls it."""

    def __init__(self, **turn):
        super().__init__()
        self._reset_partial_stream_snapshot(RID)
        self.lines: list[str] = []  # the status line at every live call
        self.publish = make_delta_publisher(self, RID, threading.Event(), {}, _cover(**turn), False, False)

    def poll(self) -> dict:
        return self._merge_partial_into_background_status({"status": "pending", "request_id": RID})

    def _update_partial_response(self, request_id, text, done, thinking_summary=None, **kwargs):
        super()._update_partial_response(request_id, text, done, thinking_summary, **kwargs)
        if thinking_summary:
            self.lines.append(self.poll()["thinking_summary"] or "")


def _line(written: str, **turn) -> str:
    """The line on the screen when the AI's status is ``written``."""
    screen = _Screen(**turn)
    screen.publish("", False, written)
    return screen.poll()["thinking_summary"] or ""


class StatusLineCoverTests(unittest.TestCase):
    def test_a_protected_name_is_not_readable_in_the_line(self):
        line = _line(f"Working out the {NAME}'s moves")
        self.assertNotIn("Soul", line)
        self.assertEqual(line, "[hidden]")

    def test_the_sentences_beside_it_stay(self):
        line = _line(f"Reading your notes. Then the {NAME}. Almost done.")
        self.assertEqual(line, "Reading your notes. [hidden] Almost done.")

    def test_every_spelling_of_the_name_is_covered(self):
        for case in SPELLINGS["named"]:
            with self.subTest(why=case["why"]):
                line = _line(case["text"], names_to_cover=(case["name"],))
                self.assertFalse(reads_as_name(line, case["name"]), line)
                self.assertIn("[hidden]", line)

    def test_a_cover_the_ai_draws_in_the_line_hides_its_words(self):
        for written in (
            "Working out how to beat [[spoiler]]the vessel's last dance[[/spoiler]] now",
            "Working out how to beat [[ Spoiler ]]the vessel's last dance[[ / spoiler ]] now",
            "Working out how to beat [spoiler]the vessel's last dance[/spoiler] now",
            "Working out how to beat [[spoilers]]the vessel's last dance[[/spoilers]] now",
            "Working out how to beat <spoiler>the vessel's last dance</spoiler> now",
        ):
            with self.subTest(written=written):
                self.assertEqual(_line(written), "Working out how to beat [hidden] now")

    def test_a_cover_left_open_hides_all_that_follows(self):
        self.assertEqual(_line("Looking at [[spoiler]]the vessel's last dance"), "Looking at [hidden]")

    def test_a_cover_drawn_unasked_counts_outside_strategy_mode(self):
        line = _line("Looking at [[spoiler]]the last dance[[/spoiler]]", strategy_domain=False, names_to_cover=())
        self.assertEqual(line, "Looking at [hidden]")

    def test_a_name_cut_off_at_the_length_limit_is_not_left_half_there(self):
        long = ("Reading " * 29 + "up on Soul Mas")[:240].ljust(240, "s")
        cut = ("x" * (240 - len("Reading about Soul Mas")) + "Reading about Soul Mas")[-240:]
        for written in (long, cut):
            with self.subTest(written=written[-30:]):
                self.assertNotIn("Soul Mas", _line(written))

    def test_the_line_is_left_alone_when_spoilers_are_allowed_or_the_game_has_no_story(self):
        written = f"Working out the {NAME} and [[spoiler]]the last dance[[/spoiler]]"
        for turn in (
            {"consent": True, "names_to_cover": ()},
            {"title_profile": "low_narrative", "names_to_cover": ()},  # a game without a story
            {"title_profile": "open_tier", "names_to_cover": ()},
        ):
            with self.subTest(turn=turn):
                self.assertEqual(_line(written, **turn), written)

    def test_the_line_stays_covered_on_a_later_poll_and_is_gone_after_stop(self):
        screen = _Screen()
        screen.publish("", False, f"Working out the {NAME}")
        screen.publish("Start by", False, f"Working out the {NAME}", raw_text="Start by")
        for _ in range(3):  # a panel opened again asks the same way
            self.assertEqual(screen.poll()["thinking_summary"], "[hidden]")
        screen.publish("Start by", False, f"Working out the {NAME}", raw_text="Start by", stopped=True)
        self.assertNotIn("Soul", json.dumps(screen.poll(), default=str))
        stopped = screen._merge_partial_into_background_status({"status": "cancelled", "request_id": RID})
        self.assertIsNone(stopped["thinking_summary"])

    def test_a_status_mark_in_the_answer_reaches_the_screen_covered(self):
        screen = _Screen()
        answer = f"<bonsai-status>Checking the **{NAME}** fight</bonsai-status>\nDash through the orbs."
        with patch("backend.ask.ollama_chat_stream.OLLAMA_DELTA_PARSE_INTERVAL_S", 0):
            ask_with_fake_pieces(answer, on_delta=screen.publish, chunk=3)
        self.assertTrue(screen.lines)
        self.assertEqual(set(screen.lines), {"[hidden]"})


if __name__ == "__main__":
    unittest.main()
