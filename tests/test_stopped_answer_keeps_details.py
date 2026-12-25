"""Title: A stopped answer with words keeps its own Show details and notes

Purpose: Ask a real question with a fake model, press Stop after some words, and read what a person is
left with: what "Show details" reads right after the Stop, and what the chat file keeps for the answer
when the chat is opened again. Both must describe this answer: the notes it was given, the model and the
mode. An answer stopped before any words keeps none. "Clear session" pressed while the answer is written
empties the screen, and the chat file keeps the same details a Stop leaves.
Used for: plan 114, the Deck evidence plan114-B3-P107-FL-STOPPED-DOWN-01.
Solves: The stopped answer's details were not saved, so "Show details" and the notes card were gone after
going to another chat and back; and right after Stop the screen read the previous answer's details.
Does not: Draw anything (the screen draws a saved turn's details as it does for a finished answer).

How it works: the background Ask runs whole (the harness of test_stopped_answer_guard.py) with the HTTP
reply and the notes search faked; `abort_background_game_ai` is the real Stop.
"""

from __future__ import annotations

import os
from typing import Any
from unittest.mock import patch

import test_stopped_answer_guard as guard_test  # also installs the stubs
from test_auto_mode_join import MODEL, _RealAskHarness, pending_background_state  # noqa: E402
from test_late_part_failure_keeps_the_answer import _line, _reply  # noqa: E402

from backend.knowledge.knowledge_base_service import KnowledgeRetrievalResult  # noqa: E402

import decky  # noqa: E402  (the stub)

FIRST_QUESTION = "what does the funnel do"
QUESTION = "what is the safest way through the turret room"
WORDS = "Keep a cube in front of you. Walk slowly and knock each turret over."
CARD = "A turret cannot see through a cube held in front of you."


def _notes_found(*_a: Any, **_k: Any) -> KnowledgeRetrievalResult:
    return KnowledgeRetrievalResult(
        attached=True,
        text_block=(
            "--- Local knowledge base (bonsAI; offline corpus; may be truncated) ---\n"
            "Domain: strategy\n"
            "\n[Portal 2 / mechanic: Turret] (trust: high)\n"
            f"{CARD}\n"
            "--- End local knowledge base ---"
        ),
        sources=[],
    )


class AStoppedAnswerKeepsItsDetails(_RealAskHarness):
    _run = guard_test.AStoppedAnswerIsChecked._run
    _stopped = guard_test.AStoppedAnswerIsChecked._stopped

    async def asyncSetUp(self) -> None:
        await super().asyncSetUp()
        base_settings = self.plugin.load_settings

        async def with_notes_on() -> dict[str, Any]:
            return {**await base_settings(), "use_local_knowledge_base": True}

        self.plugin.load_settings = with_notes_on
        for how in (
            patch("backend.ask.ollama_ask_service.list_installed_ollama_tags", return_value=[MODEL]),
            patch("backend.ask.ollama_chat_stream.OLLAMA_DELTA_PARSE_INTERVAL_S", 0),
            patch.object(type(self.plugin), "PARTIAL_RESPONSE_FLUSH_INTERVAL_S", 0),
            patch("backend.ask.game_ai_request.should_retrieve_knowledge", return_value=(True, "strategy")),
            patch("backend.ask.game_ai_request.retrieve_knowledge_context", side_effect=_notes_found),
        ):
            how.start()
            self.addCleanup(how.stop)
        self.chat = self.new_chat()

    async def _screen_reads(self) -> dict[str, Any]:
        return await self.plugin.get_input_transparency()

    async def test_after_stop_the_screen_and_the_chat_file_hold_this_answers_details(self) -> None:
        await self._run(_reply("It carries you along.", "stop"), question=FIRST_QUESTION)
        done = await self._run(self._stopped(WORDS), press_after="turret over", question=QUESTION)
        self.assertEqual(done["status"], "cancelled")

        screen = await self._screen_reads()
        self.assertTrue(screen["available"])
        record = screen["snapshot"]
        self.assertEqual(record["text_after_sanitizer"], QUESTION)  # not the earlier question's
        self.assertEqual(record["final_response"], WORDS)
        self.assertEqual([n["card"] for n in record["kb_attached_notes"]], [CARD])
        self.assertEqual(record["ollama_model"], MODEL)
        self.assertEqual(record["ask_mode"], "speed")
        # Nothing that only an answer which ended can say.
        self.assertIsNone(record["ask_diagnostics"])
        self.assertIsNone(record["elapsed_seconds"])
        self.assertIsNone(record["reasoning_tokens"])

        saved = self.saved_answer(self.chat)
        self.assertEqual((saved["text"], saved["outcome"]), (WORDS, "stopped"))
        kept = saved["transparency"]
        self.assertIsNotNone(kept, "the chat file keeps no details for the stopped answer")
        self.assertEqual([n["card"] for n in kept["kb_attached_notes"]], [CARD])
        self.assertEqual(kept["context_chips"], record["context_chips"])
        ids = [chip["id"] for chip in kept["context_chips"]]
        self.assertIn("kb", ids)
        self.assertIn("model", ids)

    async def test_a_stop_the_answers_own_task_hears_first_saves_the_details_too(self) -> None:
        # The other way a Stop can end: the answer's own task writes the end before Stop cancels it.
        flag = self.plugin._abort_current_ollama_chat

        async def only_the_flag() -> None:
            flag.set()

        def one_more_after_stop() -> Any:
            reply = self._stopped(WORDS)
            read, more = reply.read1, [_line(" ")]

            def read1(n: int) -> bytes:
                return read(n) or (more.pop(0) if more else b"")

            reply.read1 = read1
            return reply

        with patch.object(self.plugin, "abort_background_game_ai", only_the_flag):
            done = await self._run(one_more_after_stop(), press_after="turret over", question=QUESTION)
        self.assertEqual(done["status"], "cancelled")
        saved = self.saved_answer(self.chat)
        self.assertEqual(saved["outcome"], "stopped")
        self.assertIsNotNone(saved["transparency"], "the chat file keeps no details for the stopped answer")
        self.assertEqual([n["card"] for n in saved["transparency"]["kb_attached_notes"]], [CARD])
        screen = await self._screen_reads()
        self.assertEqual(screen["snapshot"]["context_chips"], saved["transparency"]["context_chips"])
        self.assertIsNone(screen["snapshot"]["elapsed_seconds"])

    async def _run_and_clear(self, reply: Any, **how: Any) -> dict[str, Any]:
        """``_run``, with Settings' "Clear session" pressed where the Stop would have been."""
        plugin = self.plugin
        the_stop = plugin.abort_background_game_ai

        async def clear_session() -> None:
            plugin.abort_background_game_ai = the_stop  # the clear presses the real one itself
            await plugin.forget_background_game_ai()

        plugin.abort_background_game_ai = clear_session
        with patch.object(decky, "DECKY_PLUGIN_SETTINGS_DIR", self.tmp), patch.object(
            type(plugin), "_strategy_checklist_session_path", return_value=os.path.join(self.tmp, "checklist.json")
        ):
            return await self._run(reply, **how)

    async def test_clear_session_in_the_middle_leaves_the_chat_file_the_answers_details(self) -> None:
        done = await self._run_and_clear(self._stopped(WORDS), press_after="turret over", question=QUESTION)
        self.assertEqual(done["status"], "idle")
        self.assertEqual(await self._screen_reads(), {"available": False})  # a cleared session shows nothing
        saved = self.saved_answer(self.chat)
        self.assertEqual((saved["text"], saved["outcome"]), (WORDS, "stopped"))
        kept = saved["transparency"]
        self.assertIsNotNone(kept, "the chat file keeps no details for the answer the clear stopped")
        self.assertEqual([n["card"] for n in kept["kb_attached_notes"]], [CARD])
        self.assertIn("model", [chip["id"] for chip in kept["context_chips"]])

    async def test_clear_session_before_any_words_keeps_no_details(self) -> None:
        await self._run_and_clear(self._stopped("<"), press_after="<", question=QUESTION)
        saved = self.saved_answer(self.chat)
        self.assertEqual((saved["text"], saved["transparency"]), ("Request cancelled.", None))

    async def test_a_later_part_that_fails_leaves_this_answers_details_too(self) -> None:
        done = await self._run(_reply(WORDS, "length"), _reply(" Then go left", ConnectionResetError()), question=QUESTION)
        self.assertEqual(done["rest_missing"], "lost")
        screen = await self._screen_reads()
        self.assertEqual(screen["snapshot"]["final_response"], done["response"])  # the words, not the error
        self.assertEqual([n["card"] for n in self.saved_answer(self.chat)["transparency"]["kb_attached_notes"]], [CARD])

    async def test_a_stop_before_any_words_keeps_no_details_and_shows_no_earlier_ones(self) -> None:
        await self._run(_reply("It carries you along.", "stop"), question=FIRST_QUESTION)
        done = await self._run(self._stopped("<"), press_after="<", question=QUESTION)
        self.assertEqual((done["status"], done["response"]), ("cancelled", "Request cancelled."))
        self.assertIsNone(self.saved_answer(self.chat)["transparency"])
        self.assertEqual(await self._screen_reads(), {"available": False})

    async def test_stopping_a_sum_up_leaves_the_last_answers_details_alone(self) -> None:
        # "Sum up" is stopped by the same call, but it is not a question and keeps no answer.
        await self._run(_reply("It carries you along.", "stop"), question=FIRST_QUESTION)
        before = await self._screen_reads()
        self.plugin._background_request_seq += 1
        self.plugin._background_state = pending_background_state(
            request_id=self.plugin._background_request_seq, question="", app_id="1234", app_context="none",
            started_at=0.0, kind="sum_up",
        )
        await self.plugin.abort_background_game_ai()
        self.assertEqual(self.plugin._background_state["status"], "cancelled")
        self.assertEqual(await self._screen_reads(), before)

    async def test_a_record_that_cannot_be_built_never_keeps_stop_from_finishing(self) -> None:
        await self._run(_reply("It carries you along.", "stop"), question=FIRST_QUESTION)
        with patch("backend.ask.stopped_answer_details.build_ollama_route_snapshot", side_effect=RuntimeError("boom")):
            done = await self._run(self._stopped(WORDS), press_after="turret over", question=QUESTION)
        self.assertEqual((done["status"], done["response"]), ("cancelled", WORDS))
        saved = self.saved_answer(self.chat)
        self.assertEqual((saved["text"], saved["outcome"], saved["transparency"]), (WORDS, "stopped", None))
        self.assertEqual(await self._screen_reads(), {"available": False})  # not the earlier question's

    async def test_keeping_a_fact_that_fails_costs_neither_the_answer_nor_the_stop(self) -> None:
        # Before the AI is asked, and again as Stop is pressed (before the AI is told to stop).
        with patch("backend.ask.stopped_answer_details.sanitize_reply_verbosity", side_effect=RuntimeError("boom")):
            done = await self._run(_reply("It carries you along.", "stop"), question=FIRST_QUESTION)
        self.assertEqual(done["status"], "completed")
        with patch("backend.ask.stopped_answer_details._write", side_effect=RuntimeError("boom")):
            done = await self._run(self._stopped(WORDS), press_after="turret over", question=QUESTION)
        self.assertEqual((done["status"], done["response"]), ("cancelled", WORDS))
        self.assertIsNone(self.saved_answer(self.chat)["transparency"])
