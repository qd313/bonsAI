"""One recording of the whole question function, so a change inside it can be checked.

``run_game_ai_request`` is cut into named steps. A cut like that must change nothing a person
can notice, so this test runs 30 varied questions through the whole function with a stand-in AI and
compares four things with a saved recording (tests/fixtures/game_ai_request_recording.json):

1. the result the screen gets back;
2. the record saved for "Show details" (what the plugin was asked to persist);
3. everything handed to the AI: the question text, the notes and log excerpts in front of it, every
   keyword argument, and what the live poll could already read at that moment;
4. the log lines and the plugin calls, in one list, in the order they happened.

The result also carries a trimmed copy of the saved record. The recording leaves that copy out; a
separate test checks that it equals the saved record, trimmed the way the function trims it.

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

from backend.answer.transparency_service import transparency_snapshot_for_chat_slot  # noqa: E402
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

_LOG_LEVELS = ("info", "warning", "error", "exception", "debug")

_CHAT = {"id": "chat-77", "turns": [{"role": "user", "text": "earlier question"}], "summary": ""}
_OTHER_CHAT = {"id": "chat-88", "turns": [{"role": "user", "text": "earlier question"}], "summary": ""}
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
    {"name": "ending_question_cover_with_power_suggestion", "question": "How does Hollow Knight end?", "app_id": _HK_APP_ID,
     "app_name": _HK_APP_NAME, "ask_mode": "strategy",
     # The words name the power limit: a short game answer without such a word gets no suggestion.
     "reply": "The Knight faces the Radiance and seals the infection away. The power limit can stay low.\n"
     + _TDP_REPLY.split("\n", 1)[1]},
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
        # The character picked for the question travels with it. The recording leaves it out: it was picked
        # before the call, and tests/test_one_character_per_question.py covers that it arrives.
        handed = {k: v for k, v in kwargs.items() if k != "roleplay_meta"}
        self.ai_calls.append({"args": _plain(args), "kwargs": _plain(handed), "live_snapshot_at_the_call": live})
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
            # The slash after a label is always a forward one, so Windows and Linux save the same text.
            value = value.replace(folder + "\\", label + "/").replace(folder, label)
        value = re.sub(r"\b\d+(?:\.\d+)?\s?ms\b", "<time>", value)
        return value
    return value


class _Capture:
    """Log lines and plugin calls of one question, in the order they happened."""

    def __init__(self):
        self.events: list = []

    def log(self, level):
        def write(msg, *args, **kwargs):
            try:
                text = str(msg) % args if args else str(msg)
            except (TypeError, ValueError):
                text = f"{msg} {args}"
            self.events.append(f"log.{level}: {text}")

        return write


def _record_case(case: dict, library: Path, workdir: Path) -> tuple[dict, list]:
    """Run every question of ``case``: what each did, plus its result's own copy next to the saved record."""
    kb_followup_memory.forget()
    home = workdir / "home"
    settings_dir = workdir / "settings"
    hwmon = workdir / "hwmon"
    for folder in (home, settings_dir, hwmon):
        shutil.rmtree(folder, ignore_errors=True)
        folder.mkdir(parents=True)
    if case.get("log_file"):
        (home / f"steam-{_DRG_APP_ID}.log").write_bytes(case["log_file"].encode("utf-8"))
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
    copies: list = []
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
        try:
            result = asyncio.run(
                run_game_ai_request(
                    plugin, turn["question"], ADDRESS, turn.get("app_id", ""), turn.get("app_name", ""),
                    roleplay_meta=meta, **kwargs,
                )
            )
        finally:
            for each in reversed(patches):
                each.stop()
        # The result carries a trimmed copy of the saved record. It is checked against the record in
        # ``test_the_results_own_copy_matches_the_saved_record`` and left out of the saved result.
        own_copy = _plain(result).pop("transparency", None)
        copies.append((case["name"], own_copy, plugin.persisted))
        recorded.append(
            _normalise(
                {
                    "question": turn["question"],
                    "result": {k: v for k, v in _plain(result).items() if k != "transparency"},
                    "saved_for_show_details": plugin.persisted,
                    "handed_to_the_ai": plugin.ai_calls,
                    "log_and_plugin_calls_in_order": _plain(capture.events),
                },
                scrubs,
            )
        )
    kb_followup_memory.forget()
    return {"case": case["name"], "turns": recorded}, copies


class GameAiRequestRecordingTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.workdir = Path(tempfile.mkdtemp(prefix="p112-ck-"))
        cls.library = cls.workdir / "library"
        cls.library.mkdir()
        _build_library(cls.library)
        cls.recorded = []
        cls.copies: list = []
        for case in CASES:
            one, copies = _record_case(case, cls.library, cls.workdir)
            cls.recorded.append(one)
            cls.copies += copies
        if os.environ.get("BONSAI_RECORD_GAME_AI_REQUEST") == "1":
            # Raw bytes with plain line ends, so Windows and Linux save the same file.
            RECORDING.write_bytes((json.dumps(cls.recorded, indent=1, ensure_ascii=False) + "\n").encode("utf-8"))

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
                        "log_and_plugin_calls_in_order",
                    ):
                        self.assertEqual(
                            json.dumps(a[part], indent=1, ensure_ascii=False),
                            json.dumps(b[part], indent=1, ensure_ascii=False),
                            f"turn {index}: {part} changed",
                        )

    def test_the_results_own_copy_matches_the_saved_record(self):
        # The result carries a trimmed copy of the record saved for "Show details". The recording keeps
        # only the record, so here the result's copy must equal what trimming the record gives.
        for name, own_copy, persisted in self.copies:
            with self.subTest(case=name):
                self.assertEqual(len(persisted), 1)
                record = persisted[0]
                expected = transparency_snapshot_for_chat_slot(record)
                if "kb_attached_notes" in record:
                    expected["kb_attached_notes"] = record["kb_attached_notes"]
                self.assertEqual(own_copy, expected)

    def test_a_bare_follow_up_in_another_chat_does_not_get_this_chats_subject(self):
        # The remembered subject and previous turn are kept per chat. A follow-up in chat B that comes
        # right after a question in chat A must not pick up chat A's question; the same follow-up in
        # chat A does. (The recording cannot show this: it never has two chats at once.)
        follow_up = {"question": "what about the second phase", "reply": "It charges, so keep moving."}
        case = {
            "name": "two_chats", "app_id": _DRG_APP_ID, "app_name": _DRG_APP_NAME, "ask_mode": "strategy",
            "chat": _CHAT, "turns": [
                {"question": "How do I beat the Glyphid Dreadnought boss in Deep Rock Galactic Survivor?",
                 "reply": _DRG_REPLY},
                {**follow_up, "chat": _OTHER_CHAT},
                follow_up,
            ],
        }
        turns = _record_case(case, self.library, self.workdir)[0]["turns"]
        in_other_chat = turns[1]["handed_to_the_ai"][0]["args"][0]
        in_same_chat = turns[2]["handed_to_the_ai"][0]["args"][0]
        self.assertNotIn("Glyphid Dreadnought", in_other_chat)
        self.assertNotIn("FOLLOW-UP CONTEXT", in_other_chat)
        self.assertIn("Glyphid Dreadnought", in_same_chat)

    def test_the_questions_run_twice_the_same(self):
        again = [_record_case(case, self.library, self.workdir)[0] for case in CASES[:6]]
        self.assertEqual(json.dumps(again), json.dumps(self.recorded[:6]))


if __name__ == "__main__":
    unittest.main()
