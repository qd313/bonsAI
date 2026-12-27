"""Unit tests for chat_sum_up_job.py -- the Session tab's own *Sum up this chat* button.

Orchestration only: whether the job accepts, refuses or does nothing, what it leaves in the
chat file and the background status, and that Stop leaves no trace. What the summary call
itself does with a real model is chat_summary_service.py's own job and already covered by
tests/test_chat_summary_service.py, so ``write_chat_summary`` is faked here with a controlled
``SummaryOutcome`` rather than a real (or fake-network) model call.
"""

import asyncio
import tempfile
import unittest
from unittest.mock import patch

from backend_module_stubs import install_fcntl_and_decky_stubs

install_fcntl_and_decky_stubs()

from backend.chats.chat_slot_service import (  # noqa: E402
    append_turn,
    create_slot,
    load_slot,
)
from backend.chats.chat_summary_service import (  # noqa: E402
    SummaryOutcome,
    reset_last_memory_allowance,
)
from fake_ollama_stream import one_line_reply  # noqa: E402
from main import Plugin  # noqa: E402

_FIXED_MODEL_AND_WINDOW = ("test-model", 16384, "http://127.0.0.1:11434/api/chat")


def _seed_chat(settings_dir: str, *, turns: int, label: str = "chat", opening: tuple = ()) -> str:
    """A chat with ``turns`` question/answer pairs, long enough that a real ``plan_summary``
    call (the default memory allowance, since no real Ask has planned one this session) says
    it has outgrown its room once ``turns`` is large."""
    slot = create_slot(settings_dir, label=label)
    sid = slot["id"]
    for role, text in opening:  # turns the chat starts with, before the numbered ones
        append_turn(settings_dir, sid, role=role, text=text)
    for i in range(turns):
        append_turn(settings_dir, sid, role="user", text=f"question number {i}")
        append_turn(settings_dir, sid, role="assistant", text=f"answer number {i} " * 20)
    return sid


def _slow_write_returning(gate: asyncio.Event, outcome: SummaryOutcome):
    """A ``write_chat_summary`` stand-in that signals ``gate`` the moment it starts, then sits
    past any test's own patience -- for a test that needs to catch the job mid-flight, either to
    find it busy from outside or to Stop it, before letting it finish with ``outcome``."""

    async def _write(*_a, **_k):
        gate.set()
        await asyncio.sleep(5)
        return outcome

    return _write


class ChatSlotJobTestCase(unittest.IsolatedAsyncioTestCase):
    """Shared setup for a test that needs a real Plugin talking to a real (temp-dir) chat-slot
    store -- reused by tests/test_chat_can_sum_up.py's own RPC-level tests rather than copied,
    since both need exactly this: a fresh settings dir, a Plugin pointed at it, and a clean slate
    for chat_summary_service's per-model allowance memory."""

    async def asyncSetUp(self) -> None:
        reset_last_memory_allowance()
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.tmp = tmp.name
        patcher = patch.object(Plugin, "_chat_slots_settings_dir", return_value=self.tmp)
        patcher.start()
        self.addCleanup(patcher.stop)
        self.plugin = Plugin()


class ChatSumUpJobTests(ChatSlotJobTestCase):
    def _patched(self, *, write_chat_summary=None):
        """Every patch every test in this class needs: a settings load that never touches
        disk, and a fixed model/window so no test needs a real Ollama connection."""
        patches = [
            patch.object(Plugin, "load_settings", return_value={}),
            patch(
                "backend.chats.chat_sum_up_job._pick_model_and_window",
                return_value=_FIXED_MODEL_AND_WINDOW,
            ),
        ]
        if write_chat_summary is not None:
            patches.append(
                patch("backend.chats.chat_sum_up_job.write_chat_summary", write_chat_summary)
            )
        for p in patches:
            p.start()
            self.addCleanup(p.stop)

    async def test_the_job_talks_to_the_same_ai_server_an_ask_would(self) -> None:
        # The screen sends its saved AI address with the chat id, as every Ask sends PcIp; a
        # summary for a Deck set up to use a PC's server must not go to the Deck's own.
        # The writing is stood in, as everywhere in this file: the job runs on after the press is answered.
        written = SummaryOutcome(status="written", summary={"text": "notes"}, seconds=1.0, error="")

        async def write(*_a, **_k):
            return written

        self._patched(write_chat_summary=write)
        seen: list[str] = []

        def _pick(settings, pc_ip=""):
            seen.append(pc_ip)
            return _FIXED_MODEL_AND_WINDOW

        with patch("backend.chats.chat_sum_up_job._pick_model_and_window", side_effect=_pick):
            await self.plugin.sum_up_chat_slot("missing-chat", "192.168.1.20")
            self.assertEqual(seen, [])  # an unknown chat is refused before any server is asked
            chat_id = _seed_chat(self.tmp, turns=60)
            await self.plugin.sum_up_chat_slot(chat_id, "192.168.1.20")
            await self.plugin._background_task
        self.assertEqual(seen, ["192.168.1.20"])

    async def test_a_panel_saved_on_auto_runs_the_job_as_speed_never_auto(self) -> None:
        """Plan 110b: "auto" is a saved choice, not a way of answering. The button has no question
        for Auto to read, so its "summing up" line is worded as for Speed, the default."""
        seen: list[str] = []
        real_publish = Plugin._publish_thinking_phase_key

        def _spy(plugin, request_id, phase, **kwargs):
            seen.append(str(kwargs.get("ask_mode")))
            return real_publish(plugin, request_id, phase, **kwargs)

        self._patched(write_chat_summary=_slow_write_returning(asyncio.Event(), SummaryOutcome(
            status="failed", summary=None, seconds=0.0, error="")))
        sid = _seed_chat(self.tmp, turns=60)
        with patch.object(Plugin, "load_settings", return_value={"ask_mode": "auto"}), \
                patch.object(Plugin, "_publish_thinking_phase_key", _spy):
            ack = await self.plugin.sum_up_chat_slot(sid)
        self.assertTrue(ack.get("accepted"))
        await self.plugin.abort_background_game_ai()
        self.assertEqual(seen, ["speed"])

    async def test_blank_slot_id_is_invalid(self) -> None:
        self._patched()
        result = await self.plugin.sum_up_chat_slot("")
        self.assertEqual(result, {"accepted": False, "status": "invalid"})

    async def test_unknown_slot_id_is_invalid(self) -> None:
        self._patched()
        result = await self.plugin.sum_up_chat_slot("does-not-exist")
        self.assertEqual(result, {"accepted": False, "status": "invalid"})

    async def test_nothing_to_do_on_a_short_chat(self) -> None:
        self._patched()
        sid = _seed_chat(self.tmp, turns=1)
        result = await self.plugin.sum_up_chat_slot(sid)
        self.assertEqual(result, {"accepted": False, "status": "nothing_to_do"})

    async def test_busy_while_an_ask_is_pending(self) -> None:
        self._patched()
        sid = _seed_chat(self.tmp, turns=60)
        gate = asyncio.Event()

        async def _slow_execute(*_a, **_k):
            gate.set()
            await asyncio.sleep(5)
            return {"success": True, "response": "done"}

        with patch.object(Plugin, "_execute_game_ai_request", side_effect=_slow_execute):
            with patch.object(Plugin, "_compose_opening_thinking_blurb", return_value=("Thinking…", None)):
                ack = await self.plugin.start_background_game_ai(
                    {"question": "how do I beat this boss", "PcIp": "127.0.0.1:11434"}
                )
                self.assertEqual(ack.get("status"), "pending")
                await asyncio.wait_for(gate.wait(), timeout=20)

                result = await self.plugin.sum_up_chat_slot(sid)
                self.assertEqual(result.get("status"), "busy")
                self.assertFalse(result.get("accepted"))

                self.plugin._background_task.cancel()
                try:
                    await self.plugin._background_task
                except asyncio.CancelledError:
                    pass

    async def test_an_ask_is_refused_as_busy_while_a_sum_up_is_pending(self) -> None:
        gate = asyncio.Event()
        outcome = SummaryOutcome(status="written", summary={"text": "notes"}, seconds=1.0, error="")
        self._patched(write_chat_summary=_slow_write_returning(gate, outcome))
        sid = _seed_chat(self.tmp, turns=60)

        ack = await self.plugin.sum_up_chat_slot(sid)
        self.assertEqual(ack.get("status"), "pending")
        await asyncio.wait_for(gate.wait(), timeout=20)

        with patch.object(Plugin, "_compose_opening_thinking_blurb", return_value=("Thinking…", None)):
            busy = await self.plugin.start_background_game_ai(
                {"question": "and what about that", "PcIp": "127.0.0.1:11434"}
            )
        self.assertEqual(busy.get("status"), "busy")

        self.plugin._background_task.cancel()
        try:
            await self.plugin._background_task
        except asyncio.CancelledError:
            pass

    async def test_a_written_summary_lands_in_the_chat_file_with_kind_sum_up_and_no_new_turn(
        self,
    ) -> None:
        summary = {
            "text": "The player is exploring the ruins.",
            "covers_through_turn_id": "does-not-matter-here",
            "turns_covered": 60,
            "oldest_turns_unread": 0,
            "hidden_notes_left_out": 0,
            "written_at": "2026-09-25T00:00:00Z",
            "seconds": 4.2,
            "model": "test-model",
        }

        async def _write(*_a, **_k):
            return SummaryOutcome(status="written", summary=summary, seconds=4.2, error="")

        self._patched(write_chat_summary=_write)
        sid = _seed_chat(self.tmp, turns=60)
        before = load_slot(self.tmp, sid)
        turn_count_before = len(before["turns"])

        ack = await self.plugin.sum_up_chat_slot(sid)
        self.assertTrue(ack.get("accepted"))
        self.assertEqual(ack.get("status"), "pending")
        await self.plugin._background_task

        self.assertEqual(self.plugin._background_state.get("status"), "completed")
        self.assertEqual(self.plugin._background_state.get("kind"), "sum_up")
        self.assertEqual(self.plugin._background_state.get("chat_slot_id"), sid)

        after = load_slot(self.tmp, sid)
        self.assertEqual(after["summary"]["text"], summary["text"])
        self.assertEqual(len(after["turns"]), turn_count_before, "the button must save no turn")

    async def test_the_button_saves_the_spoiler_chance_the_summary_call_gave(self) -> None:
        rating = {"level": "high", "reasons": ["ending_in_the_open"]}
        summary = {
            "text": "The player asked how the story ends.",
            "covers_through_turn_id": "x",
            "spoiler_chance": rating,
        }

        async def _write(*_a, **_k):
            return SummaryOutcome(status="written", summary=summary, seconds=1.0, error="")

        self._patched(write_chat_summary=_write)
        sid = _seed_chat(self.tmp, turns=60)

        await self.plugin.sum_up_chat_slot(sid)
        await self.plugin._background_task

        self.assertEqual(load_slot(self.tmp, sid)["summary"]["spoiler_chance"], rating)

    @patch("backend.ask.ollama_chat_stream.open_reporting_socket")
    async def test_the_button_path_rates_a_real_summary_call_and_saves_it(self, mock_socket) -> None:
        # The real summary writer, a faked model reply: the same ``write_chat_summary`` an Ask
        # uses rates the summary, and the button's save keeps the rating.
        mock_socket.return_value = one_line_reply("Notes about the story.")
        self._patched()
        opening = (
            ("user", "How does the story end?"),
            ("assistant", "The hero gives up the crown. " * 20),
        )
        sid = _seed_chat(self.tmp, turns=60, opening=opening)

        ack = await self.plugin.sum_up_chat_slot(sid)
        self.assertTrue(ack.get("accepted"))
        await self.plugin._background_task

        self.assertEqual(self.plugin._background_state.get("status"), "completed")
        self.assertEqual(
            load_slot(self.tmp, sid)["summary"]["spoiler_chance"],
            {"level": "high", "reasons": ["ending_in_the_open"]},
        )

    async def test_a_failed_call_finishes_failed_with_the_plain_line(self) -> None:
        async def _write(*_a, **_k):
            return SummaryOutcome(status="failed", summary=None, seconds=0.4, error="boom")

        self._patched(write_chat_summary=_write)
        sid = _seed_chat(self.tmp, turns=60)

        ack = await self.plugin.sum_up_chat_slot(sid)
        await self.plugin._background_task

        self.assertEqual(self.plugin._background_state.get("status"), "failed")
        self.assertEqual(
            self.plugin._background_state.get("response"), "Couldn't sum up the chat this time."
        )
        self.assertEqual(self.plugin._background_state.get("error"), "boom")
        after = load_slot(self.tmp, sid)
        self.assertIsNone(after["summary"])

    async def test_the_error_of_a_failed_job_is_the_real_one_without_the_plain_words(self) -> None:
        said = "No answer arrived. The AI stopped with an error.\n\nHTTP 500: model runner died"
        timed_out = SummaryOutcome(
            status="timed_out", summary=None, seconds=90.0, error="Summary timed out.", detail="90 s ran out"
        )
        answered = SummaryOutcome(status="failed", summary=None, seconds=0.4, error=said, detail="server error")
        for outcome, shown in ((answered, "HTTP 500: model runner died"), (timed_out, "90 s ran out")):

            async def _write(*_a, _outcome=outcome, **_k):
                return _outcome

            self._patched(write_chat_summary=_write)
            await self.plugin.sum_up_chat_slot(_seed_chat(self.tmp, turns=60))
            await self.plugin._background_task

            self.assertEqual(self.plugin._background_state.get("error"), shown)

    async def test_stop_mid_job_leaves_no_summary_and_no_turn(self) -> None:
        gate = asyncio.Event()
        outcome = SummaryOutcome(
            status="written", summary={"text": "should never be saved"}, seconds=1.0, error=""
        )
        self._patched(write_chat_summary=_slow_write_returning(gate, outcome))
        sid = _seed_chat(self.tmp, turns=60)
        before = load_slot(self.tmp, sid)
        turn_count_before = len(before["turns"])

        ack = await self.plugin.sum_up_chat_slot(sid)
        self.assertTrue(ack.get("accepted"))
        await asyncio.wait_for(gate.wait(), timeout=20)

        task = self.plugin._background_task
        await self.plugin.abort_background_game_ai()

        self.assertEqual(self.plugin._background_state.get("status"), "cancelled")
        self.assertEqual(self.plugin._background_state.get("kind"), "sum_up")

        try:
            await task
        except asyncio.CancelledError:
            pass

        after = load_slot(self.tmp, sid)
        self.assertIsNone(after["summary"])
        self.assertEqual(len(after["turns"]), turn_count_before)


if __name__ == "__main__":
    unittest.main()
