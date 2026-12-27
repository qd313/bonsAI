"""Title: The plugin's own words in place of an answer are never handed to the AI as its own

Purpose: Runs a whole question through the real Ask (``run_game_ai_request`` and ``run_ask_ollama``, only the
call to the model stubbed) in a chat whose earlier turn was answered by the plugin and not by the AI, and looks at
what the model is sent. Also the other roads an earlier turn reaches the AI by: the chat's running summary, a
refine chip, the bare follow-up's previous answer.
Used for: backend/chats/plugin_worded_turns.py, backend/answer/no_words_answers.py and the chat memory that reads them.
Solves: plan 111, row P111-ASK-ANYWAY-OFF-TOPIC. On the Deck on 16 December the question "What is the best way to
handle the first Valkyrie in this game?" got the low-memory warning; one press on "Ask anyway" and the AI answered
"The best way to handle the first Valkyrie is to ensure you have enough free memory to start the AI ...", because the
warning had been handed to it as its own earlier answer, and the question went in twice.
Does not: Change what the screen shows or what the chat file keeps; a stopped answer and a half answer (real AI words)
stay in the history as they were. The question of a turn the plugin answered stays in the history (a person may say "the
same again" or "and the second one?"), except when it is asked again straight after, which reaches the AI once.
"""

import unittest
from typing import Any
from unittest.mock import patch

from test_game_ai_request_courtesy_reply import (
    _DRG_APP_ID,
    _DRG_APP_NAME,
    _ModelStubbedPlugin,
    _praetorian_result,
    _settings,
)

from backend.answer.destructive_advice_guard import (  # noqa: E402
    append_destructive_advice_notice,
    check_destructive_advice,
)
from backend.answer.no_words_answers import said_to_the_ai  # noqa: E402
from backend.ask.game_ai_request import run_game_ai_request  # noqa: E402
from backend.chats.chat_memory_service import build_memory_lines  # noqa: E402
from backend.chats.chat_summary_plan import SummaryPlan  # noqa: E402
from backend.chats.chat_summary_service import _summary_request_messages  # noqa: E402
from backend.knowledge import kb_followup_memory  # noqa: E402
from backend.knowledge.kb_not_in_notes_notice import (  # noqa: E402
    append_no_close_match_notice,
    append_no_notes_for_game_notice,
    append_not_in_notes_notice,
    put_notes_line_above_cover,
)
from backend.knowledge.knowledge_base_service import KbCoverageSummary, KnowledgeRetrievalResult  # noqa: E402
from backend.ollama import ollama_memory_guard as guard  # noqa: E402
from backend.ollama.ollama_routing import ai_not_set_up_message  # noqa: E402
from backend.prompts.reply_followup_blocks import build_reply_followup_context_block  # noqa: E402

QUESTION = "What is the best way to handle the first Valkyrie in this game?"
WARNING = guard.LOW_MEMORY_MESSAGE
# How a chat saved before plan 111 holds the same warning: a longer opening, then numbers and tips.
OLD_WARNING = "Not enough free memory to start the AI. It needs about 4.0 GB and 1.2 GB is free. Close the game and try again."
ERROR = "Ollama request failed. Check connection, model names, and the Deck plugin log."
THE_AIS_OWN = "Hit the first Valkyrie from behind, then dodge her dive."


def _chat(*turns: tuple[str, str, dict]) -> list[dict]:
    return [{"id": f"t{i}", "role": role, "text": text, **extra} for i, (role, text, extra) in enumerate(turns)]


def _what_the_model_is_sent(turns: list[dict], ask_mode: str) -> tuple[str, list[str]]:
    """(the system prompt with the chat's memory in it, the questions sent as the user's own message)."""
    import asyncio

    from backend.ask import ollama_ask_service

    plugin = _ModelStubbedPlugin(_settings(), turns)
    live_question = turns[-1]["text"]  # the Ask is the chat's newest turn, saved before the answer starts
    with (
        patch("backend.ask.game_ai_request.summarize_kb_coverage", return_value=KbCoverageSummary(status="sections", section_count=4)),
        patch("backend.ask.game_ai_request.retrieve_knowledge_context", return_value=_praetorian_result()),
        patch.object(ollama_ask_service, "picture_user_message", wraps=ollama_ask_service.picture_user_message) as user_message,
    ):
        asyncio.run(run_game_ai_request(
            plugin, live_question, "127.0.0.1:11434", app_id=_DRG_APP_ID, app_name=_DRG_APP_NAME, ask_mode=ask_mode,
        ))
    assert plugin.system_prompts, "the model was never called"
    return plugin.system_prompts[-1], [str(call.args[0]) for call in user_message.call_args_list]


class AskAnywayThroughTheRealAsk(unittest.TestCase):
    """The Deck road: a question, the warning, one press on "Ask anyway" (the same question saved again)."""

    def setUp(self) -> None:
        kb_followup_memory.forget()
        self.addCleanup(kb_followup_memory.forget)

    def _after_the_warning(self, warning: str, **answer_extra: Any) -> list[dict]:
        return _chat(("user", QUESTION, {}), ("assistant", warning, answer_extra), ("user", QUESTION, {}))

    def test_the_warning_is_not_handed_to_the_ai_as_its_own_answer(self) -> None:
        for mode in ("speed", "strategy", "expert"):
            for name, warning in (("today's", WARNING), ("an older chat's", OLD_WARNING)):
                with self.subTest(mode=mode, warning=name):
                    prompt, _asked = _what_the_model_is_sent(self._after_the_warning(warning, outcome="failed"), mode)
                    self.assertNotIn("Not enough free memory", prompt)
                    self.assertNotIn("The answer was", prompt)

    def test_the_question_reaches_the_ai_once_not_twice(self) -> None:
        for mode in ("speed", "strategy"):
            with self.subTest(mode=mode):
                prompt, asked = _what_the_model_is_sent(self._after_the_warning(WARNING, outcome="failed"), mode)
                self.assertEqual(asked, [QUESTION])  # as the new question, once
                self.assertNotIn(QUESTION, prompt)  # and not again as an earlier turn of the chat
                self.assertNotIn("You asked", prompt)

    def test_after_a_connection_error_the_first_question_stays_and_the_error_goes(self) -> None:
        for mode in ("speed", "strategy"):
            with self.subTest(mode=mode):
                turns = _chat(("user", QUESTION, {}), ("assistant", ERROR, {"outcome": "failed"}), ("user", "same question again", {}))
                prompt, asked = _what_the_model_is_sent(turns, mode)
                self.assertIn(f"You asked: {QUESTION}", prompt)
                self.assertNotIn("Ollama request failed", prompt)
                self.assertEqual(asked, ["same question again"])

    def test_a_retry_after_an_error_reaches_the_ai_once(self) -> None:
        turns = _chat(("user", QUESTION, {}), ("assistant", ERROR, {"outcome": "failed"}), ("user", QUESTION, {}))
        prompt, asked = _what_the_model_is_sent(turns, "speed")
        self.assertEqual((asked, QUESTION in prompt, "Ollama request failed" in prompt), ([QUESTION], False, False))

    def test_a_remember_line_stays_and_only_the_plugins_reply_goes(self) -> None:
        turns = _chat(
            ("user", "remember no spoilers past the City of Tears", {}), ("assistant", "Keep this as a note?", {}), ("user", QUESTION, {}),
        )
        prompt, _asked = _what_the_model_is_sent(turns, "speed")
        self.assertIn("You asked: remember no spoilers past the City of Tears", prompt)
        self.assertNotIn("Keep this as a note?", prompt)

    def test_an_older_chat_with_no_saved_outcome_is_handled_by_the_words_alone(self) -> None:
        prompt, asked = _what_the_model_is_sent(self._after_the_warning(OLD_WARNING), "speed")
        self.assertEqual((asked, QUESTION in prompt, "Not enough free memory" in prompt), ([QUESTION], False, False))

    def test_a_real_answer_before_the_warning_still_goes_with_the_question(self) -> None:
        turns = _chat(
            ("user", "how do i beat the praetorian", {}), ("assistant", THE_AIS_OWN, {}),
            ("user", QUESTION, {}), ("assistant", WARNING, {"outcome": "failed"}), ("user", QUESTION, {}),
        )
        prompt, asked = _what_the_model_is_sent(turns, "speed")
        self.assertIn("You asked: how do i beat the praetorian", prompt)
        self.assertIn(THE_AIS_OWN, prompt)
        self.assertEqual((asked, QUESTION in prompt, "Not enough free memory" in prompt), ([QUESTION], False, False))


class EveryPlaceTheAiIsToldWhatWasSaid(unittest.TestCase):
    def test_the_warning_is_the_plugins_words_new_and_old(self) -> None:
        from backend.answer.no_words_answers import is_low_memory_warning

        self.assertTrue(is_low_memory_warning(WARNING))
        self.assertTrue(is_low_memory_warning("  \n" + OLD_WARNING))
        self.assertFalse(is_low_memory_warning(THE_AIS_OWN))
        self.assertFalse(is_low_memory_warning("Not enough free memory is the usual cause of that crash."))
        self.assertEqual(said_to_the_ai(WARNING), "")
        self.assertEqual(said_to_the_ai(OLD_WARNING), "")

    def test_a_refine_chip_under_the_warning_says_there_were_no_words(self) -> None:
        told = build_reply_followup_context_block("too_short", QUESTION, WARNING)
        self.assertIn("Previous answer:\n(there were no words in it)", told)
        self.assertNotIn("free memory", told)

    def test_a_bare_follow_up_is_not_handed_the_warning_as_the_answer_given(self) -> None:
        turn = {"app_id": "1593500", "app_name": "God of War", "text_resolved_title": "", "chat_id": "c"}
        kb_followup_memory.forget()
        self.addCleanup(kb_followup_memory.forget)
        kb_followup_memory.remember(**turn, subject="Valkyrie")
        kb_followup_memory.remember_previous_turn(**turn, question=QUESTION, answer=WARNING)
        self.assertEqual(kb_followup_memory.build_previous_turn_context_block(*kb_followup_memory.recall_previous_turn(**turn)), "")

    def test_the_chats_running_summary_is_not_asked_to_sum_up_the_warning(self) -> None:
        covered = _chat(
            ("user", "how do i beat the praetorian", {}), ("assistant", THE_AIS_OWN, {}),
            ("user", QUESTION, {}), ("assistant", WARNING, {"outcome": "failed"}),
            ("user", QUESTION, {}), ("assistant", ERROR, {"outcome": "failed"}),
            ("user", "and the second one?", {}),
        )
        plan = SummaryPlan(needed=True, covered_turns=covered, kept_turns=[], oldest_turns_unread=0, previous=None)
        asked = _summary_request_messages(plan, "", "english")[1]["content"]
        self.assertIn(THE_AIS_OWN, asked)
        self.assertNotIn("free memory", asked)
        self.assertNotIn("Ollama request failed", asked)
        self.assertEqual(asked.count(QUESTION), 1)  # the retried one stays once, as the question of the error it met


class TheLastAnswerOfABareFollowUpIsNeverAnError(unittest.TestCase):
    """The line that guards it: game_ai_request records the previous turn only inside ``if ollama_result.get("success")``."""

    def setUp(self) -> None:
        kb_followup_memory.forget()
        self.addCleanup(kb_followup_memory.forget)

    def test_an_error_line_is_never_stored_as_the_previous_answer(self) -> None:
        import asyncio

        from test_game_ai_request_followup_memory import _FakePlugin, _HADES_APP_ID, _HADES_APP_NAME, _ok_result

        retrieved = KnowledgeRetrievalResult(attached=True, text_block=f"[{_HADES_APP_NAME} / boss: Megara]\nDodge the spear throws.", sources=[])
        plugin = _FakePlugin({"latency_timeouts_custom_enabled": False, "input_sanitizer_user_disabled": False, "capabilities": {}, "use_local_knowledge_base": True})

        def ask(question: str) -> None:
            asyncio.run(run_game_ai_request(plugin, question, "127.0.0.1:11434", app_id=_HADES_APP_ID, app_name=_HADES_APP_NAME, ask_mode="strategy"))

        turn = {"app_id": _HADES_APP_ID, "app_name": _HADES_APP_NAME, "text_resolved_title": ""}
        with patch("backend.ask.game_ai_request.retrieve_knowledge_context", return_value=retrieved), \
                patch.object(kb_followup_memory, "send_prev_qa_enabled", return_value=True), \
                patch.object(kb_followup_memory, "remember_previous_turn_if_eligible", wraps=kb_followup_memory.remember_previous_turn_if_eligible) as recorded:
            plugin._ollama_result = {**_ok_result(), "response": "Dodge the throws."}
            ask("how do i beat megara")
            remembered = kb_followup_memory.recall_previous_turn(**turn)
            self.assertEqual(remembered, ("how do i beat megara", "Dodge the throws."))  # the case can record at all
            plugin._ollama_result = {"success": False, "response": ERROR}
            ask("how do i beat megara in her second phase")
            stored = kb_followup_memory.recall_previous_turn(**turn)  # blank: the new turn's record starts empty, and no answer fills it
            self.assertNotIn("Ollama request failed", " ".join(stored))
            self.assertEqual(kb_followup_memory.build_previous_turn_context_block(*stored), "")
            self.assertEqual(recorded.call_count, 1)  # the first turn's answer only: the failed turn never asks to be recorded


def _runs_to_the_end(code: str) -> str:
    """Runs ``code`` in its own process and returns what it printed; a hang fails the test instead of freezing it."""
    import os
    import subprocess
    import sys
    from pathlib import Path

    here = Path(__file__).resolve().parent
    env = {**os.environ, "PYTHONPATH": os.pathsep.join([str(here), str(here.parent / "py_modules"), str(here.parent)])}
    try:
        done = subprocess.run([sys.executable, "-c", code], cwd=here, env=env, capture_output=True, text=True, timeout=20)
    except subprocess.TimeoutExpired:
        raise AssertionError("never finished: a chat ending on several questions in a row hangs") from None
    assert done.returncode == 0, done.stderr[-800:]
    return done.stdout.strip()


class ChatsEndingOnSeveralQuestions(unittest.TestCase):
    """A question that never got a reply, then the live one: two or three user turns at the end of the chat."""

    def test_the_summary_plan_finishes_and_knows_the_newest_question(self) -> None:
        for trailing in (2, 3):
            with self.subTest(trailing=trailing):
                out = _runs_to_the_end(
                    "from backend.chats.chat_summary_plan import plan_summary\n"
                    "turns = [{'id': 'a', 'role': 'user', 'text': 'q0'}, {'id': 'b', 'role': 'assistant', 'text': 'a0'}]\n"
                    f"turns += [{{'id': f'u{{i}}', 'role': 'user', 'text': f'q{{i + 1}}'}} for i in range({trailing})]\n"
                    "print(plan_summary({'turns': turns}, memory_allowance_tokens=4000, model_name='').needed)\n"
                )
                self.assertEqual(out, "False")

    def test_the_whole_ask_finishes_and_sends_the_newest_question(self) -> None:
        for trailing in (2, 3):
            with self.subTest(trailing=trailing):
                out = _runs_to_the_end(
                    "import test_plugin_words_not_handed_on as t\n"
                    f"questions = ['an earlier one'] * {trailing - 1} + [t.QUESTION]\n"
                    "turns = [{'id': 'x', 'role': 'user', 'text': 'q0'}, {'id': 'y', 'role': 'assistant', 'text': 'a0'}]\n"
                    "turns += [{'id': f'u{i}', 'role': 'user', 'text': q} for i, q in enumerate(questions)]\n"
                    "print(t._what_the_model_is_sent(turns, 'speed')[1])\n"
                )
                self.assertEqual(out, str([QUESTION]))


class OtherTextsThePluginWritesInPlaceOfAnAnswer(unittest.TestCase):
    """Each one, as a saved turn, goes with no reply; the AI never answered it."""

    FAILED = (
        ("a connection error", "Ollama request failed. Check connection, model names, and the Deck plugin log."),
        ("a streamed error", "Ollama streamed an error for model 'qwen3:4b'. out of memory"),
        ("no AI set up", ai_not_set_up_message()),
        ("a refused attachment", "To attach screenshots, turn on Screenshots and game logs in Settings, under Permissions. Then try again."),
    )

    def test_a_failed_reply_is_left_out_and_its_question_stays_unless_asked_again(self) -> None:
        for name, words in self.FAILED:
            with self.subTest(name):
                turns = _chat(("user", "How do I win?", {}), ("assistant", THE_AIS_OWN, {}),
                              ("user", QUESTION, {}), ("assistant", words, {"outcome": "failed"}))
                kept = ["- You asked: How do I win?", f"  The answer was: {THE_AIS_OWN}", f"- You asked: {QUESTION}"]
                lines, carried, left_out, *_rest = build_memory_lines(turns, 10_000, asked_now="and the second one?")
                self.assertEqual(lines, kept)
                self.assertEqual((carried, left_out), (3, 0))  # the reply skipped on purpose: not a chat that outgrew its room
                self.assertEqual(build_memory_lines(turns, 10_000, asked_now=f"  {QUESTION.upper()} ")[0], kept[:2])
                self.assertEqual(build_memory_lines(turns, 10_000, asked_now=QUESTION.rstrip("?"))[0], kept[:2])
                again = [*turns, *_chat(("user", QUESTION, {}))]  # asked again as the next question of the chat
                self.assertEqual(build_memory_lines(again, 10_000)[0], kept[:2] + [f"- You asked: {QUESTION}"])

    def test_a_note_command_stays_and_only_the_reply_goes(self) -> None:
        for question, reply in (
            ("remember no spoilers past the City of Tears", "Keep this as a note?"),
            ("remember", "Say what to remember after the word, like: remember no spoilers past the City of Tears."),
        ):
            with self.subTest(question):
                turns = _chat(("user", "How do I win?", {}), ("assistant", THE_AIS_OWN, {}),
                              ("user", question, {}), ("assistant", reply, {}))
                self.assertEqual(
                    build_memory_lines(turns, 10_000)[0],
                    ["- You asked: How do I win?", f"  The answer was: {THE_AIS_OWN}", f"- You asked: {question}"],
                )

    def test_what_is_real_ai_text_stays(self) -> None:
        """A half answer, a stopped line, an empty answer: the question stays, and a half answer's words stay."""
        half = "Hit her from behind, then"
        for name, answer, extra, kept in (
            ("a half answer", half, {"outcome": "stopped"}, f"  The answer was: {half}"),
            ("a stopped line with no text", "Request cancelled.", {"outcome": "stopped"}, None),
            ("no response text", "No response text.", {}, None),
        ):
            with self.subTest(name):
                turns = _chat(("user", QUESTION, {}), ("assistant", answer, extra))
                lines = build_memory_lines(turns, 10_000)[0]
                self.assertEqual(lines[0], f"- You asked: {QUESTION}")
                self.assertEqual(lines[1:], [kept] if kept else [])


class TheLinesThePluginPutsUnderAnAnswer(unittest.TestCase):
    """The safety line and "Not in my notes" are the plugin's words. The AI is never told them as its own."""

    def _with_lines(self) -> str:
        said = THE_AIS_OWN
        said = append_destructive_advice_notice(said, check_destructive_advice(said, question="should I factory reset?"))
        said = append_not_in_notes_notice(said, True)
        self.assertIn("bonsAI safety check", said)
        self.assertIn("Not in my notes", said)
        return said

    def test_both_are_cut_and_the_answer_stays(self) -> None:
        self.assertEqual(said_to_the_ai(self._with_lines()), THE_AIS_OWN)

    def test_the_line_an_older_version_saved_is_cut_too(self) -> None:
        old = (
            THE_AIS_OWN + "\n\n\u2014\n**bonsAI safety check:** this reply describes deleting save data, a "
            "Wine/Proton prefix, or compatdata, without a clear backup step. That is permanent unless the game "
            "uses Steam Cloud for saves -- back up the folder before deleting anything."
        )
        self.assertEqual(said_to_the_ai(old), THE_AIS_OWN)

    def test_the_notes_line_standing_above_a_cover_is_cut(self) -> None:
        covered = put_notes_line_above_cover(
            "```bonsai-spoiler\nHe wins.\n```", not_in_notes=True, no_close_match=False, no_notes_for_game=False
        )
        self.assertIn("Not in my notes", covered)
        self.assertEqual(said_to_the_ai(covered), "```bonsai-spoiler\nHe wins.\n```")

    def test_the_achievement_line_is_cut_under_and_above_an_answer(self) -> None:
        under = append_not_in_notes_notice(THE_AIS_OWN, True, asks_from_steam=True)
        self.assertIn("comes from Steam", under)
        self.assertEqual(said_to_the_ai(under), THE_AIS_OWN)
        above = put_notes_line_above_cover(
            "```bonsai-spoiler\nHe wins.\n```", not_in_notes=True, no_close_match=False,
            no_notes_for_game=False, asks_from_steam=True)
        self.assertIn("comes from Steam", above)
        self.assertEqual(said_to_the_ai(above), "```bonsai-spoiler\nHe wins.\n```")

    def test_the_other_two_notes_lines_are_cut_under_and_above_an_answer(self) -> None:
        cases = (
            (append_no_close_match_notice, "no_close_match", "No close match in my notes"),
            (append_no_notes_for_game_notice, "no_notes_for_game", "No notes for this game"),
        )
        for append, name, words in cases:
            with self.subTest(line=words):
                under = append(THE_AIS_OWN, True)
                self.assertIn(words, under)
                self.assertEqual(said_to_the_ai(under), THE_AIS_OWN)
                shown = {"not_in_notes": False, "no_close_match": False, "no_notes_for_game": False, name: True}
                above = put_notes_line_above_cover("```bonsai-spoiler\nHe wins.\n```", **shown)
                self.assertIn(words, above)
                self.assertEqual(said_to_the_ai(above), "```bonsai-spoiler\nHe wins.\n```")

    def test_the_ais_own_sentence_about_its_notes_stays(self) -> None:
        own = "No close match in my notes for that boss, so check the wiki.\n\n\u2014\nHit it from behind."
        self.assertEqual(said_to_the_ai(own), own)

    def test_the_next_question_in_the_chat_is_not_sent_the_lines(self) -> None:
        kb_followup_memory.forget()
        self.addCleanup(kb_followup_memory.forget)
        turns = _chat(("user", QUESTION, {}), ("assistant", self._with_lines(), {}), ("user", "and the second?", {}))
        prompt, _ = _what_the_model_is_sent(turns, "speed")
        self.assertIn(THE_AIS_OWN, prompt)
        self.assertNotIn("bonsAI safety check", prompt)
        self.assertNotIn("Not in my notes", prompt)

    def test_a_refine_chip_under_such_an_answer_does_not_send_them(self) -> None:
        block = build_reply_followup_context_block("too_long", QUESTION, self._with_lines())
        self.assertIn(THE_AIS_OWN, block)
        self.assertNotIn("bonsAI safety check", block)
        self.assertNotIn("Not in my notes", block)


if __name__ == "__main__":
    unittest.main()
