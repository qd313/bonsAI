"""Plan 104 lane H1, version one, narrowed by plan 107 lane KC: when the question names a thing
that no found note names, the notes are held back from the AI altogether (switch NOTES_LEFT_OUT_ON).
A turn that only the two scores doubt keeps its notes: plan 104 held those back too, and 25 of 39
real test questions lost a right note that way.

Run through the real ask path against a small real library, with the model stood in for. What a
person would notice on the Deck: a made-up boss gets a reply written without any note about
something else to borrow from, and the screen does not say notes were used; a real question whose
right note the search found by meaning alone still gets that note.

Every question here is about Deep Rock Galactic: Survivor, running. The made-up boss attaches two
loosely related notes and the reply ends "No close match"; the real boss attaches its own note and
carries no footer; a horse attaches nothing and the reply ends "Not in my notes".
"""

import asyncio
import dataclasses
import unittest
from unittest.mock import patch

from backend_module_stubs import install_fcntl_and_decky_stubs, install_pwd_stub

install_fcntl_and_decky_stubs()
install_pwd_stub()

from backend.ask import game_ai_request  # noqa: E402
from backend.ask.game_ai_request import run_game_ai_request  # noqa: E402
from backend.knowledge import kb_followup_memory, kb_notes_footers  # noqa: E402
from backend.knowledge.kb_not_in_notes_notice import kb_attach_log_line  # noqa: E402
from backend.knowledge import kb_notes_turn_flags  # noqa: E402
from backend.prompts import ollama_prompts  # noqa: E402
from backend.prompts.ollama_prompts import TURN_FLAG_NOTES_DO_NOT_COVER  # noqa: E402
from test_game_ai_request_story_game_named import (  # noqa: E402
    _DRG_APP_ID,
    _DRG_APP_NAME,
    SmallLibraryAskSetup,
    _FakePlugin,
)

_MADE_UP = "How do I defeat the boss named Grimthak in this game"
_REAL_BOSS = "How do I beat the Glyphid Dreadnought boss in Deep Rock Galactic Survivor?"
_NOT_ATTACHED = "How do I tame a horse in Deep Rock Galactic Survivor?"
# A turn the plugin marks "the notes do not cover this" by the two scores alone, and one it marks because
# the question names a thing no found note names. getattr: before this change the second fact has no name,
# and the tests below must fail on what a turn does, not on a missing name.
_FLAGGED = frozenset({TURN_FLAG_NOTES_DO_NOT_COVER})
_NAMED = _FLAGGED | {getattr(ollama_prompts, "TURN_FLAG_NAMED_THING_NOT_IN_NOTES", "named_thing_not_in_notes")}


def _left_out(on: bool):
    # create=True: before this change the switch does not exist, and the tests below must fail on what a
    # turn does, not on a missing name.
    return patch.object(ollama_prompts, "NOTES_LEFT_OUT_ON", on, create=True)


class _Asked:
    def __init__(self, plugin, result, log_lines):
        self.call = plugin.ask_calls[0]
        self.result = result
        self.log_lines = log_lines

    @property
    def context(self) -> str:
        return self.call.get("proton_log_attachment") or ""

    @property
    def reply(self) -> str:
        return str(self.result["response"])

    @property
    def notes_chip(self) -> dict:
        """The "Local knowledge base" chip Show details draws for the turn."""
        chips = [c for c in self.result["transparency"]["context_chips"] if c.get("id") == "kb"]
        assert len(chips) == 1, chips
        return chips[0]


class NotesHeldBackThroughTheAskPathTests(SmallLibraryAskSetup, unittest.TestCase):
    def _ask(self, question, *, ask_mode="strategy", doubted_by_the_scores=False, forget=True) -> _Asked:
        """``doubted_by_the_scores``: hand the turn the two scores of a note the meaning search found
        alone and thinly (no word hit, 0.58), as the PC measures for a question that describes its
        subject in other words. The small library runs without the meaning search, so the scores are
        stood in for; which notes attach is the real search's."""
        plugin = _FakePlugin(self.settings)
        plugin.reply = "I have no notes on that."
        real_search = game_ai_request.retrieve_knowledge_context

        def search(*args, **kwargs):
            found = real_search(*args, **kwargs)
            if not doubted_by_the_scores:
                return found
            return dataclasses.replace(found, best_meaning=0.58, top_card_keyword_score=0.0)

        with patch.object(kb_notes_footers, "logger") as footer_logger, patch.object(
            game_ai_request, "retrieve_knowledge_context", search
        ):
            result = asyncio.run(
                run_game_ai_request(
                    plugin, question, "127.0.0.1:11434", app_id=_DRG_APP_ID, app_name=_DRG_APP_NAME,
                    ask_mode=ask_mode,
                )
            )
        if forget:
            kb_followup_memory.forget()
        lines = [str(c.args[0]) for c in footer_logger.info.call_args_list if c.args]
        return _Asked(plugin, result, lines)

    # -- the switch off: nothing about a turn changes ----------------------------------------

    def test_with_the_switch_off_a_made_up_boss_turn_still_sends_the_notes_and_lists_them(self):
        with _left_out(False):
            asked = self._ask(_MADE_UP)
        self.assertEqual(asked.call["turn_flags"], _NAMED)
        self.assertIn("Glyphid Dreadnought", asked.context)
        self.assertEqual([n["name"] for n in asked.result["kb_attached_notes"]], ["Glyphid Dreadnought", "Hollow Bough"])
        self.assertTrue(asked.notes_chip["attached"])
        self.assertIn("2 notes attached", asked.log_lines[-1])

    # -- the switch on, a marked turn: what the AI is sent -----------------------------------

    def test_with_the_switch_on_the_ai_is_sent_no_note_at_all_on_a_made_up_boss_turn(self):
        with _left_out(True):
            asked = self._ask(_MADE_UP)
        for fragment in ("Glyphid Dreadnought", "Hollow Bough", "weak spot", "Local knowledge base", "end of knowledge base"):
            self.assertNotIn(fragment, asked.context)

    def test_with_the_switch_on_the_turn_is_still_marked_so_the_ai_is_still_told_to_say_it_has_no_notes(self):
        with _left_out(True):
            asked = self._ask(_MADE_UP)
        self.assertEqual(asked.call["turn_flags"], _NAMED)

    # -- the switch on, a marked turn: what the screen and the log say ------------------------

    def test_with_the_switch_on_the_screen_lists_no_notes_and_does_not_claim_any_were_used(self):
        with _left_out(True):
            asked = self._ask(_MADE_UP)
        self.assertEqual(asked.result["kb_attached_notes"], [])
        self.assertEqual(asked.result["transparency"]["kb_attached_notes"], [])
        self.assertFalse(asked.notes_chip["attached"])
        self.assertEqual(asked.notes_chip["label"], "Knowledge base (skipped)")
        self.assertEqual(asked.notes_chip["body"]["paths"], [])
        self.assertEqual(asked.notes_chip["body"].get("attribution", []), [])
        self.assertTrue(any("held back" in b.lower() for b in asked.notes_chip["body"]["bullets"]))

    def test_with_the_switch_on_the_reply_still_ends_no_close_match_and_never_not_in_my_notes(self):
        with _left_out(True):
            asked = self._ask(_MADE_UP)
        self.assertIn("No close match in my notes", asked.reply)
        self.assertNotIn("Not in my notes", asked.reply)

    def test_with_the_switch_on_the_log_says_the_notes_were_held_back_not_used(self):
        with _left_out(True):
            asked = self._ask(_MADE_UP)
        line = asked.log_lines[-1]
        self.assertIn("held back", line)
        self.assertNotIn("attached", line)
        self.assertIn("none was used", line)
        self.assertIn("'No close match' line added", line)

    # -- the switch on, a turn only the scores doubt: its notes stay (plan 107 lane KC) --------

    def test_with_the_switch_on_a_right_note_that_only_the_scores_doubt_is_still_sent_and_listed(self):
        with _left_out(False):
            before = self._ask(_REAL_BOSS, doubted_by_the_scores=True)
        with _left_out(True):
            after = self._ask(_REAL_BOSS, doubted_by_the_scores=True)
        # The turn is marked, and the reply ends "No close match", with the switch on or off ...
        self.assertEqual(after.call["turn_flags"], _FLAGGED)
        self.assertIn("No close match in my notes", after.reply)
        # ... and the note that names the boss the question names reaches the AI all the same.
        self.assertIn("Glyphid Dreadnought", after.context)
        self.assertEqual(after.context, before.context)
        self.assertEqual(after.result["kb_attached_notes"], before.result["kb_attached_notes"])
        self.assertTrue(after.notes_chip["attached"])
        self.assertEqual(after.log_lines, before.log_lines)

    def test_the_made_up_boss_is_still_held_back_whatever_the_scores_say(self):
        with _left_out(True):
            asked = self._ask(_MADE_UP, doubted_by_the_scores=True)
        self.assertEqual(asked.call["turn_flags"], _NAMED)
        self.assertNotIn("Glyphid Dreadnought", asked.context)
        self.assertEqual(asked.result["kb_attached_notes"], [])

    # -- what the next bare follow-up is told this turn was about (plan 107 lane KC) -----------

    def _remembered_after(self, question) -> str:
        self._ask(question, forget=False)
        subject = kb_followup_memory.recall(app_id=_DRG_APP_ID, app_name=_DRG_APP_NAME, text_resolved_title="")
        kb_followup_memory.forget()
        return subject

    def test_a_held_back_note_is_not_remembered_as_what_the_turn_was_about(self):
        # The question names Grimthak; the top note found is the Glyphid Dreadnought, and the AI never saw it.
        with _left_out(True):
            self.assertEqual(self._remembered_after(_MADE_UP), "")

    def test_with_the_switch_off_the_top_attached_note_is_remembered_as_before(self):
        with _left_out(False):
            self.assertEqual(self._remembered_after(_MADE_UP), "Glyphid Dreadnought")

    def test_with_the_switch_on_a_note_that_was_sent_is_remembered_as_before(self):
        with _left_out(True):
            self.assertEqual(self._remembered_after(_REAL_BOSS), "Glyphid Dreadnought")

    # -- the switch on, every other turn: as before -------------------------------------------

    def test_with_the_switch_on_a_turn_a_note_answers_is_sent_the_same_bytes_and_lists_its_note(self):
        with _left_out(False):
            before = self._ask(_REAL_BOSS)
        with _left_out(True):
            after = self._ask(_REAL_BOSS)
        self.assertEqual(after.context, before.context)
        self.assertIn("Glyphid Dreadnought", after.context)
        self.assertEqual(after.result["kb_attached_notes"], before.result["kb_attached_notes"])
        self.assertEqual(after.reply, before.reply)
        self.assertEqual(after.log_lines, before.log_lines)

    def test_with_the_switch_on_a_turn_where_nothing_attached_reads_as_before(self):
        with _left_out(False):
            before = self._ask(_NOT_ATTACHED)
        with _left_out(True):
            after = self._ask(_NOT_ATTACHED)
        self.assertEqual(after.context, before.context)
        self.assertEqual(after.reply, before.reply)
        self.assertIn("Not in my notes", after.reply)
        self.assertEqual(after.log_lines, before.log_lines)

    def test_with_the_switch_on_a_speed_turn_is_not_marked_and_keeps_its_notes(self):
        with _left_out(False):
            before = self._ask(_MADE_UP, ask_mode="speed")
        with _left_out(True):
            after = self._ask(_MADE_UP, ask_mode="speed")
        self.assertEqual(after.call["turn_flags"], frozenset())
        self.assertEqual(after.context, before.context)
        self.assertEqual(after.result["kb_attached_notes"], before.result["kb_attached_notes"])


_FOUND = {"kb_attached": True, "kb_sources": [{"title": "Glyphid Dreadnought"}], "kb_notes": "", "kb_unavailable_reason": ""}
_TWO_NOTES = [{"name": "Glyphid Dreadnought"}, {"name": "Hollow Bough"}]


class HeldBackLogLineTests(unittest.TestCase):
    def test_the_default_wording_is_unchanged(self):
        line = kb_attach_log_line(_FOUND, _TWO_NOTES, not_in_notes_shown=False, no_close_match_shown=True)
        self.assertIn("2 notes attached (Glyphid Dreadnought; Hollow Bough)", line)
        self.assertIn("(the attached notes were a weak match)", line)

    def test_held_back_notes_are_named_as_found_and_not_used_never_as_attached(self):
        line = kb_attach_log_line(
            _FOUND, _TWO_NOTES, not_in_notes_shown=False, no_close_match_shown=True, notes_held_back=True
        )
        self.assertEqual(
            line,
            "ask_ollama: notes for this answer: notes held back from the AI: 2 notes found "
            "(Glyphid Dreadnought; Hollow Bough); none was used; "
            "'No close match' line added to the reply (the notes found were a weak match)",
        )

    def test_a_held_back_general_card_is_not_counted_as_zero_notes(self):
        general = {**_FOUND, "kb_sources": []}
        line = kb_attach_log_line(general, [], not_in_notes_shown=False, no_close_match_shown=False, notes_held_back=True)
        self.assertIn("a general card found; none was used", line)
        self.assertNotIn("0 notes", line)


class NotesHeldBackDecisionTests(unittest.TestCase):
    def test_only_a_turn_that_names_a_thing_no_note_names_holds_the_notes_back_and_only_with_the_switch_on(self):
        with _left_out(True):
            self.assertTrue(kb_notes_turn_flags.notes_held_back_from_ai(_NAMED))
            # Marked by the two scores alone: the notes may well be the right ones, so they stay.
            self.assertFalse(kb_notes_turn_flags.notes_held_back_from_ai(_FLAGGED))
            self.assertFalse(kb_notes_turn_flags.notes_held_back_from_ai(frozenset()))
            self.assertFalse(kb_notes_turn_flags.notes_held_back_from_ai(frozenset({"something_else"})))
        with _left_out(False):
            self.assertFalse(kb_notes_turn_flags.notes_held_back_from_ai(_NAMED))

    def test_the_switch_is_on(self):
        # Off from plan 104 (2026-11-15) until plan 107 lane KC narrowed what it acts on and measured it.
        self.assertTrue(ollama_prompts.NOTES_LEFT_OUT_ON)

    def test_a_held_back_turn_keeps_the_proton_text_and_drops_only_the_notes(self):
        with _left_out(True):
            held = kb_notes_turn_flags.notes_for_the_ai(
                _NAMED, proton_text="proton excerpt", context="proton excerpt\n\nnotes block",
                kb_transparency=_FOUND, kb_attached_notes=_TWO_NOTES,
            )
        self.assertTrue(held.held_back)
        self.assertEqual(held.context, "proton excerpt")
        self.assertEqual(held.attached_notes, [])
        self.assertFalse(held.transparency["kb_attached"])
        self.assertEqual(held.transparency["kb_sources"], [])
        self.assertEqual(held.transparency["kb_unavailable_reason"], kb_notes_turn_flags.NOTES_HELD_BACK_REASON)

    def test_the_notes_come_back_untouched_with_the_switch_off_and_on_a_turn_only_the_scores_doubt(self):
        # The switch off, whatever the turn; and the switch on, a turn marked by the two scores alone.
        for switch_on, facts in ((False, _NAMED), (False, _FLAGGED), (True, _FLAGGED)):
            with self.subTest(switch_on=switch_on, facts=sorted(facts)), _left_out(switch_on):
                kept = kb_notes_turn_flags.notes_for_the_ai(
                    facts, proton_text="p", context="p\n\nnotes", kb_transparency=_FOUND, kb_attached_notes=_TWO_NOTES
                )
                self.assertFalse(kept.held_back)
                self.assertEqual(kept.context, "p\n\nnotes")
                self.assertIs(kept.transparency, _FOUND)
                self.assertIs(kept.attached_notes, _TWO_NOTES)

    def test_a_turn_where_nothing_attached_has_nothing_to_hold_back(self):
        nothing = {**_FOUND, "kb_attached": False, "kb_sources": []}
        with _left_out(True):
            held = kb_notes_turn_flags.notes_for_the_ai(
                _NAMED, proton_text="", context="", kb_transparency=nothing, kb_attached_notes=[]
            )
        self.assertFalse(held.held_back)
        self.assertIs(held.transparency, nothing)


def _facts(question, notes, *, meaning, keyword=0.0):
    """The turn's facts for a Strategy question about a covered game, as the ask path works them out."""
    return kb_notes_turn_flags.prompt_turn_flags(
        ask_mode="strategy",
        kb_transparency={
            "kb_attached": True, "kb_domain": "strategy", "kb_best_meaning": meaning,
            "kb_best_meaning_without_game_name": None, "kb_top_card_keyword_score": keyword, "kb_notes": "",
            "kb_unavailable_reason": "",
            "kb_sources": [{"title": f"{_DRG_APP_NAME} \u2014 {note['name']}"} for note in notes],
        },
        kb_coverage_transparency={"kb_coverage_status": "sections"},
        text_resolved_title="",
        question_for_kb_search=question,
        kb_attached_notes=notes,
    )


_MACTERA = [{"name": "Mactera", "card": "Summary: They hover out of reach and spit from range.", "game_title": _DRG_APP_NAME}]
_DREADNOUGHT = [{"name": "Glyphid Dreadnought", "card": "Kite between waves.", "game_title": _DRG_APP_NAME}]


class WhichFactsATurnCarriesTests(unittest.TestCase):
    def test_a_made_up_name_carries_both_facts(self):
        self.assertEqual(_facts("How do I defeat the boss named Grimthak in this game", _DREADNOUGHT, meaning=0.58), _NAMED)
        self.assertEqual(_facts("How do I defeat the boss named Grimthak in this game", _DREADNOUGHT, meaning=0.80, keyword=2.5), _NAMED)

    def test_a_question_that_describes_its_subject_carries_only_the_first(self):
        # The line gate's own row V2-BLINDT-03: "the flyers" are the Mactera, found by meaning alone (0.573).
        self.assertEqual(
            _facts("what should I bring if the flyers are giving me trouble", _MACTERA, meaning=0.573), _FLAGGED
        )

    def test_a_named_thing_that_a_found_note_names_carries_neither_when_the_scores_agree(self):
        self.assertEqual(_facts("how do i beat the glyphid dreadnought", _DREADNOUGHT, meaning=0.78, keyword=9.1), frozenset())

    def test_a_typo_of_a_notes_name_carries_neither(self):
        # "dreadnougt" is one slip from the note's name: found, so not held back and not even marked.
        self.assertEqual(_facts("how do i beat the glyphid dreadnougt", _DREADNOUGHT, meaning=0.60), frozenset())


if __name__ == "__main__":
    unittest.main()
