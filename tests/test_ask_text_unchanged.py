"""The whole text sent to the AI for twelve questions, letter for letter.

A question from a screen that knows nothing of Auto, Quick and Deep must be sent exactly as before:
the same instructions, the same question, the same thinking switch, the same room for words. The
twelve cover the three modes and Auto, each Reply style, thinking on, a choice button, a thank-you
and a follow-up in a chat. They run through the real Ask (``whole_ask_support.py``).

When the instructions are changed on purpose, save a new recording: run this file with
BONSAI_RECORD_ASK_TEXT=1 and read the diff of the JSON file.
"""

from __future__ import annotations

import json
import os
import unittest
from pathlib import Path
from typing import Any

from whole_ask_support import WholeAskHarness

RECORDING = Path(__file__).resolve().parent / "fixtures" / "ask_text_twelve_questions.json"
RECORD_SWITCH = "BONSAI_RECORD_ASK_TEXT"
NO_GAME = {"appId": "", "appName": ""}

QUESTIONS: list[dict[str, Any]] = [
    {"name": "quick_fact_auto", "question": "Does this game have cloud saves?", "mode": "auto"},
    {"name": "boss_auto", "question": "How do I beat the Glyphid Dreadnought?", "mode": "auto"},
    {"name": "stuck_auto", "question": "I'm stuck, what now?", "mode": "auto"},
    {"name": "crash_auto", "question": "The game crashes on launch since the last update.", "mode": "auto"},
    {"name": "detail_auto", "question": "Explain in full detail how damage is worked out.", "mode": "auto"},
    {"name": "thanks_auto", "question": "thank you very much", "mode": "auto"},
    {"name": "no_game_speed", "question": "What is the best way to save battery?", "mode": "speed", "game": NO_GAME},
    {"name": "boss_strategy_terse", "question": "How do I beat the Glyphid Dreadnought?", "mode": "strategy",
     "settings": {"reply_verbosity": "terse"}},
    {"name": "choice_button_strategy", "question": "[Strategy follow-up] I'm at: the second phase", "mode": "strategy"},
    {"name": "expert_detailed_thinking", "question": "Which weapon is best and what should I buy first?",
     "mode": "expert", "settings": {"reply_verbosity": "detailed", "ask_think_effort": "medium"}},
    {"name": "speed_caveman_thinking", "question": "What does the Scout do?", "mode": "speed",
     "settings": {"reply_verbosity": "caveman", "ask_think_effort": "high"}},
    {"name": "followup_in_a_chat_auto", "first": "How do I beat the Glyphid Dreadnought?",
     "question": "And its second phase?", "mode": "auto"},
]


def _as_recorded(name: str, request: dict[str, Any]) -> dict[str, Any]:
    """One request in a shape that is easy to read in a diff: the text as a list of lines."""
    return {
        "name": name,
        "think": request["think"],
        "options": request["options"],
        "messages": [{"role": m["role"], "text": m["content"].split("\n")} for m in request["messages"]],
    }


class TwelveQuestionsTests(WholeAskHarness):
    async def test_every_question_is_sent_letter_for_letter_as_recorded(self) -> None:
        self.maxDiff = None
        self.assertEqual(len(QUESTIONS), 12)
        got = []
        for case in QUESTIONS:
            self.settings = dict(case.get("settings") or {})
            chat = self.new_chat()
            asked = {"chat": chat, "game": case.get("game"), "ask_mode": case["mode"]}
            if case.get("first"):
                await self.ask(case["first"], **asked)
            got.append(_as_recorded(case["name"], (await self.ask(case["question"], **asked))["request"]))
        if os.environ.get(RECORD_SWITCH) == "1":
            with open(RECORDING, "w", encoding="utf-8", newline="\n") as out:
                out.write(json.dumps(got, indent=1, ensure_ascii=False) + "\n")
        recorded = json.loads(RECORDING.read_text(encoding="utf-8"))
        self.assertEqual([r["name"] for r in recorded], [c["name"] for c in QUESTIONS])
        for one, before in zip(got, recorded):
            with self.subTest(one["name"]):
                self.assertEqual(one, before)


if __name__ == "__main__":
    unittest.main()
