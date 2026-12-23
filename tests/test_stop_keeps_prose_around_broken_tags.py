"""Title: Stop keeps the AI's own sentences when a status mark near the start was broken

Purpose: Run a real question with a fake model that writes a broken status mark at the start and then
ordinary sentences, press Stop part way, and read the answer a person is left with: the sentence(s)
the AI had written are kept (shown and saved), and the broken mark, a half-written mark, a half-
written cover and a half-read choice block are never part of it.
Used for: plan 111 (bug G, "the words after a broken status mark are lost when Stop is pressed").
Solves: While an answer is written the plugin cannot yet tell a broken mark from a status still
arriving, so it hides everything from the mark on. After Stop that waiting is over, but only the
hidden-from-the-mark text was kept, so the sentences were lost.
Does not: Test the finished answer (tests/test_answer_keeps_prose_around_broken_tags.py does).

How it works: `run_ask_ollama` runs for real with the model's HTTP reply faked (the same fake as
tests/fake_ollama_stream.py). A wrapper around the real on_delta sets the plugin's own abort flag once
the wanted number of pieces has gone through it, which is what the Stop button does. Then the real
`abort_background_game_ai` writes the stopped state, and the test reads its "response" (the text the
screen is handed) and the saved chat turn.
"""

from __future__ import annotations

import json
import threading
import time
import unittest
from types import SimpleNamespace
from typing import Any
from unittest.mock import patch

from backend_module_stubs import install_fcntl_and_decky_stubs, install_pwd_stub

install_fcntl_and_decky_stubs()
install_pwd_stub()

from fake_ollama_stream import ndjson_response  # noqa: E402
from plugin_settings_file_harness import PluginSettingsFileMixin  # noqa: E402

from backend.ask import ollama_ask_service, ollama_service  # noqa: E402
from backend.ask.stop_keeps_prose import drop_cut_mark_at_end, keep_text_for_stop, text_kept_after_stop  # noqa: E402
from backend.chats import chat_slot_service  # noqa: E402
from backend.chats.chat_memory_service import strip_fenced_blocks  # noqa: E402

RID = 7
PROSE = "Hit the weak point on the head twice, then back off and heal."
F = "`" * 3
_REAL_POST = ollama_service.post_ollama_chat


def _reply(text: str, bits: int):
    pieces = [text[at:at + bits] for at in range(0, len(text), bits)]
    lines = [json.dumps({"message": {"role": "assistant", "content": p}}) for p in pieces]
    lines.append(json.dumps({"message": {"role": "assistant", "content": ""}, "done": True, "done_reason": "stop"}))
    return ndjson_response(lines), len(pieces)


class StopKeepsTheProse(PluginSettingsFileMixin, unittest.IsolatedAsyncioTestCase):
    async def asyncSetUp(self) -> None:
        self.start_plugin_with_settings_file()
        self._write_settings({})
        self.slot_id = chat_slot_service.create_slot(self.settings_dir, first_question="q")["id"]
        self.plugin._background_state = {
            "status": "pending", "request_id": RID, "response": "Thinking...", "started_at": time.time(),
        }
        self.plugin._chat_slot_by_request[RID] = self.slot_id
        self.plugin._reset_partial_stream_snapshot(RID)
        for p in (
            patch.object(type(self.plugin), "_chat_slots_settings_dir", return_value=self.settings_dir),
            patch("backend.ask.ollama_chat_stream.OLLAMA_DELTA_PARSE_INTERVAL_S", 0),
            patch.object(type(self.plugin), "PARTIAL_RESPONSE_FLUSH_INTERVAL_S", 0),
        ):
            p.start()
            self.addCleanup(p.stop)

    async def _answer_then_stop(self, written: str, *, stop_after: int | None = None, bits: int = 9) -> str:
        """Run the question, press Stop once ``stop_after`` pieces have gone through; what the screen is left with."""
        response, count = _reply(written, bits)
        plugin = self.plugin
        sent = {"n": 0}

        def fake_post(*args: Any, **kwargs: Any) -> dict[str, Any]:
            real_on_delta = kwargs["on_delta"]

            def on_delta(*a: Any, **kw: Any) -> None:
                real_on_delta(*a, **kw)
                sent["n"] += 1
                if sent["n"] >= (stop_after or count):
                    plugin._abort_current_ollama_chat.set()

            kwargs["on_delta"] = on_delta
            kwargs["choose_window"] = False
            # The real call opens its own socket (never the patched urlopen) and would reach a real Ollama.
            kwargs["on_connection_opened"] = None
            return _REAL_POST(*args, **kwargs)

        with (
            patch("backend.ask.ollama_ask_service.list_installed_ollama_tags", return_value=["gemma4:e2b-it-qat"]),
            patch("backend.ask.ollama_ask_service.probe_ollama_http_ok", return_value=True),
            patch("backend.media.screenshot_media.prepare_attachment_images", return_value=([], [], [])),
            patch("backend.ask.ollama_ask_service.post_ollama_chat", side_effect=fake_post),
            patch("backend.ask.ollama_service.urllib.request.urlopen", return_value=response),
        ):
            result = await ollama_ask_service.run_ask_ollama(
                plugin, "how do i beat the mantis lords", "127.0.0.1:11434", "", "",
                request_timeout_seconds=30, token_stream_request_id=RID,
            )
        self.assertTrue(result.get("cancelled"), result)
        await plugin.abort_background_game_ai()
        self.assertEqual(plugin._background_state.get("status"), "cancelled")
        saved = chat_slot_service.load_slot(self.settings_dir, self.slot_id)["turns"][-1]["text"]
        shown = str(plugin._background_state.get("response"))
        if "~~~" not in shown:  # the saved chat writes a tilde cover with backticks; both are covered
            self.assertEqual(saved, shown, "the saved chat and the screen must hold the same words")
        return shown

    async def test_stop_after_a_broken_mark_at_the_start_keeps_the_sentences(self) -> None:
        shown = await self._answer_then_stop("<bonsai-status>Checking the mantis lords\n" + PROSE)
        self.assertEqual(shown, PROSE)

    async def test_a_broken_opener_at_the_start_keeps_the_sentences(self) -> None:
        shown = await self._answer_then_stop("<bons you're asking about the mantis lords\n" + PROSE)
        self.assertEqual(shown, PROSE)

    async def test_a_stop_after_the_spys_confession_keeps_no_lie_and_no_mark(self) -> None:
        for start in ("", "<bons asking\n"):
            for end in ("", "\n</bonsai-spy-lies>"):
                self.plugin._reset_partial_stream_snapshot(RID)
                self.plugin._background_state = {**self.plugin._background_state, "status": "pending"}
                shown = await self._answer_then_stop(f"{start}{PROSE}\n<bonsai-spy-lies>\nThe head is armoured{end}")
                self.assertEqual(shown, PROSE)

    async def test_a_stop_in_the_middle_of_a_sentence_keeps_what_was_written(self) -> None:
        shown = await self._answer_then_stop("<bonsai-status>Checking the mantis lords\n" + PROSE, stop_after=8)
        self.assertTrue(shown.startswith("Hit the weak"), shown)
        self.assertNotIn("bons", shown)
        self.assertNotIn("Checking", shown)

    async def test_a_stop_while_the_mark_itself_is_still_being_written_shows_no_mark(self) -> None:
        for after in (1, 2, 3):
            self.plugin._reset_partial_stream_snapshot(RID)
            self.plugin._background_state = {**self.plugin._background_state, "status": "pending"}
            shown = await self._answer_then_stop("<bonsai-status>Checking the mantis lords\n" + PROSE, stop_after=after)
            self.assertNotIn("<", shown, shown)
            self.assertNotIn("bons", shown, shown)

    async def test_a_half_written_cover_after_the_prose_is_still_not_shown(self) -> None:
        text = "<bonsai-status>Checking the mantis lords\n" + PROSE + "\n" + F + "bonsai-spoiler\nThe Hollow Knight is"
        shown = await self._answer_then_stop(text)
        self.assertTrue(shown.startswith(PROSE), shown)
        self.assertNotIn("Hollow Knight is", shown.replace(F + "bonsai-spoiler\nThe Hollow Knight is\n" + F, ""))

    async def test_a_broken_mark_on_the_line_of_a_cover_opener_leaves_the_words_covered(self) -> None:
        # The mark and the opening mark of a cover share a line: only the mark's own words go.
        for fence in (F, "~" * 3):
            written = f"<bonsai-status>Checking the ending{fence}bonsai-spoiler\nThe boss is your father"
            with self.subTest(fence):
                self.plugin._reset_partial_stream_snapshot(RID)
                self.plugin._background_state = {**self.plugin._background_state, "status": "pending"}
                shown = await self._answer_then_stop(written)
                self.assertNotIn("Checking", shown)
                self.assertIn("bonsai-spoiler", shown)
                self.assertNotIn("father", strip_fenced_blocks(shown)[0], shown)

    async def test_a_broken_mark_on_the_line_of_a_choice_block_shows_none_of_the_block(self) -> None:
        # Backticks only: the choice menu is read from backtick blocks alone, with or without a mark.
        shown = await self._answer_then_stop(f'<bonsai-status>Checking the ending{F}bonsai-strategy-branches\n{{"question":"Wh')
        self.assertNotIn("question", shown)
        self.assertNotIn("Checking", shown)

    async def test_a_half_read_choice_block_is_never_shown(self) -> None:
        text = "<bonsai-status>Checking the mantis lords\n" + PROSE + "\n" + F + 'bonsai-strategy-branches\n{"question":"Wh'
        shown = await self._answer_then_stop(text)
        self.assertEqual(shown, PROSE)

    async def test_an_answer_with_no_broken_mark_is_kept_as_before(self) -> None:
        shown = await self._answer_then_stop("<bonsai-status>Checking the mantis lords</bonsai-status>\n" + PROSE)
        self.assertEqual(shown, PROSE)

    async def test_a_bold_mark_cut_in_half_at_the_end_is_not_left_on_the_screen(self) -> None:
        # Seen on the Deck (plan 111, bug U): the kept text of a broken-off answer ended with a line "**".
        self.assertEqual(await self._answer_then_stop(PROSE + "\n\n**"), PROSE)

    async def test_a_bullet_with_a_cut_bold_mark_at_the_end_goes_whole(self) -> None:
        self.assertEqual(await self._answer_then_stop(PROSE + "\n\n- **"), PROSE)

    async def test_an_open_bold_mark_at_the_end_keeps_its_words_and_loses_the_mark(self) -> None:
        self.assertEqual(await self._answer_then_stop("Then use the **Desolate Di"), "Then use the Desolate Di")

    async def test_the_same_cut_mark_is_dropped_after_a_broken_status_mark_too(self) -> None:
        shown = await self._answer_then_stop("<bonsai-status>Checking the mantis lords\n" + PROSE + "\n\n**")
        self.assertEqual(shown, PROSE)

    async def test_a_multiplication_at_the_end_is_left_alone(self) -> None:
        self.assertEqual(await self._answer_then_stop("The damage is 2*3"), "The damage is 2*3")

    async def test_a_whole_list_at_the_end_is_left_alone(self) -> None:
        self.assertEqual(await self._answer_then_stop("Steps:\n1. Dodge\n2. Strike"), "Steps:\n1. Dodge\n2. Strike")

    async def test_a_whole_bold_phrase_at_the_end_is_left_alone(self) -> None:
        self.assertEqual(await self._answer_then_stop("Watch out for **Lost Kin**"), "Watch out for **Lost Kin**")


class TextKeptAfterStop(unittest.TestCase):
    def test_the_words_after_a_broken_mark_are_kept_and_the_mark_and_its_status_words_are_not(self) -> None:
        for mark in ("<bonsai-status>Checking the mantis lords\n", "<bons you're asking\n"):
            self.assertEqual(text_kept_after_stop(mark + PROSE), PROSE, mark)

    def test_a_mark_half_written_at_the_end_and_a_half_read_choice_block_are_cut(self) -> None:
        start = "<bonsai-status>Checking\n" + PROSE
        self.assertEqual(text_kept_after_stop(start + "\n<bons"), PROSE)
        self.assertEqual(text_kept_after_stop(start + "\n<bonsai-status>Ho"), PROSE)
        self.assertEqual(text_kept_after_stop(start + "\n" + F + 'bonsai-strategy-branches\n{"q'), PROSE)

    def test_a_cover_opener_on_the_marks_line_stays_and_only_the_marks_words_go(self) -> None:
        for fence in (F, "~" * 3):
            kept = text_kept_after_stop(f"<bonsai-status>Checking the ending{fence}bonsai-spoiler\nThe boss is your father")
            self.assertEqual(kept, f"{fence}bonsai-spoiler\nThe boss is your father")

    def test_an_answer_with_no_broken_mark_needs_no_help(self) -> None:
        self.assertIsNone(text_kept_after_stop(PROSE))
        self.assertIsNone(text_kept_after_stop("<bonsai-status>Checking</bonsai-status>\n" + PROSE))
        self.assertIsNone(text_kept_after_stop(""))
        self.assertIsNone(text_kept_after_stop(None))


class DropCutMarkAtEnd(unittest.TestCase):
    def test_a_lone_mark_on_the_last_line_goes(self) -> None:
        for mark in ("**", "*", "__", "_", "`", "#", "-", "1.", ">", "- **", "1. **", "## "):
            with self.subTest(mark):
                self.assertEqual(drop_cut_mark_at_end(PROSE + "\n\n" + mark), PROSE)

    def test_an_opener_whose_close_never_came_loses_only_the_mark(self) -> None:
        cases = {
            "then use the **Desolate Di": "then use the Desolate Di",
            "then use the __Desolate Di": "then use the Desolate Di",
            "then use the *Desolate Di": "then use the Desolate Di",
            "then use the _Desolate Di": "then use the Desolate Di",
            "- **Name**: use the **Desol": "- **Name**: use the Desol",
            "then use the **": "then use the",
        }
        for written, wanted in cases.items():
            with self.subTest(written):
                self.assertEqual(drop_cut_mark_at_end(written), wanted)

    def test_whole_things_are_untouched(self) -> None:
        whole = (
            "2*3", "2 * 3 = 6", "a * b", "snake_case_name", "**Lost Kin** and *more*", "- one\n- two", "1. one\n2. two",
            "Version 1.", "* a bullet", "x_1 and y_2", "Hit it.\n" + F + "py\nx = 2 *\n" + F, "Hit it.\n" + F + "py\n**",
            F + "bonsai-spoiler\nThe boss is **\n" + F, "---", "A > B", PROSE,
        )
        for text in whole:
            with self.subTest(text):
                self.assertEqual(drop_cut_mark_at_end(text), text)

    def test_only_the_end_of_the_text_is_read(self) -> None:
        text = "First **open line\n\n" + PROSE
        self.assertEqual(drop_cut_mark_at_end(text), text)

    def test_a_star_or_underscore_that_is_part_of_a_path_or_pattern_is_left_alone(self) -> None:
        for text in ("Delete all *.sav", "compatdata/*/pfx", "/_CommonRedist", "Look in /_CommonRedist"):
            for before in ("", "Run `", "Run `rm "):
                with self.subTest(before + text):
                    self.assertEqual(drop_cut_mark_at_end(before + text), before + text)

    def test_a_number_with_a_dot_is_a_word_unless_it_continues_a_numbered_list(self) -> None:
        self.assertEqual(drop_cut_mark_at_end(PROSE + "\n\n42."), PROSE + "\n\n42.")
        self.assertEqual(drop_cut_mark_at_end("Dodge twice.\n\n3."), "Dodge twice.\n\n3.")
        self.assertEqual(drop_cut_mark_at_end(PROSE + "\n\n1."), PROSE)
        self.assertEqual(drop_cut_mark_at_end("1. Dodge\n2. Strike\n3."), "1. Dodge\n2. Strike")
        self.assertEqual(drop_cut_mark_at_end("1. Dodge\n2. Strike\n\n3."), "1. Dodge\n2. Strike")
        self.assertEqual(drop_cut_mark_at_end("1. Dodge\n2. Strike\n5."), "1. Dodge\n2. Strike\n5.")


class KeepTextForStop(unittest.TestCase):
    def setUp(self) -> None:
        self.plugin = SimpleNamespace(_partial_response_lock=threading.Lock(), _partial_stream_snapshot={"request_id": RID})

    def _keep(self, raw, *, request_id=RID, done=False, cover=lambda text, done: text) -> None:
        keep_text_for_stop(self.plugin, request_id, raw, done, SimpleNamespace(answer=cover), False, False)

    def _kept(self):
        return self.plugin._partial_stream_snapshot["stopped_text"]

    def test_the_kept_text_goes_through_the_live_cover_so_a_protected_name_never_shows(self) -> None:
        self._keep("<bons asking\nThe Hollow Knight is next.", cover=lambda text, done: text.replace("Hollow Knight", "[covered]"))
        self.assertEqual(self._kept(), "The [covered] is next.")

    def test_a_finished_answer_clears_it_and_another_requests_snapshot_is_left_alone(self) -> None:
        self._keep("<bons asking\n" + PROSE)
        self._keep(None, done=True)
        self.assertIsNone(self._kept())
        self._keep("<bons asking\n" + PROSE, request_id=RID + 1)
        self.assertIsNone(self._kept())

    def test_a_flush_with_no_words_changes_nothing(self) -> None:
        self._keep("<bons asking\n" + PROSE)
        self._keep("")
        self.assertEqual(self._kept(), PROSE)


if __name__ == "__main__":
    unittest.main()
