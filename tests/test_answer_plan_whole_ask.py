"""What Auto and Quick really send to the AI, run through the whole Ask.

The table itself is tested in ``test_answer_plan.py``. Here the question goes in the way the screen
sends it, and the tests look at the request that would reach the AI, the finished status and the
Show details record. The old settings say something else on purpose: with a plan, nothing further
down may read them.
"""

from __future__ import annotations

import unittest
from typing import Any
from unittest.mock import patch

from whole_ask_support import DECK, MODEL, WholeAskHarness

from backend.ask import stopped_answer_details  # noqa: E402
from backend.chats.chat_slot_service import append_turn  # noqa: E402
from backend.knowledge import kb_followup_memory  # noqa: E402

BOSS = "How do I beat the Glyphid Dreadnought?"
QUICK = "Does this game have cloud saves?"
CRASH = "The game crashes on launch since the last update."
OLD_SETTINGS = {"ask_mode": "expert", "reply_verbosity": "terse", "ask_think_effort": "high"}
# What each cell sends: mode, length handed to the prompt, thinking switch, room for words.
SENT = {
    ("auto", QUICK): ("speed", "balanced", False, 800),
    ("auto", BOSS): ("strategy", "balanced", False, 1600),
    ("auto", CRASH): ("expert", "balanced", False, 1200),
    ("quick", QUICK): ("speed", "glance", False, 800),
    ("quick", BOSS): ("strategy", "glance", False, 1600),
    ("quick", CRASH): ("expert", "glance", False, 1200),
}


class WholeAskWithAPlanTests(WholeAskHarness):
    async def asyncSetUp(self) -> None:
        await super().asyncSetUp()
        self.settings = dict(OLD_SETTINGS)
        self.prompts: list[dict[str, Any]] = []
        real_prompt = self.plugin._build_system_prompt

        def build_prompt(*args: Any, **kwargs: Any) -> str:
            self.prompts.append(kwargs)
            return real_prompt(*args, **kwargs)

        self.plugin._build_system_prompt = build_prompt

    async def ask_with(self, control: str, question: str, **payload: Any) -> dict[str, Any]:
        return await self.ask(question, ask_mode="speed", answer_control=control, **payload)

    async def test_every_cell_reaches_the_ai_and_the_old_settings_do_not(self) -> None:
        for (control, question), (mode, length, think, room) in SENT.items():
            with self.subTest(control=control, question=question):
                got = await self.ask_with(control, question, thinking_ok=True, chat=self.new_chat())
                request, prompt = got["request"], self.prompts[-1]
                self.assertEqual((prompt["ask_mode"], prompt["reply_verbosity"]), (mode, length))
                self.assertEqual((request["think"], request["options"]["num_predict"]), (think, room))
                self.assertNotIn("TERSE REPLY MODE", request["messages"][0]["content"])
                plan = got["done"]["answer_plan"]
                self.assertEqual((plan["control"], plan["mode"], plan["length"]), (control, mode, length))
                self.assertEqual((got["accept"]["ask_mode"], got["done"]["ask_mode"]), (mode, mode))
                details = self.plugin._last_input_transparency
                self.assertEqual((details["ask_mode"], details["reply_verbosity"]), (mode, length))

    async def test_an_ordinary_auto_question_is_sent_to_the_ai_as_today(self) -> None:
        # "As today" is Auto with the Balanced style and no thinking: the whole request, letter for letter.
        self.settings = {"reply_verbosity": "balanced", "ask_think_effort": "off"}
        self.addCleanup(kb_followup_memory.forget)
        for question in (QUICK, "Where do I find nitra?", "How do I get more ammo?"):
            with self.subTest(question=question):
                kb_followup_memory.forget()
                today = await self.ask(question, ask_mode="auto", chat=self.new_chat())
                kb_followup_memory.forget()
                chosen = await self.ask(question, ask_mode="auto", answer_control="auto", chat=self.new_chat())
                self.assertEqual(chosen["done"]["answer_plan"]["kind"], "plain")
                self.assertEqual(chosen["request"], today["request"])

    async def test_an_older_screens_deep_gets_autos_answer(self) -> None:
        for question in (QUICK, BOSS, CRASH):
            with self.subTest(question=question):
                kb_followup_memory.forget()
                auto = await self.ask_with("auto", question, thinking_ok=True, chat=self.new_chat())
                kb_followup_memory.forget()
                deep = await self.ask_with("deep", question, thinking_ok=True, chat=self.new_chat())
                self.assertEqual(deep["request"], auto["request"])
                self.assertEqual(deep["done"]["answer_plan"], auto["done"]["answer_plan"])

    async def test_nobody_gets_thinking_without_the_yes(self) -> None:
        self.settings["tune_thinking"] = "high"
        for question in (QUICK, BOSS, CRASH):
            got = await self.ask_with("auto", question)
            self.assertIs(got["request"]["think"], False)
            self.assertEqual(got["done"]["answer_plan"]["thinking"], "off")

    async def test_the_memory_of_the_chat_is_measured_with_the_plans_thinking(self) -> None:
        from backend.ask import ollama_ask_service as service

        seen: list[str] = []
        real = service.add_chat_memory_to_prompt

        async def keep(*args: Any, **kwargs: Any) -> Any:
            seen.append(kwargs["think_effort"])
            return await real(*args, **kwargs)

        with patch.object(service, "add_chat_memory_to_prompt", keep):
            await self.ask_with("quick", QUICK, thinking_ok=True)
            self.settings["tune_thinking"] = "medium"
            await self.ask_with("auto", QUICK, thinking_ok=True)
        self.assertEqual(seen, ["off", "medium"])

    async def test_a_stopped_answers_details_name_the_plans_length(self) -> None:
        for control, length in (("auto", "balanced"), ("quick", "glance")):
            with patch.object(stopped_answer_details, "_write", wraps=stopped_answer_details._write) as write:
                await self.ask_with(control, BOSS)
            kept = [call.args[3] for call in write.call_args_list if call.args[2] == "facts"]
            self.assertEqual(kept[0]["facts"]["reply_verbosity"], length)

    async def test_the_plan_is_saved_with_the_answer(self) -> None:
        chat = self.new_chat()
        got = await self.ask_with("auto", BOSS, chat=chat, thinking_ok=True)
        self.assertEqual(self.saved_answers(chat)[-1]["answer_plan"], got["done"]["answer_plan"])
        # Saving the chat again (the next question does) keeps it.
        await self.ask(QUICK, ask_mode="speed", chat=chat)
        first, second = self.saved_answers(chat)
        self.assertEqual(first["answer_plan"], got["done"]["answer_plan"])
        self.assertNotIn("answer_plan", second)

    async def test_the_marks_reach_the_chat_file(self) -> None:
        chat = self.new_chat()
        await self.ask_with("auto", QUICK, chat=chat, answer_control_once=True)
        await self.ask_with("quick", "thanks", chat=chat)
        plans = [a["answer_plan"] for a in self.saved_answers(chat)]
        self.assertEqual([(p["this_once"], p["small_talk"]) for p in plans], [(True, False), (False, True)])

    async def test_with_no_ai_to_ask_a_quick_question_is_saved_as_failed(self) -> None:
        # "Tell me more" is never drawn under a failed answer (tellMeMore.ts).
        service = "backend.ask.ollama_ask_service"
        # With no AI answering, the plugin tries to start one: stood in here, and it brings none back.
        unreachable = {"list_installed_ollama_tags": [], "probe_ollama_http_ok": False, "recover_loopback_ollama_listening": None}
        for off in ({"list_installed_ollama_tags": []}, unreachable, {"open": OSError("refused")}):
            chat = self.new_chat()
            targets = [patch("backend.ask.ollama_chat_stream.open_reporting_socket", side_effect=off["open"])] if "open" in off else [
                patch(f"{service}.{name}", return_value=value) for name, value in off.items()]
            for target in targets:
                target.start()
            try:
                await self.plugin.start_background_game_ai(
                    {"question": QUICK, "PcIp": DECK, "chat_slot_id": chat, "answer_control": "quick"})
                await self.plugin._background_task
            finally:
                for target in targets:
                    target.stop()
            done = await self.plugin.get_background_game_ai_status()
            with self.subTest(said=done["response"][:80]):
                self.assertFalse(done["success"])
                self.assertEqual(self.saved_answers(chat)[-1]["outcome"], "failed")

    async def test_a_stopped_or_cleared_answer_keeps_its_plan_too(self) -> None:
        for clear in (False, True):
            chat = self.new_chat()
            body = {"question": BOSS, "PcIp": DECK, "chat_slot_id": chat, "answer_control": "quick"}
            await self.plugin.start_background_game_ai(body)
            if clear:
                await self.plugin.forget_background_game_ai()
            else:
                await self.plugin.abort_background_game_ai()
            saved = self.saved_answers(chat)[-1]
            self.assertEqual((saved["outcome"], saved["answer_plan"]["length"]), ("stopped", "glance"))

    async def test_without_a_control_the_old_settings_count_and_no_plan_is_kept(self) -> None:
        got = await self.ask(BOSS, ask_mode="strategy", thinking_ok=False, achievement={"name": "True Hunter"})
        self.assertIs(got["request"]["think"], True)
        self.assertEqual(self.prompts[-1]["reply_verbosity"], "terse")
        self.assertNotIn("answer_plan", got["done"])

    async def test_a_sum_up_after_a_thinking_question_uses_its_own_settings(self) -> None:
        self.settings.update(answer_control="auto", tune_mode="speed", tune_thinking="high")
        chat = self.new_chat()
        for i in range(60):
            append_turn(self.tmp, chat, role="user", text=f"question number {i}")
            append_turn(self.tmp, chat, role="assistant", text=f"answer number {i} " * 20)
        await self.plugin.start_background_game_ai(
            {"question": QUICK, "PcIp": DECK, "answer_control": "auto", "thinking_ok": True})
        await self.plugin._background_task
        self.assertIs(self.sent[-1]["think"], True)
        line_modes: list[str] = []
        real_line = self.plugin._publish_thinking_phase_key

        def line(request_id: int, phase: str, **kwargs: Any) -> None:
            line_modes.append(kwargs["ask_mode"])
            real_line(request_id, phase, **kwargs)

        self.plugin._publish_thinking_phase_key = line
        picked = (MODEL, 16384, f"http://{DECK}/api/chat")
        with patch("backend.chats.chat_sum_up_job._pick_model_and_window", return_value=picked):
            started = await self.plugin.sum_up_chat_slot(chat)
            self.assertTrue(started["accepted"], started)
            await self.plugin._background_task
        self.assertEqual(line_modes[0], OLD_SETTINGS["ask_mode"])
        self.assertIs(self.sent[-1]["think"], False)
        self.assertNotIn("answer_plan", await self.plugin.get_background_game_ai_status())

    async def test_a_followup_after_a_tuned_expert_keeps_the_kind_of_the_question(self) -> None:
        chat = self.new_chat()
        self.settings["tune_mode"] = "expert"
        await self.ask_with("auto", QUICK, chat=chat)
        self.settings["tune_mode"] = "auto"
        after = await self.ask_with("auto", "And for the second one?", chat=chat)
        self.assertEqual(after["done"]["answer_plan"]["kind"], "plain")


if __name__ == "__main__":
    unittest.main()
