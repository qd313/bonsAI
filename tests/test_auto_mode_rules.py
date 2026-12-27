"""Title: Auto mode picks Speed, Strategy or Expert from the question's words

Purpose: Holds `pick_ask_mode()` (py_modules/backend/ask/auto_mode_rules.py) to the hand-marked
questions in tests/fixtures/auto_mode_questions.json: the practice list of 40, the carry-on pairs
for a short follow-up, and any extra questions or pairs added to the same file later (the
session's held-back ones).
Used for: Plan 110b lane AA. P110B-PICK-01 on the Deck looks at one quick fact, one boss question
and one crash question being answered in Speed, Strategy and Expert, with the reason shown; the
three-kinds test below is that check at the code level.
Solves: A rule that quietly sends a crash question to Speed, or carries a thank-you on as a
follow-up, or leaks a question word into a reason.
Does not: Start an answer, read settings or touch the screen.
"""

from __future__ import annotations

import json
import subprocess
import sys
import time
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "py_modules"))

from backend.ask.auto_mode_rules import AUTO_REASONS, AutoPick, pick_ask_mode  # noqa: E402

FIXTURE = Path(__file__).resolve().parent / "fixtures" / "auto_mode_questions.json"
_DATA = json.loads(FIXTURE.read_text(encoding="utf-8"))
_QUESTIONS = _DATA["questions"]
_CARRY = _DATA["carry_on"]
_THREE = {"speed", "strategy", "expert"}
_CRASH_KINDS = ("crash", "log", "proton")


def _kinds(entry: dict) -> str:
    return str(entry.get("kind") or "").lower()


class PickKindsTests(unittest.TestCase):
    """P110B-PICK-01: a quick fact, a boss question and a crash question."""

    def test_quick_fact_boss_and_crash_give_three_modes_and_reasons(self) -> None:
        quick = pick_ask_mode("What does the Scout class do best?")
        boss = pick_ask_mode("How do I beat the Dreadnought?")
        crash = pick_ask_mode("The game crashes on launch since the last update.")
        self.assertEqual((quick.mode, quick.reason_key), ("speed", "quick"))
        self.assertEqual((boss.mode, boss.reason_key), ("strategy", "boss"))
        self.assertEqual((crash.mode, crash.reason_key), ("expert", "trouble"))
        self.assertEqual(boss.reason, "this reads like a boss question.")
        self.assertEqual(crash.reason, AUTO_REASONS["trouble"])

    def test_each_strategy_kind_has_its_own_reason(self) -> None:
        cases = {
            "boss": "How do I beat the Dreadnought?",
            "stuck": "I'm stuck, what should I try next?",
            "choice": "Which upgrade should I take first as an Engineer?",
            "place": "Where do I go after the forest?",
        }
        for key, question in cases.items():
            with self.subTest(key=key):
                pick = pick_ask_mode(question)
                self.assertEqual((pick.mode, pick.reason_key), ("strategy", key))

    def test_a_choice_button_line_is_a_strategy_follow_up(self) -> None:
        pick = pick_ask_mode("[Strategy follow-up] I'm at: the bridge.")
        self.assertEqual((pick.mode, pick.reason_key), ("strategy", "followup"))

    def test_a_game_word_that_looks_like_trouble_is_not_trouble(self) -> None:
        # "crashes into me" is a boss moving, not the game falling over.
        self.assertEqual(pick_ask_mode("the boss crashes into me").mode, "strategy")
        self.assertEqual(pick_ask_mode("How do I log in?").mode, "speed")


class PracticeListTests(unittest.TestCase):
    """The list test: at least 34 of the first 40 agree and no crash-marked question picks Speed.
    Extra questions in the same file are read with the plan's line: at least 85% agree overall and
    no question marked crash, log or Proton picks Speed."""

    def test_the_list_agrees_enough_and_no_crash_question_picks_speed(self) -> None:
        wrong = []
        crash_to_speed = []
        for entry in _QUESTIONS:
            pick = pick_ask_mode(entry["question"])
            if pick.mode != entry["mode"]:
                wrong.append((entry["question"], entry["mode"], pick.mode))
            if any(k in _kinds(entry) for k in _CRASH_KINDS) and pick.mode == "speed":
                crash_to_speed.append(entry["question"])
        self.assertEqual(crash_to_speed, [], "a crash, log or Proton question must never be Speed")
        total = len(_QUESTIONS)
        self.assertGreaterEqual(total, 40)
        agreed = total - len(wrong)
        self.assertGreaterEqual(agreed / total, 34 / 40, f"misses: {wrong}")

    def test_the_first_forty_agree_enough(self) -> None:
        first = [e for e in _QUESTIONS if e["n"] <= 40]
        self.assertEqual(len(first), 40)
        agreed = sum(pick_ask_mode(e["question"]).mode == e["mode"] for e in first)
        self.assertGreaterEqual(agreed, 34)

    def test_no_practice_question_is_carried_on(self) -> None:
        for entry in _QUESTIONS:
            self.assertNotEqual(pick_ask_mode(entry["question"]).reason_key, "carry")


class CarryOnTests(unittest.TestCase):
    """b11-B: a short follow-up stays in the last answer's mode; nothing stronger is carried on."""

    def test_every_carry_on_pair_agrees(self) -> None:
        self.assertGreaterEqual(len(_CARRY), 9)
        for pair in _CARRY:
            with self.subTest(pair=pair["id"]):
                pick = pick_ask_mode(pair["question"], last_mode=pair["last_mode"])
                self.assertEqual(pick.mode, pair["mode"], pair["question"])

    def test_the_carry_reason_is_given_when_a_pair_rightly_carries_and_not_otherwise(self) -> None:
        # Each pair is held to its own mark: a pair carries on when its mark is the last answer's
        # mode and the question is not stronger than a follow-up. The first nine are fixed:
        # C1 to C4 carry, C5 to C9 do not. Pairs added later are only held to their own mode.
        for pair in _CARRY:
            with self.subTest(pair=pair["id"]):
                pick = pick_ask_mode(pair["question"], last_mode=pair["last_mode"])
                if pair["id"] in {"C1", "C2", "C3", "C4"}:
                    self.assertEqual(pick.reason_key, "carry")
                elif pair["id"] in {"C5", "C6", "C7", "C8", "C9"}:
                    self.assertNotEqual(pick.reason_key, "carry")
                if pick.reason_key == "carry":
                    self.assertEqual(pick.mode, pair["last_mode"])

    def test_a_second_phase_follow_up_stays_strategy_and_a_thank_you_does_not(self) -> None:
        carried = pick_ask_mode("And its second phase?", last_mode="strategy")
        self.assertEqual((carried.mode, carried.reason_key), ("strategy", "carry"))
        thanks = pick_ask_mode("thanks, that helped!", last_mode="strategy")
        self.assertEqual((thanks.mode, thanks.reason_key), ("speed", "quick"))

    def test_without_a_last_mode_a_follow_up_is_a_quick_question(self) -> None:
        pick = pick_ask_mode("And its second phase?")
        self.assertEqual((pick.mode, pick.reason_key), ("speed", "quick"))
        self.assertEqual(pick_ask_mode("And its second phase?", last_mode="auto").mode, "speed")

    def test_a_crash_or_boss_word_beats_the_carry(self) -> None:
        self.assertEqual(pick_ask_mode("The game crashes when I fight him.", last_mode="speed").mode, "expert")
        self.assertEqual(pick_ask_mode("How do I beat it?", last_mode="speed").mode, "strategy")


class SignOffTests(unittest.TestCase):
    """A thank-you or an "ok" that goes on to a real question is judged by the question."""

    def test_a_crash_or_log_question_never_gets_speed_even_after_a_thank_you(self) -> None:
        for question in (
            "ok now it crashes on launch",
            "ok check my logs",
            "thanks but it still crashes",
        ):
            with self.subTest(question=question):
                pick = pick_ask_mode(question)
                self.assertEqual((pick.mode, pick.reason_key), ("expert", "trouble"))

    def test_ok_how_do_i_beat_him_is_a_boss_question(self) -> None:
        pick = pick_ask_mode("ok how do i beat him")
        self.assertEqual((pick.mode, pick.reason_key), ("strategy", "boss"))

    def test_a_plain_thank_you_stays_speed_with_and_without_a_last_mode(self) -> None:
        for last in (None, "strategy", "expert"):
            pick = pick_ask_mode("thanks, that helped!", last_mode=last)
            self.assertEqual((pick.mode, pick.reason_key), ("speed", "quick"))


class WordFalseAlarmTests(unittest.TestCase):
    def test_what_exactly_is_a_plain_question(self) -> None:
        self.assertEqual(pick_ask_mode("What exactly does the Scout do?").mode, "speed")
        self.assertEqual(pick_ask_mode("Compare all three weapons with their exact stats.").mode, "expert")

    def test_freeze_is_trouble_only_when_the_game_or_deck_freezes(self) -> None:
        self.assertNotEqual(pick_ask_mode("How do I freeze enemies?").reason_key, "trouble")
        self.assertEqual(pick_ask_mode("How do I freeze enemies?").mode, "speed")
        for question in ("The game freezes at the title screen", "My Deck freezes during a boss fight"):
            with self.subTest(question=question):
                self.assertEqual(pick_ask_mode(question).reason_key, "trouble")

    def test_how_long_and_how_many_are_facts_not_boss_questions(self) -> None:
        for question in ("How long does it take to beat the game?", "How many stages are there?"):
            with self.subTest(question=question):
                self.assertEqual((pick_ask_mode(question).mode, pick_ask_mode(question).reason_key), ("speed", "quick"))
        # ...but a person asking what they should do about them is asking for help.
        self.assertEqual(pick_ask_mode("How many waves do I have to survive to beat the boss?").mode, "strategy")

    def test_defeat_and_kill_are_like_beat(self) -> None:
        for question in ("How do I defeat the dragon?", "How do I kill the dragon?", "How do I take down the dragon?"):
            with self.subTest(question=question):
                pick = pick_ask_mode(question)
                self.assertEqual((pick.mode, pick.reason_key), ("strategy", "boss"))

    def test_no_single_games_boss_name_is_in_the_rules(self) -> None:
        source = (Path(__file__).resolve().parents[1] / "py_modules" / "backend" / "ask" / "auto_mode_rules.py").read_text(encoding="utf-8")
        self.assertNotIn("dreadnought", source.lower())


class StuckPlayerTests(unittest.TestCase):
    """A player who cannot see the way on needs Strategy; the shape of the question says so."""

    def test_what_a_stuck_player_asks_gets_strategy(self) -> None:
        for question in (
            "what am I missing?",
            "where should I head next?",
            "what's a good way to deal with the swarmers?",
            "what should I do next?",
            "What am I doing wrong?",
            "How should I handle the flying ones?",
        ):
            with self.subTest(question=question):
                self.assertEqual(pick_ask_mode(question).mode, "strategy")

    def test_the_same_shapes_do_not_catch_plain_facts(self) -> None:
        for question in ("What do I do with the gold?", "Where can I find the key?", "What does the red bar mean?"):
            with self.subTest(question=question):
                self.assertEqual(pick_ask_mode(question).mode, "speed")

    def test_and_what_about_carries_on_in_the_last_mode(self) -> None:
        for last in ("strategy", "expert", "speed"):
            pick = pick_ask_mode("And what about the second phase?", last_mode=last)
            self.assertEqual((pick.mode, pick.reason_key), (last, "carry"))
        self.assertEqual(pick_ask_mode("And what about the second phase?").mode, "speed")


class TroubleKindsTests(unittest.TestCase):
    """The ways a player types that the game is broken. None may reach Speed."""

    def _expert_trouble(self, question: str) -> None:
        pick = pick_ask_mode(question)
        self.assertEqual((pick.mode, pick.reason_key), ("expert", "trouble"), question)

    def test_the_key_word_mistyped(self) -> None:
        for question in (
            "the game keeps crashign on startup",
            "it crahses every time i open it",
            "my game crsh when i load a save",
            "wont lanuch at all",
        ):
            with self.subTest(question=question):
                self._expert_trouble(question)

    def test_real_words_one_letter_from_crash_or_launch_are_left_alone(self) -> None:
        for question in (
            "How much cash does the shop give?",
            "What does the clash of swords do?",
            "Where do I get lunch for the buff?",
            "How do I crush the barrels?",
        ):
            with self.subTest(question=question):
                self.assertNotEqual(pick_ask_mode(question).reason_key, "trouble")

    def test_one_log_said_as_a_game_log_is_trouble_but_logs_the_item_is_not(self) -> None:
        for question in (
            "theres a line in the log that says error",
            "what does the log say",
            "the log says missing file",
            "check my logs",
        ):
            with self.subTest(question=question):
                self._expert_trouble(question)
        for question in ("How do I get oak logs?", "Where do I find more logs for the campfire?"):
            with self.subTest(question=question):
                self.assertEqual(pick_ask_mode(question).mode, "speed")

    def test_a_freeze_said_plainly(self) -> None:
        for question in ("it froze", "my game is frozen", "the game froze up on me", "it froze when I pressed A"):
            with self.subTest(question=question):
                self._expert_trouble(question)
        self.assertEqual(pick_ask_mode("How do I freeze enemies?").mode, "speed")

    def test_a_game_that_closes_or_will_not_load(self) -> None:
        for question in (
            "the game keeps closing",
            "it closes itself after the logo",
            "game won't load",
            "my save doesnt load",
        ):
            with self.subTest(question=question):
                self._expert_trouble(question)
        self.assertEqual(pick_ask_mode("the door closes behind me").mode, "speed")

    def test_a_hung_game_is_trouble_not_a_stuck_player(self) -> None:
        for question in ("stuck on the loading screen", "stuck loading forever", "black screen forever"):
            with self.subTest(question=question):
                self._expert_trouble(question)
        self.assertEqual(pick_ask_mode("I'm stuck on the second boss").reason_key, "boss")


class LastRoundTroubleTests(unittest.TestCase):
    def _expert_trouble(self, question: str) -> None:
        pick = pick_ask_mode(question)
        self.assertEqual((pick.mode, pick.reason_key), ("expert", "trouble"), question)

    def test_wrong_verb_forms_of_freeze(self) -> None:
        for question in (
            "my game freezed",
            "it freezes up",
            "the game is freezing",
            "my deck keeps freezing",
            "freezing randomly",
        ):
            with self.subTest(question=question):
                self._expert_trouble(question)
        # the weather in a cave and a power that freezes enemies are not trouble
        self.assertEqual(pick_ask_mode("it's freezing in the ice cave").mode, "speed")
        self.assertEqual(pick_ask_mode("How do I freeze enemies?").mode, "speed")

    def test_crash_to_desktop_said_other_ways(self) -> None:
        for question in (
            "it kicks me to desktop",
            "kicked back to the desktop",
            "CTD",
            "ctd on startup",
            "it goes back to game mode after the logo",
        ):
            with self.subTest(question=question):
                self._expert_trouble(question)
        self.assertEqual(pick_ask_mode("How do I get to the desktop?").mode, "speed")

    def test_a_game_that_runs_but_does_not_appear(self) -> None:
        for question in (
            "running but nothing shows up",
            "it says it's running but nothing happens",
            "the game wont open",
            "the window doesn't appear",
            "nothing happens when I launch it",
        ):
            with self.subTest(question=question):
                self._expert_trouble(question)
        self.assertEqual(pick_ask_mode("The quest marker doesn't show up").mode, "speed")

    def test_a_title_or_item_with_a_trouble_word_in_its_name_is_not_trouble(self) -> None:
        for question in (
            "Crash Bandicoot how many levels",
            "How many levels does Crash Bandicoot have?",
            "How do I get the proton pack?",
            "What is the proton cannon damage?",
        ):
            with self.subTest(question=question):
                self.assertEqual(pick_ask_mode(question).mode, "speed")
        # ...but the same title that then falls over is still trouble
        self._expert_trouble("Crash Bandicoot keeps crashing")
        self._expert_trouble("Proton won't run my game")


class TroubleFamilyTests(unittest.TestCase):
    """Trouble is read by word families in every verb form, leaning broad: a broken game answered
    short is the costly mistake, a quick fact answered long is mild. Each family has its own
    phrases here, so none is covered only by a neighbour."""

    def _expert(self, question: str, last_mode=None) -> None:
        pick = pick_ask_mode(question, last_mode=last_mode)
        self.assertEqual((pick.mode, pick.reason_key), ("expert", "trouble"), question)

    def _not_expert(self, question: str) -> None:
        pick = pick_ask_mode(question)
        self.assertNotEqual(pick.mode, "expert", question)

    def test_crash_in_every_form_and_to_desktop(self) -> None:
        for question in (
            "crashign?",
            "it crahses.",
            "the game crashes to desktop",
            "crash to desktop",
            "it keeps crashing to desktop",
            "crashing to desktop",
            "the game crashed again",
            "game keeps crashign",
            "after the crash my save is gone",
        ):
            with self.subTest(question=question):
                self._expert(question)

    def test_a_boss_that_crashes_into_you_is_not_the_game_crashing(self) -> None:
        for question in ("the boss crashes into me", "the dragon crashed through the wall"):
            with self.subTest(question=question):
                self._not_expert(question)

    def test_launch_typos_are_seen_with_their_negation_and_punctuation(self) -> None:
        for question in ("wont lanuch?", "it wont lanuch.", "the game doesnt lanuch"):
            with self.subTest(question=question):
                self._expert(question)

    def test_freeze_as_something_the_game_does(self) -> None:
        for question in (
            "it freezes",
            "random freezes",
            "why does my game freeze",
            "steam deck frozen",
            "the whole thing froze",
            "my screen freezes up",
        ):
            with self.subTest(question=question):
                self._expert(question)
        for question in ("How do I freeze enemies?", "how do I freeze the boss", "it's freezing in the ice cave"):
            with self.subTest(question=question):
                self._not_expert(question)

    def test_hang_and_not_responding(self) -> None:
        for question in (
            "my game hangs",
            "it hung on the logo",
            "the game is hanging",
            "it hangs on load",
            "the app is not responding",
            "game stopped responding",
        ):
            with self.subTest(question=question):
                self._expert(question)
        self._not_expert("How do I hang the picture in my house?")

    def test_launch_start_load_open_run_with_a_negation(self) -> None:
        for question in (
            "is not launching",
            "didn't launch",
            "didnt start",
            "it's not loading",
            "failed to launch",
            "it never opens",
            "the game wouldn't run",
            "no longer starts",
        ):
            with self.subTest(question=question):
                self._expert(question)
        # a negation too far from the verb is not about the verb
        for question in ("I'm not sure where to start", "I don't know how to start"):
            with self.subTest(question=question):
                self._not_expert(question)

    def test_the_game_quits_closes_or_kicks_you_out(self) -> None:
        for question in (
            "it just quits",
            "game just closes",
            "closed on its own",
            "it kicked me out",
            "keeps kicking me to desktop",
            "it kicks me to desktop",
            "kicked back to the desktop",
        ):
            with self.subTest(question=question):
                self._expert(question)
        for question in (
            "the boss kicks me to the wall",
            "the boss kicks me out of the arena",
            "throws me out of the arena",
            "the door closes behind me",
            "How do I quit the game?",
            "How do I close the menu?",
        ):
            with self.subTest(question=question):
                self._not_expert(question)

    def test_a_game_log(self) -> None:
        for question in (
            "where is the log",
            "where are logs saved",
            "do you have my logs",
            "the log says missing file",
        ):
            with self.subTest(question=question):
                self._expert(question)
        for question in (
            "How do I get oak logs?",
            "Where do I find more logs for the campfire?",
            "How do I log in?",
            "What does the log book item do?",
        ):
            with self.subTest(question=question):
                self.assertEqual(pick_ask_mode(question).mode, "speed")

    def test_words_one_letter_from_a_trouble_word_stay_speed(self) -> None:
        for question in (
            "How many clashes are there?",
            "what is clashing blades",
            "Is cashing in gems worth it?",
            "I cashed in my tokens",
            "What do I get for freeing the prisoners?",
            "Where are the freezers the quest wants?",
            "How do I crush the barrels?",
            "Where is lunch served?",
        ):
            with self.subTest(question=question):
                self.assertEqual(pick_ask_mode(question).mode, "speed")


class BrokenGameFamilyTests(unittest.TestCase):
    """The families the auditor's probe found still going to Speed. One test per family."""

    def _expert(self, question: str) -> None:
        pick = pick_ask_mode(question)
        self.assertEqual((pick.mode, pick.reason_key), ("expert", "trouble"), question)

    def test_apostrophes_are_normalised_and_crashs_is_crash(self) -> None:
        for question in (
            "the game won`t launch",
            "the game won\u00b4t launch",
            "the game won\u2019t launch",
            "the game won\u2018t launch",
            "game crashs at the title screen",
            "game crashes,what do i do",
        ):
            with self.subTest(question=question):
                self._expert(question)

    def test_a_freeze_hang_or_lock_word_with_no_in_game_owner(self) -> None:
        for question in (
            "freezes on boot",
            "it locks up",
            "the game hard locks",
            "soft lock",
            "softlocked",
            "freezign",
            "frozes",
            "game freezes",
            "my deck froze",
        ):
            with self.subTest(question=question):
                self._expert(question)
        # ...but a player freezing something, or a thing the boss did, is a game question
        for question in (
            "How do I freeze enemies?",
            "which spell freezes the boss",
            "the boss froze me solid",
            "enemy froze me",
            "what does freezing the lake do",
            "it's freezing on the mountain, how do i stay warm",
            "what are frozen orbs",
            "What is the frieze in the temple?",
        ):
            with self.subTest(question=question):
                self.assertNotEqual(pick_ask_mode(question).mode, "expert")

    def test_a_change_of_mode_and_a_frozen_player_are_not_crash_questions(self) -> None:
        """Both were said to "read like a crash or log question" on the Deck (plan 118)."""
        for question in (
            "Game mode to desktop mode",
            "how do i get from game mode to desktop mode?",
            "How do I switch to desktop mode?",
            "go back to game mode",
            "that ice attack froze me solid",
            "the frost breath freezes him solid",
            "the fight where it starts and the yeti has frozen me solid",
        ):
            with self.subTest(question=question):
                self.assertNotEqual(pick_ask_mode(question).reason_key, "trouble")
        # Anything more said of the change of mode, or a freeze of the game's own, is still trouble.
        for question in (
            "game mode to desktop mode does nothing",
            "switching from game mode to desktop mode crashes",
            "my game crashed going to desktop mode",
            "the game froze me solid on the loading screen",
            "it froze me solid and i had to restart",
            "my deck froze",
        ):
            with self.subTest(question=question):
                self.assertEqual(pick_ask_mode(question).reason_key, "trouble")

    def test_a_how_to_question_about_a_setting_is_not_called_a_crash_question(self) -> None:
        """Only a compatibility tip matched these, and Show details said "crash or log" (plan 118)."""
        for question in (
            "How do I turn the gyro on in Steam Input?",
            "How do I remap a button in Steam Input?",
            "how do I move a game over to my SD card?",
            "where do I install Cyberpunk 2077 mods on the Deck?",
        ):
            for game in (True, False):
                with self.subTest(question=question, game=game):
                    pick = pick_ask_mode(question, game_in_context=game)
                    # The way of answering stays as it was. Only the reason changes.
                    self.assertEqual((pick.mode, pick.reason_key), ("expert", "tip"))
                    self.assertEqual(pick.reason, "this reads like a question about a Deck or Steam setting.")
        # A how-to about something that has gone wrong is still trouble.
        for question in (
            "the Wine prefix of my non-Steam game seems corrupted, how do I fix it?",
            "How do I turn the gyro on? Tilting does nothing.",
            "How do I set up a controller layout when my controller is not detected?",
            "how do I stop screen tearing?",
            "how do I get sound out of my headphones instead of the TV speakers?",
            "my Deck has no sound after waking up, what do I do?",
            "cant find my pc on the network",
            "how do I move a game to my SD card, the game keeps crashing",
            "How do I switch the gyro off, the screen goes black when I do",
        ):
            with self.subTest(question=question):
                self.assertEqual(pick_ask_mode(question).reason_key, "trouble")

    def test_broken_or_not_working_said_of_the_game(self) -> None:
        for question in (
            "game not working",
            "the game is broken",
            "game wont work",
            "the game doesn't work",
            "game stopped working",
            "my deck is broken",
            "it doesn't work",
        ):
            with self.subTest(question=question):
                self._expert(question)
        self.assertNotEqual(pick_ask_mode("the bridge is broken, how do I cross?").mode, "expert")
        self.assertNotEqual(pick_ask_mode("this key doesn't work on the door").mode, "expert")

    def test_error_fatal_segfault_and_a_white_screen(self) -> None:
        for question in (
            "error on startup",
            "i get an error when i start the game",
            "it gives me an error",
            "fatal error",
            "segfault",
            "white screen on boot",
        ):
            with self.subTest(question=question):
                self._expert(question)

    def test_booted_out_shut_down_died_refuses_and_launch_fails(self) -> None:
        for question in (
            "keeps booting me out",
            "game shut down by itself",
            "it died on launch",
            "game refuses to start",
            "launch fails",
            "launch failed",
            "fails on launch",
        ):
            with self.subTest(question=question):
                self._expert(question)
        for question in (
            "the giant boots me to the other side",
            "I died at the start of stage three",
            "the boss refuses to die",
        ):
            with self.subTest(question=question):
                self.assertNotEqual(pick_ask_mode(question).mode, "expert")

    def test_crashes_into_the_desktop_is_the_game_but_into_a_wall_is_not(self) -> None:
        for question in (
            "game crashes into the desktop",
            "it crashed onto the home screen",
            "the game crashes into game mode",
        ):
            with self.subTest(question=question):
                self._expert(question)
        for question in ("the boss crashes into me", "the boss crashes into the desktop"):
            with self.subTest(question=question):
                self.assertNotEqual(pick_ask_mode(question).mode, "expert")


class ProbeTwoTests(unittest.TestCase):
    def _expert(self, question: str) -> None:
        pick = pick_ask_mode(question)
        self.assertEqual((pick.mode, pick.reason_key), ("expert", "trouble"), question)

    def test_a_freeze_followed_by_every_time_or_when_is_the_game_freezing(self) -> None:
        for question in (
            "freezes every time",
            "freezes whenever I open the map",
            "it freezes sometimes",
            "freezing each time I start",
        ):
            with self.subTest(question=question):
                self._expert(question)
        for question in ("which spell freezes enemies when cast", "which spell freezes every enemy"):
            with self.subTest(question=question):
                self.assertNotEqual(pick_ask_mode(question).mode, "expert")

    def test_kicked_or_thrown_out_to_the_desktop(self) -> None:
        for question in (
            "kicked out to desktop",
            "thrown out to the home screen",
            "dumped out to the menu",
        ):
            with self.subTest(question=question):
                self._expert(question)
        for question in ("throws me out of the arena", "the boss throws me out of the arena"):
            with self.subTest(question=question):
                self.assertNotEqual(pick_ask_mode(question).mode, "expert")

    def test_no_launch(self) -> None:
        self._expert("no launch")
        self._expert("no boot")
        self.assertEqual(pick_ask_mode("is there a launch option?").mode, "speed")

    def test_compatibility_tool_and_deck_verified_are_compatibility_questions(self) -> None:
        for question in (
            "which compatibility tool should i force",
            "is it deck verified",
            "What Proton version should I use?",
            "is this game verified for steam deck",
            "should i use ge",
        ):
            with self.subTest(question=question):
                self._expert(question)


class OrderGuardTests(unittest.TestCase):
    def test_a_thank_you_that_goes_on_to_a_crash_is_expert_after_a_strategy_answer(self) -> None:
        for question in ("ok it crashed again", "thanks but it crashed again", "ok it froze"):
            with self.subTest(question=question):
                pick = pick_ask_mode(question, last_mode="strategy")
                self.assertEqual((pick.mode, pick.reason_key), ("expert", "trouble"))

    def test_the_warm_up_runs_at_import(self) -> None:
        # In a fresh process, count calls to the slow borrowed check while the module loads. With
        # the warm-up line removed the count is 0 and the first real pick pays 6 to 7 ms.
        code = (
            "import sys; sys.path[:0] = [%r]\n"
            "import backend.knowledge.compat_topic_router as r\n"
            "calls = []\n"
            "real = r.question_targets_compat_corpus\n"
            "r.question_targets_compat_corpus = lambda *a, **k: calls.append(1) or real(*a, **k)\n"
            "import backend.ask.auto_mode_rules\n"
            "print(len(calls))\n"
        ) % str(Path(__file__).resolve().parents[1] / "py_modules")
        out = subprocess.run([sys.executable, "-c", code], capture_output=True, text=True, check=True)
        self.assertGreaterEqual(int(out.stdout.strip().splitlines()[-1]), 1)


class CheerTests(unittest.TestCase):
    def test_a_short_cheer_is_a_quick_question_and_is_never_carried_on(self) -> None:
        for question in ("that worked", "got him", "it worked", "nice one", "perfect, thank you", "I beat him!"):
            for last in (None, "strategy", "expert"):
                with self.subTest(question=question, last=last):
                    pick = pick_ask_mode(question, last_mode=last)
                    self.assertEqual((pick.mode, pick.reason_key), ("speed", "quick"))

    def test_ok_or_thanks_followed_by_a_question_or_a_complaint_is_not_a_cheer(self) -> None:
        self.assertEqual(pick_ask_mode("ok how do i beat him").reason_key, "boss")
        self.assertEqual(pick_ask_mode("thanks, how do I open the map?").mode, "speed")
        pick = pick_ask_mode("ok but it still doesn't work", last_mode="expert")
        self.assertEqual(pick.mode, "expert")
        pick = pick_ask_mode("thanks but where do I go now", last_mode="speed")
        self.assertEqual(pick.mode, "strategy")


class FailureCarryTests(unittest.TestCase):
    """After an answer that did not help, a short reply stays in that answer's mode."""

    def test_after_an_expert_answer_these_stay_expert(self) -> None:
        for question in (
            "didn't work",
            "still not working",
            "same thing",
            "why",
            "then what",
            "ok that didnt work",
            "what now",
        ):
            with self.subTest(question=question):
                pick = pick_ask_mode(question, last_mode="expert")
                self.assertEqual((pick.mode, pick.reason_key), ("expert", "carry"))

    def test_they_carry_on_in_whatever_the_last_mode_was(self) -> None:
        self.assertEqual(pick_ask_mode("that didn't work", last_mode="strategy").mode, "strategy")
        self.assertEqual(pick_ask_mode("that didn't work", last_mode="speed").mode, "speed")

    def test_with_no_last_answer_they_are_quick_questions(self) -> None:
        for question in ("didn't work", "still not working", "why"):
            self.assertEqual(pick_ask_mode(question).reason_key, "quick")

    def test_a_long_new_question_is_not_swallowed_as_a_failure_follow_up(self) -> None:
        pick = pick_ask_mode("How do I beat the second boss, the first plan did not work", last_mode="expert")
        self.assertEqual((pick.mode, pick.reason_key), ("strategy", "boss"))


class NeverRaiseTests(unittest.TestCase):
    def test_anything_that_is_not_text_gives_speed_quick(self) -> None:
        for value in (None, 5, b"crash", ["crash"], {"q": "crash"}, 1.5, object()):
            pick = pick_ask_mode(value)  # type: ignore[arg-type]
            self.assertEqual((pick.mode, pick.reason_key), ("speed", "quick"), repr(value))

    def test_an_error_inside_gives_speed_quick(self) -> None:
        import backend.ask.auto_mode_rules as rules

        original = rules._choose
        rules._choose = lambda *a, **k: 1 / 0  # type: ignore[assignment]
        try:
            pick = pick_ask_mode("the game crashes")
        finally:
            rules._choose = original
        self.assertEqual((pick.mode, pick.reason_key), ("speed", "quick"))

    def test_only_the_first_two_thousand_characters_are_read(self) -> None:
        self.assertEqual(pick_ask_mode("a " * 1500 + "the game crashes").mode, "speed")
        self.assertEqual(pick_ask_mode("the game crashes " + "a " * 3000).mode, "expert")

    def test_the_first_real_pick_is_not_slow(self) -> None:
        # The module warms itself up at import; a pick of a new question must not pay for it. Timed on this
        # thread's own clock, which stands still while other programs have the processor.
        start = time.thread_time()
        pick_ask_mode("a brand new question about how to beat the final boss")
        self.assertLess(time.thread_time() - start, 0.03)


class WhoQuestionTests(unittest.TestCase):
    def test_who_is_the_final_boss_is_a_fact(self) -> None:
        self.assertEqual(pick_ask_mode("Who is the final boss?").mode, "speed")
        self.assertEqual(pick_ask_mode("Who should I pick to beat the final boss?").mode, "strategy")


class ReasonTableTests(unittest.TestCase):
    def test_every_reason_is_short_and_ends_with_a_full_stop(self) -> None:
        for key, reason in AUTO_REASONS.items():
            with self.subTest(key=key):
                self.assertLess(len(reason.split()), 12)
                self.assertTrue(reason.endswith("."))
                self.assertNotIn("{", reason)

    def test_a_pick_is_a_frozen_value_from_the_table_and_holds_no_question_word(self) -> None:
        secret = "zorblax"
        pick = pick_ask_mode(f"How do I beat the {secret} boss?")
        self.assertIsInstance(pick, AutoPick)
        self.assertIn(pick.mode, _THREE)
        self.assertEqual(pick.reason, AUTO_REASONS[pick.reason_key])
        self.assertNotIn(secret, pick.reason + pick.reason_key + pick.mode)
        with self.assertRaises(Exception):
            pick.mode = "expert"  # type: ignore[misc]

    def test_every_pick_for_every_fixture_question_uses_the_table(self) -> None:
        for entry in _QUESTIONS:
            pick = pick_ask_mode(entry["question"])
            self.assertEqual(pick.reason, AUTO_REASONS[pick.reason_key])
            self.assertIn(pick.mode, _THREE)

    def test_empty_and_odd_input_never_raise(self) -> None:
        for question in ("", "   ", "?", None):
            pick = pick_ask_mode(question)  # type: ignore[arg-type]
            self.assertIn(pick.mode, _THREE)


def _yardstick_seconds() -> float:
    """How long a fixed amount of plain Python work takes right now (the same on every PC, so its time
    says how fast this one is at this moment)."""
    start = time.perf_counter()
    total = 0
    for i in range(60000):
        total += i * i
    return time.perf_counter() - start


class SpeedTests(unittest.TestCase):
    """Loose enough to pass with the PC busy (the plan's line is 1 s for 1,000 picks on a quiet
    one), tight enough to catch a real slowdown such as the router running on every word."""

    def test_a_thousand_picks_stay_fast(self) -> None:
        questions = [e["question"] for e in _QUESTIONS]
        best = None
        for _ in range(5):
            start = time.thread_time()  # this thread's own work, not the wait for a free processor
            for i in range(1000):
                pick_ask_mode(questions[i % len(questions)])
            elapsed = time.thread_time() - start
            best = elapsed if best is None else min(best, elapsed)
        self.assertLess(best, 1.6)

    def test_a_long_question_costs_about_the_same_as_a_short_one(self) -> None:
        filler = (
            "I have been playing this game for many hours and wanted to ask about something I "
            "noticed in the second area where there are many small rooms and the map markers "
            "behave in a way I could not work out "
        )
        long_question = filler * 6 + "so what does the Scout do?"
        self.assertGreater(len(long_question.split()), 120)
        # Timed against a yardstick, not a clock: on a busy PC everything slows together (3.8 ms was seen
        # once against a fixed 3.5 ms line). Thirty rounds each time a fixed amount of plain work and then
        # the picks, back to back; the quickest of each is kept and the ratio judged. The quickest yardstick
        # (never a single round's, which a lost time slice can swell) says how fast this PC can go, and the
        # quickest picks show whether the rule can keep up with it. A quiet PC reads about 1.1, one with half
        # again more programs than cores about 2; a router ten times slower reads 9 or more on either.
        quickest_yardstick = quickest_pick = None
        for _ in range(30):
            yardstick = _yardstick_seconds()
            start = time.perf_counter()
            for _ in range(20):
                pick_ask_mode(long_question)
            per_pick = (time.perf_counter() - start) / 20
            quickest_yardstick = yardstick if quickest_yardstick is None else min(quickest_yardstick, yardstick)
            quickest_pick = per_pick if quickest_pick is None else min(quickest_pick, per_pick)
        self.assertLess(
            quickest_pick / quickest_yardstick, 4.0, "a 120-word question must stay well under the Deck's 5 ms line"
        )


if __name__ == "__main__":
    unittest.main()
