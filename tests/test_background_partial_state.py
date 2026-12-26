"""Unit tests for background Ask partial_response streaming state (main.Plugin)."""

import sys
import types
import unittest

if "fcntl" not in sys.modules:
    _fcntl = types.ModuleType("fcntl")
    _fcntl.LOCK_EX = 2
    _fcntl.LOCK_NB = 4
    _fcntl.LOCK_UN = 8

    def _noop_flock(*_a, **_k):
        return False

    _fcntl.flock = _noop_flock
    sys.modules["fcntl"] = _fcntl

if "decky" not in sys.modules:
    _decky = types.ModuleType("decky")
    _decky.DECKY_PLUGIN_SETTINGS_DIR = "/tmp"
    _decky.logger = types.SimpleNamespace(
        info=lambda *a, **k: None,
        warning=lambda *a, **k: None,
        error=lambda *a, **k: None,
        exception=lambda *a, **k: None,
    )
    sys.modules["decky"] = _decky

from backend.ask.game_ai_request import _publish_kb_attached_notes_live  # noqa: E402
from main import Plugin  # noqa: E402


class BackgroundPartialStateTests(unittest.TestCase):
    def setUp(self) -> None:
        self.plugin = Plugin()

    def test_stale_request_id_ignored(self) -> None:
        self.plugin._reset_partial_stream_snapshot(1)
        self.plugin._update_partial_response(1, "Hello", False)
        self.plugin._update_partial_response(2, "Stale", False)
        with self.plugin._partial_response_lock:
            self.assertEqual(self.plugin._partial_stream_snapshot["partial_response"], "Hello")

    def test_done_clears_streaming_flag(self) -> None:
        self.plugin._reset_partial_stream_snapshot(3)
        self.plugin._update_partial_response(3, "Partial", False)
        self.plugin._update_partial_response(3, "Final", True)
        with self.plugin._partial_response_lock:
            snap = self.plugin._partial_stream_snapshot
            self.assertEqual(snap["partial_response"], "Final")
            self.assertFalse(snap["streaming"])

    def test_streaming_true_while_visible_text_empty(self) -> None:
        self.plugin._reset_partial_stream_snapshot(5)
        self.plugin._update_partial_response(5, "", False)
        with self.plugin._partial_response_lock:
            snap = self.plugin._partial_stream_snapshot
            self.assertTrue(snap["streaming"])
            self.assertIsNone(snap.get("partial_response"))

    def test_partial_response_throttles_rapid_growth(self) -> None:
        self.plugin._reset_partial_stream_snapshot(6)
        self.plugin._update_partial_response(6, "Hello", False)
        self.plugin._update_partial_response(6, "Hello world", False)
        with self.plugin._partial_response_lock:
            snap = self.plugin._partial_stream_snapshot
            self.assertEqual(snap["partial_response"], "Hello")

    def test_partial_response_shrink_bypasses_throttle(self) -> None:
        self.plugin._reset_partial_stream_snapshot(6)
        self.plugin._update_partial_response(6, "A B Continuing…", False)
        self.plugin._update_partial_response(6, "A B", False)
        with self.plugin._partial_response_lock:
            snap = self.plugin._partial_stream_snapshot
            self.assertEqual(snap["partial_response"], "A B")

    def test_merge_partial_into_pending_status(self) -> None:
        self.plugin._background_state = {
            "status": "pending",
            "request_id": 7,
            "response": "Thinking...",
            "started_at": 0.0,
        }
        self.plugin._reset_partial_stream_snapshot(7)
        self.plugin._update_partial_response(7, "Growing reply", False)
        merged = self.plugin._merge_partial_into_background_status(self.plugin._background_state)
        self.assertTrue(merged.get("streaming"))
        self.assertEqual(merged.get("partial_response"), "Growing reply")

    def test_merge_preserves_chat_slot_id_while_streaming(self) -> None:
        """Plan 63 bug 2 ("a chat that is still writing does not look busy from another chat"):
        the slot row's dot reads ``chat_slot_id`` off every poll, not just the terminal one. This
        repo has already been bitten once by a per-turn fact that only reached the screen once an
        answer completed (``kb_attached_notes``, plan 58 phase 1) because it lived only on the
        partial-stream snapshot and nothing copied it across on a pending poll.

        ``chat_slot_id`` does not have that shape: it is set on ``_background_state`` itself at
        accept (main.py:2643, ``pending_background_state(chat_slot_id=...)``), and
        ``_merge_partial_into_background_status`` starts from ``dict(state)`` and only overlays
        partial-only fields — it never touches ``chat_slot_id`` either way. So it should already
        ride every merged poll, pending or terminal, untouched. This locks that in.
        """
        self.plugin._background_state = {
            "status": "pending",
            "request_id": 13,
            "response": "Thinking...",
            "started_at": 0.0,
            "chat_slot_id": "slot-a",
        }
        self.plugin._reset_partial_stream_snapshot(13)
        self.plugin._update_partial_response(13, "Growing reply", False)
        merged = self.plugin._merge_partial_into_background_status(self.plugin._background_state)
        self.assertTrue(merged.get("streaming"))
        self.assertEqual(merged.get("chat_slot_id"), "slot-a")

    def test_thinking_only_delta_without_partial(self) -> None:
        self.plugin._background_state = {
            "status": "pending",
            "request_id": 9,
            "response": "Thinking...",
            "started_at": 0.0,
        }
        self.plugin._reset_partial_stream_snapshot(9)
        self.plugin._update_partial_response(
            9,
            "Should not appear",
            False,
            "Checking Proton log",
            update_partial=False,
        )
        with self.plugin._partial_response_lock:
            snap = self.plugin._partial_stream_snapshot
            self.assertIsNone(snap.get("partial_response"))
            self.assertEqual(snap.get("thinking_summary"), "Checking Proton log")
        merged = self.plugin._merge_partial_into_background_status(self.plugin._background_state)
        self.assertEqual(merged.get("thinking_summary"), "Checking Proton log")
        self.assertIsNone(merged.get("partial_response"))

    def _poll(self, rid: int) -> dict:
        return self.plugin._merge_partial_into_background_status(
            {"status": "pending", "request_id": rid, "response": "Thinking...", "started_at": 1.0}
        )

    def test_no_line_of_the_plugins_own_is_sent_while_a_question_waits(self) -> None:
        """Nothing about the question, from the game or in a character's voice: the screen says what
        the AI is doing from the status's ``wait``."""
        in_character = {"ai_character_enabled": True, "ai_character_random": False,
                        "ai_character_preset_id": "portal_glados"}
        self.plugin._reset_partial_stream_snapshot(11)
        opening, meta = self.plugin._compose_opening_thinking_blurb(
            11, "why crash on launch", app_name="Elden Ring", settings=in_character
        )
        self.assertEqual(opening, "")
        self.assertEqual(meta.resolved_preset_id, "portal_glados")  # the reply's voice is still picked here
        for phase in ("starting", "proton_logs", "tdp_read", "screenshot_prep", "searching_kb",
                      "building_context", "connecting_model", "model_retry", "generating"):
            self.plugin._publish_thinking_phase_key(
                11, phase, app_name="Elden Ring", question="why crash on launch",
                character_enabled=True, character_preset_id="portal_glados",
            )
            self.assertIsNone(self._poll(11)["thinking_summary"], phase)

    def test_the_models_own_status_line_is_passed_on_as_it_is_however_long_it_sits(self) -> None:
        import time as _time

        self.plugin._reset_partial_stream_snapshot(43)
        self.plugin._publish_thinking_phase(43, "Checking your GPU driver")
        with self.plugin._partial_response_lock:
            self.plugin._partial_stream_snapshot["thinking_summary_monotonic"] = _time.monotonic() - 40.0
        self.assertEqual(self._poll(43)["thinking_summary"], "Checking your GPU driver")

    def test_repeated_identical_publishes_do_not_reset_the_stale_clock(self) -> None:
        """A phase that re-publishes the same string must not look newly published.

        Without this every delta re-stamps the clock, and the summing-up line's count would start
        again from nothing.
        """
        import time as _time

        self.plugin._reset_partial_stream_snapshot(41)
        self.plugin._publish_thinking_phase(41, "Model's warming up. Hang in there…")
        with self.plugin._partial_response_lock:
            first = self.plugin._partial_stream_snapshot["thinking_summary_monotonic"]
        self.assertGreater(first, 0.0)

        # Long enough to clear the Windows monotonic clock granularity (~16ms), so a stamp that
        # did move is unambiguous.
        _time.sleep(0.05)
        self.plugin._publish_thinking_phase(41, "Model's warming up. Hang in there…")
        with self.plugin._partial_response_lock:
            self.assertEqual(self.plugin._partial_stream_snapshot["thinking_summary_monotonic"], first)

        _time.sleep(0.05)
        self.plugin._publish_thinking_phase(41, "Writing your answer…")
        with self.plugin._partial_response_lock:
            self.assertGreater(
                self.plugin._partial_stream_snapshot["thinking_summary_monotonic"], first
            )

    def test_summing_up_line_counts_up_and_is_never_escalated(self) -> None:
        """The chat's own summary is a real timer: the line counts up however long it sits."""
        import time as _time

        self.plugin._background_state = {
            "status": "pending",
            "request_id": 60,
            "response": "Thinking...",
            "started_at": _time.time(),
        }
        self.plugin._reset_partial_stream_snapshot(60)
        self.plugin._publish_thinking_phase_key(60, "summing_up")
        with self.plugin._partial_response_lock:
            self.plugin._partial_stream_snapshot["thinking_summary_monotonic"] = (
                _time.monotonic() - 12.4
            )

        merged = self.plugin._merge_partial_into_background_status(self.plugin._background_state)
        self.assertEqual(merged.get("thinking_summary"), "Summing up the chat so far · 12 s")
        self.assertEqual(merged.get("summing_up_seconds"), 12)

        # Well past the escalation thresholds every other phase rotates through by now.
        with self.plugin._partial_response_lock:
            self.plugin._partial_stream_snapshot["thinking_summary_monotonic"] = (
                _time.monotonic() - 30.0
            )
        merged_late = self.plugin._merge_partial_into_background_status(self.plugin._background_state)
        self.assertEqual(merged_late.get("thinking_summary"), "Summing up the chat so far · 30 s")
        self.assertEqual(merged_late.get("summing_up_seconds"), 30)

    def test_summing_up_seconds_is_absent_outside_the_summing_up_phase(self) -> None:
        self.plugin._background_state = {
            "status": "pending",
            "request_id": 61,
            "response": "Thinking...",
            "started_at": 0.0,
        }
        self.plugin._reset_partial_stream_snapshot(61)
        self.plugin._publish_thinking_phase_key(61, "connecting_model")
        merged = self.plugin._merge_partial_into_background_status(self.plugin._background_state)
        self.assertNotIn("summing_up_seconds", merged)

    def test_a_later_phase_clears_the_summing_up_timer_and_reads_normally_again(self) -> None:
        """Once the answer's own phases start, the count goes -- the stored phase key is
        overwritten by the next publish, whatever it is."""
        self.plugin._background_state = {
            "status": "pending",
            "request_id": 62,
            "response": "Thinking...",
            "started_at": 0.0,
        }
        self.plugin._reset_partial_stream_snapshot(62)
        self.plugin._publish_thinking_phase_key(62, "summing_up")
        self.plugin._publish_thinking_phase_key(62, "connecting_model")
        merged = self.plugin._merge_partial_into_background_status(self.plugin._background_state)
        self.assertEqual(merged.get("thinking_summary"), "Thinking…")  # not the count, left standing
        self.assertNotIn("summing_up_seconds", merged)

    def test_merge_omits_partial_when_not_pending(self) -> None:
        self.plugin._background_state = {"status": "completed", "request_id": 7}
        self.plugin._reset_partial_stream_snapshot(7)
        self.plugin._update_partial_response(7, "ignored", False)
        merged = self.plugin._merge_partial_into_background_status(self.plugin._background_state)
        self.assertFalse(merged.get("streaming"))
        self.assertIsNone(merged.get("partial_response"))

    def test_publish_asked_entity_reaches_a_pending_merge(self) -> None:
        """Plan 54 gap 2: the named thing must reach the live poll before completion."""
        self.plugin._background_state = {
            "status": "pending",
            "request_id": 7,
            "response": "Thinking...",
            "started_at": 0.0,
        }
        self.plugin._reset_partial_stream_snapshot(7)
        self.plugin._publish_asked_entity(7, "Wheatley")
        merged = self.plugin._merge_partial_into_background_status(self.plugin._background_state)
        self.assertEqual(merged.get("strategy_spoiler_asked_entity"), "Wheatley")

    def test_publish_asked_entity_for_a_stale_request_id_is_ignored(self) -> None:
        self.plugin._background_state = {
            "status": "pending",
            "request_id": 7,
            "response": "Thinking...",
            "started_at": 0.0,
        }
        self.plugin._reset_partial_stream_snapshot(7)
        self.plugin._publish_asked_entity(8, "Wrong request")
        merged = self.plugin._merge_partial_into_background_status(self.plugin._background_state)
        self.assertNotIn("strategy_spoiler_asked_entity", merged)

    def test_publish_asked_entity_not_grafted_onto_a_completed_state(self) -> None:
        self.plugin._background_state = {"status": "completed", "request_id": 7}
        self.plugin._reset_partial_stream_snapshot(7)
        self.plugin._publish_asked_entity(7, "Wheatley")
        merged = self.plugin._merge_partial_into_background_status(self.plugin._background_state)
        self.assertNotIn("strategy_spoiler_asked_entity", merged)

    def test_publish_spoiler_consent_reaches_a_pending_merge(self) -> None:
        """Plan 81 helper S: the turn's consent must reach the live poll before completion, so
        the streaming bubble can show every hidden block as plain text from its first word."""
        self.plugin._background_state = {
            "status": "pending",
            "request_id": 7,
            "response": "Thinking...",
            "started_at": 0.0,
        }
        self.plugin._reset_partial_stream_snapshot(7)
        merged = self.plugin._merge_partial_into_background_status(self.plugin._background_state)
        self.assertFalse(merged.get("strategy_spoiler_consent_effective"))
        self.plugin._publish_spoiler_consent(7, True)
        merged = self.plugin._merge_partial_into_background_status(self.plugin._background_state)
        self.assertIs(merged.get("strategy_spoiler_consent_effective"), True)

    def test_publish_spoiler_consent_for_a_stale_request_id_is_ignored(self) -> None:
        self.plugin._background_state = {
            "status": "pending",
            "request_id": 7,
            "response": "Thinking...",
            "started_at": 0.0,
        }
        self.plugin._reset_partial_stream_snapshot(7)
        self.plugin._publish_spoiler_consent(8, True)
        merged = self.plugin._merge_partial_into_background_status(self.plugin._background_state)
        self.assertFalse(merged.get("strategy_spoiler_consent_effective"))

    def test_publish_spoiler_consent_not_grafted_onto_a_completed_state(self) -> None:
        self.plugin._background_state = {"status": "completed", "request_id": 7}
        self.plugin._reset_partial_stream_snapshot(7)
        self.plugin._publish_spoiler_consent(7, True)
        merged = self.plugin._merge_partial_into_background_status(self.plugin._background_state)
        self.assertNotIn("strategy_spoiler_consent_effective", merged)

    def test_reasoning_reaches_a_pending_merge_before_any_answer_text(self) -> None:
        """Plan 57: a thinking chunk must reach the poll even while the visible answer is empty.

        This is the same lesson plan 54 needed a fourth commit for -- a field that only lands at
        completion is useless for a live display. Passing "" as the visible text here matches what
        a thinking-only delta actually looks like on the wire before any answer token exists.
        """
        self.plugin._background_state = {
            "status": "pending",
            "request_id": 50,
            "response": "Thinking...",
            "started_at": 0.0,
        }
        self.plugin._reset_partial_stream_snapshot(50)
        self.plugin._update_partial_response(
            50, "", False, reasoning_partial="Let me think about this…", reasoning_seconds=2
        )
        merged = self.plugin._merge_partial_into_background_status(self.plugin._background_state)
        self.assertEqual(merged.get("reasoning_partial"), "Let me think about this…")
        self.assertEqual(merged.get("reasoning_seconds"), 2)
        # The composed-phrase question text is still absent -- only the live thinking arrived.
        self.assertIsNone(merged.get("partial_response"))

    def test_reasoning_seconds_freezes_once_reported_frozen(self) -> None:
        """The caller (ollama_service._publish_partial) works out the freeze; this just proves the
        frozen number survives a later delta unchanged, the way the folded line needs it to.
        """
        self.plugin._background_state = {
            "status": "pending",
            "request_id": 51,
            "response": "Thinking...",
            "started_at": 0.0,
        }
        self.plugin._reset_partial_stream_snapshot(51)
        self.plugin._update_partial_response(
            51, "", False, reasoning_partial="thinking…", reasoning_seconds=3
        )
        self.plugin._update_partial_response(
            51, "Here", False, reasoning_partial="thinking…", reasoning_seconds=3
        )
        merged = self.plugin._merge_partial_into_background_status(self.plugin._background_state)
        self.assertEqual(merged.get("reasoning_seconds"), 3)

    def test_a_composed_phase_publish_does_not_blank_out_real_reasoning(self) -> None:
        """`_publish_thinking_phase` (the "waking up" / "still thinking" phrases) never passes
        reasoning kwargs at all -- it must not stomp reasoning a streaming delta already wrote.
        """
        self.plugin._background_state = {
            "status": "pending",
            "request_id": 52,
            "response": "Thinking...",
            "started_at": 0.0,
        }
        self.plugin._reset_partial_stream_snapshot(52)
        self.plugin._update_partial_response(
            52, "", False, reasoning_partial="Considering the boss's attacks…", reasoning_seconds=1
        )
        self.plugin._publish_thinking_phase(52, "Still thinking…")
        with self.plugin._partial_response_lock:
            snap = self.plugin._partial_stream_snapshot
            self.assertEqual(snap.get("reasoning_partial"), "Considering the boss's attacks…")
            self.assertEqual(snap.get("reasoning_seconds"), 1)

    def test_reasoning_is_null_on_a_fresh_snapshot(self) -> None:
        """Thinking Off, or a model that cannot think: nothing to show, not an empty string."""
        self.plugin._background_state = {
            "status": "pending",
            "request_id": 53,
            "response": "Thinking...",
            "started_at": 0.0,
        }
        self.plugin._reset_partial_stream_snapshot(53)
        self.plugin._update_partial_response(53, "An ordinary answer", False)
        merged = self.plugin._merge_partial_into_background_status(self.plugin._background_state)
        self.assertIsNone(merged.get("reasoning_partial"))
        self.assertIsNone(merged.get("reasoning_seconds"))

    def test_kb_attached_notes_reaches_a_pending_merge(self) -> None:
        """Plan 58 phase 1: the "From the notes" block's own material must reach the live poll
        before the reply finishes -- the same lesson plan 54 needed a fourth commit for, proven
        above for the named-thing gap. `_publish_kb_attached_notes_live` is game_ai_request.py's
        own write into this same snapshot; this is the one line in `_merge_partial_into_
        background_status` that was missing to carry it out again."""
        self.plugin._background_state = {
            "status": "pending",
            "request_id": 7,
            "response": "Thinking...",
            "started_at": 0.0,
        }
        self.plugin._reset_partial_stream_snapshot(7)
        note = {"name": "Broken Vessel", "card": "The infected husk shaped like you."}
        _publish_kb_attached_notes_live(self.plugin, 7, [note])
        merged = self.plugin._merge_partial_into_background_status(self.plugin._background_state)
        self.assertEqual(merged.get("kb_attached_notes"), [note])

    def test_kb_attached_notes_for_a_stale_request_id_is_ignored(self) -> None:
        self.plugin._background_state = {
            "status": "pending",
            "request_id": 7,
            "response": "Thinking...",
            "started_at": 0.0,
        }
        self.plugin._reset_partial_stream_snapshot(7)
        _publish_kb_attached_notes_live(self.plugin, 8, [{"name": "Wrong request"}])
        merged = self.plugin._merge_partial_into_background_status(self.plugin._background_state)
        self.assertEqual(merged.get("kb_attached_notes"), [])

    def test_kb_attached_notes_not_grafted_onto_a_completed_state(self) -> None:
        self.plugin._background_state = {"status": "completed", "request_id": 7}
        self.plugin._reset_partial_stream_snapshot(7)
        _publish_kb_attached_notes_live(self.plugin, 7, [{"name": "Broken Vessel"}])
        merged = self.plugin._merge_partial_into_background_status(self.plugin._background_state)
        # Not "pending", so the merge's else-branch runs and never touches this key -- whatever
        # the completed state already carried survives untouched (here, nothing at all).
        self.assertNotIn("kb_attached_notes", merged)

    def test_kb_attached_notes_defaults_to_empty_list_on_a_fresh_snapshot(self) -> None:
        self.plugin._background_state = {
            "status": "pending",
            "request_id": 53,
            "response": "Thinking...",
            "started_at": 0.0,
        }
        self.plugin._reset_partial_stream_snapshot(53)
        merged = self.plugin._merge_partial_into_background_status(self.plugin._background_state)
        self.assertEqual(merged.get("kb_attached_notes"), [])

    def test_publish_asked_entity_empty_leaves_the_key_absent(self) -> None:
        self.plugin._background_state = {
            "status": "pending",
            "request_id": 7,
            "response": "Thinking...",
            "started_at": 0.0,
        }
        self.plugin._reset_partial_stream_snapshot(7)
        self.plugin._publish_asked_entity(7, "")
        merged = self.plugin._merge_partial_into_background_status(self.plugin._background_state)
        self.assertNotIn("strategy_spoiler_asked_entity", merged)


if __name__ == "__main__":
    unittest.main()
