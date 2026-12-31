"""Title: What a name typed earlier does not open

Purpose: The limits of "a boss typed earlier in the same chat stays in the open": a button's words type no name,
another game's question and another chat open nothing, nor does anything the AI wrote, and with spoilers allowed
nothing changes.
Used for: spoilers/named_earlier.py.
Solves: Every one of these would open a name the person never typed.
Does not: Test what does stay open (test_named_earlier_stays_open.py).

How it works: the words and the games are checked on the functions themselves, the rest on the real ask path with
the harness of test_named_earlier_stays_open.py.
"""

from __future__ import annotations

import shutil
import tempfile
import unittest

from backend_module_stubs import install_fcntl_and_decky_stubs, install_pwd_stub

install_fcntl_and_decky_stubs()
install_pwd_stub()

from kb_real_library_support import build_real_library  # noqa: E402
from test_named_earlier_stays_open import (  # noqa: E402
    HADES, HOLLOW_KNIGHT, LIBRARY, THEN, WAYS, NamedEarlierChat,
)

from backend.ask.ask_turn_facts import GameOfTurn  # noqa: E402
from backend.spoilers.named_earlier import questions_typed_in, typed_earlier  # noqa: E402
from backend.strategy.strategy_guide_parse import STRATEGY_FOLLOWUP_PREFIX  # noqa: E402

SILKSONG = {"appId": "1030300", "appName": "Hollow Knight: Silksong"}


def setUpModule() -> None:
    root = tempfile.mkdtemp(prefix="named-earlier-limits-library-")
    unittest.addModuleCleanup(shutil.rmtree, root, True)
    LIBRARY.update(build_real_library(root))


def _asked(text: str, game: dict = HOLLOW_KNIGHT, shown: str = "") -> dict:
    turn = {"role": "user", "text": text, "app_id": game["appId"], "app_name": game["appName"]}
    return {**turn, "display_text": shown} if shown else turn


class OnlyWhatThePersonTyped(unittest.TestCase):
    def test_a_typed_question_and_a_suggestion_under_the_box_count(self) -> None:
        turns = [_asked("how do i beat the soul master"), _asked("How do I get past this part?")]

        self.assertEqual(
            questions_typed_in(turns), "how do i beat the soul master\nHow do I get past this part?"
        )

    def test_a_suggestion_under_an_answer_counts_only_for_the_question_it_quotes(self) -> None:
        chip = "Expand the answer with more detail. Original question: how do i beat hornet"

        self.assertEqual(questions_typed_in([_asked(chip, shown="More detail")]), "how do i beat hornet")

    def test_words_a_button_sent(self) -> None:
        choice = f"{STRATEGY_FOLLOWUP_PREFIX} I'm at: Soul Master.\nGive coaching."
        quoting = (
            f"{STRATEGY_FOLLOWUP_PREFIX} I'm at: The arena.\n"
            "Earlier I asked: Give a shorter answer. Original question: how do i beat the soul master"
        )
        stuck = f"{STRATEGY_FOLLOWUP_PREFIX} Still stuck on Soul Master. I did what you told me."
        for sent, shown in (
            (choice, "I'm at: Soul Master"),
            (quoting, "I'm at: The arena"),
            (stuck, "Still stuck on Soul Master."),
            ("How do I get “Soul Master”?", ""),
            ('Explain "Soul Master" further for Hollow Knight — what does it mean and how should I use it?',
             "Explain: Soul Master (Hollow Knight)"),
            ('Explain "Soul Master" further — what does it mean and how should I use it?', "Explain: Soul Master"),
            ("Give a shorter answer. Original question: How do I get “Soul Master”?", "Shorter"),
        ):
            with self.subTest(sent=sent):
                self.assertEqual(questions_typed_in([_asked(sent, shown=shown)]), "")

    def test_a_button_s_shown_words_asked_again(self) -> None:
        """Retry and "Ask anyway" send the words the chat shows, with the button's mark gone."""
        choice = _asked(f"{STRATEGY_FOLLOWUP_PREFIX} I'm at: Soul Master.", shown="I'm at: Soul Master")
        word = _asked(
            'Explain "Soul Master" further — what does it mean and how should I use it?',
            shown="Explain: Soul Master",
        )
        again = [
            _asked("I'm at: Soul Master"),
            _asked("Explain: Soul Master"),
            _asked("Give a shorter answer. Original question: I'm at: Soul Master"),
        ]

        self.assertEqual(questions_typed_in([choice, word, *again]), "")

    def test_nothing_the_ai_or_the_plugin_wrote(self) -> None:
        turns = [
            {"role": "assistant", "text": "Soul Master dives.", "display_text": "Soul Master"},
            {"role": "system", "text": "Summary: the person fought Soul Master."},
            _asked("and then?"),
        ]

        self.assertEqual(questions_typed_in(turns), "and then?")


class OnlyAboutTheSameGame(unittest.TestCase):
    def typed(self, turns: list, game: dict) -> str:
        now = GameOfTurn(game["appId"], game["appName"], "", "")
        return typed_earlier(turns, LIBRARY, now, "").typed

    def test_another_game_s_question_does_not_count(self) -> None:
        turns = [_asked("how do i beat the soul master"), _asked("how do i beat megaera", HADES), _asked(THEN)]

        self.assertEqual(self.typed(turns, HOLLOW_KNIGHT), f"how do i beat the soul master\n{THEN}")

    def test_silksong_is_not_hollow_knight(self) -> None:
        in_silksong = _asked("how do i beat the soul master", SILKSONG)

        self.assertEqual(self.typed([in_silksong, _asked(THEN)], HOLLOW_KNIGHT), THEN)
        self.assertEqual(self.typed([_asked("how do i beat hornet"), _asked(THEN, SILKSONG)], SILKSONG), THEN)

    def test_a_shorter_title_typed_while_the_longer_one_runs(self) -> None:
        """The words name "Hollow Knight" and Silksong is running: in doubt the question stays Silksong's."""
        doubtful = _asked("is the soul master from hollow knight here", SILKSONG)

        self.assertEqual(self.typed([doubtful, _asked(THEN)], HOLLOW_KNIGHT), THEN)

    def test_the_game_named_with_nothing_running(self) -> None:
        nothing = {"appId": "", "appName": ""}
        first = _asked("how do i beat the soul master in hollow knight", nothing)

        self.assertEqual(
            self.typed([first, _asked(THEN, nothing)], HOLLOW_KNIGHT),
            f"how do i beat the soul master in hollow knight\n{THEN}",
        )


class NothingElseOpensIt(NamedEarlierChat):
    async def test_the_answer_before_named_him(self) -> None:
        for how in WAYS:
            with self.subTest(**how):
                chat = self.new_chat()
                await self.said(
                    chat, "how do i beat the boss that teleports in the soul sanctum",
                    "That is Soul Master.", HOLLOW_KNIGHT, **how,
                )

                done = await self.said(chat, THEN, "Soul Master dives.", HOLLOW_KNIGHT, **how)

                self.assert_covered("Soul Master", done)
                self.assertEqual(self.told(chat), [])

    async def test_typed_in_another_chat(self) -> None:
        other = self.new_chat()
        await self.said(other, "how do i beat the soul master", "Wait.", HOLLOW_KNIGHT, answer_control="quick")
        chat = self.new_chat()
        await self.said(
            chat, "how do i beat the boss that teleports in the soul sanctum", "Wait.", HOLLOW_KNIGHT,
            answer_control="quick",
        )

        done = await self.said(chat, THEN, "Soul Master dives.", HOLLOW_KNIGHT, answer_control="quick")

        self.assert_covered("Soul Master", done)

    async def test_typed_about_another_game(self) -> None:
        chat = self.new_chat()
        await self.said(chat, "how do i beat the soul master", "Wait.", SILKSONG, ask_mode="strategy")

        done = await self.said(chat, "what now in this part?", "Soul Master waits.", HOLLOW_KNIGHT,
                               ask_mode="strategy")

        self.assert_covered("Soul Master", done)
        self.assertEqual(self.told(chat), [])

    async def test_only_a_button_named_him(self) -> None:
        chat = self.new_chat()
        choice = f"{STRATEGY_FOLLOWUP_PREFIX} I'm at: Soul Master.\nGive coaching for this exact point."
        await self.said(chat, choice, "Wait.", HOLLOW_KNIGHT, ask_mode="strategy")

        done = await self.said(chat, THEN, "Soul Master dives.", HOLLOW_KNIGHT, ask_mode="strategy")

        self.assert_covered("Soul Master", done)
        self.assertEqual(self.told(chat), [])

    async def test_nothing_changes_with_spoilers_allowed(self) -> None:
        chat = self.new_chat()
        await self.said(chat, "how do i beat the soul master", "Wait.", HOLLOW_KNIGHT, ask_mode="strategy")

        done = await self.said(
            chat, THEN, "Soul Master dives. False Knight does not.", HOLLOW_KNIGHT, ask_mode="strategy",
            spoiler_consent=True,
        )

        self.assertNotIn("bonsai-spoiler", done["response"])
        self.assertEqual(self.told(chat), [])
        self.assertEqual(self.told(chat, "spoiler_still_hidden"), [])


if __name__ == "__main__":
    unittest.main()
