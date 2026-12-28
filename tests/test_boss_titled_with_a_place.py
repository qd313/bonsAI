"""Title: A boss whose note says where she is, "Hornet in Greenpath", is covered by her name

Purpose: Ask through the real ask path beside a note titled by a name and a place. Asking about the place must not
name the boss: she stays covered in the answer on its way, the thinking, the finished answer, the choice buttons, the
step list and the note's own line. Asking for her by name opens her.
Used for: name_in_place_titles.py, by way of game_ai_request.py and build_live_spoiler_cover.
Solves: Only the whole title was looked for. An answer never writes "Hornet in Greenpath", so "Hornet" stood there
plainly, and the place alone told the AI that the person had named her.
Does not: Draw anything, or decide which titles are a name and a place (test_name_in_place_titles.py).

How it works: the small real library of test_game_ai_request_story_game_named.py with one more note. A fake model
speaks through the real on_delta, piece by piece, and the live state is polled the way the screen polls it.
"""

from __future__ import annotations

import time
import unittest
from typing import Any
from unittest.mock import patch

from backend_module_stubs import install_fcntl_and_decky_stubs, install_pwd_stub

install_fcntl_and_decky_stubs()
install_pwd_stub()

import test_game_ai_request_story_game_named as library  # noqa: E402
from plugin_settings_file_harness import PluginSettingsFileMixin  # noqa: E402
from test_game_ai_request_spoiler_cover import _text_outside_spoiler_fences  # noqa: E402

from backend.ask.game_ai_request import run_game_ai_request  # noqa: E402
from backend.strategy.strategy_guide_parse import extract_strategy_guide_branches  # noqa: E402

RID = 11
HORNET = (
    2, "boss", "Hornet in Greenpath",
    "Hornet guards the far end of Greenpath. She throws her needle and lunges; jump over the lunge and strike.",
)
PROSE = "Go east through the moss. Hornet waits at the end of Greenpath. Bring full health."
MENU = (
    '\n\n```bonsai-strategy-branches\n{"question":"Are you at Hornet yet?","options":['
    '{"id":"a","label":"Just before Hornet"},{"id":"b","label":"In the moss rooms"}]}\n```'
)
STEPS = {"title": "Beat Hornet", "items": [
    {"id": "1", "label": "Heal before Hornet"}, {"id": "2", "label": "Take the moss path"},
]}
THINKING = "Greenpath is the green area. Hornet is the boss there. I explain the way."


class AskBesideNotes(PluginSettingsFileMixin, library.SmallLibraryAskSetup):
    """One strategy Ask on the real path, polled like the screen (test_bosses_inside_titles.py uses it too)."""

    reply = PROSE + MENU
    steps = STEPS
    thinking = THINKING

    async def asyncSetUp(self) -> None:
        self.start_plugin_with_settings_file()
        self._write_settings(self.settings)
        self.plugin._reset_partial_stream_snapshot(RID)

    async def _ask(self, question: str) -> tuple[list[dict], dict, str]:
        """What each poll showed, the finished result, and everything sent to the AI."""
        polls: list[dict] = []
        sent: list[str] = []

        def speaks(*args: Any, **kw: Any) -> dict[str, Any]:
            sent.append(repr(args) + repr(kw))
            for end in range(3, len(self.reply) + 3, 3):
                kw["on_delta"](self.reply[:end], end >= len(self.reply), reasoning_partial=self.thinking[:end])
                pending = {"status": "pending", "request_id": RID, "started_at": time.time()}
                polls.append(self.plugin._merge_partial_into_background_status(pending))
            prose, menu = extract_strategy_guide_branches(self.reply)
            return {"success": True, "status": 200, "model": "gemma4:e2b-it-qat", "response": prose,
                    "assistant_raw": self.reply, "reasoning_text": self.thinking, "strategy_guide_branches": menu,
                    "strategy_checklist": self.steps}

        service = "backend.ask.ollama_ask_service"
        with (
            patch(f"{service}.list_installed_ollama_tags", return_value=["gemma4:e2b-it-qat"]),
            patch(f"{service}.probe_ollama_http_ok", return_value=True),
            patch(f"{service}.post_ollama_chat", side_effect=speaks),
        ):
            result = await run_game_ai_request(
                self.plugin, question, "127.0.0.1:11434", app_id="367520", app_name="Hollow Knight",
                ask_mode="strategy", token_stream_request_id=RID,
            )
        return polls, result, "".join(sent)

    def _notes_named(self, result: dict) -> dict[str, dict]:
        return {note["name"]: note for note in result["kb_attached_notes"]}


class BossTitledWithAPlace(AskBesideNotes, unittest.IsolatedAsyncioTestCase):
    def setUp(self) -> None:
        with patch.object(library, "_SECTIONS", (*library._SECTIONS, HORNET)):
            super().setUp()

    async def test_asking_about_the_place_keeps_her_covered_from_the_first_letter(self) -> None:
        polls, result, sent = await self._ask("where do I go in Greenpath?")

        self.assertIn("Hornet in Greenpath", sent, "the test needs her note to be found")
        self.assertNotIn("the user named", sent, "the place alone told the AI she was named")
        self.assertGreater(len(polls), 10)
        for poll in polls:
            # The real stream takes the menu out of the text before it gets here (strategy_guide_parse.py).
            answer = str(poll.get("partial_response") or "").split("```bonsai-str")[0]
            self.assertNotIn("Horn", _text_outside_spoiler_fences(answer + "\n```\n"), answer)
            self.assertNotIn("Horn", str(poll.get("reasoning_partial") or ""))
        self.assertIn("[hidden]", str(polls[-1].get("reasoning_partial")))

        finished = str(result["response"])
        self.assertIn("Hornet", finished, "covered, not dropped")
        self.assertNotIn("Hornet", _text_outside_spoiler_fences(finished))
        self.assertIn("Go east through the moss.", _text_outside_spoiler_fences(finished))
        self.assertNotIn("Hornet", str(result["reasoning_text"]))
        self.assertNotIn("Hornet", repr(result["strategy_guide_branches"]))
        self.assertEqual(result["strategy_spoiler_asked_entity"], "")
        note = self._notes_named(result)["Hornet in Greenpath"]
        self.assertIs(note.get("spoiler_protected"), True)
        self.assertEqual(note.get("spoiler_short_name"), "Hornet", "the screen needs the name the answer writes")

    async def test_asking_for_her_by_name_opens_her_and_nobody_else(self) -> None:
        polls, result, _sent = await self._ask("how do I beat Hornet?")

        self.assertIn(PROSE, str(polls[-1].get("partial_response")))
        self.assertNotIn("bonsai-spoiler", str(result["response"]))
        self.assertIn("Hornet", repr(result["strategy_guide_branches"]))
        self.assertEqual(result["strategy_spoiler_asked_entity"], "Hornet")
        notes = self._notes_named(result)
        self.assertNotIn("spoiler_protected", notes["Hornet in Greenpath"])
        for name in ("Soul Master", "Soul Tyrant"):
            if name in notes:
                self.assertIs(notes[name].get("spoiler_protected"), True, name)

    async def test_an_everyday_word_is_not_told_to_the_ai_as_a_name(self) -> None:
        _polls, result, sent = await self._ask("how do I fight better in Greenpath?")

        self.assertEqual(result["strategy_spoiler_asked_entity"], "")
        self.assertNotIn("the user named", sent)
        self.assertNotIn("Hornet", _text_outside_spoiler_fences(str(result["response"])))

    async def test_the_step_list_does_not_name_her_either(self) -> None:
        for question, named in (("where do I go in Greenpath?", False), ("how do I beat Hornet?", True)):
            _polls, result, _sent = await self._ask(question)
            steps = result["strategy_checklist"]
            shown = [steps["title"], *(step["label"] for step in steps["items"])]
            if named:
                self.assertEqual(shown, ["Beat Hornet", "Heal before Hornet", "Take the moss path"])
                self.assertFalse(any("before" in step for step in steps["items"]))
            else:
                self.assertEqual(shown, ["Beat this boss", "Heal before this boss", "Take the moss path"])
                self.assertEqual([step.get("before") for step in steps["items"]], ["Heal before Hornet", None])


if __name__ == "__main__":
    unittest.main()
