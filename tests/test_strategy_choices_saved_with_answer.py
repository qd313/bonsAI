"""A Strategy answer's choice buttons are saved with it in the chat file (plan 110, the reopen bug).

How it works: drives the real background Ask (the same harness as ``test_auto_mode_join.py``: the real
request, the real Ollama service and the real chat file, only the network and memory stood in) with a
model reply that carries a choice-button block. The plugin keeps those buttons only in memory, so after
a plugin reload the chat reopened from its file had none (seen on the Deck 2026-12-11, build 928f0c438:
the Dreadnought answer showed two buttons, then none after the reload). These tests read the saved
chat back the way the reopen does and look for the buttons on the newest answer, for a question sent
as Auto and for one sent in Strategy by hand. The screen half is in ``reopenedChatChoiceButtons.test.tsx``.
"""

from __future__ import annotations

from typing import Any
from unittest.mock import patch

from test_auto_mode_join import BOSS, _RealAskHarness

from backend.chats.chat_slot_service import append_turn, create_slot, load_slot

CHOICES = {
    "question": "Where are you in the fight?",
    "options": [{"id": "a", "label": "First phase"}, {"id": "b", "label": "Second phase"}],
}
REPLY = "Hit the weak spot on its back."


class ChoiceButtonsSavedWithTheAnswerTests(_RealAskHarness):
    async def asyncSetUp(self) -> None:
        await super().asyncSetUp()

        def strategy_reply(url: str, model_name: str, *args: Any, **kwargs: Any) -> dict[str, Any]:
            # What the Ollama call hands back once it has read the button block out of the reply.
            return {"success": True, "status": 200, "model": model_name, "response": REPLY,
                    "assistant_raw": REPLY, "strategy_guide_branches": dict(CHOICES)}

        reply_patch = patch("backend.ask.ollama_ask_service.post_ollama_chat", side_effect=strategy_reply)
        reply_patch.start()
        self.addCleanup(reply_patch.stop)

    async def _reopened_answer(self, mode: str) -> dict[str, Any]:
        chat = self.new_chat()
        seen = await self.ask(BOSS, mode, chat)
        # The live answer has its two buttons, as the Deck's log said (branch_options=2).
        self.assertEqual(seen["done"]["strategy_guide_branches"], CHOICES)
        return self.saved_answer(chat)

    async def test_an_auto_question_answered_in_strategy_keeps_its_buttons_in_the_chat_file(self) -> None:
        saved = await self._reopened_answer("auto")
        self.assertEqual(saved.get("strategy_guide_branches"), CHOICES)

    async def test_a_strategy_question_by_hand_keeps_its_buttons_in_the_chat_file(self) -> None:
        saved = await self._reopened_answer("strategy")
        self.assertEqual(saved.get("strategy_guide_branches"), CHOICES)


class SavedChoiceButtonsAreCheckedTests(_RealAskHarness):
    """A chat file is plain text on the Deck: only a real set of buttons comes back from it."""

    def _reopen_with(self, raw: Any) -> dict[str, Any]:
        sid = create_slot(self.tmp, label="chat")["id"]
        append_turn(self.tmp, sid, role="user", text=BOSS)
        append_turn(self.tmp, sid, role="assistant", text="Hit the weak spot.", strategy_guide_branches=raw)
        slot = load_slot(self.tmp, sid)
        assert slot is not None
        return slot["turns"][-1]

    def test_a_good_set_comes_back_as_it_was(self) -> None:
        self.assertEqual(self._reopen_with(CHOICES).get("strategy_guide_branches"), CHOICES)

    def test_a_broken_or_one_button_set_is_left_off(self) -> None:
        for bad in (
            None,
            "two buttons",
            {"question": "", "options": CHOICES["options"]},
            {"question": "Which?", "options": [{"id": "a", "label": "Only one"}]},
            {"question": "Which?", "options": [{"id": "a", "label": "  "}, {"id": "b", "label": 3}]},
        ):
            self.assertNotIn("strategy_guide_branches", self._reopen_with(bad), bad)

    def test_a_question_turn_never_keeps_buttons(self) -> None:
        sid = create_slot(self.tmp, label="chat")["id"]
        saved = append_turn(self.tmp, sid, role="user", text=BOSS, strategy_guide_branches=CHOICES)
        assert saved is not None
        self.assertNotIn("strategy_guide_branches", saved["turns"][-1])
