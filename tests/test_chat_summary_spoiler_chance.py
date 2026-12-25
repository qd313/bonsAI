"""Unit tests for chat_summary_spoiler_chance (plan 108c, lane A).

Every hand-written chat goes through ``chat_slot_service.sanitize_slot`` first, so a test cannot lean
on a field the saved shape drops. The one exception is an older summary's own rating (kept in
``previous``): the cleaner drops it until lane B lands, so it is handed to the count as it is.
Each reason has a chat where it is true and the nearest chat where it is not.
"""

import unittest

from backend_module_stubs import install_fcntl_and_decky_stubs

install_fcntl_and_decky_stubs()

from backend.chats.chat_memory_service import CANCELLED_ANSWER_TEXT
from backend.chats.chat_slot_service import sanitize_slot
from backend.chats.chat_summary_spoiler_chance import (
    KNOWN_REASONS,
    LEVELS,
    clean_spoiler_chance,
    rate_summary_spoiler_chance,
)
from backend.spoilers.spoiler_risk_service import (
    spoiler_band_from_chip_label,
    spoiler_risk_chip_label,
)

COVERED_ANSWER = "Go to the arena.\n\n```bonsai-spoiler\nThe king is the real traitor.\n```\n\nBring healing."
OPEN_ANSWER = "The king is the real traitor, and she dies at the end."
PROTECTED_BOSS = "Soul Master"


def _turns(*raw: dict) -> list:
    """Run the turns through the real cleaner, so they have the shape the plugin saves."""
    slot = sanitize_slot({"id": "chat-1", "turns": list(raw)})
    assert slot is not None
    assert len(slot["turns"]) == len(raw), "the cleaner dropped a turn the test meant to keep"
    return slot["turns"]


def _chip(band: str) -> dict:
    return {"id": "spoiler_risk", "label": spoiler_risk_chip_label(band), "attached": True}


def _q(text: str, **extra) -> dict:
    return {"role": "user", "text": text, **extra}


def _a(text: str, *, band: str = "", consent: bool = False, notes: list | None = None, **extra) -> dict:
    turn = {"role": "assistant", "text": text, **extra}
    if consent:
        turn["spoiler_consent"] = True
    if band or notes:
        turn["transparency"] = {
            "route": "ask",
            "success": True,
            "context_chips": [_chip(band or "low")],
            "kb_attached_notes": notes or [],
        }
    return turn


def _boss_note(name: str = PROTECTED_BOSS, protected: bool = True) -> dict:
    note = {"name": name, "kind": "boss", "card": "A boss card."}
    if protected:
        note["spoiler_protected"] = True
    return note


def _rate(turns: list, summary_text: str = "They talked about the arena.", **kwargs) -> dict:
    return rate_summary_spoiler_chance(
        covered_turns=turns, chat_turns=kwargs.pop("chat_turns", []), summary_text=summary_text, **kwargs
    )


class EndingInTheOpenTests(unittest.TestCase):
    def test_ending_question_with_an_open_answer_is_high(self):
        turns = _turns(_q("How does the story end?"), _a(OPEN_ANSWER))
        self.assertEqual(_rate(turns), {"level": "high", "reasons": ["ending_in_the_open"]})

    def test_ending_question_whose_answer_is_covered_is_low(self):
        turns = _turns(_q("How does the story end?"), _a(COVERED_ANSWER))
        self.assertEqual(_rate(turns), {"level": "low", "reasons": []})

    def test_the_question_the_person_saw_is_the_one_read(self):
        turns = _turns(
            _q("[Strategy follow-up] I'm at: the last room", display_text="How does the story end?"),
            _a(OPEN_ANSWER),
        )
        self.assertIn("ending_in_the_open", _rate(turns)["reasons"])

    def test_the_answer_reads_the_nearest_earlier_question(self):
        turns = _turns(
            _q("How does the story end?"),
            _a(COVERED_ANSWER),
            _q("Where is the shop?"),
            _a("Left of the gate."),
        )
        self.assertEqual(_rate(turns)["reasons"], [])

    def test_an_ordinary_question_is_low(self):
        turns = _turns(_q("Where is the shop?"), _a("Left of the gate."))
        self.assertEqual(_rate(turns), {"level": "low", "reasons": []})

    def test_a_stopped_ending_answer_is_not_counted(self):
        turns = _turns(_q("How does the story end?"), _a(OPEN_ANSWER, outcome="stopped"))
        self.assertEqual(_rate(turns)["reasons"], [])

    def test_a_cancelled_answer_is_not_counted(self):
        turns = _turns(_q("How does the story end?"), _a(CANCELLED_ANSWER_TEXT))
        self.assertEqual(_rate(turns)["reasons"], [])


class NamesAHiddenBossTests(unittest.TestCase):
    SUMMARY = "They worked out how to beat Soul Master in the arena."

    def _chat(self):
        return _turns(
            _q("How do I beat the big floating one?"),
            _a("Dodge the dive.", band="low", notes=[_boss_note()]),
        )

    def test_a_summary_that_names_a_protected_boss_is_high(self):
        self.assertEqual(
            _rate(self._chat(), self.SUMMARY), {"level": "high", "reasons": ["names_a_hidden_boss"]}
        )

    def test_the_name_in_plain_case_and_plural_still_counts(self):
        self.assertIn("names_a_hidden_boss", _rate(self._chat(), "soul masters were mentioned")["reasons"])

    def test_a_summary_that_does_not_name_it_is_low(self):
        self.assertEqual(_rate(self._chat(), "They talked about a floating boss.")["reasons"], [])

    def test_a_note_that_is_not_protected_is_low(self):
        turns = _turns(
            _q("How do I beat the big floating one?"),
            _a("Dodge the dive.", band="low", notes=[_boss_note(protected=False)]),
        )
        self.assertEqual(_rate(turns, self.SUMMARY)["reasons"], [])

    def test_a_name_the_person_typed_in_a_later_question_is_theirs(self):
        chat = _turns(
            _q("How do I beat the big floating one?"),
            _a("Dodge the dive.", band="low", notes=[_boss_note()]),
            _q("And what about Soul Master's second phase?"),
            _a("Stay close."),
        )
        covered = chat[:2]
        self.assertEqual(_rate(covered, self.SUMMARY, chat_turns=chat)["reasons"], [])

    def test_a_name_typed_in_the_question_shown_to_the_person_is_theirs(self):
        chat = _turns(
            _q("[Strategy follow-up] the boss", display_text="Help with Soul Master"),
            _a("Dodge the dive.", band="low", notes=[_boss_note()]),
        )
        self.assertEqual(_rate(chat, self.SUMMARY, chat_turns=chat)["reasons"], [])

    def test_without_the_whole_chat_the_covered_turns_are_used(self):
        chat = _turns(
            _q("Tell me about Soul Master"),
            _a("Dodge the dive.", band="low", notes=[_boss_note()]),
        )
        self.assertEqual(_rate(chat, self.SUMMARY, chat_turns=[])["reasons"], [])

    def test_a_note_on_a_stopped_answer_is_not_counted(self):
        turns = _turns(
            _q("How do I beat the big floating one?"),
            _a("Dodge the dive.", band="low", notes=[_boss_note()], outcome="stopped"),
        )
        self.assertEqual(_rate(turns, self.SUMMARY)["reasons"], [])


class AnswersWithSpoilersOnTests(unittest.TestCase):
    def test_one_answer_given_with_spoilers_okay_is_med(self):
        turns = _turns(_q("Spoilers are okay: who is the traitor?"), _a(COVERED_ANSWER, consent=True))
        self.assertEqual(_rate(turns), {"level": "med", "reasons": ["answers_with_spoilers_on"]})

    def test_the_same_chat_without_consent_is_low(self):
        turns = _turns(_q("Who is the traitor?"), _a(COVERED_ANSWER))
        self.assertEqual(_rate(turns), {"level": "low", "reasons": []})

    def test_a_stopped_answer_with_consent_is_not_counted(self):
        turns = _turns(_q("Who is the traitor?"), _a("The king", consent=True, outcome="stopped"))
        self.assertEqual(_rate(turns), {"level": "low", "reasons": []})

    def test_a_failed_answer_with_consent_is_not_counted(self):
        turns = _turns(
            _q("Who is the traitor?"), _a("Could not reach the AI.", consent=True, outcome="failed")
        )
        self.assertEqual(_rate(turns)["reasons"], [])


class RiskyAnswersUncoveredTests(unittest.TestCase):
    def _two(self, second_band="high", second_text=OPEN_ANSWER, **second_extra):
        return _turns(
            _q("Tell me about the castle"),
            _a(OPEN_ANSWER, band="high"),
            _q("And the garden?"),
            _a(second_text, band=second_band, **second_extra),
        )

    def test_two_open_high_answers_is_med(self):
        self.assertEqual(_rate(self._two()), {"level": "med", "reasons": ["risky_answers_uncovered"]})

    def test_one_open_high_answer_is_low(self):
        turns = _turns(_q("Tell me about the castle"), _a(OPEN_ANSWER, band="high"))
        self.assertEqual(_rate(turns), {"level": "low", "reasons": []})

    def test_a_covered_second_answer_leaves_only_one(self):
        self.assertEqual(_rate(self._two(second_text=COVERED_ANSWER))["reasons"], [])

    def test_a_medium_second_answer_leaves_only_one(self):
        self.assertEqual(_rate(self._two(second_band="med"))["reasons"], [])

    def test_a_second_answer_with_consent_does_not_count_as_uncovered(self):
        reasons = _rate(self._two(consent=True))["reasons"]
        self.assertNotIn("risky_answers_uncovered", reasons)
        self.assertEqual(reasons, ["answers_with_spoilers_on"])

    def test_a_missing_or_odd_chip_counts_as_not_high(self):
        no_chip = _turns(
            _q("Tell me about the castle"),
            _a(OPEN_ANSWER, band="high"),
            _q("And the garden?"),
            _a(OPEN_ANSWER),
        )
        self.assertEqual(_rate(no_chip)["reasons"], [])
        odd = _turns(
            _q("Tell me about the castle"),
            _a(OPEN_ANSWER, band="high"),
            _q("And the garden?"),
            _a(OPEN_ANSWER, band="high"),
        )
        odd[3]["transparency"]["context_chips"] = [
            {"id": "spoiler_risk", "label": "Spoiler risk: banana"},
            "x",
            None,
        ]
        self.assertEqual(_rate(odd)["reasons"], [])

    def test_a_stopped_second_answer_is_not_counted(self):
        self.assertEqual(_rate(self._two(outcome="stopped"))["reasons"], [])


class SecondPartTests(unittest.TestCase):
    """The sum-up reads an answer's second part, so what the part says counts as the answer does."""

    def _chat(self, question: str, part: str, *, answer: str = "Bait the lunge.", band: str = "", part_band: str = "",
              notes: list | None = None, **answer_extra) -> list:
        details = _a("x", band=part_band, notes=notes).get("transparency")
        more = {"part": "more", "text": part, "status": "stopped", "details": details}
        return _turns(_q(question), _a(answer, band=band, more=more, **answer_extra))

    def test_an_ending_told_in_the_open_there_is_high(self):
        turns = self._chat("How does the story end?", OPEN_ANSWER, answer=COVERED_ANSWER)
        self.assertEqual(_rate(turns), {"level": "high", "reasons": ["ending_in_the_open"]})

    def test_an_ending_covered_in_both_parts_is_low(self):
        turns = self._chat("How does the story end?", COVERED_ANSWER, answer=COVERED_ANSWER)
        self.assertEqual(_rate(turns), {"level": "low", "reasons": []})

    def test_a_cover_only_there_is_a_hidden_note(self):
        turns = self._chat("Where next?", COVERED_ANSWER)
        self.assertEqual(_rate(turns, count_hidden_notes=True), {"level": "med", "reasons": ["hidden_notes"]})

    def test_a_protected_boss_note_only_it_was_given_counts(self):
        turns = self._chat("Who is next?", "He teleports.", notes=[_boss_note()])
        self.assertEqual(_rate(turns, "They fought Soul Master.")["reasons"], ["names_a_hidden_boss"])

    def test_two_risky_parts_are_one_risky_answer(self):
        one = self._chat("Tell me about the castle", OPEN_ANSWER, answer=OPEN_ANSWER, band="high", part_band="high")
        self.assertEqual(_rate(one)["reasons"], [])
        two = [*one, *self._chat("And the garden?", OPEN_ANSWER, part_band="high")]
        self.assertEqual(_rate(two)["reasons"], ["risky_answers_uncovered"])

    def test_spoilers_allowed_for_the_answer_were_allowed_for_its_second_part(self):
        turns = self._chat("Tell me", OPEN_ANSWER, band="high", part_band="high", consent=True)
        self.assertEqual(_rate([*turns, *turns])["reasons"], ["answers_with_spoilers_on"])

    def test_an_unreadable_second_part_is_skipped(self):
        turns = _turns(_q("How does the story end?"), _a(COVERED_ANSWER))
        for more in ("x", 3, [], {}, {"text": None}, {"text": ["a"]}, {"text": " "}):
            with self.subTest(more):
                self.assertEqual(_rate([turns[0], {**turns[1], "more": more}])["reasons"], [])


class HiddenNotesTests(unittest.TestCase):
    def _chat(self):
        return _turns(_q("Where next?"), _a(COVERED_ANSWER))

    def test_off_by_default(self):
        self.assertEqual(_rate(self._chat()), {"level": "low", "reasons": []})

    def test_on_and_an_answer_holds_a_hidden_block(self):
        self.assertEqual(
            _rate(self._chat(), count_hidden_notes=True), {"level": "med", "reasons": ["hidden_notes"]}
        )

    def test_on_and_nothing_hidden_is_low(self):
        turns = _turns(_q("Where next?"), _a("Left of the gate."))
        self.assertEqual(_rate(turns, count_hidden_notes=True), {"level": "low", "reasons": []})

    def test_on_and_the_older_summary_left_notes_out(self):
        turns = _turns(_q("Where next?"), _a("Left of the gate."))
        self.assertEqual(
            _rate(turns, count_hidden_notes=True, previous={"hidden_notes_left_out": 2})["reasons"],
            ["hidden_notes"],
        )
        self.assertEqual(
            _rate(turns, count_hidden_notes=True, previous={"hidden_notes_left_out": 0})["reasons"], []
        )

    def test_off_ignores_the_older_summary_left_out_count_too(self):
        turns = _turns(_q("Where next?"), _a("Left of the gate."))
        self.assertEqual(_rate(turns, previous={"hidden_notes_left_out": 2})["reasons"], [])


class LevelAndOrderTests(unittest.TestCase):
    def test_the_highest_true_reason_sets_the_level_and_reasons_keep_a_fixed_order(self):
        turns = _turns(
            _q("How does the story end?"),
            _a(OPEN_ANSWER, band="high", consent=True, notes=[_boss_note()]),
            _q("And then?"),
            _a(COVERED_ANSWER),
        )
        result = _rate(turns, "Soul Master was mentioned.", count_hidden_notes=True)
        self.assertEqual(result["level"], "high")
        self.assertEqual(
            result["reasons"],
            ["ending_in_the_open", "names_a_hidden_boss", "answers_with_spoilers_on", "hidden_notes"],
        )

    def test_med_reasons_alone_give_med(self):
        turns = _turns(_q("Spoilers okay: who?"), _a(COVERED_ANSWER, consent=True))
        self.assertEqual(_rate(turns, count_hidden_notes=True)["level"], "med")

    def test_a_chat_with_nothing_is_low_with_no_reasons(self):
        self.assertEqual(_rate([]), {"level": "low", "reasons": []})


class CarryForwardTests(unittest.TestCase):
    CLEAN = None

    def setUp(self):
        self.clean = _turns(_q("Where is the shop?"), _a("Left of the gate."))

    def test_a_high_older_rating_stays_high_over_clean_turns(self):
        previous = {"spoiler_chance": {"level": "high", "reasons": ["ending_in_the_open"]}}
        self.assertEqual(
            _rate(self.clean, previous=previous), {"level": "high", "reasons": ["ending_in_the_open"]}
        )

    def test_the_higher_of_the_two_wins_and_both_sets_of_reasons_are_kept(self):
        turns = _turns(_q("How does the story end?"), _a(OPEN_ANSWER))
        previous = {"spoiler_chance": {"level": "med", "reasons": ["answers_with_spoilers_on"]}}
        self.assertEqual(
            _rate(turns, previous=previous),
            {"level": "high", "reasons": ["ending_in_the_open", "answers_with_spoilers_on"]},
        )

    def test_a_low_older_rating_does_not_lower_a_new_one(self):
        turns = _turns(_q("Spoilers okay: who?"), _a(COVERED_ANSWER, consent=True))
        previous = {"spoiler_chance": {"level": "low", "reasons": []}}
        self.assertEqual(_rate(turns, previous=previous)["level"], "med")

    def test_no_older_summary_is_nothing_to_carry(self):
        self.assertEqual(_rate(self.clean, previous=None), {"level": "low", "reasons": []})
        self.assertEqual(_rate(self.clean, previous={"text": "old"}), {"level": "low", "reasons": []})

    def test_a_hostile_older_rating_is_ignored(self):
        for hostile in (
            "banana",
            ["high"],
            None,
            7,
            {"level": "extreme", "reasons": []},
            {"level": "high", "reasons": "ending_in_the_open"},
            {"level": "high"},
            {"reasons": ["ending_in_the_open"]},
        ):
            with self.subTest(hostile=hostile):
                self.assertEqual(
                    _rate(self.clean, previous={"spoiler_chance": hostile}), {"level": "low", "reasons": []}
                )

    def test_a_hostile_older_summary_is_ignored(self):
        for hostile in ("banana", ["x"], 7, True):
            with self.subTest(hostile=hostile):
                self.assertEqual(_rate(self.clean, previous=hostile), {"level": "low", "reasons": []})


class OlderSummaryWithoutARatingTests(unittest.TestCase):
    """A summary written before ratings existed carries nothing, so the old turns are counted."""

    def setUp(self):
        # The ending was asked and answered in the open early on; the newest two turns are clean.
        self.chat = _turns(
            _q("How does the story end?", id="q0"),
            _a(OPEN_ANSWER, id="a0"),
            _q("Where is the shop?", id="q1"),
            _a("Left of the gate.", id="a1"),
            _q("Which sword is best?", id="q2"),
            _a("The long one.", id="a2"),
        )
        self.new_turns = self.chat[4:]
        self.unrated = {"text": "Old notes.", "covers_through_turn_id": "a1"}

    def _again(self, previous, *, covered=None, chat=None):
        return rate_summary_spoiler_chance(
            covered_turns=self.new_turns if covered is None else covered,
            chat_turns=self.chat if chat is None else chat,
            summary_text="Notes.",
            previous=previous,
        )

    def test_an_unrated_older_summary_counts_the_old_ending_answer(self):
        self.assertEqual(self._again(self.unrated), {"level": "high", "reasons": ["ending_in_the_open"]})

    def test_an_unreadable_older_rating_counts_like_none(self):
        for odd in ("banana", {"level": "extreme", "reasons": []}, None):
            with self.subTest(odd=odd):
                self.assertEqual(
                    self._again({**self.unrated, "spoiler_chance": odd})["level"], "high"
                )

    def test_a_rated_older_summary_counts_only_the_new_turns_and_carries_its_rating(self):
        previous = {**self.unrated, "spoiler_chance": {"level": "low", "reasons": []}}
        self.assertEqual(self._again(previous), {"level": "low", "reasons": []})

    def test_no_older_summary_is_unchanged(self):
        self.assertEqual(self._again(None), {"level": "low", "reasons": []})

    def test_a_last_covered_id_the_chat_does_not_hold_falls_back_to_the_covered_turns(self):
        elsewhere = _turns(_q("Hello?", id="x0"), _a("Hi.", id="x1"))
        self.assertEqual(self._again(self.unrated, chat=elsewhere), {"level": "low", "reasons": []})

    def test_a_last_covered_turn_with_no_id_falls_back_to_the_covered_turns(self):
        no_ids = [{k: v for k, v in turn.items() if k != "id"} for turn in self.new_turns]
        self.assertEqual(self._again(self.unrated, covered=no_ids), {"level": "low", "reasons": []})

    def test_an_empty_chat_falls_back_to_the_covered_turns(self):
        self.assertEqual(self._again(self.unrated, chat=[]), {"level": "low", "reasons": []})

    def test_turns_after_the_last_covered_one_are_not_counted(self):
        # The kept tail holds an ending answer the summary does not cover: not its business here.
        tail = _turns(_q("How does it end?", id="q3"), _a(OPEN_ANSWER, id="a3"))
        clean = _turns(
            _q("Where is the shop?", id="c0"), _a("Left of the gate.", id="c1"),
            _q("Which sword?", id="c2"), _a("The long one.", id="c3"),
        )
        again = self._again(self.unrated, covered=clean[2:], chat=[*clean, *tail])
        self.assertEqual(again, {"level": "low", "reasons": []})

    def test_a_hostile_older_summary_never_raises(self):
        for previous in ("banana", ["x"], 7, True, {"spoiler_chance": "banana"}, {"spoiler_chance": ["high"]}):
            for chat in (self.chat, None, "banana", [None, "x", 3]):
                with self.subTest(previous=repr(previous), chat=type(chat).__name__):
                    result = self._again(previous, chat=chat if chat is not None else [])
                    self.assertIn(result["level"], LEVELS)


class CleanSpoilerChanceTests(unittest.TestCase):
    def test_a_good_rating_comes_back(self):
        self.assertEqual(
            clean_spoiler_chance({"level": "med", "reasons": ["answers_with_spoilers_on"]}),
            {"level": "med", "reasons": ["answers_with_spoilers_on"]},
        )

    def test_unknown_codes_are_dropped_and_known_ones_are_ordered_without_repeats(self):
        raw = {
            "level": "high",
            "reasons": [
                "hidden_notes",
                "Soul Master",
                "ending_in_the_open",
                "hidden_notes",
                5,
                None,
                ["x"],
                {},
            ],
        }
        self.assertEqual(
            clean_spoiler_chance(raw), {"level": "high", "reasons": ["ending_in_the_open", "hidden_notes"]}
        )

    def test_an_empty_list_of_reasons_is_allowed(self):
        self.assertEqual(
            clean_spoiler_chance({"level": "low", "reasons": []}), {"level": "low", "reasons": []}
        )

    def test_anything_else_gives_none(self):
        for bad in (
            None,
            "high",
            7,
            [],
            {},
            {"level": "HIGH", "reasons": []},
            {"level": "extreme", "reasons": []},
            {"level": None, "reasons": []},
            {"level": ["high"], "reasons": []},
            {"level": "high", "reasons": None},
            {"level": "high", "reasons": "hidden_notes"},
            {"level": "high", "reasons": ("hidden_notes",)},
        ):
            with self.subTest(bad=bad):
                self.assertIsNone(clean_spoiler_chance(bad))

    def test_the_result_is_a_fresh_object(self):
        raw = {"level": "low", "reasons": ["hidden_notes"]}
        out = clean_spoiler_chance(raw)
        out["reasons"].append("x")
        self.assertEqual(raw["reasons"], ["hidden_notes"])


class HostileInputTests(unittest.TestCase):
    def test_nothing_raises_and_the_answer_is_low(self):
        hostile_turns = [
            None,
            "text",
            7,
            [],
            {},
            {"role": "assistant"},
            {"role": "assistant", "text": None},
            {"role": "assistant", "text": 12, "spoiler_consent": True},
            {"role": ["assistant"], "text": "x"},
            {"role": "user", "text": {"a": 1}, "display_text": 5},
            {"role": "assistant", "text": "fine", "transparency": "oops"},
            {
                "role": "assistant",
                "text": "fine",
                "transparency": {"context_chips": 3, "kb_attached_notes": "x"},
            },
            {
                "role": "assistant",
                "text": "fine",
                "transparency": {
                    "context_chips": [None, 4, {"id": ["spoiler_risk"]}],
                    "kb_attached_notes": [None, 3, {"name": ["a"]}, {"name": 7, "spoiler_protected": True}],
                },
            },
        ]
        for covered in (hostile_turns, None, "banana", 5, {"a": 1}):
            for chat in ([], hostile_turns, None, "banana"):
                for summary_text in ("", None, 5, ["x"], "Soul Master"):
                    for previous in (
                        None,
                        "x",
                        {"hidden_notes_left_out": "many"},
                        {"hidden_notes_left_out": True},
                    ):
                        with self.subTest(covered=type(covered).__name__, chat=type(chat).__name__):
                            result = rate_summary_spoiler_chance(
                                covered_turns=covered,
                                chat_turns=chat,
                                summary_text=summary_text,
                                previous=previous,
                                count_hidden_notes=True,
                            )
                            self.assertEqual(result, {"level": "low", "reasons": []})

    def test_a_good_turn_among_hostile_ones_still_counts(self):
        good = _turns(_q("How does the story end?"), _a(OPEN_ANSWER))
        mixed = [None, "x", 3, *good, {"role": "assistant", "text": None}]
        self.assertEqual(_rate(mixed), {"level": "high", "reasons": ["ending_in_the_open"]})

    def test_a_name_is_never_written_into_the_result(self):
        hostile_name = "Soul Master```bonsai-spoiler <script>"
        turns = _turns(_q("Which boss?"), _a("Dodge.", band="low", notes=[_boss_note(name=hostile_name)]))
        result = _rate(turns, f"They met {hostile_name}.")
        self.assertEqual(result["reasons"], ["names_a_hidden_boss"])
        self.assertNotIn("Soul Master", repr(result))
        self.assertTrue(set(result["reasons"]) <= set(KNOWN_REASONS))

    def test_whatever_the_turns_carry_only_known_codes_come_out(self):
        turns = _turns(
            _q("How does the story end? ending_in_the_open"),
            _a(
                OPEN_ANSWER + " hidden_notes",
                band="high",
                consent=True,
                notes=[_boss_note("risky_answers_uncovered")],
            ),
        )
        previous = {"spoiler_chance": {"level": "med", "reasons": ["made up", "risky_answers_uncovered"]}}
        result = _rate(turns, "risky_answers_uncovered", previous=previous)
        self.assertTrue(set(result["reasons"]) <= set(KNOWN_REASONS))
        self.assertIn(result["level"], LEVELS)
        self.assertEqual(result["reasons"], [r for r in KNOWN_REASONS if r in result["reasons"]])


class BandReaderTests(unittest.TestCase):
    def test_round_trip_for_each_band(self):
        for band in ("low", "med", "high"):
            self.assertEqual(spoiler_band_from_chip_label(spoiler_risk_chip_label(band)), band)

    def test_a_label_the_writer_never_makes_gives_none(self):
        for odd in (
            "",
            "Spoiler risk: banana",
            "Spoiler risk: HIGH",
            "Spoiler risk: high ",
            "spoiler risk: high",
            "Spoiler risk:",
            "High",
            None,
            7,
            ["Spoiler risk: high"],
        ):
            with self.subTest(odd=odd):
                self.assertIsNone(spoiler_band_from_chip_label(odd))  # type: ignore[arg-type]


if __name__ == "__main__":
    unittest.main()
