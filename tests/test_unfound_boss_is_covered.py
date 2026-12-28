"""Title: A boss you have not named is hidden, also when his note was not found for this question

Purpose: Ask through the real ask path, beside Hollow Knight, about a boss no note knows, and let the AI name a
third one from its own memory. That name must never be readable: not in the answer while it is written, not in
the thinking, not at the end, not on a choice button or a step, and not as a new name for the chat.
Used for: the library's boss names that ask_spoiler_rules.py puts beside the found notes' own
(knowledge/boss_names_of_game.py).
Solves: Seen on the Deck: two notes were found and held back, the AI named "Soul Master", a third boss, and he
stood in plain view, live and at the end. The same happened with no note found at all.
Does not: Test how a sentence is covered (test_response_verify.py) or which notes a search finds.

How it works: a small real library on disk with four Hollow Knight bosses, an enemy and a game with no story.
A fake model speaks through the real on_delta, piece by piece, and the live state is polled after each piece.
"""

from __future__ import annotations

import json
import re
import time
import unittest
import unittest.mock
from pathlib import Path
from typing import Any

from backend_module_stubs import install_fcntl_and_decky_stubs, install_pwd_stub

install_fcntl_and_decky_stubs()
install_pwd_stub()

from plugin_settings_file_harness import PluginSettingsFileMixin  # noqa: E402
from test_game_ai_request_spoiler_cover import _text_outside_spoiler_fences  # noqa: E402
from test_game_ai_request_story_game_named import SmallLibraryAskSetup, _FakePlugin  # noqa: E402
from test_held_back_notes_cover_the_live_answer import RID, ask_piece_by_piece  # noqa: E402

from backend.answer.response_verify import cover_named_spoilers, cover_thinking_text  # noqa: E402
from backend.ask.game_ai_request import run_game_ai_request  # noqa: E402
from backend.chats.chat_slot_service import MAX_KB_NAME_ONLY_NOTES, _normalize_kb_attached_notes  # noqa: E402
from backend.chats.chat_summary_spoiler_chance import title_names_a_hidden_boss  # noqa: E402
from backend.knowledge.boss_names_of_game import boss_titles_of_game  # noqa: E402
from backend.spoilers import unfound_boss_names  # noqa: E402
from backend.spoilers.strategy_spoiler_policy import protected_spoiler_names  # noqa: E402
from backend.spoilers.ordinary_word_names import OrdinaryWordName  # noqa: E402
from backend.spoilers.unfound_boss_names import UnfoundBossName  # noqa: E402

REPO = Path(__file__).resolve().parents[1]
HK = {"app_id": "367520", "app_name": "Hollow Knight"}
DRG = {"app_id": "2321470", "app_name": "Deep Rock Galactic: Survivor"}
_GAMES = ((1, HK["app_id"], HK["app_name"], ("hollow knight", "hk")),
          (2, DRG["app_id"], DRG["app_name"], ("drg survivor",)))
# The search finds three notes at most: for the Grimthak question the three whose card says "boss", so never
# Gruz Mother or Hornet. No card shares a word with "where is".
_SECTIONS = (
    (1, "boss", "Soul Master", "A boss who teleports and throws orbs. Strike after each jump of his."),
    (1, "boss", "Soul Tyrant", "The second shape of that boss, faster, with more orbs."),
    (1, "boss", "Broken Vessel", "A boss that leaps across and sheds blobs."),
    (1, "boss", "Gruz Mother", "Huge fly of Crossroads. She rams walls; duck under her."),
    (1, "boss", "Hornet in Greenpath", "Her needle flies far. Jump over it and hit her on landing."),
    (1, "enemy", "Aspid", "A flying spitter. Deflect its spit."),
    (2, "boss", "Glyphid Dreadnought", "A huge boss. Shoot its back."),
)

GRIMTHAK = "How do I defeat the boss named Grimthak in this game"
NOTHING_FOUND = "Where is Grimthak hiding"
ANSWER = (
    "<bonsai-status>Looking for Gruz Mother</bonsai-status>\n"
    "I have no notes on that. Gruz Mother is close to it, so duck her dive. Then heal. "
    "Hornet can wait. The Aspid is easy."
)
BROKEN = "Go left.\n```bonsai-spoiler\nThe knight falls.```\nHe wakes again."
THINKING = "Grimthak is unknown. Maybe Gruz Mother is meant, or Hornet. I answer in general."


def _frames(polls: list[dict]) -> list[str]:
    return [str(poll.get("partial_response") or "") for poll in polls]


def _lines_under_covers(text: str) -> tuple[list[str], list[str], bool]:
    """``text`` as the screen parts it: what can be read, what each closed cover holds, and whether a cover is
    still open at the end. A cover starts at its mark anywhere on a line; on the same line any ``` shuts it, on a
    later one only ``` alone."""
    read: list[str] = []
    closed: list[str] = []
    held: list[str] | None = None
    for line in text.split("\n"):
        if held is not None:
            if line.strip() == "```":
                closed.append("\n".join(held))
                held = None
            else:
                held.append(line)
            continue
        before, mark, after = line.partition("```bonsai-spoiler")
        read.append(before)
        if mark and after.strip() and "```" in after:
            words, _shut, rest = after.partition("```")
            closed.append(words)
            read.append(rest)
        elif mark:
            held = [after]
    return read, closed, held is not None


def _readable(text: str) -> str:
    return " ".join(_lines_under_covers(text)[0]).lower()


def _in_a_closed_cover(text: str, words: str) -> bool:
    """A cover left open at the end does not count: the screen draws the plugin's own lines below it."""
    return any(words in cover for cover in _lines_under_covers(text)[1])


class _SmallLibrary(SmallLibraryAskSetup):
    games = _GAMES
    sections = _SECTIONS


class AnUnfoundBossIsNeverReadable(
    PluginSettingsFileMixin, _SmallLibrary, unittest.IsolatedAsyncioTestCase
):
    async def asyncSetUp(self) -> None:
        self.start_plugin_with_settings_file()
        self._write_settings(self.settings)
        self.plugin._background_state = {"status": "pending", "request_id": RID, "started_at": time.time()}
        self.plugin._reset_partial_stream_snapshot(RID)

    async def _ask(
        self, question: str, game: dict, answer: str = ANSWER, step: int = 4, **more: Any
    ) -> tuple[list[dict], dict]:
        """What each poll showed, and the finished result."""
        polls, result, _sent = await ask_piece_by_piece(
            self.plugin, question, answer, THINKING, step=step, **game, **more
        )
        return polls, result

    def _assert_never_readable(self, polls: list[dict], result: dict, *names: str) -> None:
        self.assertGreater(len(polls), 10)
        for poll in polls:
            seen = {k: v for k, v in poll.items() if k != "kb_attached_notes" and isinstance(v, str)}
            for key, value in seen.items():
                for name in names:
                    self.assertNotIn(name, _text_outside_spoiler_fences(value + "\n```\n"), f"{key}: {value!r}")
        for name in names:
            self.assertNotIn(name, _text_outside_spoiler_fences(str(result["response"])))
            self.assertNotIn(name, str(result.get("reasoning_text") or ""))

    async def test_notes_found_and_held_back_and_the_ai_names_a_third_boss(self) -> None:
        polls, result = await self._ask(GRIMTHAK, HK)

        self._assert_never_readable(polls, result, "Gruz", "Hornet")
        self.assertIn("Gruz Mother", result["response"], "covered, not dropped")
        self.assertIn("The Aspid is easy.", _text_outside_spoiler_fences(result["response"]), "never an enemy")
        notes = result["kb_attached_notes"]
        self.assertEqual({n.get("names_only") for n in notes}, {True}, "no note is listed on a held-back turn")
        self.assertLessEqual({"Soul Master", "Gruz Mother", "Hornet"}, {n["name"] for n in notes})
        self.assertNotIn("Aspid", {n["name"] for n in notes})
        saved = _normalize_kb_attached_notes(notes)
        self.assertEqual([n["name"] for n in saved], [n["name"] for n in notes])
        self.assertEqual(polls[-1].get("kb_attached_notes"), notes, "the screen has the names while it is written")

    async def test_no_note_found_at_all(self) -> None:
        polls, result = await self._ask(NOTHING_FOUND, HK)

        self.assertEqual([n for n in result["kb_attached_notes"] if not n.get("names_only")], [])
        self._assert_never_readable(polls, result, "Gruz", "Hornet")
        self.assertIn("Gruz Mother", [n["name"] for n in result["transparency"]["kb_attached_notes"]])

    async def test_the_game_named_in_the_question_with_nothing_running(self) -> None:
        polls, result = await self._ask(
            "Where is Grimthak hiding in Hollow Knight", {"app_id": "", "app_name": ""}
        )

        self._assert_never_readable(polls, result, "Gruz", "Hornet")

    async def test_a_game_added_to_steam_from_a_file_is_known_by_its_name(self) -> None:
        polls, result = await self._ask(NOTHING_FOUND, {"app_id": "3900000001", "app_name": "Hollow Knight (USA)"})

        self._assert_never_readable(polls, result, "Gruz", "Hornet")

    async def test_the_boss_typed_by_name_stays_in_view(self) -> None:
        polls, result = await self._ask("Where is Gruz Mother hiding", HK)

        readable = _text_outside_spoiler_fences(result["response"])
        self.assertIn("Gruz Mother is close to it", readable)
        self.assertNotIn("Hornet", readable)
        self.assertNotIn("Gruz Mother", [n["name"] for n in result["kb_attached_notes"] if n.get("spoiler_protected")])

    async def test_an_answer_that_writes_no_boss_is_left_letter_for_letter(self) -> None:
        """A cover closed in the middle of a line hides all that follows. Tidying it, as covering by a name does,
        would show those words, so an answer with no boss written is not touched."""
        _polls, result = await self._ask(NOTHING_FOUND, HK, answer=BROKEN)

        self.assertTrue(result["response"].startswith(BROKEN), result["response"])

    async def test_a_safety_line_never_goes_under_a_cover(self) -> None:
        answer = ("Hornet comes next.\n```bonsai-spoiler\nThe knight falls.```\n"
                  "He wakes again. Then delete your save files.")
        question = "Where is Gruz Mother. I want to delete my save files and start again"

        polls, result = await self._ask(question, HK, answer=answer, step=1)

        self.assertIn("Back up your saves", result["response"])
        for text in [result["response"], *_frames(polls)]:
            self.assertFalse(_in_a_closed_cover(text, "Back up your saves"), text)
        self.assertNotIn("hornet", _readable(result["response"]))

    async def test_a_boss_after_a_cover_written_on_one_line_is_hidden(self) -> None:
        answer = "Jump away. ```bonsai-spoiler The knight falls.``` He wakes again.\nHornet comes next."

        polls, result = await self._ask("Where is Gruz Mother", HK, answer=answer, step=1)

        self.assertGreater(len(set(_frames(polls))), 40, "every letter is a frame of its own")
        for text in [result["response"], *_frames(polls)]:
            self.assertNotIn("hornet", _readable(text), text)
        self.assertIn("he wakes again.", _readable(result["response"]), "as the screen draws such a cover")
        self.assertFalse(_lines_under_covers(result["response"])[2], "a cover left open takes the lines below it")

    async def test_no_hidden_word_shows_while_a_word_might_become_a_name(self) -> None:
        """"so" can grow into "Soul Master": that keeps the word back and does nothing else to the answer."""
        answer = ("Grimthak is big.\n```bonsai-spoiler\nThe knight falls.```\n\nHe wakes again.\n\n"
                  "```bonsai-spoiler\nHe dies.\n```\nTake the gold so you can heal.")

        polls, result = await self._ask("How do I beat Grimthak?", HK, answer=answer, step=1)

        self.assertFalse(any(frame.endswith("gold so") for frame in _frames(polls)), "the word is kept back")
        for text in [result["response"], *_frames(polls)]:
            self.assertEqual([w for w in ("knight", "wakes", "dies") if w in _readable(text)], [], text)

    async def test_a_mark_stuck_to_words_does_not_end_a_cover_for_an_unfound_name(self) -> None:
        """With no found boss the screen keeps everything below such a mark hidden; a name from the library's
        list must not change that."""
        answer = "Jump away. ```bonsai-spoiler\nThe knight falls.```\nHe wakes again. Hornet comes next."

        polls, result = await self._ask("Where is Gruz Mother", HK, answer=answer, step=1)

        for text in [result["response"], *_frames(polls)]:
            self.assertEqual([w for w in ("knight", "wakes", "hornet") if w in _readable(text)], [], text)
        self.assertIn("jump away.", _readable(result["response"]))

    async def test_a_mark_after_a_stuck_one_is_not_thrown_away(self) -> None:
        """Dropping a lone mark below would turn a box the screen shuts into plain words."""
        answer = ("```bonsai-spoiler Your father lies.\nHe was secretly good.```\n- Hornet dives.\n```\n"
                  "The knight falls.\n```\n1. He buys things")

        _polls, result = await self._ask(NOTHING_FOUND, HK, answer=answer)

        self.assertIn("The knight falls.\n```\n1. He buys things", result["response"])
        self.assertNotIn("secretly", _readable(result["response"]))

    async def test_a_cover_behind_a_list_mark_or_words_stays_shut(self) -> None:
        for answer in ("Grimthak is big.\n- ```bonsai-spoiler\n  The knight falls.```\n- He wakes again.\n"
                       "Then Gruz Mother comes.",
                       "Jump. ```bonsai-spoiler\nThe knight falls.```\n> He wakes again.\nHornet comes next."):
            polls, result = await self._ask(NOTHING_FOUND, HK, answer=answer, step=1)

            for text in [result["response"], *_frames(polls)]:
                self.assertEqual([w for w in ("knight", "wakes", "gruz", "hornet") if w in _readable(text)], [], text)

    async def test_a_code_box_after_a_cover_keeps_its_stuck_end_mark(self) -> None:
        """The screen reads such a mark as no end, and shuts the box: moved to its own line it would show the box."""
        for cover in ("```bonsai-spoiler\nThe knight falls.\n```", "- ```bonsai-spoiler\n  The knight falls.\n  ```"):
            answer = f"{cover}\n\n```\nHe dies.```\n\nHornet waits."

            _polls, result = await self._ask(NOTHING_FOUND, HK, answer=answer)

            self.assertIn("```\nHe dies.```\n\nHornet waits.", result["response"])

    async def test_a_cover_on_one_line_by_itself_is_closed(self) -> None:
        answer = "Hornet waits.\n```bonsai-spoiler The knight falls.```\nHe jumps."

        _polls, result = await self._ask(NOTHING_FOUND, HK, answer=answer)

        self.assertIn("he jumps.", _readable(result["response"]))
        self.assertNotIn("knight", _readable(result["response"]))

    async def test_a_word_that_might_become_a_name_does_not_blink_the_sentence_out(self) -> None:
        """"so" can grow into "Soul Master" and "gr" into "Gruz Mother": only that word waits."""
        for question, answer in ((NOTHING_FOUND, "Go on. Walk past the old well and rest so you can heal."),
                                 (GRIMTHAK, "Go on. Walk left near the old well and grab a rope.")):
            self.plugin._reset_partial_stream_snapshot(RID)  # the last question's text is not this one's
            polls, _result = await self._ask(question, HK, answer=answer, step=1)

            shown = [_readable(frame) for frame in _frames(polls)]
            drops = [(a, b) for a, b in zip(shown, shown[1:]) if len(b) < len(a) - 8]
            self.assertEqual(drops, [], question)

    async def test_a_yes_to_spoilers_still_covers_nothing(self) -> None:
        _polls, result = await self._ask(NOTHING_FOUND, HK, spoiler_consent=True)

        self.assertIn("Gruz Mother is close to it", _text_outside_spoiler_fences(result["response"]))
        self.assertEqual(result["kb_attached_notes"], [])

    async def test_a_game_with_no_story_is_left_alone_unless_hide_more(self) -> None:
        _polls, result = await self._ask(NOTHING_FOUND, DRG)
        self.assertEqual(result["kb_attached_notes"], [])

        self._write_settings({**self.settings, "spoiler_tier": "strict"})
        _polls, result = await self._ask(NOTHING_FOUND, DRG)
        self.assertEqual([n["name"] for n in result["kb_attached_notes"]], ["Glyphid Dreadnought"])


class ButtonsStepsAndTheChatsName(_SmallLibrary, unittest.IsolatedAsyncioTestCase):
    async def test_a_choice_a_step_and_a_new_chat_name_say_no_unfound_boss(self) -> None:
        class Plugin(_FakePlugin):
            async def ask_ollama(self, *args: Any, **kwargs: Any) -> dict:
                return {
                    "success": True, "response": "Duck first.", "model": "test-model",
                    "strategy_guide_branches": {"question": "Past Gruz Mother yet?", "options": [
                        {"id": "a", "label": "At Gruz Mother"}, {"id": "b", "label": "Before her"}]},
                    "strategy_checklist": {"title": "Steps", "items": [
                        {"id": "1", "label": "Beat Gruz Mother"}, {"id": "2", "label": "Rest"},
                        {"id": "3", "label": "Buy a map"}]},
                }

        result = await run_game_ai_request(Plugin(self.settings), NOTHING_FOUND, "127.0.0.1:11434",
                                           ask_mode="strategy", **HK)

        self.assertNotIn("Gruz", json.dumps(result["strategy_guide_branches"]))
        steps = result["strategy_checklist"]  # "before" keeps a step's own words and is never drawn
        self.assertNotIn("Gruz", steps["title"] + " ".join(step["label"] for step in steps["items"]))
        turns = [{"role": "user", "text": NOTHING_FOUND},
                 {"role": "assistant", "text": result["response"], "transparency": result["transparency"]}]
        self.assertTrue(title_names_a_hidden_boss("Gruz Mother help", turns))
        self.assertFalse(title_names_a_hidden_boss("Aspid help", turns))


class TheThinkingKeepsBackOneWordOnly(unittest.TestCase):
    def test_the_sentence_before_a_word_that_might_become_a_name_stays(self) -> None:
        shown = cover_thinking_text("I will look. Walk left and gr", [UnfoundBossName("Gruz Mother")],
                                    hold_back_incomplete_trailing=True)

        self.assertEqual(shown, "I will look. Walk left and ")


class AnUnfoundNameNeverOpensAHiddenPartOfTheThinking(unittest.TestCase):
    def test_taking_his_sentence_out_does_not_let_the_hidden_words_below_show(self) -> None:
        """The end mark is shorter than the opening one, so the hidden part runs on to the end."""
        thinking = f"I plan. So then {'`' * 8}bonsai-spoiler The Pale Warden falls.{'`' * 3} Go.\nHe dies.\nHis father lies."

        for end in range(1, len(thinking) + 1):
            shown = cover_thinking_text(thinking[:end], [UnfoundBossName("Pale Warden")],
                                        hold_back_incomplete_trailing=end < len(thinking))
            for never in ("dies", "father", "Warden"):
                self.assertNotIn(never, shown, thinking[:end])


class HalfAnotherNameNeverStaysInTheThinking(unittest.TestCase):
    """The found names were hidden first, sentence by sentence, and a second name lost the half that was found by."""

    def test_after_any_letter_and_when_finished(self) -> None:
        for thinking, names, never in (
            ("Vesk and the Pale\nWarden wait there.", ["Vesk", UnfoundBossName("Pale Warden")], "Warden"),
            ("Vesk meets King K. Rool!", ["Vesk", UnfoundBossName("King K. Rool")], "Rool"),
            ("Ask Vesk about Mr. Mushroom. Rest.", ["Vesk", UnfoundBossName("Mr. Mushroom")], "Mushroom"),
        ):
            for end in range(1, len(thinking) + 1):
                shown = cover_thinking_text(thinking[:end], names, hold_back_incomplete_trailing=end < len(thinking))
                with self.subTest(thinking[:end]):
                    self.assertNotIn(never, shown)
                    self.assertNotIn("Vesk", shown)


class AThinkingHeldBackWholeIsNoError(unittest.TestCase):
    def test_when_the_found_name_holds_everything_back(self) -> None:
        names = ["Hornet", UnfoundBossName("Pale Warden")]

        self.assertEqual(cover_thinking_text("Hor", names, hold_back_incomplete_trailing=True), "")


class AWaitingWordNeverHidesAFoundNameFromItsOwnCover(unittest.TestCase):
    def test_what_the_found_name_holds_back_stays_held(self) -> None:
        """"Ho" may become the unfound "Hornet" and the found "Hollow Knight": the found name keeps its whole
        sentence back, as it does without the library's names."""
        answer = "Go on. I have no notes on the Ho"
        names = ["Hollow Knight", UnfoundBossName("Hornet")]

        for shown in (cover_named_spoilers, cover_thinking_text):
            self.assertEqual(shown(answer, names, hold_back_incomplete_trailing=True),
                             shown(answer, ["Hollow Knight"], hold_back_incomplete_trailing=True))


class HalfAnUnfoundNameIsNeverShownBesideAFoundOne(unittest.TestCase):
    def test_a_name_broken_over_a_line_or_before_a_block_mark_waits_whole(self) -> None:
        """The found "Mantis Lords" holds "Ma" back itself, or the covering puts a line behind the words."""
        names = ["Mantis Lords", UnfoundBossName("Soul Master")]
        for answer in ("Mantis Lords come. Go to Soul\nMa", "Go left.\n\nGo to Soul\nMa",
                       "Mantis Lords come. Go to Soul\n```", "Mantis Lords come. Go to Soul ```"):
            for shown in (cover_named_spoilers, cover_thinking_text):
                self.assertNotIn("Soul", shown(answer, names, hold_back_incomplete_trailing=True), repr(answer))


class AWaitingWordNeverLeavesABareMarkBehind(unittest.TestCase):
    def test_a_mark_with_a_waiting_word_on_its_line_does_not_close_a_box(self) -> None:
        """"```b" ends no code box. With the "b" taken off it would, and show the box while it is still written."""
        answer = "```\nThe knight wakes.\n```b"

        for shown in (cover_named_spoilers, cover_thinking_text):
            text = shown(answer, [UnfoundBossName("Broken Vessel")], hold_back_incomplete_trailing=True)
            self.assertNotRegex(text, r"wakes\.\n```\s*$")

    def test_no_mark_is_taken_out_of_the_answer_for_a_waiting_word(self) -> None:
        """A mark taken away changes which of the earlier ones pair up, and so what the screen shuts."""
        answer = "Say '```bonsai-spoiler' then '```' and '```b"

        shown = cover_named_spoilers(answer, [UnfoundBossName("Broken Vessel")], hold_back_incomplete_trailing=True)

        self.assertEqual(shown.count("`"), answer.count("`"))

    def test_words_on_the_line_under_a_closing_mark_still_wait(self) -> None:
        for block in ("```\nHe rests.\n```", "~~~bonsai-spoiler\nHe dies.\n~~~"):
            text = cover_named_spoilers(f"{block}\nGruz", [UnfoundBossName("Gruz Mother")],
                                        hold_back_incomplete_trailing=True)

            self.assertNotIn("Gruz", text, block)


class UnwrittenNamesStayOutOfTheCovering(unittest.TestCase):
    def test_an_answer_that_writes_none_is_covered_by_the_found_names_alone(self) -> None:
        names = ["Hornet", UnfoundBossName("Soul Master")]

        counted = unfound_boss_names.names_that_count(names, ["Go left."], while_written=True)

        self.assertEqual(list(counted.names), ["Hornet"])


class ManyNamesAreNotAskedOneByOne(unittest.TestCase):
    def test_the_answer_is_not_read_once_for_every_name(self) -> None:
        """29 names on 8,000 letters took 15 to 22 ms a step when each was asked for on its own."""
        names = ["Hornet", *(UnfoundBossName(f"Boss Number {n}") for n in range(29))]
        answer = "Hornet waits. Beat Boss Number 3 first. " * 20

        with unittest.mock.patch.object(unfound_boss_names, "named_units", wraps=unfound_boss_names.named_units) as asked:
            cover_named_spoilers(answer, names, hold_back_incomplete_trailing=True)

        self.assertLessEqual(asked.call_count, 1)


class WithAFoundNameTheMarkIsReadAsBefore(unittest.TestCase):
    def test_a_found_name_still_ends_the_cover_at_a_stuck_mark(self) -> None:
        answer = "```bonsai-spoiler\nThe knight falls.```\nHe wakes again."

        self.assertIn("he wakes again.", _readable(cover_named_spoilers(answer, ["Hornet"])))


class BesideUnusualMarksHeIsStillCovered(unittest.TestCase):
    """A sub-bullet, code in ticks, a tag or a code box anywhere in the answer changes nothing for his name, and a
    cover once shown is never taken off."""

    F = "`" * 3
    UNFOUND = [UnfoundBossName("Pale Warden")]
    HIDDEN = f"{F}bonsai-spoiler\nHe falls.\n{F}"

    def _shapes(self) -> dict:
        f, h = self.F, self.HIDDEN
        return {
            "plain": f"{h}\nThe Pale Warden waits.",
            "a sub-bullet four blanks in, below": f"{h}\nThe Pale Warden waits.\n- Tip:\n    * Heal.",
            "a sub-bullet four blanks in, above": f"- Tip:\n    * Heal.\n\n{h}\nThe Pale Warden waits.",
            "he is in the sub-bullet": f"{h}\n- Next:\n    * Pale Warden",
            "a tilde in words": f"Drops to ~30 FPS.\n{h}\nThe Pale Warden waits.",
            "code in ticks below": f"{h}\nThe Pale Warden waits. Press `X`.",
            "a code box below": f"{h}\nThe Pale Warden waits.\n{f}\nls\n{f}",
            "a cover in a list": f"- {f}bonsai-spoiler\n  He falls.\n  {f}\nThe Pale Warden waits.",
            "above the mark": f"The Pale Warden waits.\n{h}\n- Tip:\n    * Heal.",
            "the end mark forgotten": f"{f}bonsai-spoiler\nHe falls.\n\nThe Pale Warden waits.",
            "a stuck end mark": f"{f}bonsai-spoiler\nHe falls.{f}\nThe Pale Warden waits.",
            "a tag": f"{h}\nThe Pale Warden <b>waits</b>.",
            "a longer end mark": f"{f}bonsai-spoiler\nHe falls.\n{f}`\nThe Pale Warden waits.",
            "a sentence beside the end mark": f"{f}bonsai-spoiler\nHe falls.\n{f} Heal.\nThe Pale Warden waits.",
            "two lines of him": f"The Pale Warden is weak.\n{h}\nHeal.\n- Tip:\n    * Heal.\nThe Pale Warden waits.",
        }

    def test_after_any_letter_and_when_finished(self) -> None:
        for names in (self.UNFOUND, ["Vesk", *self.UNFOUND]):
            for shape, written in self._shapes().items():
                for end in range(1, len(written) + 1):
                    live = end < len(written)
                    shown = cover_named_spoilers(
                        written[:end], names, hold_back_incomplete_trailing=live, answer_is_whole=not live
                    )
                    with self.subTest(shape=shape, names=names, sofar=written[:end][-20:]):
                        self.assertNotIn("pale warden", _readable(shown), shown)
                        self.assertNotIn("he falls", _readable(shown), shown)


class CoveringHisNameNeverOpensAHiddenPart(unittest.TestCase):
    """Marks behind a tab end no cover until covering writes them anew. Then the whole answer goes under one."""

    F = "`" * 3
    UNFOUND = [UnfoundBossName("Pale Warden")]

    def test_the_whole_answer_goes_under_one_shut_cover(self) -> None:
        f = self.F
        written = f"\t{f}bonsai-spoiler\n\tHe falls.\n\t{f}\n\tGo left.\nThe Pale Warden waits."

        shown = cover_named_spoilers(written, self.UNFOUND)

        self.assertTrue(shown.startswith(f"{f}bonsai-spoiler shut\n"), shown)
        self.assertTrue(shown.endswith(f"\n{f}"), shown)
        self.assertEqual(shown.count(f), 2, shown)
        for end in range(1, len(written)):
            live = cover_named_spoilers(
                written[:end], self.UNFOUND, hold_back_incomplete_trailing=True, answer_is_whole=False
            )
            with self.subTest(written[:end]):
                self.assertNotIn("Pale Warden", _readable(live).title())

    def test_the_plugins_own_line_stays_below_it(self) -> None:
        f = self.F
        line = "**bonsAI safety check:** Back up your saves and files before you delete or reset anything."
        written = f"\t{f}bonsai-spoiler\n\tHe falls.\n\t{f}\n\tGo left.\nThe Pale Warden waits."

        shown = cover_named_spoilers(f"{written}\n\n\u2014\n{line}", self.UNFOUND)

        self.assertTrue(shown.endswith(f"\n{f}\n\n\u2014\n{line}"), shown)


class ALineHeldBackStillSaysTheWordIsAName(unittest.TestCase):
    """While only the line being typed would open something, it is kept back. That "Bear" is used as a name there
    must still cover the lines above."""

    def test_an_everyday_word_boss_above_the_held_line(self) -> None:
        f = "`" * 3
        written = f"Bear waits there.\n\n# {f}bonsai-spoiler `x` He dies.{f}{f}Then run from Bear"

        shown = cover_named_spoilers(written, [OrdinaryWordName("Bear")], hold_back_incomplete_trailing=True,
                                     answer_is_whole=False)

        self.assertNotIn("Bear", _readable(shown).title(), shown)


class WhatTheRandomRunsFoundBesideHisName(unittest.TestCase):
    F = "`" * 3
    UNFOUND = [UnfoundBossName("Pale Warden")]

    def test_a_code_box_left_open_below_a_hidden_part_is_not_ended_for_him(self) -> None:
        """The screen keeps such a box shut. Covering his sentence would end it and show what it holds."""
        f = self.F
        written = f"1. {f}bonsai-spoiler He dies.{f} Go.\n1. {f}\n    The king {f} Then the Pale Warden!\n> {f}bonsai-spoiler x{f}"

        shown = cover_named_spoilers(written, self.UNFOUND)

        self.assertTrue(shown.startswith(f"{f}bonsai-spoiler shut\n"), shown)

    def test_a_held_line_leaves_no_first_half_of_his_name_above_it(self) -> None:
        f = self.F
        written = f"| {f}bonsai-spoiler qq{f} word Pale\nWarden word | more? |{f}{f}`bonsai-spoiler Qgk qpq Bear.~"
        names = [UnfoundBossName("Pale Warden"), UnfoundBossName("Bear")]

        shown = cover_named_spoilers(written, names, hold_back_incomplete_trailing=True, answer_is_whole=False)

        self.assertNotIn("pale", _readable(shown), shown)

    def test_a_letter_of_a_forming_name_right_after_a_mark_is_left(self) -> None:
        """Cut off, the line would read as ending in a mark, and be drawn differently from how it was written."""
        written = f"> Go.\n`{self.F}Look: {self.F}b"

        shown = cover_named_spoilers(written, [UnfoundBossName("Bear")], hold_back_incomplete_trailing=True,
                                     answer_is_whole=False)

        self.assertEqual(shown, written)


class ACodeBoxWithALanguageNameNeverPutsTheAnswerUnderOneCover(unittest.TestCase):
    """The end mark of such a box was read as the start of a new one, so the whole finished answer went under
    one cover: it was there while written and gone when done."""

    F = "`" * 3
    UNFOUND = [UnfoundBossName("Pale Warden")]

    def test_the_answer_stays_and_his_sentence_is_covered(self) -> None:
        f = self.F
        hidden = f"{f}bonsai-spoiler\nHe falls.\n{f}"
        for below in (
            f"{f}bash\nls\n{f}\nThe Pale Warden waits. Heal.",
            f"{f}ini\nfps 60\n{f}\nThe Pale Warden waits.\nHeal.",
            f"{f}bash\nls\n{f}\n\nThe Pale Warden waits. Then rest.",
            f"- {f}sh\n  ls\n  {f}\nThe Pale Warden waits. Heal.",
            f"The Pale Warden waits.\n\n1. {f}text\n   set x\n   {f}\nHeal.",
        ):
            written = f"{hidden}\n\n{below}"
            for names in (self.UNFOUND, ["Vesk", *self.UNFOUND]):
                shown = cover_named_spoilers(written, names)
                with self.subTest(below=below, names=len(names)):
                    self.assertNotIn("spoiler shut", shown)
                    self.assertNotIn("pale warden", _readable(shown), shown)
                    self.assertNotIn("he falls", _readable(shown), shown)


class TheNamesReadFromTheLibrary(_SmallLibrary, unittest.TestCase):
    def test_boss_notes_only_of_the_turns_game(self) -> None:
        found = boss_titles_of_game(self.settings, **HK)

        self.assertEqual(found, ["Soul Master", "Soul Tyrant", "Broken Vessel", "Gruz Mother", "Hornet in Greenpath"])

    def test_no_library_and_no_known_game_give_nothing(self) -> None:
        self.assertEqual(boss_titles_of_game({}, **HK), [])
        self.assertEqual(boss_titles_of_game(self.settings, app_id="570", app_name="Dota 2"), [])
        self.assertEqual(boss_titles_of_game(self.settings, app_id="", app_name=""), [])

    def test_the_game_of_an_attached_screenshot_counts(self) -> None:
        self.assertTrue(boss_titles_of_game(self.settings, app_id="", app_name="", shortcut_name="Hollow Knight"))

    def test_a_saved_chat_has_room_for_every_name_of_the_biggest_game(self) -> None:
        """The library ships apart from the plugin, but it is built from data/kb: a game that grows past the
        room fails here, and the room is raised rather than a name cut."""
        kb = REPO / "data" / "kb"
        files = [kb / "strategy_seed.json", *(p for p in (kb / "notes").glob("*.json") if ".sources." not in p.name)]
        per_game: dict[int, set[str]] = {}
        for path in files:
            for note in json.loads(path.read_text(encoding="utf-8"))["sections"]:
                if note["section_type"] in ("boss", "enemy"):
                    per_game.setdefault(note["game_id"], set()).add(note["name"])
        most = max((len(protected_spoiler_names("", sorted(names))), game) for game, names in per_game.items())
        self.assertGreater(most[0], 15, "the walk found the notes")
        self.assertLessEqual(most[0], MAX_KB_NAME_ONLY_NOTES, most[1])


class WhatTheThirdReaderFound(unittest.TestCase):
    """Names that stood in view: when the answer was done, or half of one while it was written."""

    F, T = "`" * 3, "~" * 3
    UNFOUND = [UnfoundBossName("Gruz Mother"), UnfoundBossName("Hornet")]

    def _outside(self, text: str) -> str:
        """What stands outside every cover, a cover behind a list mark too."""
        return re.sub(r"(?ms)^[ \t>*+\-\d.)]*([`~]{3,})bonsai-spoiler.*?\1[ \t]*$", "", text)

    def test_a_cover_on_one_line_below_one_left_open_does_not_leave_the_name_in_view(self) -> None:
        for end in ("\n", self.F + "\n"):
            written = f"{self.F}bonsai-spoiler\nHe dies.{end}\n{self.F}bonsai-spoiler She falls.{self.F}\n\nThen Gruz Mother rams you."
            shown = cover_named_spoilers(written, self.UNFOUND)
            self.assertRegex(shown, rf"{self.F}bonsai-spoiler\nThen Gruz Mother rams you\.\n{self.F}", written)

    def test_no_half_of_a_name_shows_in_code_ticks(self) -> None:
        for tick in ("`", "``"):
            written = f"You meet {tick}Gruz Mother{tick} there. Then rest."
            for end in range(1, len(written)):
                shown = cover_named_spoilers(written[:end], self.UNFOUND, hold_back_incomplete_trailing=True, answer_is_whole=False)
                self.assertNotRegex(self._outside(shown), "Gruz", written[:end])

    def test_a_one_line_cover_of_tildes_in_a_list_leaves_no_name_below_it_in_view(self) -> None:
        for names in (self.UNFOUND, ["Gruz Mother"]):
            for words in ("He dies.", "He dies.\n  She falls."):
                written = f"- {self.T}bonsai-spoiler {words}{self.T}\n\nThen Gruz Mother rams you."
                for text in (written, written.replace(f"{self.T}\n\nThen", f"{self.T}\n  {self.T}\n\nThen")):
                    shown = cover_named_spoilers(text, names)
                    self.assertRegex(shown, r"bonsai-spoiler\nThen Gruz Mother rams you\.\n", text)

    def test_three_covers_of_tildes_in_one_list_and_a_name_below(self) -> None:
        cover = lambda lead, words: f"- {self.T}bonsai-spoiler\n{lead}{words}\n{lead}{self.T}\n"
        written = cover("  ", "One.") + cover("", "Two.") + cover("  ", "Three.") + "\nThen Gruz Mother rams you. Rest."
        for end in range(written.index("Then"), len(written) + 1):
            live = end < len(written)
            shown = cover_named_spoilers(written[:end], ["Gruz Mother"], hold_back_incomplete_trailing=live, answer_is_whole=not live)
            below = shown[shown.index("Three.") :]
            self.assertNotRegex(re.sub(r"(?s)`{3,}bonsai-spoiler.*?`{3,}", "", below), "Gruz Mother", written[:end])


if __name__ == "__main__":
    unittest.main()
