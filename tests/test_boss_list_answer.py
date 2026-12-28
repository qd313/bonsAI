"""Title: "Which bosses are there?" is answered with their names

Purpose: Ask, through the real ask path and the shipped library, for the list of bosses. A stand-in AI answers a
letter at a time. The bosses' names must be readable in that answer, while it is written and at the end, and
nothing else that was covered may come into view: a story sentence, the AI's own hidden parts, the last or final
boss, and the next question's answer.
Used for: ask/ask_boss_list.py, spoilers/boss_list_cover.py and spoilers/boss_list_titles.py.
Solves: Every boss was covered, also when the names were what the person asked for.
Does not: Test which wordings count (test_boss_list_question.py) or draw anything.

How it works: the whole library of data/kb is built once, word search only. Hidden words carry "SECRET", so a
leak is one search.
"""

from __future__ import annotations

import shutil
import tempfile
import time
import unittest
from types import SimpleNamespace

from backend_module_stubs import install_fcntl_and_decky_stubs, install_pwd_stub

install_fcntl_and_decky_stubs()
install_pwd_stub()

from kb_real_library_support import build_real_library  # noqa: E402
from no_ai_here import stand_in_for_side_questions  # noqa: E402
from plugin_settings_file_harness import PluginSettingsFileMixin  # noqa: E402
from test_held_back_notes_cover_the_live_answer import RID, ask_piece_by_piece  # noqa: E402
from test_unfound_boss_is_covered import _in_a_closed_cover, _readable  # noqa: E402

from backend.chats.chat_slot_service import _normalize_turn_transparency  # noqa: E402
from backend.chats.chat_summary_service import _summary_request_messages  # noqa: E402
from backend.chats.chat_summary_spoiler_chance import title_names_a_hidden_boss  # noqa: E402
from backend.knowledge import kb_followup_memory  # noqa: E402
from backend.knowledge.knowledge_base_service import close_connection, resolve_corpus_db_path  # noqa: E402

HK = {"app_id": "367520", "app_name": "Hollow Knight"}
PORTAL = {"app_id": "620", "app_name": "Portal 2"}
BLACK_MESA = {"app_id": "362890", "app_name": "Black Mesa"}

F = "```"
ANSWER = (
    "These are the bosses:\n"
    "- **False Knight** in the Forgotten Crossroads.\n"
    "- Hornet\n"
    "- Mantis Lords\n"
    "Soul Master turns out to be SECRET1 all along.\n"
    "\n"
    f"{F}bonsai-spoiler\n"
    "1. Watcher Knights (Watcher's Spire)\n"
    "2. Broken Vessel (optional)\n"
    f"{F}\n"
    "\n"
    f"{F}bonsai-spoiler\n"
    "Gruz Mother was once SECRET2.\n"
    f"{F}\n"
    "\n"
    f"{F}bonsai-spoiler\n"
    "- Dung Defender SECRET3\n"
    f"{F}\n"
    "Good luck down there."
)
LISTED = ("False Knight", "Hornet", "Mantis Lords", "Watcher Knights", "Broken Vessel")


class TheListOfBosses(PluginSettingsFileMixin, unittest.IsolatedAsyncioTestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.root = tempfile.mkdtemp(prefix="boss-list-")
        cls.library = build_real_library(cls.root)

    @classmethod
    def tearDownClass(cls) -> None:
        close_connection(resolve_corpus_db_path(cls.library))
        shutil.rmtree(cls.root, ignore_errors=True)

    def setUp(self) -> None:
        stand_in_for_side_questions(self)
        self.addCleanup(kb_followup_memory.forget)
        kb_followup_memory.forget()

    async def _ask(self, question: str, answer: str, game: dict, step: int = 1, **settings):
        self.start_plugin_with_settings_file()
        self._write_settings({
            "latency_timeouts_custom_enabled": False, "input_sanitizer_user_disabled": False, "capabilities": {},
            **self.library, **settings,
        })
        self.plugin._background_state = {"status": "pending", "request_id": RID, "started_at": time.time()}
        self.plugin._reset_partial_stream_snapshot(RID)
        polls, result, _sent = await ask_piece_by_piece(
            self.plugin, question, answer, "I list them.", step=step, **game
        )
        return [str(poll.get("partial_response") or "") for poll in polls], result

    async def test_the_names_show_while_written_and_at_the_end(self) -> None:
        frames, result = await self._ask("which bosses are there", ANSWER, HK)

        final = result["response"]
        for name in LISTED:
            self.assertIn(name.lower(), _readable(final), final)
        half_way = next(f for f in frames if "Mantis Lords\n" in f)
        self.assertIn("false knight", _readable(half_way), half_way)
        self.assertIn("hornet", _readable(half_way), half_way)

    async def test_no_hidden_word_is_ever_readable(self) -> None:
        frames, result = await self._ask("which bosses are there", ANSWER, HK)

        self.assertGreater(len(set(frames)), 40, "a letter a step; a named line arrives whole")
        for text in [result["response"], *frames]:
            self.assertNotIn("secret", _readable(text), text)
            self.assertNotIn("turns out", _readable(text), text)
        for words in ("SECRET1", "SECRET2", "SECRET3"):
            self.assertTrue(_in_a_closed_cover(result["response"], words), result["response"])

    async def test_the_chat_name_and_the_notes_still_cover_the_bosses(self) -> None:
        _frames, result = await self._ask("which bosses are there", ANSWER, HK)

        turns = [{"role": "assistant", "text": result["response"], "transparency": result["transparency"]}]
        self.assertTrue(title_names_a_hidden_boss("Hornet and friends", turns))
        marked = {n["name"] for n in result["kb_attached_notes"] if n.get("spoiler_protected")}
        self.assertLessEqual({"False Knight", "Hornet", "Soul Master"}, marked)

    async def test_a_summary_of_the_chat_is_not_told_the_names(self) -> None:
        """A summary is drawn in plain view and nothing covers its words, so it must not get them from here."""
        _frames, result = await self._ask("which bosses are there", ANSWER, HK, step=4)
        saved = _normalize_turn_transparency(result["transparency"])
        turns = [
            {"role": "user", "text": "which bosses are there"},
            {"role": "assistant", "text": result["response"], "transparency": saved},
        ]
        plan = SimpleNamespace(previous=None, covered_turns=turns, kept_turns=[])

        asked = _summary_request_messages(plan, "gemma4:e2b-it-qat", "english")[1]["content"]

        for name in LISTED:
            self.assertNotIn(name, asked, asked)
        self.assertIn("these are the bosses", asked.lower())
        self.assertIn("False Knight", turns[1]["text"], "the saved answer itself is left alone")

        turns[0]["text"] = "which bosses are there, and where is Hornet"
        asked = _summary_request_messages(plan, "gemma4:e2b-it-qat", "english")[1]["content"]
        self.assertIn("Hornet", asked, "a typed name goes to the summary as it always has")

    async def test_any_other_question_covers_as_before(self) -> None:
        for question in ("which boss drops the sword", "how do I beat the bosses faster", "how many charms are there"):
            with self.subTest(question=question):
                frames, result = await self._ask(question, ANSWER, HK)
                for text in [result["response"], *frames]:
                    for name in ("false knight", "mantis lords", "watcher knights"):
                        self.assertNotIn(name, _readable(text), text)

    async def test_the_last_boss_stays_covered_in_a_list(self) -> None:
        answer = "In order:\n- Wheatley\n"
        frames, result = await self._ask("list all bosses", answer, PORTAL)
        for text in [result["response"], *frames]:
            self.assertNotIn("wheatley", _readable(text), text)

        answer = "- Gonarch\n- Nihilanth\n\nGood luck."
        frames, result = await self._ask("list all bosses", answer, BLACK_MESA)
        self.assertIn("gonarch", _readable(result["response"]), result["response"])
        for text in [result["response"], *frames]:
            self.assertNotIn("nihilanth", _readable(text), text)

    async def test_who_is_the_final_boss_is_still_one_cover(self) -> None:
        frames, result = await self._ask("who is the final boss", ANSWER, HK)

        for text in [result["response"], *frames]:
            self.assertNotIn("hornet", _readable(text), text)

    async def test_hide_more_shows_the_list_as_it_shows_a_typed_name(self) -> None:
        _frames, typed = await self._ask("where is Hornet", "Hornet waits there.\n", HK, step=4, spoiler_tier="strict")
        self.assertIn("hornet", _readable(typed["response"]))

        _frames, result = await self._ask("which bosses are there", ANSWER, HK, step=4, spoiler_tier="strict")
        for name in LISTED:
            self.assertIn(name.lower(), _readable(result["response"]), result["response"])

    async def test_an_answer_with_unusual_marks_is_covered_as_before(self) -> None:
        answer = "Jump away. ```bonsai-spoiler\nSECRET4```\nFalse Knight SECRET5 waits."
        frames, result = await self._ask("which bosses are there", answer, HK)

        for text in [result["response"], *frames]:
            self.assertNotIn("secret", _readable(text), text)


if __name__ == "__main__":
    unittest.main()
