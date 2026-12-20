"""Plan 112 helper C-K: one recording of the whole question function, kept before it is split.

``run_game_ai_request`` is being cut into named steps. A cut like that must change nothing a person
can notice, so this test runs 29 varied questions through the whole function with a stand-in AI and
compares four things with a saved recording (tests/fixtures/game_ai_request_recording.json):

1. the result the screen gets back;
2. the record saved for "Show details" (what the plugin was asked to persist);
3. everything handed to the AI: the question text, the notes and log excerpts in front of it, every
   keyword argument, and what the live poll could already read at that moment;
4. the log lines and the plugin calls, in one list, in the order they happened. A second list beside
   it holds the calls to the helper functions the question function leans on, in order.

The questions cover each ask mode, with and without a game, notes found and not found, a picture,
bare follow-ups, an ending cover, risky advice, a failed answer, an error in the middle, power
questions, log excerpts and every early return. The library is a real small one on disk; only the
AI, the Deck's power file and the Steam log folder are stood in for.

To save a new recording (only when what a person sees is meant to change): run this file with the
environment variable BONSAI_RECORD_GAME_AI_REQUEST=1 and read the diff of the JSON file.
"""

import asyncio
import dataclasses
import enum
import json
import os
import re
import shutil
import sys
import tempfile
import threading
import types
import unittest
from pathlib import Path
from unittest.mock import patch

from backend_module_stubs import install_fcntl_and_decky_stubs, install_pwd_stub

install_fcntl_and_decky_stubs()
install_pwd_stub()

import decky  # noqa: E402

from backend.ask.game_ai_request import run_game_ai_request  # noqa: E402
from backend.knowledge import kb_followup_memory  # noqa: E402
from backend.knowledge.knowledge_base_cards import close_connection  # noqa: E402
from backend.knowledge.knowledge_base_schema import CORPUS_DB_FILENAME  # noqa: E402
from backend.characters.ai_character_service import SPY_PRESET_ID  # noqa: E402
from backend.characters.spy_confession_service import SPY_LIES_TAG_CLOSE, SPY_LIES_TAG_OPEN  # noqa: E402
from test_game_ai_request_story_game_named import (  # noqa: E402
    _DRG_APP_ID,
    _DRG_APP_NAME,
    _DRG_REPLY,
    _HK_APP_ID,
    _HK_APP_NAME,
    _HK_QUESTION,
    _HK_REPLY,
    _branches_from,
    _build_library,
)

RECORDING = Path(__file__).resolve().parent / "fixtures" / "game_ai_request_recording.json"
ADDRESS = "127.0.0.1:11434"

# The helper functions the question function leans on, as "<file>.<function>". Their calls, in order,
# are the second list of the recording. A name that no question ever reaches fails the last test, so
# a typo here cannot quietly watch nothing.
TRACKED_CALLS = frozenset(
    {
        "capabilities.capability_enabled",
        "ai_character_service.build_roleplay_system_suffix_meta",
        "ai_character_service.spy_lying_mode_active",
        "destructive_advice_guard.check_destructive_advice",
        "destructive_advice_guard.append_destructive_advice_notice",
        "chat_turn_recorder.save_chat_subject",
        "chat_own_game_title.text_resolved_title_for_turn",
        "user_note_offer.note_offer_for_question",
        "user_notes_for_ask.notes_for_ask",
        "kb_followup_memory.seed",
        "kb_followup_memory.snapshot",
        "kb_followup_memory.forget",
        "kb_followup_memory.recall",
        "kb_followup_memory.augment_search_words",
        "kb_followup_memory.send_prev_qa_enabled",
        "kb_followup_memory.recall_previous_turn",
        "kb_followup_memory.build_previous_turn_context_block",
        "kb_followup_memory.drop_runnerup_notes_enabled",
        "kb_followup_memory.drop_runner_up_notes",
        "kb_followup_memory.is_courtesy_or_junk_phrase",
        "kb_followup_memory.held_back_carries_on",
        "kb_followup_memory.record_turn",
        "kb_followup_memory.remember_previous_turn_if_eligible",
        "ollama_keep_alive_rule.note_game_running",
        "ollama_game_unload.let_go_after_ask_anyway",
        "input_sanitizer_service.apply_input_sanitizer_lane",
        "kb_notes_footers.append_kb_notes_footers",
        "kb_notes_turn_flags.prompt_turn_flags",
        "kb_notes_turn_flags.notes_for_the_ai",
        "reply_followup_blocks.build_reply_followup_context_block",
        "strategy_entity_extraction.extract_strategy_asked_entity",
        "strategy_entity_extraction.kb_card_names",
        "strategy_entity_extraction.kb_text_covers_asked_entity",
        "strategy_spoiler_policy.user_consents_strategy_spoilers",
        "ask_topic_instructions.user_wants_power_or_performance_topic",
        "ask_topic_instructions.question_matches_troubleshooting_log_context",
        "ask_topic_instructions.user_asks_ollama_bonsai_host_or_latency",
        "proton_troubleshooting_logs.collect_proton_troubleshooting_logs",
        "picture_guess.add_picture_guess_words",
        "kb_turn_transparency.record_kb_turn_facts",
        "response_verify.cover_named_spoilers",
        "response_verify.cover_thinking_text",
        "branch_menu_example_guard.drop_branch_menu_copying_the_worked_example",
        "response_verify.verify_ollama_response",
        "spy_confession_service.parse_spy_lies_tag",
        "strategy_guide_parse.is_strategy_followup_question",
        "strategy_spoiler_policy.neutralize_protected_names_in_branch_menu",
        "strategy_spoiler_policy.resolve_turn_spoiler_protected_names",
        "knowledge_base_chips.kb_coverage_to_transparency",
        "knowledge_base_cards.lookup_game_genres",
        "knowledge_base_game_match.resolve_title_from_question",
        "knowledge_base_service.retrieve_knowledge_context",
        "knowledge_base_service.should_retrieve_knowledge",
        "knowledge_base_chips.stack_context_blocks",
        "knowledge_base_chips.summarize_kb_coverage",
        "kb_attached_notes._parse_kb_attached_notes",
        "kb_attached_notes._publish_kb_attached_notes_live",
        "kb_attached_notes.kb_choice_log_line",
        "kb_attached_notes.mark_spoiler_protected_notes",
        "screenshot_listing.lookup_screenshot_vdf_metadata",
        "ending_question_cover.cover_whole_answer",
        "ending_question_cover.ending_cover_applies",
        "spoiler_risk_service.build_spoiler_risk_signals",
        "spoiler_title_profiles.apply_spoiler_tier",
        "spoiler_title_profiles.questions_the_answer_above_answered",
        "spoiler_title_profiles.resolve_turn_title_spoiler_profile",
        "spoiler_title_profiles.set_aside_running_game_for_named_story_game",
        "auto_mode_chip.auto_pick_for_request",
        "transparency_service.build_capability_denied_snapshot",
        "transparency_service.build_error_route_snapshot",
        "transparency_service.build_knowledge_base_transparency",
        "transparency_service.build_ollama_route_snapshot",
        "transparency_service.build_proton_log_transparency",
        "transparency_service.build_sanitizer_block_snapshot",
        "transparency_service.build_sanitizer_command_snapshot",
        "transparency_service.transparency_snapshot_for_chat_slot",
        "tdp_service.read_current_tdp_watts",
        "tdp_intent.is_current_tdp_read_intent",
        "tdp_intent.parse_tdp_recommendation",
        "tdp_intent.strip_tdp_recommendation_block",
    }
)
_TRACKED_NAMES = frozenset(entry.split(".", 1)[1] for entry in TRACKED_CALLS)

_LOG_LEVELS = ("info", "warning", "error", "exception", "debug")

_CHAT = {"id": "chat-77", "turns": [{"role": "user", "text": "earlier question"}], "summary": ""}
_RISKY_REPLY = "Just delete your compatdata folder and relaunch the game."
_TDP_REPLY = (
    "For this game a lower power limit saves battery and keeps it cool.\n"
    '{"tdp_watts": 9, "gpu_clock_mhz": 1000}'
)
_CRASH_LOG = "wine: Unhandled page fault on read access to 0x0 at address 0x7b00\nerr:module:import_dll Library X.dll not found\n"

# One entry per question. ``turns`` runs several questions in a row on one chat (the later ones are
# follow-ups: the first one's remembered subject must reach them).
CASES = [
    {"name": "speed_no_game_plain", "question": "how do I make my battery last longer when I travel"},
    {"name": "speed_game_boss_question", "question": "How do I beat the Glyphid Dreadnought?", "app_id": _DRG_APP_ID,
     "app_name": _DRG_APP_NAME, "reply": _DRG_REPLY},
    {"name": "strategy_notes_found", "question": "How do I beat the Glyphid Dreadnought boss in Deep Rock Galactic Survivor?",
     "app_id": _DRG_APP_ID, "app_name": _DRG_APP_NAME, "ask_mode": "strategy", "reply": _DRG_REPLY, "token_stream_request_id": 5,
     "strategy_checklist_state": {"step": 2}},
    {"name": "strategy_made_up_boss", "question": "How do I defeat the boss named Grimthak in this game",
     "app_id": _DRG_APP_ID, "app_name": _DRG_APP_NAME, "ask_mode": "strategy", "reply": "I have no notes on that."},
    {"name": "strategy_no_notes_horse", "question": "How do I tame a horse in Deep Rock Galactic Survivor?",
     "app_id": _DRG_APP_ID, "app_name": _DRG_APP_NAME, "ask_mode": "strategy", "reply": "I have no notes on that."},
    {"name": "expert_story_game_protected_names", "question": _HK_QUESTION, "app_id": _HK_APP_ID, "app_name": _HK_APP_NAME,
     "ask_mode": "expert", "reply": _HK_REPLY,
     "ai_extra": {"reasoning_text": "The Soul Master is the boss they mean.", "reasoning_seconds": 1.5, "reasoning_tokens": 12}},
    {"name": "strategy_story_game_with_consent", "question": _HK_QUESTION, "app_id": _HK_APP_ID, "app_name": _HK_APP_NAME,
     "ask_mode": "strategy", "reply": _HK_REPLY, "spoiler_consent": True},
    {"name": "strategy_nothing_running_names_game", "question": _HK_QUESTION, "ask_mode": "strategy", "reply": _HK_REPLY},
    {"name": "strategy_other_game_running_names_story_game", "question": _HK_QUESTION, "app_id": _DRG_APP_ID,
     "app_name": _DRG_APP_NAME, "ask_mode": "strategy", "reply": _HK_REPLY},
    {"name": "ending_question_cover", "question": "How does Hollow Knight end?", "app_id": _HK_APP_ID,
     "app_name": _HK_APP_NAME, "ask_mode": "strategy",
     "reply": "The Knight faces the Radiance and seals the infection away.\n\nWhich ending are you after?"},
    {"name": "bare_follow_up_after_a_strategy_turn", "chat": _CHAT, "turns": [
        {"question": "How do I beat the Glyphid Dreadnought boss in Deep Rock Galactic Survivor?", "reply": _DRG_REPLY},
        {"question": "what about the second phase", "reply": "In the second phase it charges, so keep moving."},
        {"question": "[Strategy follow-up] I'm at: the second phase", "reply": "Circle left and shoot its back."},
    ], "app_id": _DRG_APP_ID, "app_name": _DRG_APP_NAME, "ask_mode": "strategy"},
    {"name": "bare_follow_up_dropping_the_runner_up_notes", "chat": _CHAT, "drop_runner_up_notes_switch": True, "turns": [
        {"question": "How do I beat the Glyphid Dreadnought boss in Deep Rock Galactic Survivor?", "reply": _DRG_REPLY},
        {"question": "what about the second phase", "reply": "In the second phase it charges, so keep moving."},
    ], "app_id": _DRG_APP_ID, "app_name": _DRG_APP_NAME, "ask_mode": "strategy"},
    {"name": "reply_followup_chip", "question": "That was too long", "app_id": _DRG_APP_ID, "app_name": _DRG_APP_NAME,
     "ask_mode": "strategy", "reply": "Short version: shoot its back.", "question_for_display": "Make it shorter",
     "reply_followup": {"chip_id": "too_long", "parent_question": "How do I beat the Glyphid Dreadnought?",
                        "parent_answer": _DRG_REPLY, "preferred_model": "stand-in-small"}},
    {"name": "picture_with_permission", "question": "what is this boss?", "app_id": _DRG_APP_ID, "app_name": _DRG_APP_NAME,
     "ask_mode": "strategy", "reply": _DRG_REPLY, "attachments": [{"path": "/home/deck/shot.png"}, "not-a-dict"],
     "capabilities": {"media_library_access": True}},
    {"name": "picture_without_permission", "question": "what is this?", "app_id": _DRG_APP_ID, "app_name": _DRG_APP_NAME,
     "attachments": [{"path": "/home/deck/shot.png"}]},
    {"name": "troubleshooting_with_log_excerpt", "question": "why does the game crash on startup with a black screen on proton",
     "app_id": _DRG_APP_ID, "app_name": _DRG_APP_NAME, "reply": "The log shows a missing DLL.",
     "capabilities": {"steam_logs_read": True}, "log_file": _CRASH_LOG},
    {"name": "troubleshooting_log_permission_off", "question": "why does the game crash on startup with a black screen on proton",
     "app_id": _DRG_APP_ID, "app_name": _DRG_APP_NAME, "reply": "Try another Proton version."},
    {"name": "power_question_with_suggestion", "question": "what TDP should I use for better battery life in this game",
     "app_id": _DRG_APP_ID, "app_name": _DRG_APP_NAME, "reply": _TDP_REPLY, "power_file": "15000000"},
    {"name": "read_current_power_question", "question": "what is my current TDP", "app_id": _DRG_APP_ID,
     "app_name": _DRG_APP_NAME, "reply": "It is set to 15 watts.", "power_file": "15000000"},
    {"name": "power_question_pyro_easter_egg", "question": "what TDP should I use for better battery life in this game",
     "app_id": _DRG_APP_ID, "app_name": _DRG_APP_NAME, "reply": _TDP_REPLY, "ai_extra": {"pyro_asshole_mode": True}},
    {"name": "risky_advice_reply", "question": "my game will not start, what do I do", "app_id": _DRG_APP_ID,
     "app_name": _DRG_APP_NAME, "ask_mode": "strategy", "reply": _RISKY_REPLY},
    {"name": "failed_answer", "question": "How do I beat the Glyphid Dreadnought?", "app_id": _DRG_APP_ID,
     "app_name": _DRG_APP_NAME, "ask_mode": "strategy", "ai_success": False, "reply": "Ollama did not answer: " + "timeout " * 30,
     "ai_extra": {"low_memory": {"needed": 1}, "rest_missing": "later part"}},
    {"name": "error_in_the_middle", "question": "I'm doing a Steel Soul run, how do I beat the mantis lords",
     "app_id": _HK_APP_ID, "app_name": _HK_APP_NAME, "ask_mode": "strategy", "ai_raises": True},
    {"name": "thank_you_turn", "question": "thank you very much", "app_id": _DRG_APP_ID, "app_name": _DRG_APP_NAME,
     "ask_mode": "strategy", "reply": "You're welcome.", "chat": _CHAT},
    {"name": "library_switched_off", "question": "How do I beat the Glyphid Dreadnought?", "app_id": _DRG_APP_ID,
     "app_name": _DRG_APP_NAME, "ask_mode": "strategy", "reply": _DRG_REPLY, "settings": {"use_local_knowledge_base": False},
     "chat": _CHAT},
    {"name": "spy_voice_with_a_lies_tag", "question": "How do I beat the Glyphid Dreadnought?", "app_id": _DRG_APP_ID,
     "app_name": _DRG_APP_NAME, "ask_mode": "strategy", "reply": "Shoot the back. " + SPY_LIES_TAG_OPEN + "the back is armoured" + SPY_LIES_TAG_CLOSE,
     "roleplay_preset": SPY_PRESET_ID,
     "settings": {"ai_character_enabled": True, "ai_character_accent_intensity": "unleashed", "spoiler_tier": "hide_more"}},
    {"name": "keyword_command_early_return", "question": "/sanitizer off", "app_id": _DRG_APP_ID, "app_name": _DRG_APP_NAME,
     "keyword_result": {"success": True, "response": "Sanitizer is now off.", "extra": 7}},
    {"name": "blocked_question_early_return", "question": "   ", "app_id": _DRG_APP_ID, "app_name": _DRG_APP_NAME},
    {"name": "settings_fail_to_load", "question": "how do I jump?", "load_error": True},
]
_CASE_NAMES = [case["name"] for case in CASES]


def _plain(value):
    """``value`` as plain, ordered data that can be written to JSON and compared."""
    if isinstance(value, enum.Enum):
        return f"{type(value).__name__}.{value.name}"
    if dataclasses.is_dataclass(value) and not isinstance(value, type):
        return {f.name: _plain(getattr(value, f.name)) for f in dataclasses.fields(value)}
    if isinstance(value, dict):
        return {str(k): _plain(v) for k, v in value.items()}
    if isinstance(value, (list, tuple)):
        return [_plain(v) for v in value]
    if isinstance(value, (set, frozenset)):
        return sorted((_plain(v) for v in value), key=repr)
    if value is None or isinstance(value, (bool, int, float, str)):
        return value
    text = repr(value)
    assert " at 0x" not in text, f"an object with an address cannot be recorded: {text}"
    return text


class _Plugin:
    """A plugin stand-in with the pieces the question function reaches, writing every touch to ``events``."""

    DEFAULT_REQUEST_TIMEOUT_SECONDS = 45

    def __init__(self, turn: dict, settings: dict, events: list, settings_dir: str):
        self._turn = turn
        self._settings = settings
        self._events = events
        self._settings_dir = settings_dir
        self.persisted: list = []
        self.ai_calls: list = []
        self._partial_response_lock = threading.Lock()
        self._partial_stream_snapshot = {"request_id": 77}
        self._chat_slots_store_lock = asyncio.Lock()

    async def load_settings(self):
        self._events.append("plugin.load_settings")
        if self._turn.get("load_error"):
            raise RuntimeError("settings stand-in broke")
        return self._settings

    async def _try_handle_sanitizer_keyword_command(self, question, app_id):
        self._events.append("plugin._try_handle_sanitizer_keyword_command")
        return self._turn.get("keyword_result")

    def _active_request_id(self):
        return 77

    def chat_for_request(self, request_id):
        self._events.append(f"plugin.chat_for_request {request_id}")
        return self._turn.get("chat") or {}

    def _chat_slots_settings_dir(self):
        return self._settings_dir

    def _publish_thinking_phase_key(self, request_id, key, **kwargs):
        self._events.append(["plugin._publish_thinking_phase_key", request_id, key, _plain(kwargs)])

    def _publish_asked_entity(self, request_id, entity):
        self._events.append(["plugin._publish_asked_entity", request_id, entity])

    async def _persist_input_transparency(self, payload):
        self._events.append("plugin._persist_input_transparency")
        self.persisted.append(_plain(payload))

    async def ask_ollama(self, *args, **kwargs):
        self._events.append("plugin.ask_ollama")
        with self._partial_response_lock:
            live = _plain(self._partial_stream_snapshot)
        self.ai_calls.append({"args": _plain(args), "kwargs": _plain(kwargs), "live_snapshot_at_the_call": live})
        if self._turn.get("ai_raises"):
            raise RuntimeError("the AI stand-in broke")
        reply = self._turn.get("reply", "A plain reply.")
        result = {
            "success": self._turn.get("ai_success", True),
            "response": reply,
            "model": "stand-in-model",
            "strategy_guide_branches": _branches_from(reply),
        }
        result.update(self._turn.get("ai_extra", {}))
        return result


def _normalise(value, scrubs):
    """``value`` with times, folders and machine-specific paths taken out, so two runs compare equal."""
    if isinstance(value, dict):
        out = {}
        for key, item in value.items():
            if re.search(r"elapsed|timing|_ms$|duration", key):
                out[key] = "<time>"
            else:
                out[key] = _normalise(item, scrubs)
        return out
    if isinstance(value, list):
        return [_normalise(item, scrubs) for item in value]
    if isinstance(value, str):
        for folder, label in scrubs:
            value = value.replace(folder, label)
        value = re.sub(r"\b\d+(?:\.\d+)?\s?ms\b", "<time>", value)
        return value
    return value


class _Capture:
    """Log lines, plugin calls and tracked function calls of one question, in the order they happened."""

    def __init__(self):
        self.events: list = []
        self.calls: list[str] = []

    def log(self, level):
        def write(msg, *args, **kwargs):
            try:
                text = str(msg) % args if args else str(msg)
            except (TypeError, ValueError):
                text = f"{msg} {args}"
            self.events.append(f"log.{level}: {text}")

        return write

    def profile(self, frame, event, _arg):
        if event != "call":
            return
        code = frame.f_code
        if code.co_name in _TRACKED_NAMES:
            key = f"{Path(code.co_filename).stem}.{code.co_name}"
            if key in TRACKED_CALLS:
                self.calls.append(key)


def _runs_of(calls: list[str]) -> list[str]:
    """The same calls with a run of one name written once as ``name x3``."""
    out: list[str] = []
    for name in calls:
        if out and (out[-1] == name or out[-1].startswith(name + " x")):
            count = int(out[-1].rsplit(" x", 1)[1]) + 1 if " x" in out[-1] else 2
            out[-1] = f"{name} x{count}"
        else:
            out.append(name)
    return out


def _record_case(case: dict, library: Path, workdir: Path) -> tuple[dict, set]:
    """Run every question of ``case`` and return what each did, plus the tracked names it reached."""
    kb_followup_memory.forget()
    home = workdir / "home"
    settings_dir = workdir / "settings"
    hwmon = workdir / "hwmon"
    for folder in (home, settings_dir, hwmon):
        shutil.rmtree(folder, ignore_errors=True)
        folder.mkdir(parents=True)
    if case.get("log_file"):
        (home / f"steam-{_DRG_APP_ID}.log").write_text(case["log_file"], encoding="utf-8")
    if case.get("power_file"):
        (hwmon / "power1_cap").write_text(case["power_file"], encoding="utf-8")
    scrubs = [
        (str(library), "<library>"), (library.as_posix(), "<library>"),
        (str(home), "<home>"), (home.as_posix(), "<home>"),
        (str(settings_dir), "<settings>"), (settings_dir.as_posix(), "<settings>"),
        (str(hwmon), "<hwmon>"), (hwmon.as_posix(), "<hwmon>"),
    ]
    base_turn = {k: v for k, v in case.items() if k != "turns"}
    turns = [{**base_turn, **turn} for turn in case.get("turns", [{}])]
    seen: set = set()
    recorded = []
    for turn in turns:
        settings = {
            "latency_timeouts_custom_enabled": False,
            "input_sanitizer_user_disabled": False,
            "capabilities": dict(turn.get("capabilities", {})),
            "use_local_knowledge_base": True,
            "rag_corpus_path": str(library),
            "rag_hybrid_retrieval_enabled": False,
            **turn.get("settings", {}),
        }
        capture = _Capture()
        plugin = _Plugin(turn, settings, capture.events, str(settings_dir))
        meta = (
            types.SimpleNamespace(resolved_preset_id=turn["roleplay_preset"]) if turn.get("roleplay_preset") else None
        )
        kwargs = {
            key: turn[key]
            for key in (
                "attachments", "ask_mode", "spoiler_consent", "token_stream_request_id", "strategy_checklist_state",
                "reply_followup", "question_for_display",
            )
            if key in turn
        }
        patches = [
            patch("time.time", return_value=1000.0),
            patch.object(sys, "platform", "linux"),
            patch.dict(os.environ, {"HOME": str(home), "USERPROFILE": str(home)}),
            patch("backend.power.tdp_service.find_amdgpu_hwmon", return_value=str(hwmon) if turn.get("power_file") else None),
        ]
        if turn.get("drop_runner_up_notes_switch"):
            patches.append(patch.object(kb_followup_memory, "drop_runnerup_notes_enabled", lambda: True))
        patches += [patch.object(decky.logger, level, capture.log(level), create=True) for level in _LOG_LEVELS]
        for each in patches:
            each.start()
        sys.setprofile(capture.profile)
        threading.setprofile(capture.profile)
        try:
            result = asyncio.run(
                run_game_ai_request(
                    plugin, turn["question"], ADDRESS, turn.get("app_id", ""), turn.get("app_name", ""),
                    roleplay_meta=meta, **kwargs,
                )
            )
        finally:
            sys.setprofile(None)
            threading.setprofile(None)
            for each in reversed(patches):
                each.stop()
        seen.update(name for name in capture.calls)
        recorded.append(
            _normalise(
                {
                    "question": turn["question"],
                    "result": _plain(result),
                    "saved_for_show_details": plugin.persisted,
                    "handed_to_the_ai": plugin.ai_calls,
                    "log_and_plugin_calls_in_order": _plain(capture.events),
                    "helper_calls_in_order": _runs_of(capture.calls),
                },
                scrubs,
            )
        )
    kb_followup_memory.forget()
    return {"case": case["name"], "turns": recorded}, seen


class GameAiRequestRecordingTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.workdir = Path(tempfile.mkdtemp(prefix="p112-ck-"))
        cls.library = cls.workdir / "library"
        cls.library.mkdir()
        _build_library(cls.library)
        cls.recorded = []
        cls.seen: set = set()
        for case in CASES:
            one, seen = _record_case(case, cls.library, cls.workdir)
            cls.recorded.append(one)
            cls.seen |= seen
        if os.environ.get("BONSAI_RECORD_GAME_AI_REQUEST") == "1":
            RECORDING.write_text(json.dumps(cls.recorded, indent=1, ensure_ascii=False) + "\n", encoding="utf-8")

    @classmethod
    def tearDownClass(cls):
        kb_followup_memory.forget()
        close_connection(str(cls.library / CORPUS_DB_FILENAME))
        shutil.rmtree(cls.workdir, ignore_errors=True)

    def test_there_are_at_least_twelve_varied_questions(self):
        self.assertGreaterEqual(len(CASES), 12)
        self.assertEqual(len(_CASE_NAMES), len(set(_CASE_NAMES)))

    def test_the_recording_on_disk_covers_every_question(self):
        saved = json.loads(RECORDING.read_text(encoding="utf-8"))
        self.assertEqual([entry["case"] for entry in saved], _CASE_NAMES)

    def test_every_question_gives_the_recorded_result_save_ai_text_and_log(self):
        saved = json.loads(RECORDING.read_text(encoding="utf-8"))
        for now, then in zip(self.recorded, saved):
            with self.subTest(case=then["case"]):
                self.assertEqual(len(now["turns"]), len(then["turns"]))
                for index, (a, b) in enumerate(zip(now["turns"], then["turns"])):
                    for part in (
                        "result", "saved_for_show_details", "handed_to_the_ai",
                        "log_and_plugin_calls_in_order", "helper_calls_in_order",
                    ):
                        self.assertEqual(
                            json.dumps(a[part], indent=1, ensure_ascii=False),
                            json.dumps(b[part], indent=1, ensure_ascii=False),
                            f"turn {index}: {part} changed",
                        )

    def test_every_watched_helper_is_reached_by_some_question(self):
        # The early returns and the failure paths never reach most helpers; a name must be reached by
        # at least one of the other questions, or it watches nothing.
        self.assertEqual(sorted(TRACKED_CALLS - self.seen), [])

    def test_the_questions_run_twice_the_same(self):
        again = [_record_case(case, self.library, self.workdir)[0] for case in CASES[:6]]
        self.assertEqual(json.dumps(again), json.dumps(self.recorded[:6]))


if __name__ == "__main__":
    unittest.main()
