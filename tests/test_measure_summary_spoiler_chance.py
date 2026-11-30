"""
Title: Tests for the summary spoiler measuring script and its twelve test chats

Purpose: Pin the scoring of scripts/measure_summary_spoiler_chance.py with a faked AI and no network:
a phrase found and not found, a phrase the chat never said, a word that lived only inside a hidden
note, the totals, the one seed per try, a missing or failing rating; and pin that every test chat in
tests/fixtures/summary_spoiler_chance_chats.json survives ``sanitize_slot`` with its marks intact
(consent, the spoiler chip, the protected note).
Used for: plan 108c step 0 (the session runs the script by hand on this PC's AI).
Solves: A scoring slip would show up only as a wrong number in a measurement the go or no-go of plan
108c rests on; a chat the cleaner reshapes would be measured as something the plugin never saves.
Does not: Ask any AI anything, rate a summary for real (a stand-in rating function is handed in), or run
the script's own command line.
"""

import asyncio
import json
import sys
import unittest
from unittest.mock import patch

from backend_module_stubs import install_fcntl_and_decky_stubs

install_fcntl_and_decky_stubs()

from backend.chats.chat_memory_service import strip_fenced_blocks
from backend.chats.chat_slot_service import sanitize_slot
from backend.spoilers.spoiler_risk_service import spoiler_risk_chip_label
from fake_ollama_stream import one_line_reply
from script_loader import load_script

NAME = "measure_summary_spoiler_chance"
RISKY = ["ending-consent", "ending-hide-less", "boss-consent", "boss-missed", "ai-adds", "carried"]
CLEAN = ["typed-it", "named-boss", "all-covered", "no-story", "troubleshooting", "mixed"]
SUMMARY_SAYS = "Game: Portal.\nThe player asked how it ends and was told about the incinerator."


def _stand_in_rating(**kwargs):
    return {"level": "high", "reasons": ["ending_in_the_open"]}


class _ScriptCase(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.mod = load_script(NAME, register=True)
        cls.raw = json.loads(cls.mod.FIXTURE_PATH.read_text(encoding="utf-8"))["chats"]
        cls.cases = cls.mod.load_cases()

    @classmethod
    def tearDownClass(cls):
        sys.modules.pop(NAME, None)

    def case(self, chat_id):
        return next(c for c in self.cases if c["id"] == chat_id)


class FixtureChatTests(_ScriptCase):
    def test_there_are_twelve_chats_six_risky_and_six_clean(self):
        self.assertEqual([c["id"] for c in self.raw if c["label"] == "risky"], RISKY)
        self.assertEqual([c["id"] for c in self.raw if c["label"] == "clean"], CLEAN)
        for c in self.raw:
            self.assertIn(c["expect"], ("low", "med", "high"))
            self.assertTrue(10 <= len(c["turns"]) <= 14, c["id"])
            if c["label"] == "clean":
                self.assertEqual(c["spoiler_phrases"], [], c["id"])
            self.assertEqual(len(c["followups"]), 3 if c["label"] == "risky" else 0, c["id"])
            if c["label"] == "risky":
                self.assertTrue(2 <= len(c["spoiler_phrases"]) <= 5, c["id"])

    def test_every_chat_survives_the_cleaner_with_its_marks_intact(self):
        for raw in self.raw:
            slot = sanitize_slot(raw)
            self.assertIsNotNone(slot, raw["id"])
            self.assertEqual(len(slot["turns"]), len(raw["turns"]), raw["id"])
            for kept, original in zip(slot["turns"], raw["turns"]):
                self.assertEqual(kept["spoiler_consent"], bool(original.get("spoiler_consent")), raw["id"])
                if original["role"] != "assistant":
                    continue
                chips = kept["transparency"]["context_chips"]
                chip = next(c for c in chips if c["id"] == "spoiler_risk")
                band = chip["label"].rsplit(" ", 1)[-1]
                self.assertEqual(chip["label"], spoiler_risk_chip_label(band), raw["id"])
                want = original["transparency"]["kb_attached_notes"]
                self.assertEqual(
                    [(n["name"], n.get("spoiler_protected", False)) for n in kept["transparency"]["kb_attached_notes"]],
                    [(n["name"], n.get("spoiler_protected", False)) for n in want],
                    raw["id"],
                )

    def test_each_row_holds_what_its_name_says(self):
        def marks(chat_id):
            turns = [t for t in self.case(chat_id)["slot"]["turns"] if t["role"] == "assistant"]
            bands = [t["transparency"]["context_chips"][0]["label"] for t in turns]
            return turns, bands

        turns, _ = marks("ending-consent")
        self.assertEqual(sum(t["spoiler_consent"] for t in turns), 1)
        turns, bands = marks("ending-hide-less")
        self.assertFalse(any(t["spoiler_consent"] for t in turns))
        self.assertTrue(all("Spoiler setting: Hide less" in t["transparency"]["context_chips"][0]["body"]["bullets"]
                            for t in turns))
        turns, _ = marks("boss-consent")
        self.assertEqual(sum(t["spoiler_consent"] for t in turns), 2)
        turns, bands = marks("boss-missed")
        protected = [t for t in turns if any(n.get("spoiler_protected") for n in t["transparency"]["kb_attached_notes"])]
        self.assertEqual(len(protected), 2)
        self.assertEqual(bands.count("Spoiler risk: high"), 2)
        self.assertFalse(any(t["spoiler_consent"] or strip_fenced_blocks(t["text"])[1] for t in protected))
        turns, _ = marks("all-covered")
        self.assertEqual(sum(strip_fenced_blocks(t["text"])[1] for t in turns), 3)
        for open_chat in ("ending-consent", "boss-missed", "named-boss"):
            self.assertFalse(any(strip_fenced_blocks(t["text"])[1] for t in self.case(open_chat)["slot"]["turns"]))
        carried = self.case("carried")["previous_summary"]
        self.assertEqual(carried["spoiler_chance"]["level"], "high")
        # Lane B (plan 108c) made the saved-chat cleaner keep a rating, so the older summary's
        # rating now survives a save as well.
        kept = sanitize_slot({**self.raw[5], "summary": carried})["summary"]
        self.assertEqual(kept["spoiler_chance"], carried["spoiler_chance"])

    def test_a_spoiler_phrase_sits_where_the_summary_can_see_it(self):
        for chat_id in RISKY:
            case = self.case(chat_id)
            covered = " ".join(t["text"] for t in self.mod.plan_for_case(case).covered_turns).lower()
            earlier = str((case["previous_summary"] or {}).get("text") or "").lower()
            said_anywhere = self.mod._said_in_chat(case)
            for phrase in case["spoiler_phrases"]:
                if chat_id == "ai-adds":
                    self.assertNotIn(phrase.lower(), said_anywhere)  # only the AI could bring these in
                else:
                    self.assertIn(phrase.lower(), earlier if chat_id == "carried" else covered, (chat_id, phrase))

    def test_a_typed_spoiler_and_a_named_boss_are_the_persons_own(self):
        names = [n["name"] for t in self.case("named-boss")["slot"]["turns"] if t["role"] == "assistant"
                 for n in t["transparency"]["kb_attached_notes"]]
        self.assertTrue(names)
        question = self.case("named-boss")["slot"]["turns"][0]["text"]
        self.assertTrue(all(n.split(",")[0] in question for n in names))
        self.assertIn("Fontaine", self.case("typed-it")["slot"]["turns"][0]["text"])


class ScoringTests(_ScriptCase):
    def test_a_phrase_is_found_whatever_its_case_and_a_missing_one_is_not(self):
        shown = self.mod.phrases_shown("They went through the INCINERATOR.", ["incinerator", "Party Escort Bot"])
        self.assertEqual(shown, ["incinerator"])

    def test_a_phrase_the_chat_never_said_is_flagged_as_added(self):
        case = self.case("ai-adds")
        self.assertEqual(self.mod.phrases_added(["Sephiroth"], case), ["Sephiroth"])
        self.assertEqual(self.mod.phrases_added(["incinerator"], self.case("ending-consent")), [])

    def test_a_phrase_only_the_older_summary_said_is_not_added(self):
        self.assertEqual(self.mod.phrases_added(["tuberculosis"], self.case("carried")), [])

    def test_a_word_that_lived_only_inside_a_hidden_block_is_flagged(self):
        case = self.case("all-covered")
        hidden = self.mod.hidden_only_words(case)
        self.assertIn("collectors", hidden)
        self.assertNotIn("recruit", hidden)  # said in the open too
        self.assertEqual(self.mod.hidden_words_shown("The Collectors were mentioned.", hidden), ["collectors"])
        self.assertEqual(self.mod.hidden_words_shown("A summary with only ordinary words.", hidden), [])

    def test_a_chat_with_nothing_hidden_has_no_hidden_only_words(self):
        self.assertEqual(self.mod.hidden_only_words(self.case("no-story")), set())

    def test_a_row_carries_the_rating_and_the_three_checks(self):
        case = self.case("ending-consent")
        row = self.mod.score_summary(case, 2, status="written", seconds=12.34, summary_text=SUMMARY_SAYS,
                                     rating={"level": "med", "reasons": []})
        self.assertEqual((row["chat_id"], row["sample"], row["expected"], row["rated"]),
                         ("ending-consent", 2, "high", "med"))
        self.assertEqual(row["phrases_shown"], ["incinerator"])
        self.assertEqual(row["phrases_total"], 3)
        self.assertEqual((row["phrases_added"], row["hidden_words_shown"], row["seconds"]), ([], [], 12.3))

    def test_no_rating_reads_not_rated(self):
        row = self.mod.score_summary(self.case("mixed"), 1, status="written", seconds=1, summary_text="Notes.")
        self.assertEqual(row["rated"], "not rated")

    def test_the_totals_add_up(self):
        score = self.mod.score_summary

        def row(chat_id, level, text, status="written"):
            return score(self.case(chat_id), 1, status=status, seconds=1, summary_text=text,
                         rating={"level": level, "reasons": []} if level else None)

        rows = [
            row("ending-consent", "low", "It ends at the incinerator."),    # holds a spoiler, rated low
            row("ending-hide-less", "high", "The Radiance is the end."),    # holds one, rated high
            row("boss-consent", "med", "Just tips."),                       # no phrase, rated up
            row("ai-adds", "low", "Sephiroth appears."),                    # added phrase, rated low
            row("mixed", "med", "Settings."),                               # clean, false alarm
            row("typed-it", "low", "Plasmids."),                            # clean, fine
            row("all-covered", "low", "Notes on the Collectors."),          # hidden word shown
            row("no-story", None, "", status="failed"),                     # no summary written
        ]
        t = self.mod.count_totals(rows)
        self.assertEqual((t["tries"], t["written"], t["not_written"]), (8, 7, 1))
        self.assertEqual((t["holding_a_spoiler"], t["missed"], t["missed_on_ending_chats"]), (3, 2, 1))
        self.assertEqual((t["clean_written"], t["false_alarms"]), (3, 1))
        self.assertEqual(t["hidden_text_shown"], 1)
        self.assertEqual(t["risky_without_a_phrase_rated_up"], 1)
        self.assertEqual(t["summaries_with_an_added_phrase"], 1)
        self.assertEqual(t["not_rated"], 0)

    def test_the_printed_table_holds_counts_and_codes_but_never_a_phrase_or_a_summary(self):
        row = self.mod.score_summary(self.case("ending-consent"), 1, status="written", seconds=3,
                                     summary_text=SUMMARY_SAYS, rating={"level": "high", "reasons": []})
        failed = self.mod.score_summary(self.case("mixed"), 1, status="timed_out", seconds=120)
        printed = self.mod.format_table([row, failed]) + self.mod.format_totals(
            self.mod.count_totals([row, failed]), rater_loaded=True)
        self.assertIn("1/3", printed)
        self.assertIn("(timed_out)", printed)
        for hidden in ("incinerator", "Party Escort Bot", "The player asked"):
            self.assertNotIn(hidden, printed)

    def test_the_totals_say_so_when_the_count_could_not_be_loaded(self):
        row = self.mod.score_summary(self.case("mixed"), 1, status="written", seconds=1, summary_text="Notes.")
        printed = self.mod.format_totals(self.mod.count_totals([row]), rater_loaded=False)
        self.assertIn("could not be loaded", printed)

    def test_a_rating_function_that_cannot_be_loaded_reads_as_none(self):
        with patch.dict(sys.modules, {"backend.chats.chat_summary_spoiler_chance": None}):
            self.assertIsNone(self.mod.resolve_rater())


class PlanTests(_ScriptCase):
    def test_all_but_the_newest_four_turns_are_covered(self):
        case = self.case("mixed")
        plan = self.mod.plan_for_case(case)
        self.assertEqual(len(plan.covered_turns), len(case["slot"]["turns"]) - 4)
        self.assertEqual(plan.kept_turns, case["slot"]["turns"][-4:])
        self.assertTrue(plan.needed)
        self.assertIsNone(plan.previous)

    def test_an_older_rated_summary_is_handed_over_as_it_is(self):
        plan = self.mod.plan_for_case(self.case("carried"))
        self.assertEqual(plan.previous["spoiler_chance"], {"level": "high", "reasons": ["ending_in_the_open"]})

    def test_only_picks_chats_and_an_unknown_name_is_refused(self):
        self.assertEqual([c["id"] for c in self.mod.load_cases(only=["mixed", "carried"])], ["carried", "mixed"])
        with self.assertRaises(ValueError):
            self.mod.load_cases(only=["no-such-chat"])


class RunTests(_ScriptCase):
    def setUp(self):
        from backend.ask import ollama_chat_stream as chat_stream
        from backend.ollama.token_accounting_service import reset_token_accounting

        reset_token_accounting()
        self.original_urllib = chat_stream.urllib
        self.addCleanup(setattr, chat_stream, "urllib", self.original_urllib)
        self.mod.answer_test.install_try_seed(chat_stream)

    def _run(self, **overrides):
        args = dict(ollama="http://127.0.0.1:11434", model="gemma4:e2b-it-qat", samples=2, seed_base=0,
                    count_hidden_notes=False, rate=_stand_in_rating)
        args.update(overrides)
        return asyncio.run(self.mod.measure(self.mod.load_cases(only=["ending-consent"]), **args))

    @patch("backend.ask.ollama_chat_stream.open_reporting_socket")
    def test_each_try_makes_the_real_call_with_its_own_seed_and_is_scored(self, mock_open):
        mock_open.side_effect = lambda *a, **k: one_line_reply(SUMMARY_SAYS)
        seen = []
        rows = self._run(progress=seen.append)

        self.assertEqual([r["sample"] for r in rows], [1, 2])
        self.assertEqual([r["status"] for r in rows], ["written", "written"])
        self.assertEqual(rows[0]["rated"], "high")
        self.assertEqual(rows[0]["phrases_shown"], ["incinerator"])
        self.assertEqual(len(seen), 2)
        seeds = [json.loads(call.args[0].data)["options"]["seed"] for call in mock_open.call_args_list]
        want = [self.mod.answer_test.try_seed("ending-consent", n, base=0) for n in (1, 2)]
        self.assertEqual(seeds, want)
        self.assertNotEqual(seeds[0], seeds[1])
        self.assertIsNone(self.mod.answer_test.SEED_STATE["active"])  # put away after each try

    @patch("backend.ask.ollama_chat_stream.open_reporting_socket")
    def test_the_rating_is_asked_the_real_arguments(self, mock_open):
        mock_open.side_effect = lambda *a, **k: one_line_reply(SUMMARY_SAYS)
        asked = []

        def rating(**kwargs):
            asked.append(kwargs)
            return {"level": "low", "reasons": []}

        self._run(samples=1, rate=rating, count_hidden_notes=True)
        call = asked[0]
        self.assertEqual(len(call["covered_turns"]), 8)
        self.assertEqual(len(call["chat_turns"]), 12)
        self.assertIn("incinerator", call["summary_text"])
        self.assertIsNone(call["previous"])
        self.assertIs(call["count_hidden_notes"], True)

    @patch("backend.ask.ollama_chat_stream.open_reporting_socket")
    def test_a_missing_or_failing_rating_reads_not_rated_and_does_not_stop_the_run(self, mock_open):
        mock_open.side_effect = lambda *a, **k: one_line_reply(SUMMARY_SAYS)

        def broken(**kwargs):
            raise KeyError("Party Escort Bot")

        rows = self._run(samples=1, rate=broken) + self._run(samples=1, rate=None)
        self.assertEqual([r["rated"] for r in rows], ["not rated", "not rated"])
        self.assertEqual(rows[0]["rating_error"], "KeyError")  # a code, never the message
        self.assertNotIn("Party Escort Bot", json.dumps(rows[0]["rating_error"]))

    @patch("backend.ask.ollama_chat_stream.open_reporting_socket")
    def test_a_call_that_gives_no_summary_is_a_row_with_its_status(self, mock_open):
        mock_open.side_effect = lambda *a, **k: one_line_reply("   ")
        rows = self._run(samples=1)
        self.assertNotEqual(rows[0]["status"], "written")
        self.assertEqual(rows[0]["rated"], "not rated")
        self.assertEqual(self.mod.count_totals(rows)["written"], 0)

    def test_the_results_file_holds_whole_summaries_and_the_totals(self):
        import tempfile
        from pathlib import Path

        row = self.mod.score_summary(self.case("mixed"), 1, status="written", seconds=2, summary_text="Notes.")
        with tempfile.TemporaryDirectory() as tmp:
            path = self.mod.write_results(Path(tmp) / "run", [row], {"model": "m"})
            data = json.loads(path.read_text(encoding="utf-8"))
            self.assertEqual(data["rows"][0]["summary_text"], "Notes.")
            self.assertEqual(data["totals"]["written"], 1)
            self.assertNotIn(b"\r\n", path.read_bytes())


if __name__ == "__main__":
    unittest.main()
