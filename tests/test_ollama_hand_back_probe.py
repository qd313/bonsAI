"""Title: A busy AI is not mistaken for a stopped one when a setup run decides what to hand back

Purpose: Pins the level the Deck shows: after a Stop, the AI the person had running is still running. Before a
setup run touches anything it asks "is the AI answering?" once, with a 1.5 second wait; an AI that is busy
loading a model can miss that one wait, the run then believes there was no AI, and a Stop leaves the Deck
with none (security review gap 5). Now a "no" is asked a second time a second later, and only two "no"s
count; a first "yes" costs nothing. The same two-question rule guards the hand-back's own decision to start
Ollama again. A Stop pressed during that second is heard at once.
Used for: ollama_answering_check.py through run_local_setup and _leave_ai_running in local_ollama_setup_service.py.
Does not: Touch the network or run Ollama (tests/ollama_install_fake_net.py stands in for the download).
"""

from __future__ import annotations

import asyncio
import tempfile
import time
import unittest
from contextlib import ExitStack
from unittest.mock import patch

from test_ollama_binary_install import InstallWorld, S

try:
    from backend.ollama import ollama_answering_check as check  # noqa: E402
except ImportError:  # before the fix this module does not exist
    check = None

from backend.ollama import local_ollama_setup_service as setup  # noqa: E402


class AWorldWhoseAiAnswersAsTold(InstallWorld):
    """The setup run on a pretend Deck whose AI answers the first questions as `answers` says, then yes."""

    def __init__(self, tmp: str, answers: list[bool]) -> None:
        super().__init__(tmp)
        self.answers, self.asked, self.handed_back, self.gap = list(answers), 0, 0, 0.01
        self.on_first_question = lambda: None

    def probe(self, *_a, **_k) -> bool:
        self.asked += 1
        if self.asked == 1:
            self.on_first_question()
        return self.answers.pop(0) if self.answers else True

    def patches(self, stack: ExitStack) -> None:
        super().patches(stack)
        stack.enter_context(patch(f"{S}.probe_ollama_http_ok", side_effect=self.probe))
        stack.enter_context(patch(f"{S}._leave_ai_running", side_effect=lambda *a, **k: setattr(self, "handed_back", self.handed_back + 1)))
        if check is not None:
            stack.enter_context(patch.object(check, "GAP_SECONDS", self.gap))


def _stop_during_download(world: AWorldWhoseAiAnswersAsTold) -> dict:
    world.net.download, world.net.stop_when = "slow", "download"
    return world.run_update()


class AStopHandsBackTheAiThePersonHad(unittest.TestCase):
    def test_a_first_answer_that_timed_out_does_not_make_the_run_forget_the_ai(self):
        with tempfile.TemporaryDirectory() as tmp:
            world = AWorldWhoseAiAnswersAsTold(tmp, [False, True])  # busy at the first question, answering at the second
            state = _stop_during_download(world)
            self.assertEqual(state["phase"], "cancelled")
            self.assertEqual(world.handed_back, 1, "the Stop did not make sure the person's AI kept running")

    def test_two_no_answers_mean_there_was_no_ai_and_a_stop_starts_none(self):
        with tempfile.TemporaryDirectory() as tmp:
            world = AWorldWhoseAiAnswersAsTold(tmp, [False, False])
            _stop_during_download(world)
            self.assertEqual(world.asked, 2, "a no must be asked a second time, and only then believed")
            self.assertEqual(world.handed_back, 0)

    def test_a_first_yes_costs_no_second_question_and_no_wait(self):
        with tempfile.TemporaryDirectory() as tmp:
            world = AWorldWhoseAiAnswersAsTold(tmp, [True])
            _stop_during_download(world)
            self.assertEqual(world.asked, 1)
            self.assertEqual(world.handed_back, 1)

    def test_a_stop_pressed_in_the_second_between_the_questions_is_heard_at_once(self):
        with tempfile.TemporaryDirectory() as tmp:
            world = AWorldWhoseAiAnswersAsTold(tmp, [False, True])
            world.on_first_question = lambda: world.cancel_event.set()
            world.gap = 30.0
            started = time.monotonic()
            state = world.run_update()
            self.assertEqual(state["phase"], "cancelled")
            self.assertLess(time.monotonic() - started, 5, "the Stop waited out the gap")

    def test_the_gap_is_a_second(self):
        self.assertEqual(check.GAP_SECONDS, 1.0)
        self.assertEqual(check.PROBE_SECONDS, 1.5)


class TheHandBacksOwnDecisionToStartOllamaAsksTwice(unittest.TestCase):
    def _hand_back(self, answers: list[bool]) -> list[str]:
        calls: list[str] = []
        left = list(answers)
        with (
            patch(f"{S}.probe_ollama_http_ok", side_effect=lambda *a, **k: left.pop(0) if left else True),
            patch(f"{S}.try_restart_ollama_user_service", side_effect=lambda *a, **k: calls.append("restart the user unit")),
            patch(f"{S}.ensure_ollama_server_listening_before_pull", side_effect=lambda *a, **k: calls.append("serve")),
            patch(f"{S}.forget_setup_started_ollama_serve"),
            patch(f"{S}.time.sleep"),
        ):
            setup._leave_ai_running(lambda _m: None, "/x/ollama")
        return calls

    def test_an_ai_that_answers_the_second_time_is_left_alone(self):
        self.assertEqual(self._hand_back([False, True]), [], "a busy AI was restarted")

    def test_an_ai_that_does_not_answer_either_time_is_started_again(self):
        self.assertEqual(self._hand_back([False, False, False, False]), ["restart the user unit", "serve"])


if __name__ == "__main__":
    unittest.main()
