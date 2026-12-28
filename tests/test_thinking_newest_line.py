"""Title: The newest line of the AI's thinking tells nothing the covers hide, not for a moment

Purpose: While an AI thinks without writing headings, the screen draws the newest line of its thinking under the
question. That line is handed over from the whole thinking, covered, in whole lines and sentences only. These tests
read it after every single letter.
Used for: backend/ask/thinking_newest_lines.py, through the live view of one Ask.
Solves: The live thinking is the newest 600 letters, covered after they were cut out, so a hidden block opened
before them was not seen, and a half-written sentence stood there as it was typed.
Does not: Draw the line, or pick it from the lines handed over (LiveThinkingBlock.test.tsx).

How it works: the covers are the ones the Ask builds (build_live_spoiler_cover). The last group runs the plugin's
own background Ask against the stand-in AI over real HTTP, one letter a piece, and keeps every line published.
"""

from __future__ import annotations

import time
import unittest
from typing import Any
from unittest.mock import patch

from stand_in_ask_harness import StandInAsk, reply

from test_game_ai_request_story_game_named import SmallLibraryAskSetup
from plugin_settings_file_harness import PluginSettingsFileMixin

from backend.answer.response_verify import build_live_spoiler_cover
from backend.ask.game_ai_request import run_game_ai_request
from backend.ask.thinking_newest_lines import NewestThinkingLines
from backend.spoilers.unfound_boss_names import UnfoundBossName

FENCE = "`" * 3


def every_letter(thinking: str, *, names=(), question="where do I go next?", consent=False, ending=False):
    """The lines handed to the screen after each letter of ``thinking``."""
    cover = build_live_spoiler_cover(
        consent=consent, strategy_domain=True, app_id="367520", app_name="Hollow Knight",
        question=question, system_content="", names_to_cover=names,
    )
    if ending:
        cover = cover.for_an_ending()
    lines = NewestThinkingLines(cover.thinking, ending, cover.covers_on)
    frames = []
    for end in range(1, len(thinking) + 1):
        lines.note(thinking[:end])
        frames.append(lines.field()["reasoning_newest"])
    return frames


def newest(frame: str) -> str:
    return frame.split("\n")[-1]


class NothingTheCoversHideIsEverInTheLine(unittest.TestCase):
    def test_a_found_boss_is_never_readable_not_even_half_written(self) -> None:
        frames = every_letter(
            "The area is Greenpath.\nThe False Knight guards the door. Jump over him.\nRest at the bench.\nWalk on.\n",
            names=("False Knight",),
        )

        for frame in frames:
            for never in ("False", "Knig"):
                self.assertNotIn(never, frame)
        self.assertIn("[hidden] Jump over him.", frames[-1])
        self.assertEqual(newest(frames[-1]), "Rest at the bench.")

    def test_a_boss_that_no_note_brought_is_never_readable(self) -> None:
        frames = every_letter(
            "Walk left.\nThen Gruz Mother wakes up. Heal first.\nThe key is behind her.\n",
            names=(UnfoundBossName("Gruz Mother"),),
        )

        for frame in frames:
            for never in ("Gruz", "Moth"):
                self.assertNotIn(never, frame)
        self.assertIn("[hidden] Heal first.", frames[-1])

    def test_a_name_with_a_full_stop_in_it_waits_as_a_whole(self) -> None:
        frames = every_letter("Look for Mr. Mushroom in the caves. Then go.\nWalk on.\n", names=("Mr. Mushroom",))

        for frame in frames:
            for never in ("Mr", "Mush"):
                self.assertNotIn(never, frame)
        self.assertEqual(frames[-1], "[hidden] [hidden] Then go.")  # the full stop makes it two sentences

    def test_a_name_cut_in_two_by_a_line_break_never_shows_its_first_half(self) -> None:
        frames = every_letter("Beware of the False\nKnight by the door.\nRest first.\nWalk on.\n", names=("False Knight",))

        for frame in frames:
            self.assertNotIn("False", frame)
        self.assertEqual(newest(frames[-1]), "Rest first.")

    def test_a_hidden_block_and_a_marked_word_inside_the_thinking_read_hidden(self) -> None:
        frames = every_letter(
            f"I plan the answer.\n{FENCE}bonsai-spoiler\nThe boss is your father.\n{FENCE}\n"
            "[[spoiler]]The queen[[/spoiler]] comes later. So rest.\nWalk on.\n"
        )

        for frame in frames:
            for never in ("father", "boss is", "queen", "quee", "spoiler", FENCE):
                self.assertNotIn(never, frame)
        self.assertIn("[hidden]", frames[-1])
        self.assertEqual(newest(frames[-1]), "[hidden] comes later. So rest.")

    def test_a_hidden_block_opened_long_before_the_newest_letters_stays_hidden(self) -> None:
        secret = "The queen dies in the last hour. " * 30  # far past the 600 letters of the live thinking
        frames = every_letter(f"I plan the answer.\n{FENCE}bonsai-spoiler\n{secret}\nShe is gone.\n")

        for frame in frames[::7]:
            self.assertNotIn("queen", frame)
            self.assertNotIn("gone", frame)

    def test_a_question_about_the_ending_gets_no_line_at_all(self) -> None:
        frames = every_letter("The queen dies at the end.\nI must hide it.\n", ending=True)

        self.assertEqual(set(frames), {""})


class ATwistToldWithoutANameOrAMarkIsNotShown(unittest.TestCase):
    """No cover can know such words. A line in which the AI speaks of hiding something is not shown, nor the line
    right after it: the line before it stays."""

    def test_the_line_and_the_one_after_it_are_left_out(self) -> None:
        frames = every_letter(
            "I plan the answer.\nThen look.\nThe twist is that he is your father, I must hide that.\n"
            "He built the city for her.\nRest at the bench.\nWalk on.\n"
        )

        for frame in frames:
            for never in ("twist", "father", "built"):
                self.assertNotIn(never, frame)
        self.assertEqual(frames[-1].split("\n"), ["I plan the answer.", "Rest at the bench."])

    def test_a_sentence_before_the_telling_one_on_the_same_line_is_never_shown(self) -> None:
        frames = every_letter("I plan the answer.\nThen look.\nHe is your father. That is the big secret.\n")

        for frame in frames:
            self.assertNotIn("father", frame)
        self.assertEqual(frames[-1], "I plan the answer.")

    def test_each_way_of_speaking_about_it(self) -> None:
        for told in (
            "No spoilers, so keep him out.", "I should hide what he does.", "This is hidden from the player.",
            "A major reveal waits there.", "That is a secret.", "Do not reveal it.", "The ending is grim.",
            "Who dies here matters.", "I must not mention the father.", "Avoid saying who he is.",
            "I will not give it away.", "How the story ends is grim.", "There is a plot twist.",
            "Keep this to myself.", "The queen dies in the epilogue.",
        ):
            with self.subTest(told):
                frames = every_letter(f"{told}\nHe is your father.\nRest now.\nWalk on.\n")

                for frame in frames:
                    self.assertNotIn("father", frame)
                    self.assertNotIn(told[:12], frame)
                self.assertEqual(frames[-1], "Rest now.")

    def test_a_blank_line_between_does_not_let_the_next_line_through(self) -> None:
        frames = every_letter("That is the twist.\n\n```\nHe is your father.\nRest now.\n")

        for frame in frames:
            self.assertNotIn("father", frame)

    def test_with_nothing_before_it_there_is_no_line(self) -> None:
        frames = every_letter("That is the twist.\nHe is your father.\n")

        self.assertEqual(set(frames), {""})

    def test_where_the_person_allowed_spoilers_every_line_shows(self) -> None:
        frames = every_letter("I plan. The twist is that he is your father.\n", consent=True)

        self.assertIn("father", frames[-1])
        self.assertIn("I plan.", frames)


class ALineShowsOnlyOnceTheNextOneIsWhole(unittest.TestCase):
    """What is hidden is often said first and named a secret only in the line after it."""

    def test_the_line_before_the_telling_one_is_never_shown(self) -> None:
        frames = every_letter("I plan the answer.\nHe is your father.\nI must hide that.\nRest now.\nWalk on.\n")

        for frame in frames:
            self.assertNotIn("father", frame)

    def test_the_newest_line_waits_for_the_one_after_it(self) -> None:
        self.assertEqual(set(every_letter("He is your father.\n")), {""})
        self.assertEqual(every_letter("Walk on.\nHe is your father.\n")[-1], "Walk on.")
        self.assertEqual(set(every_letter("Walk on.\nHe is your father")), {""})

    def test_with_spoilers_allowed_nothing_waits(self) -> None:
        self.assertEqual(every_letter("He is your father.\n", consent=True)[-1], "He is your father.")


class TheLineIsWholeAndOnlyForThinkingWithoutHeadings(unittest.TestCase):
    def test_while_covers_are_on_only_whole_lines_are_handed_over(self) -> None:
        """A later sentence of a line may say the one before it was to be hidden."""
        frames = every_letter("Money stays where you fell. Go back for it.\nThen rest at the bench.\nThen walk")

        seen = [frame for i, frame in enumerate(frames) if i == 0 or frame != frames[i - 1]]
        self.assertEqual(seen, ["", "Money stays where you fell. Go back for it."])

    def test_with_spoilers_allowed_whole_sentences_are_handed_over_too(self) -> None:
        frames = every_letter("Money stays where you fell. Go back for it.\nThen rest at the bench", consent=True)

        seen = [frame for i, frame in enumerate(frames) if i == 0 or frame != frames[i - 1]]
        self.assertEqual(seen, [
            "",
            "Money stays where you fell.",
            "Money stays where you fell. Go back for it.",
        ])

    def test_once_a_heading_is_written_there_is_no_line(self) -> None:
        for heading in ("1.  **Analyze the Request:**", "2.  Consult Local Knowledge Base:"):
            with self.subTest(heading):
                frames = every_letter(f"Here is how I will work.\nFirst I look.\n{heading}\n    *   The bench is near.\n")

                self.assertIn("Here is how I will work.", frames)
                self.assertEqual(frames[-1], "")

    def test_an_indented_number_and_a_half_written_number_are_no_heading(self) -> None:
        frames = every_letter("The ways are these.\n    1. walk\n    2. jump over\n    3. rest\n4. ")

        self.assertEqual(newest(frames[-1]), "2. jump over")

    def test_an_ai_that_does_not_think_is_given_no_line(self) -> None:
        lines = NewestThinkingLines(lambda text, done: text, False)
        lines.note("")

        self.assertEqual(lines.field(), {})

    def test_a_long_thinking_hands_over_only_its_newest_lines(self) -> None:
        lines = NewestThinkingLines(lambda text, done: text, False)
        lines.note("".join(f"Line number {n} of the plan.\n" for n in range(100)) + "x" * 1000 + " end. \nWalk on.\n")

        handed = lines.field()["reasoning_newest"].split("\n")
        self.assertEqual(len(handed), 12)
        self.assertEqual(handed[-2], "Line number 99 of the plan.")
        self.assertEqual(len(handed[-1]), 300)


class ThroughThePluginsOwnAsk(StandInAsk, unittest.IsolatedAsyncioTestCase):
    THINKING = (
        f"Money stays where you fell.\n{FENCE}bonsai-spoiler\nThe boss is your father.\n{FENCE}\n"
        "Rest at the bench. Then walk east.\nThen stop there.\n"
    )

    async def _lines(self, question: str) -> tuple[list[str], dict]:
        published: list[str] = []
        kind = type(self.plugin)
        real = kind._update_partial_response

        def update(plugin, request_id, text, done, status=None, **kwargs):
            if "reasoning_newest" in kwargs:
                published.append(kwargs["reasoning_newest"])
            return real(plugin, request_id, text, done, status, **kwargs)

        how = patch.object(kind, "_update_partial_response", update)
        how.start()
        self.addCleanup(how.stop)
        state = await self.ask(
            [reply("Walk east.", thinking=self.THINKING, think_pause=0)], question=question, every_letter=True
        )
        return published, state

    async def test_the_lines_arrive_with_the_hidden_block_shut(self) -> None:
        published, state = await self._lines("how do i reach the city")

        self.assertGreater(len(published), 50)
        for frame in published:
            self.assertNotIn("father", frame)
        self.assertEqual(published[-1].split("\n"), [
            "Money stays where you fell.", "[hidden]", "Rest at the bench. Then walk east.",
        ])
        self.assertIn("[hidden]", str(state.get("reasoning_text")))

    async def test_an_ending_question_publishes_no_words(self) -> None:
        published, _state = await self._lines("How does the story end?")

        self.assertEqual(set(published), {""})


class TheScreensPollCarriesTheLine(PluginSettingsFileMixin, SmallLibraryAskSetup, unittest.IsolatedAsyncioTestCase):
    """A boss whose note was held back: the name is not in what was sent to the AI, and the line still covers it."""

    RID = 21

    async def asyncSetUp(self) -> None:
        self.start_plugin_with_settings_file()
        self._write_settings(self.settings)
        self.plugin._reset_partial_stream_snapshot(self.RID)

    async def test_the_boss_is_never_readable_in_a_polled_line(self) -> None:
        thinking = "Grimthak is unknown.\nMaybe the Soul Master is meant.\nI answer in general.\nThen I stop.\n"
        polls: list[dict] = []

        def speaks(*args: Any, **kw: Any) -> dict[str, Any]:
            for end in range(1, len(thinking) + 1):
                kw["on_delta"].note_thinking(thinking[:end])
                kw["on_delta"]("", False, reasoning_partial=thinking[:end])
                pending = {"status": "pending", "request_id": self.RID, "started_at": time.time()}
                polls.append(self.plugin._merge_partial_into_background_status(pending))
            return {"success": True, "status": 200, "model": "gemma4:e2b-it-qat", "response": "Heal.",
                    "assistant_raw": "Heal."}

        service = "backend.ask.ollama_ask_service"
        with (
            patch.object(type(self.plugin), "PARTIAL_RESPONSE_FLUSH_INTERVAL_S", 0),
            patch(f"{service}.list_installed_ollama_tags", return_value=["gemma4:e2b-it-qat"]),
            patch(f"{service}.probe_ollama_http_ok", return_value=True),
            patch(f"{service}.post_ollama_chat", side_effect=speaks),
        ):
            await run_game_ai_request(
                self.plugin, "How do I defeat the boss named Grimthak in this game", "127.0.0.1:11434",
                app_id="367520", app_name="Hollow Knight", ask_mode="strategy", token_stream_request_id=self.RID,
            )

        for poll in polls:
            self.assertNotIn("Soul", str(poll.get("reasoning_newest")))
        self.assertEqual(str(polls[-1].get("reasoning_newest")).split("\n"),
                         ["Grimthak is unknown.", "[hidden]", "I answer in general."])


if __name__ == "__main__":
    unittest.main()
