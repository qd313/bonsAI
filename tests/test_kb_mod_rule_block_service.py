"""Title: A question that names a mod gets its load-order rule at the point a question is answered from the notes

Purpose: Pin the one call site in knowledge_base_service.retrieve_knowledge_context: with the switch on,
a Skyrim Special Edition question that names a mod (Skyrim named in the question with nothing running, on
the strategy route and on the troubleshooting route a "load order" question takes) comes back with the
mod's block, after the notes when notes attached and alone when none did; a question naming no mod, or a
game that is not Fallout 4 or Skyrim Special Edition, comes back exactly as before; with the switch off
every question comes back exactly as before.
Used for: knowledge_base_service.py retrieve_knowledge_context and backend/knowledge/kb_mod_rule_block.py,
over a real library built from the shipped Skyrim and Fallout 4 notes and load-order files (no meaning
search, no Ollama).
Solves: A step that passes its own tests but is never called, or is called only on one of the two routes,
would show no block on the Deck. This test reads the result the answer step reads.
Does not: Test the wording of the block (test_kb_mod_rule_block.py) or the answer step that uses it.
"""

from __future__ import annotations

import asyncio
import dataclasses
import sqlite3
import tempfile
import unittest
from unittest import mock

from backend_module_stubs import install_fcntl_and_decky_stubs

install_fcntl_and_decky_stubs()

from backend.ask.kb_turn_transparency import record_kb_turn_facts  # noqa: E402
from backend.knowledge import kb_mod_rule_block as block  # noqa: E402
from backend.knowledge.kb_not_in_notes_notice import should_show_not_in_notes_notice  # noqa: E402
from backend.knowledge.kb_notes_turn_flags import prompt_turn_flags  # noqa: E402
from backend.knowledge.knowledge_base_service import (  # noqa: E402
    close_connection,
    resolve_corpus_db_path,
    resolve_title_from_question,
    kb_coverage_to_transparency,
    _retrieve_notes_and_tips,
    retrieve_knowledge_context,
    should_retrieve_knowledge,
    stack_context_blocks,
    summarize_kb_coverage,
)
from build_rag_db_loader import load_build_rag_db  # noqa: E402
from kb_keyword_corpus_support import build_keyword_corpus  # noqa: E402

FALLOUT_4, SKYRIM_SE = 5, 38
MOD_QUESTION = "in skyrim what loads after Alternate Start - Live Another Life"
LOAD_ORDER_QUESTION = "skyrim load order for Alternate Start - Live Another Life"
NOTES_AND_MOD_QUESTION = "starting out in skyrim and what loads after Alternate Start - Live Another Life"
NO_MOD_QUESTION = "skyrim what are good mods for a stealth archer"
FALLOUT_QUESTION = "does Armorsmith Extended need anything"
BLOCK_START = "--- LOOT load-order rule"


class _ServiceCorpus(unittest.TestCase):
    """The library both test classes read: Skyrim and Fallout 4 notes, the shipped LOOT files, and (with
    ``WITH_TIPS``) the shipped troubleshooting tips, which the helper's fixture leaves out."""

    WITH_TIPS = False

    @classmethod
    def setUpClass(cls):
        cls._tmp = tempfile.TemporaryDirectory()
        cls.settings = build_keyword_corpus(cls._tmp, (FALLOUT_4, SKYRIM_SE))
        db_path = resolve_corpus_db_path(cls.settings)
        conn = sqlite3.connect(db_path)
        builder = load_build_rag_db()  # a fresh module: the helper's fixture moved its own data folder
        builder._seed_load_order(conn)  # the shipped LOOT files; the helper's fixture leaves them out
        if cls.WITH_TIPS:
            conn.execute("DELETE FROM compat_patterns")  # the fixture's three stand-in tips
            builder._seed_compat_patterns(conn)
            conn.execute("INSERT INTO compat_patterns_fts(compat_patterns_fts) VALUES('rebuild')")
        conn.commit()
        conn.close()
        close_connection(db_path)

    @classmethod
    def tearDownClass(cls):
        close_connection(resolve_corpus_db_path(cls.settings))
        cls._tmp.cleanup()

    def setUp(self):
        block._index_cache.clear()

    def retrieve(self, question, *, domain="strategy", app_id="", app_name=""):
        title = "" if (app_id or app_name) else resolve_title_from_question(self.settings, question)
        return retrieve_knowledge_context(
            self.settings, ask_mode="speed", question=question, app_id=app_id, app_name=app_name,
            text_resolved_title=title, domain=domain, pc_ip="",
        )

    @staticmethod
    def on():
        return mock.patch.object(block, "MOD_RULE_BLOCK_ON", True)

    @staticmethod
    def facts(result):
        """Everything about a result that is not a clock."""
        return (result.attached, result.text_block, result.sources, result.notes, result.attached_ids,
                result.trust_tier, result.retrieval_method)


class ModBlockAtTheServiceTests(_ServiceCorpus):
    def test_skyrim_named_in_the_question_nothing_running_the_mods_block_is_attached(self):
        with self.on():
            result = self.retrieve(MOD_QUESTION)
        self.assertTrue(result.attached)
        self.assertTrue(result.text_block.startswith(BLOCK_START), result.text_block[:200])
        self.assertIn('"alternate start - live another life.esp" loads after', result.text_block)
        self.assertIn("bonsAI has not checked your own load order.", result.text_block)
        self.assertEqual(result.sources, [])

    def test_a_load_order_question_goes_to_the_tips_route_and_still_gets_the_block(self):
        should, domain = should_retrieve_knowledge(
            use_local_knowledge_base=True, ask_mode="speed", question=LOAD_ORDER_QUESTION, app_id="", app_name="",
            text_resolved_title=resolve_title_from_question(self.settings, LOAD_ORDER_QUESTION),
        )
        self.assertEqual((should, domain), (True, "compat"))
        with self.on():
            result = self.retrieve(LOAD_ORDER_QUESTION, domain=domain)
        self.assertTrue(result.attached)
        self.assertIn(BLOCK_START, result.text_block)
        self.assertIn("alternate start - live another life.esp", result.text_block)

    def test_when_notes_attach_the_block_follows_them_and_the_notes_are_as_they_were(self):
        before = self.retrieve(NOTES_AND_MOD_QUESTION)
        self.assertTrue(before.attached, "the test question must find a Skyrim note")
        with self.on():
            after = self.retrieve(NOTES_AND_MOD_QUESTION)
        sentinel = "--- End local knowledge base ---"
        notes_part, _, mod_part = after.text_block.partition(sentinel)
        self.assertEqual(notes_part + sentinel, before.text_block)
        self.assertTrue(mod_part.strip().startswith(BLOCK_START))
        self.assertEqual((after.sources, after.attached_ids, after.notes), (before.sources, before.attached_ids, before.notes))
        self.assertTrue(after.sources)

    def test_a_question_naming_no_mod_comes_back_exactly_as_before(self):
        for question in (NO_MOD_QUESTION, "skyrim how do I beat alduin"):
            with self.subTest(question=question):
                before = self.retrieve(question)
                with self.on():
                    after = self.retrieve(question)
                self.assertEqual(self.facts(after), self.facts(before))

    def test_a_running_fallout_4_gets_its_own_rule_and_a_running_other_game_gets_none(self):
        with self.on():
            fallout = self.retrieve(FALLOUT_QUESTION, app_id="377160")
            other = self.retrieve(MOD_QUESTION, app_id="1145360", app_name="Hades")
        self.assertIn('"Armorsmith Extended.esp" loads after "EAMR.esp"', fallout.text_block)
        self.assertNotIn(BLOCK_START, other.text_block)

    def test_with_the_switch_off_every_question_comes_back_exactly_as_it_did(self):
        self.assertIs(block.MOD_RULE_BLOCK_ON, False)
        with mock.patch.object(block, "mod_rule_block_for", side_effect=AssertionError("must not look")):
            for question in (MOD_QUESTION, NOTES_AND_MOD_QUESTION, NO_MOD_QUESTION):
                with self.subTest(question=question):
                    result = self.retrieve(question)
                    self.assertNotIn(BLOCK_START, result.text_block)

    def test_a_turn_where_only_the_block_attached_keeps_the_honesty_line_it_had(self):
        title = resolve_title_from_question(self.settings, MOD_QUESTION)

        def judged(result):
            stacked = stack_context_blocks(proton_text="", knowledge_text=result.text_block if result.attached else "")
            transparency, survived = asyncio.run(
                record_kb_turn_facts(object(), result, stacked, kb_transparency={}, kb_domain="strategy", app_name="")
            )
            coverage = kb_coverage_to_transparency(
                summarize_kb_coverage(self.settings, app_id="", app_name="", text_resolved_title=title)
            )
            flags = prompt_turn_flags("strategy", transparency, coverage, title, MOD_QUESTION, [])
            shows = should_show_not_in_notes_notice(
                ask_mode="strategy", kb_attached=bool(transparency.get("kb_attached")),
                kb_coverage_status=coverage["kb_coverage_status"], kb_notes=str(transparency.get("kb_notes") or ""),
            )
            kept = {k: v for k, v in transparency.items() if k != "kb_timing_ms"}
            return kept, survived, flags, shows

        off = self.retrieve(MOD_QUESTION)
        with self.on():
            on = self.retrieve(MOD_QUESTION)
        self.assertIn(BLOCK_START, on.text_block, "the block still goes to the AI")
        self.assertTrue(on.mod_block_only)
        facts_off, facts_on = judged(off), judged(on)
        self.assertEqual(facts_on, facts_off)
        self.assertTrue(facts_on[3], "the line shows: no note attached and the game is covered")
        self.assertTrue(facts_on[2], "the turn is flagged as one the notes do not cover")
        self.assertFalse(facts_on[1])

    def test_a_turn_with_notes_is_not_marked_block_only(self):
        with self.on():
            result = self.retrieve(NOTES_AND_MOD_QUESTION)
        self.assertFalse(result.mod_block_only)


class LoadOrderTipsAndTheModBlockTests(_ServiceCorpus):
    """Plan 107, lane KD. The shipped tips are in the library here. A "load order" question reaches the mods
    tips only because of those two words (router rule); when the mod lookup has a rule for the mod the
    question names, its block answers and the generic tip does not go ahead of it."""

    WITH_TIPS = True
    NO_RULE_QUESTION = "skyrim load order for Frobnicate Overhaul Reborn"
    NO_MOD_NAMED_QUESTION = "what load order should my skyrim mods be in"
    MODS_AND_DECK_QUESTION = "skyrim mods on my deck: load order for Alternate Start - Live Another Life"
    TIP_START = "[Tip: mods]"

    def ask(self, question, *, app_id="", app_name=""):
        title = "" if (app_id or app_name) else resolve_title_from_question(self.settings, question)
        _, domain = should_retrieve_knowledge(
            use_local_knowledge_base=True, ask_mode="speed", question=question, app_id=app_id, app_name=app_name,
            text_resolved_title=title,
        )
        self.assertEqual(domain, "compat", question)
        return self.retrieve(question, domain=domain, app_id=app_id, app_name=app_name)

    def test_with_the_switch_off_a_load_order_question_gets_the_tips_exactly_as_the_search_returns_them(self):
        title = resolve_title_from_question(self.settings, LOAD_ORDER_QUESTION)
        searched = _retrieve_notes_and_tips(
            self.settings, ask_mode="speed", question=LOAD_ORDER_QUESTION, app_id="", app_name="",
            text_resolved_title=title, domain="compat", pc_ip="",
        )
        self.assertIs(block.MOD_RULE_BLOCK_ON, False)
        with mock.patch.object(block, "mod_rule_block_for", side_effect=AssertionError("must not look")):
            result = self.ask(LOAD_ORDER_QUESTION)
        self.assertIn(self.TIP_START, result.text_block)
        self.assertNotIn(BLOCK_START, result.text_block)
        self.assertEqual(self.facts(result), self.facts(searched))

    def test_switch_on_a_mod_with_a_rule_is_answered_by_the_block_alone_not_the_load_order_tip(self):
        with self.on():
            result = self.ask(LOAD_ORDER_QUESTION)
        self.assertTrue(result.text_block.startswith(BLOCK_START), result.text_block[:200])
        self.assertNotIn(self.TIP_START, result.text_block)
        self.assertNotIn("load order picks the winner", result.text_block)
        self.assertIn('"alternate start - live another life.esp" loads after', result.text_block)
        self.assertEqual((result.sources, result.attached_ids), ([], []))
        self.assertTrue(result.attached and result.mod_block_only)

    def test_switch_on_a_running_fallout_4_gets_the_block_alone_too(self):
        with self.on():
            result = self.ask("armorsmith extended load order", app_id="377160")
        self.assertTrue(result.text_block.startswith(BLOCK_START), result.text_block[:200])
        self.assertNotIn(self.TIP_START, result.text_block)
        self.assertTrue(result.mod_block_only)

    def test_switch_on_a_block_only_turn_judges_the_honesty_line_as_a_turn_with_no_note(self):
        with self.on():
            result = self.ask(LOAD_ORDER_QUESTION)
        stacked = stack_context_blocks(proton_text="", knowledge_text=result.text_block)
        transparency, survived = asyncio.run(
            record_kb_turn_facts(object(), result, stacked, kb_transparency={}, kb_domain="compat", app_name="")
        )
        self.assertFalse(survived)
        self.assertFalse(transparency.get("kb_attached"))
        self.assertEqual(transparency.get("kb_sources") or [], [])

    def test_switch_on_load_order_with_no_mod_named_or_no_rule_found_keeps_todays_tips(self):
        for question in (self.NO_MOD_NAMED_QUESTION, self.NO_RULE_QUESTION):
            with self.subTest(question=question):
                before = self.ask(question)
                self.assertIn(self.TIP_START, before.text_block)
                with self.on():
                    after = self.ask(question)
                self.assertEqual(self.facts(after), self.facts(before))
                self.assertFalse(after.mod_block_only)

    def test_switch_on_tips_the_question_reaches_without_the_phrase_stay_and_the_block_follows_them(self):
        before = self.ask(self.MODS_AND_DECK_QUESTION)
        self.assertIn(self.TIP_START, before.text_block)
        with self.on():
            after = self.ask(self.MODS_AND_DECK_QUESTION)
        tips_part, _, mod_part = after.text_block.partition("--- End local knowledge base ---")
        self.assertEqual(tips_part + "--- End local knowledge base ---", before.text_block)
        self.assertTrue(mod_part.strip().startswith(BLOCK_START))
        self.assertEqual((after.sources, after.attached_ids), (before.sources, before.attached_ids))
        self.assertFalse(after.mod_block_only)

    def test_switch_on_a_crash_on_the_deck_question_keeps_its_tips_beside_the_load_order_words(self):
        question = "my skyrim crashes on my deck, what is the load order for Alternate Start - Live Another Life"
        before = self.ask(question)
        self.assertIn(self.TIP_START, before.text_block)
        with self.on():
            after = self.ask(question)
        self.assertTrue(after.text_block.startswith(before.text_block))
        self.assertIn(BLOCK_START, after.text_block)
        self.assertFalse(after.mod_block_only)

    def test_switch_on_cards_that_are_not_all_tips_are_never_dropped(self):
        searched = self.ask(LOAD_ORDER_QUESTION)
        mixed = dataclasses.replace(searched, attached_ids=[*searched.attached_ids, {"section_id": 1, "kind": "note"}])
        with self.on():
            result = block.with_mod_rule_block(
                mixed, self.settings, question=LOAD_ORDER_QUESTION, app_id="", app_name="",
                text_resolved_title=resolve_title_from_question(self.settings, LOAD_ORDER_QUESTION),
            )
        self.assertTrue(result.text_block.startswith(mixed.text_block))
        self.assertIn(BLOCK_START, result.text_block)
        self.assertFalse(result.mod_block_only)


if __name__ == "__main__":
    unittest.main()
