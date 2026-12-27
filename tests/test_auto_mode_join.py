"""Auto mode joins the path of a question (plan 110b, lane AJ).

A question sent as "auto" becomes Speed, Strategy or Expert at the start, and everything after
works on that mode as if it had been picked by hand. These tests drive the real background Ask
(``start_background_game_ai``) through the real request, the real Ollama service and the real
chat file, with only the network, the memory reading and the prompt's text stood in: what the
Deck check P110B-PICK-01 looks at (the answer's mode, Show details' mode, the saved chat).
"""

from __future__ import annotations

import json
import os
import re
import shutil
import tempfile
import time
import unittest
from typing import Any, Optional
from unittest.mock import patch

from backend_module_stubs import install_fcntl_and_decky_stubs, install_pwd_stub

install_fcntl_and_decky_stubs()
install_pwd_stub()

from backend.ask import auto_mode_join as join  # noqa: E402
from backend.ask.background_request_state import pending_background_state  # noqa: E402
from backend.ask.auto_pick_saved import saved_auto_pick  # noqa: E402
from backend.chats.chat_slot_service import append_turn, create_slot, load_slot  # noqa: E402
from backend.ollama import ollama_memory_guard as guard  # noqa: E402
from backend.ollama.graphics_memory import GraphicsReading  # noqa: E402
from main import Plugin  # noqa: E402
from no_ai_here import stand_in_for_side_questions  # noqa: E402

DECK = "127.0.0.1:11434"
MODEL = "gemma4:e2b-it-qat"
MB = 1024 * 1024
BOSS = "How do I beat the Dreadnought?"
FOLLOWUP = "And its second phase?"
CRASH = "The game crashes on launch since the last update."
QUICK = "Does this game have cloud saves?"


def _health() -> dict[str, Any]:
    return {"version": "0", "models": [MODEL], "model_sizes": {MODEL: 4336 * MB}, "ps_loaded": []}


class _RealAskHarness(unittest.IsolatedAsyncioTestCase):
    """One plugin, a temporary chat folder, the network and memory stood in."""

    async def asyncSetUp(self) -> None:
        self.tmp = tempfile.mkdtemp()
        self.addCleanup(shutil.rmtree, self.tmp, True)
        dir_patch = patch.object(Plugin, "_chat_slots_settings_dir", return_value=self.tmp)
        dir_patch.start()
        self.addCleanup(dir_patch.stop)
        join.reset_for_tests()
        self.addCleanup(join.reset_for_tests)
        guard.reset_for_tests()
        self.addCleanup(guard.reset_for_tests)
        os.environ.pop(guard.MEMORY_LIMIT_ENV, None)

        self.available_mb: Optional[int] = 12000
        self.prompt_modes: list[str] = []
        self.models_tried: list[str] = []
        self.log_lines: list[str] = []
        plugin = Plugin()

        async def load_settings() -> dict[str, Any]:
            return {
                "model_policy_tier": "open_source_only", "model_policy_non_foss_unlocked": False,
                "model_allow_high_vram_fallbacks": False, "screenshot_attachment_preset": "low",
                "ai_character_enabled": False, "ollama_keep_alive": "", "capabilities": {},
            }

        async def no_log(*_a: Any, **_k: Any) -> None:
            return None

        def build_prompt(*_a: Any, **kwargs: Any) -> str:
            self.prompt_modes.append(str(kwargs.get("ask_mode")))
            return "system prompt"

        plugin.load_settings = load_settings
        plugin._maybe_app_log = no_log
        plugin._build_system_prompt = build_prompt
        self.plugin = plugin

        def fake_post(url: str, model_name: str, *args: Any, **kwargs: Any) -> dict[str, Any]:
            self.models_tried.append(model_name)
            return {"success": True, "status": 200, "model": model_name, "response": "Hit the weak spot.",
                    "assistant_raw": "Hit the weak spot."}

        def record_log(msg: str, *args: Any, **_k: Any) -> None:
            self.log_lines.append(msg % args if args else msg)

        service = "backend.ask.ollama_ask_service"
        for target in (
            # The model's replies, then what Ollama says is installed and that it answers.
            patch(f"{service}.post_ollama_chat", side_effect=fake_post),
            patch(f"{service}.list_installed_ollama_tags", return_value=[MODEL]),
            patch(f"{service}.probe_ollama_http_ok", return_value=True),
            # The Deck's free memory and Ollama's sizes, read by the low-memory check.
            patch.object(guard, "read_available_mb", side_effect=lambda *a, **k: self.available_mb),
            patch.object(guard, "read_graphics_memory", return_value=GraphicsReading()),
            patch.object(guard, "probe_ollama_health", side_effect=lambda *a, **k: _health()),
            patch("backend.media.screenshot_media.prepare_attachment_images", return_value=([], [], [])),
            patch("backend.chats.chat_memory_step.choose_window_tokens", return_value=4096),
            patch("backend.ask.ollama_service.choose_window_tokens", return_value=4096),
            patch("main.spawn_ollama_stop_thread"),
            patch.object(join.logger, "info", side_effect=record_log),
        ):
            target.start()
            self.addCleanup(target.stop)
        stand_in_for_side_questions(self)

    def new_chat(self) -> str:
        return create_slot(self.tmp, label="chat")["id"]

    async def ask(self, question: str, mode: str, chat_id: str = "") -> dict[str, Any]:
        payload: dict[str, Any] = {"question": question, "PcIp": DECK, "ask_mode": mode, "appId": "1234",
                                   "appName": "Deep Rock Galactic: Survivor"}
        if chat_id:
            payload["chat_slot_id"] = chat_id
        accept = await self.plugin.start_background_game_ai(payload)
        pending = await self.plugin.get_background_game_ai_status()
        if self.plugin._background_task is not None:
            await self.plugin._background_task
        done = await self.plugin.get_background_game_ai_status()
        return {"accept": accept, "pending": pending, "done": done}

    def saved_answer(self, chat_id: str) -> dict[str, Any]:
        slot = load_slot(self.tmp, chat_id)
        assert slot is not None
        return [t for t in slot["turns"] if t["role"] == "assistant"][-1]


class StrategyPickEndToEndTests(_RealAskHarness):
    async def test_a_boss_question_sent_as_auto_is_answered_in_strategy_everywhere(self) -> None:
        chat = self.new_chat()
        seen = await self.ask(BOSS, "auto", chat)
        boss_pick = {"mode": "strategy", "reason_key": "boss", "reason": "this reads like a boss question."}
        self.assertEqual(seen["accept"]["ask_mode"], "strategy")
        self.assertEqual(seen["accept"]["auto_pick"], boss_pick)
        self.assertEqual(seen["pending"]["ask_mode"], "strategy")
        self.assertEqual(seen["pending"]["auto_pick"], boss_pick)
        self.assertEqual(seen["done"]["status"], "completed")
        self.assertEqual(seen["done"]["ask_mode"], "strategy")
        self.assertEqual(seen["done"]["auto_pick"], boss_pick)
        self.assertEqual(self.prompt_modes, ["strategy"])
        self.assertEqual(self.models_tried, [MODEL])
        saved = self.saved_answer(chat)
        self.assertEqual(saved["auto_pick"], boss_pick)
        # What Show details draws after a reopen names the answer's own mode, never Auto.
        bullets = [b for chip in saved["transparency"]["context_chips"]
                   for b in (chip.get("body") or {}).get("bullets", [])]
        self.assertIn("Answer style: strategy", bullets)
        self.assertFalse([b for b in bullets if "auto" in b.lower()], bullets)

    async def test_a_quick_fact_and_a_crash_question_get_speed_and_expert(self) -> None:
        quick = await self.ask(QUICK, "auto", self.new_chat())
        crash = await self.ask(CRASH, "auto", self.new_chat())
        self.assertEqual((quick["done"]["ask_mode"], quick["done"]["auto_pick"]["reason_key"]), ("speed", "quick"))
        self.assertEqual((crash["done"]["ask_mode"], crash["done"]["auto_pick"]["reason_key"]), ("expert", "trouble"))
        self.assertEqual(self.prompt_modes, ["speed", "expert"])

    async def test_a_mode_sent_by_hand_is_kept_and_has_no_pick(self) -> None:
        chat = self.new_chat()
        seen = await self.ask(BOSS, "expert", chat)
        self.assertEqual(seen["accept"]["ask_mode"], "expert")
        self.assertIsNone(seen["accept"]["auto_pick"])
        self.assertIsNone(seen["done"]["auto_pick"])
        self.assertEqual(self.prompt_modes, ["expert"])
        self.assertNotIn("auto_pick", self.saved_answer(chat))

    async def test_nothing_past_the_start_sees_auto(self) -> None:
        for question in (BOSS, QUICK, CRASH, FOLLOWUP):
            seen = await self.ask(question, "auto", self.new_chat())
            self.assertIn(seen["done"]["ask_mode"], ("speed", "strategy", "expert"))
        self.assertTrue(set(self.prompt_modes) <= {"speed", "strategy", "expert"}, self.prompt_modes)

    async def test_the_log_line_names_the_pick_and_no_question_words(self) -> None:
        await self.ask(BOSS, "auto", self.new_chat())
        picks = [line for line in self.log_lines if line.startswith("auto_mode:")]
        self.assertEqual(len(picks), 1, self.log_lines)
        self.assertRegex(picks[0], r"^auto_mode: picked strategy \(boss\) in \d+\.\d\d ms$")
        for word in re.findall(r"[a-z]{4,}", BOSS.lower()):
            self.assertNotIn(word, picks[0].lower())


class OnlyAnAnsweredQuestionMovesTheModeTests(_RealAskHarness):
    """A follow-up carries on from the last question that was answered, not one the low-memory
    warning stopped before the AI was asked (second reviewer's point 5)."""

    async def test_a_question_stopped_by_the_low_memory_warning_leaves_the_mode_alone(self) -> None:
        chat = self.new_chat()
        await self.ask(BOSS, "auto", chat)
        self.available_mb = 3500
        refused = await self.ask(QUICK, "speed", chat)
        self.assertEqual(refused["done"]["status"], "failed")
        self.assertEqual(join.last_mode_for_chat(chat), "strategy")
        self.available_mb = 12000
        after = await self.ask(FOLLOWUP, "auto", chat)
        self.assertEqual((after["done"]["ask_mode"], after["done"]["auto_pick"]["reason_key"]), ("strategy", "carry"))

    async def test_a_question_answered_through_ask_anyway_moves_the_mode(self) -> None:
        chat = self.new_chat()
        await self.ask(BOSS, "auto", chat)
        self.available_mb = 3500
        guard.arm_ask_anyway()
        answered = await self.ask(CRASH, "auto", chat)
        self.assertEqual(answered["done"]["status"], "completed")
        self.assertEqual(join.last_mode_for_chat(chat), "expert")

    async def test_a_stopped_answer_leaves_the_mode_alone(self) -> None:
        chat = self.new_chat()
        join.remember_mode(chat, "expert")
        self.plugin._background_state = pending_background_state(
            request_id=77, question=BOSS, app_id="", app_context="none", started_at=0.0,
            chat_slot_id=chat, ask_mode="strategy")
        self.plugin._reset_partial_stream_snapshot(77)
        await self.plugin.abort_background_game_ai()
        self.assertEqual(join.last_mode_for_chat(chat), "expert")


class AGamesOwnNameReachesAutoTests(_RealAskHarness):
    """"Dragon" is an enemy, unless it is the game's own name: the running game, the chat's and the library's."""

    ASKED = "dragon age keeps freezing"
    GAME = "Dragon Age: Inquisition"

    async def _reason(self, app_name: str = "", chat_id: str = "") -> str:
        payload = {"question": self.ASKED, "PcIp": DECK, "ask_mode": "auto", "appName": app_name,
                   "appId": "1222690" if app_name else "", "chat_slot_id": chat_id}
        accept = await self.plugin.start_background_game_ai(payload)
        if self.plugin._background_task is not None:
            await self.plugin._background_task
        return (accept.get("auto_pick") or {}).get("reason_key", "")

    async def test_with_no_name_known_the_dragon_is_taken_for_an_enemy(self) -> None:
        self.assertNotEqual(await self._reason(), "trouble")

    async def test_the_running_games_name(self) -> None:
        self.assertEqual(await self._reason(self.GAME), "trouble")

    async def test_the_game_the_chat_was_started_in(self) -> None:
        chat = create_slot(self.tmp, label="chat", app_name=self.GAME)["id"]
        self.assertEqual(await self._reason(chat_id=chat), "trouble")

    async def test_a_game_of_the_knowledge_base(self) -> None:
        with patch("backend.ask.game_titles_around.library_titles", return_value=(self.GAME,)):
            self.assertEqual(await self._reason(), "trouble")

    async def test_the_foreground_ask(self) -> None:
        out = await self.plugin.ask_game_ai(
            {"question": self.ASKED, "PcIp": DECK, "ask_mode": "auto", "appId": "1222690", "appName": self.GAME})
        self.assertTrue(out.get("success"), out)
        self.assertEqual(self.prompt_modes, ["expert"])


class ForegroundAskTests(_RealAskHarness):
    """The foreground Ask (not used by the screen today) gets the mode half: the pick, not the report."""

    async def test_a_boss_question_sent_as_auto_is_answered_in_strategy(self) -> None:
        out = await self.plugin.ask_game_ai({"question": BOSS, "PcIp": DECK, "ask_mode": "auto"})
        self.assertTrue(out.get("success"), out)
        self.assertEqual(self.prompt_modes, ["strategy"])

    async def test_a_refused_question_leaves_the_chats_remembered_mode_alone(self) -> None:
        join.remember_mode("c1", "strategy")
        out = await self.plugin.ask_game_ai({"question": QUICK, "PcIp": "", "ask_mode": "auto", "chat_slot_id": "c1"})
        self.assertFalse(out.get("success"), out)  # no AI address: refused before it is asked
        self.assertEqual(join.last_mode_for_chat("c1"), "strategy")
        self.assertEqual(self.prompt_modes, [])


class RefusedQuestionsTests(_RealAskHarness):
    async def test_a_refused_background_question_leaves_the_chats_remembered_mode_alone(self) -> None:
        join.remember_mode("c1", "strategy")
        out = await self.plugin.start_background_game_ai(
            {"question": QUICK, "PcIp": "", "ask_mode": "auto", "chat_slot_id": "c1"})
        self.assertFalse(out.get("accepted"), out)
        self.assertEqual(join.last_mode_for_chat("c1"), "strategy")


class FollowUpCarriesOnTests(_RealAskHarness):
    """Pick b11-B: a short follow-up keeps the mode the chat's last question ran in."""

    async def test_a_follow_up_in_the_same_chat_stays_in_strategy(self) -> None:
        chat = self.new_chat()
        await self.ask(BOSS, "auto", chat)
        second = await self.ask(FOLLOWUP, "auto", chat)
        self.assertEqual(second["done"]["ask_mode"], "strategy")
        self.assertEqual(second["done"]["auto_pick"]["reason_key"], "carry")
        self.assertEqual(self.prompt_modes, ["strategy", "strategy"])

    async def test_a_thank_you_between_keeps_the_boss_mode_for_the_follow_up(self) -> None:
        chat = self.new_chat()
        await self.ask(BOSS, "auto", chat)
        thanks = await self.ask("thanks", "auto", chat)
        self.assertEqual(thanks["done"]["ask_mode"], "speed")  # its own answer stays Speed
        after = await self.ask(FOLLOWUP, "auto", chat)
        self.assertEqual((after["done"]["ask_mode"], after["done"]["auto_pick"]["reason_key"]), ("strategy", "carry"))

    async def test_a_cheer_sent_by_hand_between_keeps_the_boss_mode_too(self) -> None:
        chat = self.new_chat()
        await self.ask(BOSS, "auto", chat)
        await self.ask("got him, perfect thank you", "speed", chat)
        self.assertEqual(join.last_mode_for_chat(chat), "strategy")

    async def test_the_same_follow_up_in_another_chat_is_speed(self) -> None:
        await self.ask(BOSS, "auto", self.new_chat())
        other = await self.ask(FOLLOWUP, "auto", self.new_chat())
        self.assertEqual(other["done"]["ask_mode"], "speed")
        self.assertEqual(other["done"]["auto_pick"]["reason_key"], "quick")

    async def test_a_strategy_question_by_hand_then_a_follow_up_as_auto_stays_in_strategy(self) -> None:
        chat = self.new_chat()
        await self.ask("What should I do here?", "strategy", chat)
        second = await self.ask(FOLLOWUP, "auto", chat)
        self.assertEqual(second["done"]["ask_mode"], "strategy")
        self.assertEqual(second["done"]["auto_pick"]["reason_key"], "carry")


class LowMemoryUnderAutoTests(_RealAskHarness):
    """The small-model half of Auto was dropped (2026-12-10): short of memory, Auto behaves exactly
    as the mode it picked would have, sent by hand."""

    def _comparable(self, seen: dict[str, Any]) -> dict[str, Any]:
        done = seen["done"]
        return {k: done.get(k) for k in ("status", "success", "response", "ask_mode", "error")}

    async def test_short_of_memory_auto_refuses_exactly_as_strategy_by_hand(self) -> None:
        self.available_mb = 3500
        by_hand = await self.ask(BOSS, "strategy", self.new_chat())
        tried_by_hand = list(self.models_tried)
        auto = await self.ask(BOSS, "auto", self.new_chat())
        self.assertEqual(self._comparable(auto), self._comparable(by_hand))
        self.assertEqual(auto["done"]["status"], "failed")
        self.assertEqual(auto["done"]["response"], guard.LOW_MEMORY_MESSAGE)
        self.assertEqual(tried_by_hand, [])
        self.assertEqual(self.models_tried, [], "no model may load when memory is short, Auto or not")
        self.assertEqual(auto["done"]["auto_pick"]["mode"], "strategy")

    async def test_ask_anyway_under_auto_answers_once_in_the_picked_mode(self) -> None:
        self.available_mb = 3500
        guard.arm_ask_anyway()
        auto = await self.ask(BOSS, "auto", self.new_chat())
        self.assertEqual(auto["done"]["status"], "completed")
        self.assertEqual(self.models_tried, [MODEL])
        self.assertEqual(self.prompt_modes, ["strategy"])


class StoppedAndClearedAnswersTests(_RealAskHarness):
    """One rule for an answer that did not finish: it keeps Auto's pick, whichever way it ended.
    The answer task's own save already kept it; Stop winning the race and Clear session pressed
    mid-answer are the other two ways an unfinished answer is saved."""

    PICK = {"mode": "strategy", "reason_key": "boss", "reason": "this reads like a boss question."}
    RID = 41

    async def asyncSetUp(self) -> None:
        await super().asyncSetUp()
        import decky

        for target in (
            patch.object(decky, "DECKY_PLUGIN_SETTINGS_DIR", self.tmp),
            patch.object(Plugin, "_strategy_checklist_session_path",
                         return_value=os.path.join(self.tmp, "strategy_checklist_session.json")),
        ):
            target.start()
            self.addCleanup(target.stop)

    def _answer_writing(self) -> str:
        """A chat with its question saved and its answer still being written, sent as Auto."""
        chat = self.new_chat()
        append_turn(self.tmp, chat, role="user", text=BOSS)
        self.plugin._background_state = pending_background_state(
            request_id=self.RID, question=BOSS, app_id="1234", app_context="active", started_at=0.0,
            chat_slot_id=chat, ask_mode="strategy", auto_pick=dict(self.PICK))
        self.plugin._reset_partial_stream_snapshot(self.RID)
        self.plugin._chat_slot_by_request[self.RID] = chat
        join.remember_mode(chat, "strategy")
        return chat

    async def test_stop_winning_the_race_keeps_the_pick_on_the_stopped_answer(self) -> None:
        chat = self._answer_writing()
        await self.plugin.abort_background_game_ai()
        saved = self.saved_answer(chat)
        self.assertEqual(saved.get("outcome"), "stopped")
        self.assertEqual(saved.get("auto_pick"), self.PICK)

    async def test_clear_session_mid_answer_keeps_the_pick_on_the_stopped_answer(self) -> None:
        chat = self._answer_writing()
        await self.plugin.forget_background_game_ai()
        saved = self.saved_answer(chat)
        self.assertEqual(saved.get("outcome"), "stopped")
        self.assertEqual(saved.get("auto_pick"), self.PICK)

    async def test_clear_session_forgets_the_chats_last_mode(self) -> None:
        chat = self._answer_writing()
        await self.plugin.forget_background_game_ai()
        self.assertIsNone(join.last_mode_for_chat(chat))
        after = await self.ask(FOLLOWUP, "auto", chat)
        self.assertEqual(after["done"]["ask_mode"], "speed")
        self.assertEqual(after["done"]["auto_pick"]["reason_key"], "quick")

    async def test_clear_session_leaves_other_chats_last_mode_alone(self) -> None:
        join.remember_mode("another-chat", "expert")
        self._answer_writing()
        await self.plugin.forget_background_game_ai()
        self.assertEqual(join.last_mode_for_chat("another-chat"), "expert")


class ChoosingRuleUnitTests(unittest.TestCase):
    """The join on its own: the per-chat memory and the saved pick's cleaning."""

    def setUp(self) -> None:
        join.reset_for_tests()
        self.addCleanup(join.reset_for_tests)

    def test_at_most_64_chats_are_remembered_and_the_oldest_goes_first(self) -> None:
        for i in range(join.MAX_REMEMBERED_CHATS + 1):
            join.remember_mode(f"chat-{i}", "strategy")
        self.assertIsNone(join.last_mode_for_chat("chat-0"))
        self.assertEqual(join.last_mode_for_chat("chat-1"), "strategy")
        self.assertEqual(join.last_mode_for_chat(f"chat-{join.MAX_REMEMBERED_CHATS}"), "strategy")

    def test_a_long_chat_id_is_cut_to_the_same_short_key_everywhere(self) -> None:
        long_id = "c" * 500
        join.remember_mode(long_id, "expert")
        self.assertEqual(join.last_mode_for_chat(long_id), "expert")
        self.assertEqual(list(join._last_mode_by_chat), ["c" * join.MAX_CHAT_KEY_CHARS])
        join.forget_mode(long_id)
        self.assertIsNone(join.last_mode_for_chat(long_id))

    def test_only_a_mode_word_is_ever_remembered(self) -> None:
        join.remember_mode("c", "auto")
        join.remember_mode("c", "How do I beat the Dreadnought?")
        self.assertIsNone(join.last_mode_for_chat("c"))

    def test_a_pick_takes_under_five_milliseconds(self) -> None:
        long_question = "I keep dying to the second boss and I do not know what I am doing wrong " * 25
        started = time.perf_counter()
        for i in range(200):
            join.resolve_auto_choice({"ask_mode": "auto", "chat_slot_id": f"c{i % 5}"},
                                     long_question if i % 2 else BOSS, "speed")
        per_pick_ms = (time.perf_counter() - started) * 1000.0 / 200
        self.assertLess(per_pick_ms, 5.0)

    def test_a_payload_that_is_not_a_dict_keeps_the_parsed_mode(self) -> None:
        self.assertEqual(join.resolve_auto_choice(BOSS, BOSS, "speed"), ("speed", None))

    def test_the_camel_case_key_is_read_too(self) -> None:
        mode, pick = join.resolve_auto_choice({"askMode": "auto"}, BOSS, "speed")
        self.assertEqual((mode, pick["reason_key"]), ("strategy", "boss"))

    def test_a_failing_pick_falls_back_to_the_parsed_mode(self) -> None:
        with patch.object(join, "pick_ask_mode", side_effect=RuntimeError("boom")):
            self.assertEqual(join.resolve_auto_choice({"ask_mode": "auto"}, BOSS, "speed"), ("speed", None))

    def test_a_saved_pick_keeps_only_known_values_and_the_tables_own_words(self) -> None:
        good = saved_auto_pick({"mode": "expert", "reason_key": "trouble", "reason": "anything at all"})
        self.assertEqual(good, {"mode": "expert", "reason_key": "trouble",
                                "reason": "this reads like a crash or log question."})
        for bad in (None, "strategy", {"mode": "auto", "reason_key": "boss"},
                    {"mode": "strategy", "reason_key": "the Dreadnought"}, {"mode": "strategy"},
                    {"mode": ["strategy"], "reason_key": "boss"}):
            self.assertIsNone(saved_auto_pick(bad), bad)


class SavedPickRoundTripTests(unittest.TestCase):
    """A reopened chat reads the pick back; junk in the file is dropped, the turn kept."""

    def setUp(self) -> None:
        self.tmp = tempfile.mkdtemp()
        self.addCleanup(shutil.rmtree, self.tmp, True)

    def _reopen_with(self, auto_pick: Any) -> dict[str, Any]:
        sid = create_slot(self.tmp, label="chat")["id"]
        path = next(os.path.join(root, f) for root, _d, files in os.walk(self.tmp) for f in files
                    if f.startswith(sid) or sid in f)
        with open(path, encoding="utf-8") as fh:
            slot = json.load(fh)
        slot["turns"] = [
            {"id": "q", "role": "user", "text": BOSS},
            {"id": "a", "role": "assistant", "text": "Hit the weak spot.", "auto_pick": auto_pick},
        ]
        with open(path, "w", encoding="utf-8") as fh:
            json.dump(slot, fh)
        reopened = load_slot(self.tmp, sid)
        assert reopened is not None
        return reopened["turns"][-1]

    def test_a_good_pick_survives_a_reopen(self) -> None:
        turn = self._reopen_with({"mode": "strategy", "reason_key": "carry", "reason": "x"})
        self.assertEqual(turn["auto_pick"], {"mode": "strategy", "reason_key": "carry",
                                             "reason": "this carries on the last answer."})

    def test_a_pick_is_kept_only_on_an_answer_never_on_a_question(self) -> None:
        sid = create_slot(self.tmp, label="chat")["id"]
        pick = {"mode": "strategy", "reason_key": "boss"}
        append_turn(self.tmp, sid, role="user", text=BOSS, auto_pick=pick)
        append_turn(self.tmp, sid, role="assistant", text="Hit the weak spot.", auto_pick=pick)
        question, answer = load_slot(self.tmp, sid)["turns"]
        self.assertNotIn("auto_pick", question)
        self.assertEqual(answer["auto_pick"]["mode"], "strategy")

    def test_a_pick_with_junk_is_dropped_and_the_answer_kept(self) -> None:
        turn = self._reopen_with({"mode": "strategy", "reason_key": "<b>boss</b>"})
        self.assertNotIn("auto_pick", turn)
        self.assertEqual(turn["text"], "Hit the weak spot.")


if __name__ == "__main__":
    unittest.main()
