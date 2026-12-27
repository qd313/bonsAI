"""Show details names the mode Auto picked (plan 110b, lane AF1, pick b3-A).

An answer to a question sent as Auto gets one more chip, first in the row: "Auto · Strategy". Its
box says "Auto picked Strategy" and why ("This reads like a boss question."). An answer whose
mode was picked by hand gets no such chip. The first group of tests builds the chip from a
snapshot; the second drives the real background Ask (what the Deck check P110B-PICK-01 looks at):
the live Show details record, the saved answer, and the chat reopened from its file.
"""

from __future__ import annotations

import unittest
from typing import Any

from test_auto_mode_join import BOSS, CRASH, QUICK, _RealAskHarness  # noqa: E402  (also installs the stubs)

from backend.answer.auto_mode_chip import auto_mode_chips, auto_pick_for_request  # noqa: E402
from backend.answer.transparency_service import (  # noqa: E402
    build_context_chips_manifest,
    build_ollama_route_snapshot,
    transparency_snapshot_for_chat_slot,
)
from backend.ask.auto_pick_saved import saved_auto_pick  # noqa: E402
from backend.chats.chat_slot_service import load_slot  # noqa: E402

BOSS_PICK = {"mode": "strategy", "reason_key": "boss", "reason": "this reads like a boss question."}


def _chips(snapshot: dict[str, Any]) -> list[dict[str, Any]]:
    return build_context_chips_manifest(snapshot=snapshot)["context_chips"]


def _snapshot(**extra: Any) -> dict[str, Any]:
    return {"ollama_model": "gemma4:e2b-it-qat", "ask_mode": "strategy", "reply_verbosity": "balanced", **extra}


class TheChipTests(unittest.TestCase):
    def test_a_pick_gives_one_chip_first_in_the_row_with_the_drawn_words(self) -> None:
        chips = _chips(_snapshot(auto_pick=BOSS_PICK))
        self.assertEqual(chips[0]["id"], "auto")
        self.assertEqual(sorted(c["rank"] for c in chips), [c["rank"] for c in chips], "the row is in rank order")
        self.assertLess(chips[0]["rank"], min(c["rank"] for c in chips[1:]))
        self.assertEqual(chips[0]["short_label"], "Auto · Strategy")
        self.assertEqual(chips[0]["body"]["title"], "Auto picked Strategy")
        self.assertEqual(chips[0]["body"]["bullets"], ["This reads like a boss question."])
        # The box draws the label in grey under the title unless the two are the same words.
        self.assertEqual(chips[0]["label"], chips[0]["body"]["title"])
        self.assertTrue(chips[0]["attached"])
        self.assertEqual([c["id"] for c in chips].count("auto"), 1)

    def test_each_mode_and_reason_is_named_in_the_tables_own_words(self) -> None:
        seen = {}
        for mode, key in (("speed", "quick"), ("strategy", "carry"), ("expert", "trouble")):
            chip = auto_mode_chips({"mode": mode, "reason_key": key, "reason": "ignored"})[0]
            seen[mode] = (chip["short_label"], chip["body"]["title"], chip["body"]["bullets"])
        self.assertEqual(seen, {
            "speed": ("Auto · Speed", "Auto picked Speed", ["This reads like a quick question."]),
            "strategy": ("Auto · Strategy", "Auto picked Strategy", ["This carries on the last answer."]),
            "expert": ("Auto · Expert", "Auto picked Expert", ["This reads like a crash or log question."]),
        })

    def test_a_setting_question_has_its_own_words_and_a_saved_old_one_keeps_its_own(self) -> None:
        for key, words in (("tip", "This reads like a question about a Deck or Steam setting."),
                           ("trouble", "This reads like a crash or log question.")):
            saved = saved_auto_pick({"mode": "expert", "reason_key": key, "reason": "ignored"})
            self.assertIsNotNone(saved, key)
            self.assertEqual(auto_mode_chips(saved)[0]["body"]["bullets"], [words])

    def test_no_pick_gives_no_chip(self) -> None:
        for snapshot in (_snapshot(), _snapshot(auto_pick=None)):
            self.assertNotIn("auto", [c["id"] for c in _chips(snapshot)])

    def test_a_pick_with_junk_gives_no_chip_and_none_of_its_words(self) -> None:
        for bad in ("strategy", {"mode": "auto", "reason_key": "boss"}, {"mode": "strategy"},
                    {"mode": "strategy", "reason_key": "How do I beat the Dreadnought?"}):
            self.assertEqual(auto_mode_chips(bad), [], bad)
            self.assertNotIn("auto", [c["id"] for c in _chips(_snapshot(auto_pick=bad))])

    def test_the_other_chips_are_unchanged_by_the_new_one(self) -> None:
        plain = [c for c in _chips(_snapshot())]
        with_pick = [c for c in _chips(_snapshot(auto_pick=BOSS_PICK)) if c["id"] != "auto"]
        self.assertEqual(with_pick, plain)

    def test_the_route_snapshot_carries_the_pick_and_the_chip(self) -> None:
        snapshot = build_ollama_route_snapshot(
            raw_question="q", sanitizer_action="allow", sanitizer_reason_codes=[], text_after_sanitizer="q",
            ollama_result={"success": True, "model": "gemma4:e2b-it-qat", "auto_pick": BOSS_PICK},
            base_response_text="a", response_text="a", applied=None, app_id="1", app_name="g", pc_ip="x",
            err_tail="", elapsed_seconds=1.0,
        )
        self.assertEqual(snapshot["auto_pick"], BOSS_PICK)
        self.assertEqual(snapshot["context_chips"][0]["id"], "auto")

    def test_the_saved_chats_trim_keeps_the_chip_so_a_reopened_chat_shows_it(self) -> None:
        snapshot = _snapshot(auto_pick=BOSS_PICK, route="ollama", success=True)
        snapshot.update(build_context_chips_manifest(snapshot=snapshot))
        trimmed = transparency_snapshot_for_chat_slot(snapshot)
        self.assertEqual(trimmed["context_chips"][0]["id"], "auto")
        self.assertEqual(trimmed["context_chips"][0]["short_label"], "Auto · Strategy")

    def test_the_pick_is_read_only_for_the_request_it_belongs_to(self) -> None:
        class _Plugin:
            _background_state = {"request_id": 7, "auto_pick": BOSS_PICK}

        self.assertEqual(auto_pick_for_request(_Plugin(), 7), BOSS_PICK)
        self.assertIsNone(auto_pick_for_request(_Plugin(), 8), "another request's pick is never borrowed")
        self.assertIsNone(auto_pick_for_request(_Plugin(), None))
        self.assertIsNone(auto_pick_for_request(object(), 7), "a plugin with no background state has none")


class TheRealAskTests(_RealAskHarness):
    """The same chip through the real path of a question, and again from the chat's saved file."""

    def _live_chip_ids(self) -> list[str]:
        return [c["id"] for c in self.plugin._last_input_transparency["context_chips"]]

    async def test_an_auto_answer_shows_the_chip_first_live_saved_and_after_a_reopen(self) -> None:
        chat = self.new_chat()
        await self.ask(BOSS, "auto", chat)
        live = self.plugin._last_input_transparency["context_chips"]
        self.assertEqual(live[0]["id"], "auto")
        self.assertEqual(live[0]["short_label"], "Auto · Strategy")
        saved = self.saved_answer(chat)["transparency"]["context_chips"]
        self.assertEqual([c["id"] for c in saved][0], "auto")
        self.assertEqual(saved[0]["body"]["title"], "Auto picked Strategy")
        self.assertEqual(saved[0]["body"]["bullets"], ["This reads like a boss question."])
        # The chat read back from its file, as when it is reopened later.
        reopened = load_slot(self.tmp, chat)
        assert reopened is not None
        answer = [t for t in reopened["turns"] if t["role"] == "assistant"][-1]
        self.assertEqual(answer["transparency"]["context_chips"][0]["short_label"], "Auto · Strategy")

    async def test_each_question_names_its_own_mode_in_one_chat(self) -> None:
        chat = self.new_chat()
        await self.ask(QUICK, "auto", chat)
        await self.ask(CRASH, "auto", chat)
        answers = [t for t in load_slot(self.tmp, chat)["turns"] if t["role"] == "assistant"]
        self.assertEqual([t["transparency"]["context_chips"][0]["short_label"] for t in answers],
                         ["Auto · Speed", "Auto · Expert"])

    async def test_a_mode_picked_by_hand_gets_no_chip_anywhere(self) -> None:
        chat = self.new_chat()
        await self.ask(BOSS, "strategy", chat)
        self.assertNotIn("auto", self._live_chip_ids())
        self.assertNotIn("auto", [c["id"] for c in self.saved_answer(chat)["transparency"]["context_chips"]])

    async def test_a_hand_picked_answer_after_an_auto_one_does_not_inherit_its_chip(self) -> None:
        chat = self.new_chat()
        await self.ask(BOSS, "auto", chat)
        await self.ask(CRASH, "expert", chat)
        self.assertNotIn("auto", self._live_chip_ids())

    async def test_no_question_word_is_in_the_chip(self) -> None:
        await self.ask(BOSS, "auto", self.new_chat())
        chip = self.plugin._last_input_transparency["context_chips"][0]
        words = " ".join([chip["label"], chip["short_label"], chip["body"]["title"], *chip["body"]["bullets"]]).lower()
        for word in ("dreadnought", "beat"):
            self.assertNotIn(word, words)


if __name__ == "__main__":
    unittest.main()
