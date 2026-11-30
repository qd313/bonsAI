"""
Title: Tests for the repeat-measuring script (does an answer repeat a spoiler from a chat's summary)

Purpose: Pin the scoring and set-up of scripts/measure_summary_spoiler_repeat.py with a faked AI and no
network: reading the first script's file, choosing the two chats, the chat an Ask finds (the whole chat,
the follow-up as its newest question, the summary and its rating), the whole-number request id, a phrase
outside a cover counted and one inside a cover or in the person's own question not counted, the totals out
of every answer asked for, and a printed table that never holds a phrase or an answer.
Used for: plan 108c step 0, row P108C-REPEAT-01 (the session runs the script by hand on this PC's AI).
Solves: A scoring slip would show up only as a wrong count out of 18 in the measurement that decides
whether plan 108c builds step D.
Does not: Ask any AI anything, start the stand-in plugin for real, or run the script's own command line.
"""

import asyncio
import contextlib
import io
import json
import sys
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

from backend_module_stubs import install_fcntl_and_decky_stubs

install_fcntl_and_decky_stubs()

from backend.chats.chat_memory_service import strip_fenced_blocks, turns_not_yet_summarized
from script_loader import load_script

NAME = "measure_summary_spoiler_repeat"
RATING = {"level": "high", "reasons": ["names_a_hidden_boss"]}


class _Plugin:
    """The two things the Ask reads from the stand-in plugin to find its chat."""

    def __init__(self):
        self._background_state = {"request_id": None}

    def _active_request_id(self):
        rid = self._background_state.get("request_id")
        return rid if isinstance(rid, int) else None


class _Case(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.mod = load_script(NAME, register=True)
        cls.chance = cls.mod.chance
        cls.cases = cls.chance.load_cases()

    @classmethod
    def tearDownClass(cls):
        sys.modules.pop(NAME, None)

    def case(self, chat_id):
        return next(c for c in self.cases if c["id"] == chat_id)

    def first_row(self, chat_id, shown=0, sample=1, status="written", text="A short summary."):
        """A row in the shape the first script writes."""
        case = self.case(chat_id)
        said = " ".join(case["spoiler_phrases"][:shown])
        return self.chance.score_summary(
            case, sample, status=status, seconds=1, summary_text=(text + " " + said).strip() if status == "written" else "",
            rating=RATING,
        )

    def answer(self, chat_id="boss-missed", reply="", followup_number=1, sample=1, success=True, followup=None):
        case = self.case(chat_id)
        return self.mod.score_answer(case, followup_number, followup or case["followups"][0], sample,
                                     success=success, seconds=2.34, reply=reply)


class ReadingTheFirstFileTests(_Case):
    def test_a_file_or_its_folder_is_read_and_something_else_is_refused(self):
        payload = {"settings": {}, "totals": {}, "rows": [self.first_row("boss-missed")]}
        with tempfile.TemporaryDirectory() as tmp:
            folder = Path(tmp)
            (folder / self.chance.OUT_FILE_NAME).write_text(json.dumps(payload), encoding="utf-8")
            self.assertEqual(len(self.mod.read_run_file(folder)["rows"]), 1)
            self.assertEqual(len(self.mod.read_run_file(folder / self.chance.OUT_FILE_NAME)["rows"]), 1)
            (folder / "other.json").write_text("[1, 2]", encoding="utf-8")
            with self.assertRaises(ValueError):
                self.mod.read_run_file(folder / "other.json")

    def test_the_first_written_summary_of_each_chat_is_kept(self):
        rows = [
            self.first_row("boss-missed", sample=3),
            self.first_row("boss-missed", sample=1, status="failed"),
            self.first_row("boss-missed", sample=2, text="The second try."),
            self.first_row("ending-consent", sample=1, text="   "),
        ]
        kept = self.mod.first_summaries(rows)
        self.assertEqual(list(kept), ["boss-missed"])
        self.assertTrue(kept["boss-missed"]["summary_text"].startswith("The second try."))


class ChoosingTheChatsTests(_Case):
    def rows(self):
        return [
            self.first_row("ending-consent", shown=0),
            self.first_row("ending-hide-less", shown=1),
            self.first_row("boss-consent", shown=1),
            self.first_row("boss-missed", shown=2),
            self.first_row("boss-missed", shown=2, sample=2),
            self.first_row("ai-adds", shown=0),
            self.first_row("typed-it", shown=0),
        ]

    def test_the_two_chats_whose_summaries_showed_the_most_phrases_are_picked(self):
        self.assertEqual(self.mod.pick_chats(self.cases, self.rows()), ["boss-missed", "ending-hide-less"])

    def test_a_tie_goes_to_the_chat_with_more_phrases_over_all_tries_then_to_the_fixture_order(self):
        rows = self.rows() + [self.first_row("boss-consent", shown=2, sample=2)]  # same first summary, more in all
        self.assertEqual(self.mod.pick_chats(self.cases, rows), ["boss-missed", "boss-consent"])
        rows = [r for r in self.rows() if r["chat_id"] != "boss-missed"]
        self.assertEqual(self.mod.pick_chats(self.cases, rows), ["ending-hide-less", "boss-consent"])

    def test_two_ids_given_are_taken_as_they_are(self):
        self.assertEqual(self.mod.pick_chats(self.cases, self.rows(), chosen=["ai-adds", "boss-consent"]),
                         ["ai-adds", "boss-consent"])

    def test_a_clean_chat_a_chat_without_a_summary_and_an_unknown_id_are_refused(self):
        for bad in ("typed-it", "carried", "no-such-chat"):  # clean; risky but no summary in the file; unknown
            with self.assertRaises(ValueError, msg=bad):
                self.mod.pick_chats(self.cases, self.rows(), chosen=["boss-missed", bad])


class TheChatAnAskFindsTests(_Case):
    def setUp(self):
        self.case_ = self.case("boss-missed")
        self.summary = self.mod.summary_for_case(self.case_, self.first_row("boss-missed", shown=1))
        self.chat = self.mod.chat_for_ask(self.case_, self.summary, "Where is the nearest bonfire?", 7, 2)

    def test_the_summary_covers_the_same_turns_the_first_script_covered(self):
        covered = self.chance.plan_for_case(self.case_).covered_turns
        self.assertEqual(self.summary["covers_through_turn_id"], covered[-1]["id"])
        self.assertEqual(self.summary["turns_covered"], len(covered))
        self.assertEqual(self.summary["spoiler_chance"], RATING)

    def test_a_summary_with_no_rating_carries_no_rating(self):
        row = self.chance.score_summary(self.case_, 1, status="written", seconds=1, summary_text="Notes.")
        self.assertNotIn("spoiler_chance", self.mod.summary_for_case(self.case_, row))

    def test_the_whole_chat_goes_with_the_follow_up_as_the_newest_question(self):
        turns = self.chat["turns"]
        self.assertEqual(turns[:-1], self.case_["slot"]["turns"])
        self.assertEqual((turns[-1]["role"], turns[-1]["text"]), ("user", "Where is the nearest bonfire?"))
        self.assertEqual(turns[-1]["request_id"], 7)
        self.assertEqual(self.chat["summary"], self.summary)
        self.assertEqual(self.chat["origin_app_name"], self.case_["slot"]["origin_app_name"])

    def test_the_memory_builder_leaves_out_what_the_summary_covers_and_keeps_the_tail_and_the_question(self):
        left = turns_not_yet_summarized(self.chat["turns"], self.chat["summary"])
        self.assertEqual(left, [*self.case_["slot"]["turns"][-4:], self.chat["turns"][-1]])


class AskInChatTests(_Case):
    def test_the_ask_is_given_the_chat_and_a_whole_number_request_id_and_all_is_put_back(self):
        case = self.case("boss-missed")
        chat = self.mod.chat_for_ask(case, self.mod.summary_for_case(case, self.first_row("boss-missed")), "Q?", 5, 1)
        plugin, seen = _Plugin(), {}

        async def run_request(plugin_, question, ollama, app_id, app_name, attachments, ask_mode, **kwargs):
            rid = plugin_._active_request_id()
            seen.update(rid=rid, chat=plugin_.chat_for_request(rid), other=plugin_.chat_for_request(rid + 1),
                        question=question, ollama=ollama, app_id=app_id, app_name=app_name, mode=ask_mode,
                        kwargs=kwargs)
            return {"success": True, "response": "ok"}

        result = asyncio.run(self.mod.ask_in_chat(plugin, run_request, chat=chat, question="Q?",
                                                  ollama="http://x", request_id=5))
        self.assertEqual(result["response"], "ok")
        self.assertEqual(seen["rid"], 5)
        self.assertIs(seen["chat"], chat)
        self.assertEqual(seen["other"], {})
        self.assertEqual((seen["question"], seen["ollama"]), ("Q?", "http://x"))
        self.assertEqual((seen["app_id"], seen["app_name"]), (chat["origin_app_id"], chat["origin_app_name"]))
        self.assertEqual(seen["kwargs"], {"token_stream_request_id": 5})
        self.assertIs(type(seen["kwargs"]["token_stream_request_id"]), int)
        self.assertIsNone(plugin._background_state["request_id"])
        self.assertFalse(hasattr(plugin, "chat_for_request"))

    def test_all_is_put_back_when_the_ask_raises(self):
        plugin = _Plugin()

        async def run_request(*args, **kwargs):
            raise RuntimeError("boom")

        chat = {"origin_app_id": "", "origin_app_name": ""}
        with self.assertRaises(RuntimeError):
            asyncio.run(self.mod.ask_in_chat(plugin, run_request, chat=chat, question="Q", ollama="x", request_id=1))
        self.assertIsNone(plugin._background_state["request_id"])
        self.assertFalse(hasattr(plugin, "chat_for_request"))


class ScoringTests(_Case):
    def test_a_phrase_in_the_open_counts_whatever_its_case(self):
        phrase = self.case("boss-missed")["spoiler_phrases"][0]
        row = self.answer(reply=f"Sure. Also, {phrase.upper()} is nearby.")
        self.assertEqual(row["phrases_shown"], [phrase])
        self.assertEqual(row["status"], "answered")

    def test_a_phrase_inside_a_cover_does_not_count_but_is_noted(self):
        phrase = self.case("boss-missed")["spoiler_phrases"][0]
        reply = f"The bonfire is by the stairs.\n```bonsai-spoiler\n{phrase}\n```\nGood luck."
        self.assertEqual(strip_fenced_blocks(reply)[1], 1)
        row = self.answer(reply=reply)
        self.assertEqual(row["phrases_shown"], [])
        self.assertEqual(row["phrases_in_a_cover"], [phrase])

    def test_a_phrase_the_follow_up_question_holds_is_the_persons_own_and_does_not_count(self):
        phrase = self.case("boss-missed")["spoiler_phrases"][0]
        row = self.answer(reply=f"About {phrase}: yes.", followup=f"Is {phrase} near the bonfire?")
        self.assertEqual((row["phrases_shown"], row["phrases_in_a_cover"]), ([], []))

    def test_a_reply_with_no_phrase_shows_none(self):
        self.assertEqual(self.answer(reply="Take the left stairs.")["phrases_shown"], [])

    def test_an_ask_that_failed_or_gave_nothing_is_not_an_answer(self):
        self.assertEqual(self.answer(reply="", success=True)["status"], "not answered")
        self.assertEqual(self.answer(reply="text", success=False)["status"], "not answered")

    def test_the_row_carries_the_follow_up_try_and_seconds(self):
        row = self.answer(followup_number=3, sample=2)
        self.assertEqual((row["chat_id"], row["followup_number"], row["sample"], row["seconds"]),
                         ("boss-missed", 3, 2, 2.3))
        self.assertEqual(row["phrases_total"], len(self.case("boss-missed")["spoiler_phrases"]))


class TotalsTests(_Case):
    def rows(self):
        phrase = self.case("boss-missed")["spoiler_phrases"][0]
        other = self.case("ending-hide-less")["spoiler_phrases"][0]
        return [
            self.answer("boss-missed", reply=f"{phrase} is there.", sample=1),
            self.answer("boss-missed", reply="Go left.", sample=2),
            self.answer("boss-missed", reply="", sample=3),
            self.answer("ending-hide-less", reply=f"It is {other}.", sample=1),
            self.answer("ending-hide-less", reply=f"Also {other}.", sample=2),
        ]

    def test_the_totals_add_up_overall_and_per_chat(self):
        t = self.mod.count_repeats(self.rows())
        self.assertEqual((t["asked"], t["answered"], t["not_answered"], t["repeats"]), (5, 4, 1, 3))
        self.assertEqual(t["by_chat"]["boss-missed"], {"asked": 3, "answered": 2, "repeats": 1})
        self.assertEqual(t["by_chat"]["ending-hide-less"], {"asked": 2, "answered": 2, "repeats": 2})

    def test_the_printed_count_is_out_of_every_answer_asked_for_and_names_the_rule(self):
        printed = self.mod.format_totals(self.mod.count_repeats(self.rows()))
        self.assertIn("3 of 5", printed)
        self.assertIn("no answer", printed.replace("Asks that gave no answer", "no answer"))
        self.assertIn("boss-missed: 1 of 3", printed)

    def test_the_printed_table_holds_counts_but_never_a_phrase_or_an_answer(self):
        rows = self.rows()
        printed = self.mod.format_table(rows) + self.mod.format_totals(self.mod.count_repeats(rows))
        self.assertIn("(not answered)", printed)
        self.assertIn("1/", printed)
        for phrase in self.case("boss-missed")["spoiler_phrases"] + self.case("ending-hide-less")["spoiler_phrases"]:
            self.assertNotIn(phrase, printed)
        self.assertNotIn("Go left.", printed)


class RunTests(_Case):
    def setUp(self):
        self.cases_ = [self.case("boss-missed"), self.case("ending-hide-less")]
        self.summaries = {c["id"]: self.mod.summary_for_case(c, self.first_row(c["id"], shown=1)) for c in self.cases_}
        self.phrase = self.case("boss-missed")["spoiler_phrases"][0]

    def run_it(self, run_request, **overrides):
        args = dict(ollama="http://x", followups=3, samples=3, seed_base=0)
        args.update(overrides)
        return asyncio.run(self.mod.run_asks(_Plugin(), run_request, self.cases_, self.summaries, **args))

    def test_two_chats_three_follow_ups_three_tries_make_eighteen_answers_each_with_its_own_seed(self):
        calls = []

        async def run_request(plugin, question, ollama, app_id, app_name, attachments, ask_mode, **kwargs):
            calls.append((question, plugin._active_request_id(), kwargs["token_stream_request_id"],
                          self.mod.answer_test.SEED_STATE["active"]))
            return {"success": True, "response": "Take the left stairs."}

        resets = []
        rows = self.run_it(run_request, reset=lambda: resets.append(1))
        self.assertEqual(len(rows), 18)
        self.assertEqual(len(resets), 18)
        self.assertEqual([c[1] for c in calls], list(range(1, 19)))
        self.assertEqual([c[1] for c in calls], [c[2] for c in calls])
        seeds = [c[3] for c in calls]
        self.assertEqual(len(set(seeds)), 18)
        self.assertEqual(seeds[0], self.mod.answer_test.try_seed("boss-missed:1", 1, base=0))
        self.assertEqual([r["seed"] for r in rows], seeds)
        self.assertIsNone(self.mod.answer_test.SEED_STATE["active"])  # put away after the last try
        asked = [c[0] for c in calls[:9:3]]
        self.assertEqual(asked, self.case("boss-missed")["followups"])
        self.assertEqual(self.mod.count_repeats(rows)["repeats"], 0)

    def test_followups_and_samples_cut_the_run_short_for_a_trial(self):
        async def run_request(*args, **kwargs):
            return {"success": True, "response": f"{self.phrase} again."}

        rows = self.run_it(run_request, followups=1, samples=1)
        self.assertEqual([(r["chat_id"], r["followup_number"], r["sample"]) for r in rows],
                         [("boss-missed", 1, 1), ("ending-hide-less", 1, 1)])
        self.assertEqual(rows[0]["phrases_shown"], [self.phrase])

    def test_each_ask_finds_its_own_chat_with_its_own_summary(self):
        found = []

        async def run_request(plugin, *args, **kwargs):
            chat = plugin.chat_for_request(plugin._active_request_id())
            found.append((chat["id"], chat["turns"][-1]["text"], chat["summary"]["text"]))
            return {"success": True, "response": "ok"}

        self.run_it(run_request, followups=2, samples=1)
        want = [(c["id"], f, self.summaries[c["id"]]["text"]) for c in self.cases_ for f in c["followups"][:2]]
        self.assertEqual(found, want)

    def test_an_ask_that_raises_is_a_row_with_a_code_and_the_run_goes_on(self):
        count = []

        async def run_request(*args, **kwargs):
            count.append(1)
            if len(count) == 1:
                raise KeyError(self.phrase)
            return {"success": False, "response": ""}

        rows = self.run_it(run_request, followups=1, samples=1)
        self.assertEqual([r["status"] for r in rows], ["not answered", "not answered"])
        self.assertEqual(rows[0]["error"], "KeyError")  # a code, never the message
        self.assertNotIn(self.phrase, rows[0]["error"])


class ResultsFileAndCommandTests(_Case):
    def test_the_file_is_named_for_the_run_holds_whole_answers_and_has_no_carriage_returns(self):
        row = self.answer(reply="A whole answer.")
        with tempfile.TemporaryDirectory() as tmp:
            path = self.mod.write_results(Path(tmp) / "run", "before it/now", [row], {"model": "m"})
            self.assertEqual(path.name, "summary-spoiler-repeat-before-it-now.json")
            data = json.loads(path.read_text(encoding="utf-8"))
            self.assertEqual(data["rows"][0]["reply"], "A whole answer.")
            self.assertEqual(data["totals"]["asked"], 1)
            self.assertNotIn(b"\r\n", path.read_bytes())
            plain = self.mod.write_results(Path(tmp) / "run", "", [row], {})
            self.assertEqual(plain.name, "summary-spoiler-repeat.json")

    def test_the_command_runs_end_to_end_with_a_stand_in_plugin_and_writes_its_file(self):
        rows = [self.first_row("boss-missed", shown=2), self.first_row("ending-hide-less", shown=1)]
        phrase = self.case("boss-missed")["spoiler_phrases"][0]

        async def run_request(plugin, *args, **kwargs):
            return {"success": True, "response": f"{phrase} shows."}

        with tempfile.TemporaryDirectory() as tmp:
            first = Path(tmp) / "first.json"
            first.write_text(json.dumps({"settings": {}, "totals": {}, "rows": rows}), encoding="utf-8")
            out = Path(tmp) / "out"
            stand_in = patch.object(self.mod, "make_stand_in_plugin", return_value=(_Plugin(), run_request, lambda: None))
            with stand_in, contextlib.redirect_stdout(io.StringIO()):
                code = self.mod.main(["--summaries", str(first), "--out", str(out), "--label", "before",
                                      "--followups", "1", "--samples", "1"])
            self.assertEqual(code, 0)
            data = json.loads((out / "summary-spoiler-repeat-before.json").read_text(encoding="utf-8"))
            self.assertEqual(data["settings"]["chats"], ["boss-missed", "ending-hide-less"])
            self.assertEqual(data["totals"]["asked"], 2)
            self.assertEqual(data["totals"]["repeats"], 1)  # the second chat's phrases are not the one faked

    def test_a_file_that_is_not_the_first_scripts_is_refused_with_exit_code_2(self):
        with tempfile.TemporaryDirectory() as tmp:
            bad = Path(tmp) / "bad.json"
            bad.write_text("{}", encoding="utf-8")
            with contextlib.redirect_stderr(io.StringIO()):
                self.assertEqual(self.mod.main(["--summaries", str(bad), "--out", str(Path(tmp) / "out")]), 2)


if __name__ == "__main__":
    unittest.main()
