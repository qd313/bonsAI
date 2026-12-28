"""Title: The AI's power block is never on screen, and taking it out never opens a cover

Purpose: An answer can carry a block of machine words about the power limit, bare on a line or alone in a
code box. These tests check what a person sees at every moment: while the answer is written, when it is
finished and after Stop.
Used for: plan 118 package 1 (the raw line was read for 11 to 19 seconds on the Deck, and an empty block
stayed as a code box).
Solves: Only finished answers were cleaned, so the line could be read until the answer ended.
Does not: Test the power suggestion itself (test_game_ai_request.py does).
How it works: the real stream and the real callback of one Ask run against a fake AI that sends a few
letters at a time, and every text handed to the screen is kept.
"""
from __future__ import annotations

import asyncio
import itertools
import json
import threading
import unittest
from pathlib import Path
from unittest.mock import MagicMock, patch

from backend_module_stubs import install_fcntl_and_decky_stubs, install_pwd_stub

install_fcntl_and_decky_stubs()
install_pwd_stub()

from backend.answer.answer_pieces_join import pieces_for_live_view  # noqa: E402
from backend.answer.bonsai_stream_tags import extract_bonsai_status  # noqa: E402
from backend.answer.response_verify import (  # noqa: E402
    _fence_opener_is_spoiler,
    _split_fenced_segments,
    build_live_spoiler_cover,
)
from backend.ask.ask_answer_cleanup import take_out_power_suggestion_and_cover_ending  # noqa: E402
from backend.ask.ollama_stream_delta import make_delta_publisher  # noqa: E402
from backend.power.tdp_block import hide_power_block_while_writing  # noqa: E402
from backend.power.tdp_intent import strip_tdp_recommendation_block  # noqa: E402
from backend.spoilers.fence_marks_on_own_line import move_midline_fence_openers_to_line_start  # noqa: E402
from backend.strategy.strategy_guide_parse import hide_incomplete_strategy_branch_fence  # noqa: E402
from fake_ollama_stream import ask_with_fake_pieces  # noqa: E402
from main import Plugin  # noqa: E402

F = "`" * 3
RID = 7
POWER = '{"tdp_watts": 8, "gpu_clock_mhz": 800}'
EMPTY = '{"tdp_watts": null, "gpu_clock_mhz": null}'
CODE = f"{F}ini\nfps=40\n{F}"
COVER = f"{F}bonsai-spoiler\nHIDDEN WORDS\n{F}"
BOX = f"{F}json\n{POWER}\n{F}"
ORDERS = {
    "code, bare line, cover": [CODE, POWER, COVER],
    "cover, bare line, cover": [COVER, POWER, COVER],
    "bare line, cover": [POWER, COVER],
    "cover, bare line": [COVER, POWER],
    "power box, cover": [BOX, COVER],
    "cover, power box": [COVER, BOX],
    "code, power box, cover": [CODE, BOX, COVER],
    "cover, power box, cover": [COVER, BOX, COVER],
    "power box in the middle": [CODE, BOX, "Then go on and rest."],
    "empty box, cover": [f"{F}json\n{EMPTY}\n{F}", COVER],
    "cover, empty bare line": [COVER, EMPTY],
    "box over several lines": [f'{F}json\n{{\n  "tdp_watts": 8,\n  "gpu_clock_mhz": 800\n}}\n{F}', COVER],
}
# Choice lists the plugin cannot read, to stand in front of the orders above: a bracket left out, one choice
# only, closed too early, a second box inside the box, and never closed at all.
_NAME = f"{F}bonsai-strategy-branches"
_GOOD = '{"question":"Where?","options":[{"id":"a","label":"The bridge"},{"id":"b","label":"The gate"}]}'
BROKEN_LISTS = {
    "bracket missing": f"{_NAME}\n{_GOOD[:-2]}}}\n{F}",
    "one choice": f'{_NAME}\n{{"question":"Where?","options":[{{"id":"a","label":"The bridge"}}]}}\n{F}',
    "closed too early": f"{_NAME}\n{_GOOD[:50]}\n{F}\n{_GOOD[50:]}",
    "box in a box": f"{_NAME}\n{F}json\n{_GOOD}\n{F}\n{F}",
    "never closed": f"{_NAME}\n{_GOOD[:60]}",
}


def _answer(parts: list[str]) -> str:
    return "\n\n".join(["Set this:", *parts, "The end."])


def _expected(parts: list[str]) -> str:
    return _answer([p for p in parts if "tdp_watts" not in p])


def _readable(text: str) -> str:
    """What a person can read without opening a cover. The screen puts every mark on a line of its own first."""
    return "".join(
        chunk for kind, chunk in _split_fenced_segments(move_midline_fence_openers_to_line_start(text) + "\n")
        if not (kind == "fence" and _fence_opener_is_spoiler(chunk))
    )


def _publisher(plugin):
    cover = build_live_spoiler_cover(consent=False, strategy_domain=False, question="q", system_content="")
    return make_delta_publisher(plugin, RID, threading.Event(), {}, cover, False, False)


class _Screen(Plugin):
    """The real plugin, keeping every text the live callback hands to it."""

    def __init__(self):
        super().__init__()
        self.frames: list[str] = []
        self.writing: list[str] = []  # the ones handed on before the answer ended
        self._reset_partial_stream_snapshot(RID)

    def _update_partial_response(self, request_id, text, done, thinking_summary=None, **kwargs):
        self.frames.append(text)
        if not done:
            self.writing.append(text)
        super()._update_partial_response(request_id, text, done, thinking_summary, **kwargs)


def _screen(text: str, mode: str = "speed") -> _Screen:
    """Everything the screen is handed while the AI writes ``text`` three letters at a time."""
    screen = _Screen()
    with patch("backend.ask.ollama_chat_stream.OLLAMA_DELTA_PARSE_INTERVAL_S", 0):
        ask_with_fake_pieces(text, on_delta=_publisher(screen), chunk=3, mode=mode)
    return screen


def _finished(text: str, mode: str = "speed") -> str:
    result = ask_with_fake_pieces(text, mode=mode)
    shown, _applied, _covered = asyncio.run(take_out_power_suggestion_and_cover_ending(
        result["response"], result["assistant_raw"], False, False, "q", False, "", MagicMock()
    ))
    return shown


def _stopped(written: str) -> str:
    """What Stop keeps when the AI has written ``written``, through the live callback and Stop's own reader."""
    screen = _Screen()
    visible = hide_incomplete_strategy_branch_fence(extract_bonsai_status(pieces_for_live_view([written]))[1])
    _publisher(screen)(visible, False, None, raw_text=written)
    return screen._cancelled_response_text(RID, "Request cancelled.")


class PowerLineWhileWrittenTests(unittest.TestCase):
    def test_no_frame_shows_the_block_or_the_hidden_words_and_nothing_vanishes(self):
        for name, parts in ORDERS.items():
            with self.subTest(order=name):
                frames = _screen(_answer(parts)).frames
                self.assertGreater(len(frames), 5)
                before = ""
                for frame in frames:
                    self.assertNotIn("tdp", frame)
                    self.assertNotIn(F + "json", frame)
                    self.assertNotIn("HIDDEN", _readable(frame))
                    self.assertNotIn("{", frame)
                    self.assertTrue(frame.startswith(before.rstrip()), f"{before!r} then {frame!r}")
                    before = frame
                self.assertEqual(frames[-1], _expected(parts))

    def test_a_block_glued_to_the_end_of_a_sentence_is_hidden_too(self):
        frames = _screen("Do not go past that, yeah?" + POWER).frames
        self.assertEqual([f for f in frames if "{" in f], [])
        self.assertEqual(frames[-1], "Do not go past that, yeah?")

    def test_words_glued_to_the_boxes_closing_mark_do_not_keep_the_block(self):
        """"```Then go left.": the mark closes the box, and the words behind it are the answer's."""
        for closer in (f"{F}Then go left.", f"{F} Then go left."):
            text = f"Set this:\n\n{BOX[: -len(F)]}{closer}\nThe end."
            with self.subTest(closer=closer):
                self.assertEqual(_finished(text).split(), "Set this: Then go left. The end.".split())
                for frame in _screen(text).frames:
                    self.assertNotIn("tdp", frame)
                    self.assertNotIn(F, frame)
        for box in (f"{F}json {POWER}{F}", f"{F}json\n{POWER}{F}", f"{F}json {POWER}\n{F}"):  # marks on the block's own line
            for after in (" Then go left.", "Then go left.", "\nThen go left."):
                text = f"Set this:\n\n{box}{after}\nThe end."
                with self.subTest(box=box, after=after):
                    self.assertEqual(_finished(text).split(), "Set this: Then go left. The end.".split())
                    for frame in _screen(text).frames:
                        self.assertNotIn("tdp", frame)
        another = f"Set this:\n\n{BOX[: -len(F)]}{F}bash\nrun it\n{F}\nThe end."  # a new box, its forerunner left open
        self.assertEqual(_finished(another), f"Set this:\n\n{F}bash\nrun it\n{F}\nThe end.")

    def test_a_box_with_other_things_in_it_shows_whole(self):
        for text in (
            f"The shape:\n\n{F}json\n// example only\n{POWER}\n{F}\n\nDone.",
            f"The shape:\n\n{F}json\n{{\"profile\": 1}}\n{F}\n\nDone.",
            f"Type `{POWER}` in the box.",
        ):
            with self.subTest(text=text):
                self.assertEqual(_screen(text).frames[-1], text)

    def test_a_block_half_written_never_shows(self):
        for tail in (f"{F}json\n{POWER}", f"{F}json\n{POWER}\n``", F + 'json\n{"tdp_w', '{"tdp_watts": 1', F + "js"):
            with self.subTest(tail=tail):
                for frame in _screen("Set this:\n\n" + tail).writing:
                    self.assertTrue("Set this:".startswith(frame.rstrip()), repr(frame))


def _letter_by_letter(text: str) -> list:
    return [hide_power_block_while_writing(text[:end]) for end in range(1, len(text) + 1)]


class PowerLineWithNoEndTests(unittest.TestCase):
    """A closing brace that never comes: the words after the line are not held until the answer ends."""

    def test_an_empty_line_or_two_hundred_letters_end_the_waiting(self):
        for text in (
            'Set this:\n\n{"tdp_watts": 8\n\nThen rest at the bench. Dodge left.',
            'Set this: {"tdp_watts": 8 and ' + "go on resting at the bench. " * 9 + "Then rest at the bench.",
            f'Set this:\n\n{F}json\n{{"tdp_watts": 8\n\nThen rest at the bench. Dodge left.',
        ):
            with self.subTest(text=text[:40]):
                shown = _letter_by_letter(text)
                self.assertIn("Then rest", shown[-5])
                self.assertEqual(shown[-1], text)

    def test_a_brace_far_below_does_not_take_the_sentences_with_it(self):
        text = 'A.\n\n{"tdp_watts": 8\n\nThis sentence stays.\n}'
        self.assertIn("This sentence stays.", strip_tdp_recommendation_block(text))


class PowerLineBesideOtherBoxesTests(unittest.TestCase):
    def test_a_code_box_in_another_language_never_gets_shorter(self):
        box = "{}\n{{x = 1}}\n{}"
        for opener, closer in ((f"{F}python", F), (f"{F} lua", F), (f"````c++", "````"), (f"- {F}ini", f"  {F}")):
            text = f"Try this:\n\n{box.format(opener, closer)}\n\nDone."
            with self.subTest(opener=opener):
                shown = _letter_by_letter(text)
                for before, after in zip(shown, shown[1:]):
                    self.assertTrue(after.startswith(before), (before, after))
                self.assertEqual(shown[-1], text)


class PowerLineBesideEveryCoverSpellingTests(unittest.TestCase):
    def test_a_block_below_a_cover_stuck_to_a_word_still_goes(self):
        openers = json.loads((Path(__file__).parent / "contracts" / "cover-name-spellings.json").read_text("utf-8"))
        for opener in [o for o in openers["openers"] if o.startswith("`")]:
            mark = opener[: len(opener) - len(opener.lstrip("`"))]
            text = f"Look. The{opener}\nHIDDEN WORDS\n{mark}\n\n{POWER}\n\nThe end."
            with self.subTest(opener=opener):
                self.assertNotIn("tdp", strip_tdp_recommendation_block(text))
                for frame in _letter_by_letter(text):
                    self.assertNotIn("tdp", frame)


class PowerLineFinishedTests(unittest.TestCase):
    def test_every_order_comes_out_without_the_block_and_with_its_covers(self):
        for name, parts in ORDERS.items():
            with self.subTest(order=name):
                self.assertEqual(_finished(_answer(parts)), _expected(parts))

    def test_an_empty_block_does_not_stay_as_a_code_box(self):
        for block in (EMPTY, f"{F}json\n{EMPTY}\n{F}"):
            with self.subTest(block=block):
                self.assertEqual(_finished("Nothing to change here.\n\n" + block), "Nothing to change here.")

    def test_a_block_before_a_stray_indented_mark_still_goes(self):
        text = f"1. Lower the limit.\n\nReason: it runs cooler.\n    {POWER}\n    {F}\n"
        self.assertNotIn("tdp", strip_tdp_recommendation_block(text))

    def test_taking_the_block_out_never_opens_a_cover(self):
        cover = f"{F}bonsai-spoiler\nHIDDEN WORDS\n  {F}"
        for text in (
            f"- tip\n\n{POWER}\n  {F}bonsai-spoiler\nHIDDEN WORDS\n  {F}",
            f"- tip\n\n{BOX}\n  {cover}",
            f"- {F}bonsai-spoiler\n  HIDDEN WORDS\n  {F}\n{POWER}\n{F}\ncode\n{F}",
            f"The{F}bonsai-spoiler\nHIDDEN WORDS\n{F}\n{POWER}\n{F}bonsai-spoiler\nHIDDEN TOO\n{F}",
        ):
            with self.subTest(text=text):
                shown = strip_tdp_recommendation_block(text)
                self.assertEqual(shown.count("bonsai-spoiler"), text.count("bonsai-spoiler"))
                self.assertLessEqual(_readable(shown).count("HIDDEN"), _readable(text).count("HIDDEN"))


class PowerLineAfterStopTests(unittest.TestCase):
    def test_a_stop_at_any_letter_keeps_no_block_and_no_hidden_words(self):
        for name, parts in ORDERS.items():
            text = _answer(parts)
            for at in range(4, len(text), 2):
                with self.subTest(order=name, at=at):
                    kept = _stopped(text[:at])
                    self.assertNotIn("tdp", kept)
                    self.assertNotIn(F + "json", kept)
                    self.assertNotIn("HIDDEN", _readable(kept))

    def test_a_stop_after_a_broken_status_mark_keeps_no_block(self):
        kept = _stopped(f"<bonsai-statu>Checking\nSet this:\n\n{BOX}\n\nThen rest.")
        self.assertNotIn("tdp", kept)
        self.assertIn("Then rest.", kept)


class PowerLineBehindABrokenListTests(unittest.TestCase):
    """The same orders with a broken choice list in front, while written, finished and stopped."""

    def test_no_block_and_no_hidden_words_at_any_moment(self):
        for (which, broken), (name, parts) in itertools.product(BROKEN_LISTS.items(), ORDERS.items()):
            with self.subTest(list=which, order=name):
                text = _answer([broken, *parts])
                seen = _screen(text, mode="strategy").frames
                seen.append(_finished(text, mode="strategy"))
                seen += [_stopped(text[:at]) for at in range(40, len(text), 7)]
                for shown in seen:
                    self.assertNotIn("tdp", shown)
                    self.assertNotIn("HIDDEN", _readable(shown))


if __name__ == "__main__":
    unittest.main()
