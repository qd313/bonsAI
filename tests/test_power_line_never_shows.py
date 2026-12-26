"""Title: The AI's power block is not in a finished answer, and taking it out never opens a cover

Purpose: An answer can carry a block of machine words about the power limit, bare on a line or alone in a
code box. These tests check the finished answer a person reads.
Used for: plan 118 package 1 (an empty block stayed as a code box).
Solves: A block with no number in it was not seen as the power block.
Does not: Test the power suggestion itself (test_game_ai_request.py does).
How it works: the answer is read from a fake AI and cleaned by the same steps a real Ask takes.
"""
from __future__ import annotations

import asyncio
import unittest
from unittest.mock import MagicMock

from backend_module_stubs import install_fcntl_and_decky_stubs, install_pwd_stub

install_fcntl_and_decky_stubs()
install_pwd_stub()

from backend.answer.response_verify import (  # noqa: E402
    _fence_opener_is_spoiler,
    _split_fenced_segments,
)
from backend.ask.ask_answer_cleanup import take_out_power_suggestion_and_cover_ending  # noqa: E402
from backend.power.tdp_intent import strip_tdp_recommendation_block  # noqa: E402
from backend.spoilers.fence_marks_on_own_line import move_midline_fence_openers_to_line_start  # noqa: E402
from fake_ollama_stream import ask_with_fake_pieces  # noqa: E402

F = "`" * 3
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


def _finished(text: str, mode: str = "speed") -> str:
    result = ask_with_fake_pieces(text, mode=mode)
    shown, _applied, _covered = asyncio.run(take_out_power_suggestion_and_cover_ending(
        result["response"], result["assistant_raw"], False, False, "q", False, "", MagicMock()
    ))
    return shown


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


if __name__ == "__main__":
    unittest.main()
