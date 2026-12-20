"""Title: What an answer says when the AI wrote no sentences

Purpose: Sends made-up AI replies through the real answer path and checks the text a person is sent: only a set
of choices bonsAI could not read gets the picked sentence (board 11, tab 6, card f1-A), and an answer that
really is empty keeps "No response text.". Only a checklist (card f2-B) gets the mark the screen draws no
answer bubble for. Also that the AI is never told those words as if it had said them.
Used for: backend/answer/no_words_answers.py and the places that read it.
Solves: plan 111, rows P111-NW-UNREAD-CHOICES and P111-NW-LIST-ALONE: "No response text." when the AI had
written something.
Does not: Draw the answer (MainTabChatTranscript.answerHints and .checklistAndDetails.test.tsx do, from the same strings in
tests/contracts/no-words-answers.json) or test sentences around a broken block
(tests/test_answer_keeps_prose_around_menu_block.py).
"""

import json
import unittest
from pathlib import Path
from unittest.mock import MagicMock

from test_kb_no_notes_for_game_line import _NOTHING_FOUND, _ask  # sets up the stand-ins the back end needs
from fake_ollama_stream import ask_with_fake_pieces as _model  # noqa: E402

from backend.answer.no_words_answers import NO_RESPONSE_TEXT, said_to_the_ai  # noqa: E402
from backend.chats.chat_memory_service import build_memory_lines  # noqa: E402
from backend.knowledge import kb_followup_memory  # noqa: E402
from backend.knowledge.knowledge_base_service import KbCoverageSummary  # noqa: E402
from backend.spoilers.ending_question_cover import cover_whole_answer  # noqa: E402
from backend.prompts.reply_followup_blocks import build_reply_followup_context_block  # noqa: E402

_CONTRACT = json.loads(
    (Path(__file__).resolve().parent / "contracts" / "no-words-answers.json").read_text(encoding="utf-8")
)
UNREAD = _CONTRACT["unread_choices"]
_ONE_OPTION = '```bonsai-strategy-branches\n{"question":"Where are you stuck?","options":[{"id":"a","label":"The Vasha ending"}]}\n```'
_CUT_OFF = '```bonsai-strategy-branches\n{"question":"Where are you stuck?","opt'
CHECKLIST_ALONE = _CONTRACT["checklist_alone"]
_CHECKLIST = (
    '```bonsai-strategy-checklist\n{"title":"Reach the City of Tears","items":['
    '{"id":"1","label":"Take the lift down"},{"id":"2","label":"Cross the Fungal Wastes"}]}\n```'
)
_FOOTER = "\n\n—\n*No notes for this game — this answer is from the model's own knowledge.*"


def _sent_to_the_person(model_result: dict, question: str) -> str:
    """The finished answer of one whole turn, when the AI handed back ``model_result``."""
    from unittest.mock import patch

    import test_kb_no_notes_for_game_line as turn

    real_run = turn._run

    def run_with(plugin, *args, **kwargs):
        plugin._ollama_result = model_result
        return real_run(plugin, *args, **kwargs)

    with patch.object(turn, "_run", run_with):
        out, _ = _ask(KbCoverageSummary(status="app_unresolved"), _NOTHING_FOUND, mode="strategy", question=question)
    return out


class OnlyChoicesThatDoNotRead(unittest.TestCase):
    def test_the_answer_says_what_happened_and_what_to_do(self) -> None:
        for name, block in (("one option", _ONE_OPTION), ("cut off", _CUT_OFF)):
            with self.subTest(name):
                self.assertEqual(_model(block)["response"], UNREAD)

    def test_a_whole_turn_sends_it_in_plain_view_even_when_the_question_asks_for_the_ending(self) -> None:
        for question in ("How do I get past the Mantis Lords?", "How does it end?"):
            with self.subTest(question):
                self.assertEqual(_sent_to_the_person(_model(_ONE_OPTION), question), UNREAD + _FOOTER)

    def test_the_cover_is_skipped_for_exactly_that_sentence_and_nothing_after_it(self) -> None:
        self.assertEqual(cover_whole_answer(UNREAD, done=True), UNREAD)
        more = UNREAD + "\n\nThe king dies at the end."
        self.assertEqual(cover_whole_answer(more, done=True), f"```bonsai-spoiler\n{more}\n```")

    def test_an_answer_that_is_really_empty_keeps_the_old_words(self) -> None:
        for said in ("", "  \n"):
            self.assertEqual(_model(said)["response"], NO_RESPONSE_TEXT)

    def test_choices_and_a_checklist_that_both_do_not_read_are_not_called_only_choices(self) -> None:
        said = '```bonsai-strategy-checklist\n{"title":"","items":[]}\n```\n\n' + _ONE_OPTION
        self.assertEqual(_model(said)["response"], NO_RESPONSE_TEXT)

    def test_the_log_still_gives_the_shape_of_what_was_written_and_none_of_its_words(self) -> None:
        logger = MagicMock()
        _model(_ONE_OPTION, logger=logger)
        shapes = [c for c in logger.warning.call_args_list if "answer ended empty" in str(c.args[0])]
        self.assertEqual(len(shapes), 1)
        line = str(shapes[0].args[0]) % shapes[0].args[1:]
        self.assertIn("menu_marker=True", line)
        self.assertNotIn("Vasha", line)


class OnlyAChecklist(unittest.TestCase):
    def test_the_answer_is_the_mark_and_the_steps_come_with_it(self) -> None:
        for name, said in (("alone", _CHECKLIST), ("with choices that do not read", _CHECKLIST + "\n\n" + _ONE_OPTION)):
            with self.subTest(name):
                out = _model(said)
                self.assertEqual(out["response"], CHECKLIST_ALONE)
                self.assertEqual(len(out["strategy_checklist"]["items"]), 2)

    def test_a_whole_turn_adds_no_notes_line_and_no_cover_to_it(self) -> None:
        for question in ("How do I reach the City of Tears?", "How does it end?"):
            with self.subTest(question):
                self.assertEqual(_sent_to_the_person(_model(_CHECKLIST), question), CHECKLIST_ALONE)

    def test_sentences_beside_the_checklist_are_the_answer_as_before(self) -> None:
        self.assertEqual(_model("Go down first.\n\n" + _CHECKLIST)["response"], "Go down first.")

    def test_an_attachment_error_is_still_said(self) -> None:
        out = _model(_CHECKLIST, attachment_errors=["too big"])
        self.assertEqual(out["response"], "[Attachment errors: too big]")

    def test_the_ai_is_told_it_gave_a_checklist_and_never_the_mark_or_a_step(self) -> None:
        turns = [{"role": "user", "text": "Give me the steps."}, {"role": "assistant", "text": CHECKLIST_ALONE}]
        told = build_memory_lines(turns, 10_000)[0]
        self.assertEqual(told[1], "  The answer was: (a checklist of steps, shown on the person's screen)")
        self.assertNotIn(CHECKLIST_ALONE, build_reply_followup_context_block("too_short", "q", CHECKLIST_ALONE))


class TheAiIsNeverToldItSaidThem(unittest.TestCase):
    WORDS = (UNREAD, NO_RESPONSE_TEXT, UNREAD + _FOOTER, NO_RESPONSE_TEXT + _FOOTER)

    def test_the_chat_so_far_skips_them(self) -> None:
        for words in self.WORDS:
            turns = [{"role": "user", "text": "How do I get past the Mantis Lords?"}, {"role": "assistant", "text": words}]
            lines, _carried, left_out, *_rest = build_memory_lines(turns, 10_000)
            self.assertEqual(lines, ["- You asked: How do I get past the Mantis Lords?"])
            self.assertEqual(left_out, 0)  # skipped on purpose: not a chat that has outgrown its room

    def test_a_refine_chip_says_there_were_no_words(self) -> None:
        for words in self.WORDS:
            told = build_reply_followup_context_block("too_short", "How do I win?", words)
            self.assertNotIn("The AI wrote only", told)
            self.assertNotIn(NO_RESPONSE_TEXT, told)
            self.assertIn("Previous answer:\n(there were no words in it)", told)

    def test_a_bare_follow_up_is_not_handed_them_as_the_answer_given(self) -> None:
        turn = {"app_id": "367520", "app_name": "Hollow Knight", "text_resolved_title": "", "chat_id": "c"}
        kb_followup_memory.forget()
        kb_followup_memory.remember(**turn, subject="Mantis Lords")
        self.addCleanup(kb_followup_memory.forget)
        kb_followup_memory.remember_previous_turn(**turn, question="How do I win?", answer="Jump, then strike.")
        self.assertEqual(kb_followup_memory.recall_previous_turn(**turn), ("How do I win?", "Jump, then strike."))
        kb_followup_memory.remember_previous_turn(**turn, question="And then?", answer=UNREAD + _FOOTER)
        self.assertEqual(kb_followup_memory.build_previous_turn_context_block(
            *kb_followup_memory.recall_previous_turn(**turn)), "")

    def test_an_answer_of_the_ais_own_is_told_word_for_word(self) -> None:
        for own in ("Go left.", f"It said: {UNREAD}", "No response text. Try again."):
            self.assertEqual(said_to_the_ai(own), own)


if __name__ == "__main__":
    unittest.main()
