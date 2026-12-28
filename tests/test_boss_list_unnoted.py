"""Title: Last and secret bosses that have no note stay covered in a list of bosses

Purpose: The library has no note on many final, secret and surprise bosses, so nothing covered their names. In the
answer to "which bosses are there" they are covered, by the names an AI would use, and nowhere else.
Used for: spoilers/boss_list_unnoted.py, on the real ask path with the shipped library and a stand-in AI.
Solves: A list named Ganon, The Radiance, GLaDOS or "Hades, your father" in plain view.
Does not: Test the noted bosses (test_boss_list_answer.py).
"""

from __future__ import annotations

import shutil
import sqlite3
import tempfile
import time
import unittest

from backend_module_stubs import install_fcntl_and_decky_stubs, install_pwd_stub

install_fcntl_and_decky_stubs()
install_pwd_stub()

from kb_real_library_support import build_real_library  # noqa: E402
from no_ai_here import stand_in_for_side_questions  # noqa: E402
from plugin_settings_file_harness import PluginSettingsFileMixin  # noqa: E402
from test_held_back_notes_cover_the_live_answer import RID, ask_piece_by_piece  # noqa: E402
from test_unfound_boss_is_covered import _readable  # noqa: E402

from backend.answer.response_verify import cover_named_spoilers  # noqa: E402
from backend.knowledge import kb_followup_memory  # noqa: E402
from backend.knowledge.knowledge_base_service import close_connection, resolve_corpus_db_path  # noqa: E402
from backend.spoilers.boss_list_cover import BossList, TurnNames  # noqa: E402
from backend.spoilers.boss_list_unnoted import UNNOTED, set_aside  # noqa: E402
from backend.spoilers.ending_question_cover import speaks_of_an_ending  # noqa: E402
from backend.spoilers.unfound_boss_names import UnfoundBossName  # noqa: E402
from backend.spoilers.spoiler_title_profiles import title_profile_is_low_narrative  # noqa: E402

HADES = {"app_id": "1145360", "app_name": "Hades"}
HK = {"app_id": "367520", "app_name": "Hollow Knight"}
ZELDA = {"app_id": "", "app_name": "The Legend of Zelda: Ocarina of Time"}
NOTELESS = {"app_id": "22380", "app_name": "Fallout: New Vegas"}


class AnUnnotedLastBossStaysCovered(PluginSettingsFileMixin, unittest.IsolatedAsyncioTestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.root = tempfile.mkdtemp(prefix="unnoted-")
        cls.library = build_real_library(cls.root)

    @classmethod
    def tearDownClass(cls) -> None:
        close_connection(resolve_corpus_db_path(cls.library))
        shutil.rmtree(cls.root, ignore_errors=True)

    def setUp(self) -> None:
        stand_in_for_side_questions(self)
        self.addCleanup(kb_followup_memory.forget)
        kb_followup_memory.forget()

    async def _ask(self, question: str, answer: str, game: dict, mode_step: int = 1, **ask):
        self.start_plugin_with_settings_file()
        self._write_settings({
            "latency_timeouts_custom_enabled": False, "input_sanitizer_user_disabled": False, "capabilities": {},
            **self.library,
        })
        self.plugin._background_state = {"status": "pending", "request_id": RID, "started_at": time.time()}
        self.plugin._reset_partial_stream_snapshot(RID)
        polls, result, _sent = await ask_piece_by_piece(
            self.plugin, question, answer, "I list them.", step=mode_step, **game, **ask
        )
        return [str(poll.get("partial_response") or "") for poll in polls], result

    async def _never_readable(self, question: str, answer: str, game: dict, *names: str) -> str:
        frames, result = await self._ask(question, answer, game)
        for text in [result["response"], *frames]:
            for name in names:
                self.assertNotIn(name.lower(), _readable(text), text)
        return result["response"]

    async def test_hades_the_boss_is_covered_and_hades_the_game_is_not(self) -> None:
        answer = ("In Hades you meet these. Hades has a few bosses:\n- Megaera\n- Theseus and Asterius\n"
                  "- Hades, your father.\n- Then Charon.\n")
        final = await self._never_readable("name the bosses of Hades", answer, HADES, "your father", "charon")

        readable = _readable(final)
        for words in ("in hades you meet these.", "hades has a few bosses", "megaera", "theseus"):
            self.assertIn(words, readable, final)

    async def test_the_radiance_and_the_hollow_knight_are_covered(self) -> None:
        answer = ("Here are Hollow Knight's bosses:\n- Hornet\n- The Hollow Knight\n- The Radiance\n"
                  "- Nightmare King Grimm\n- Pure Vessel\n")
        final = await self._never_readable(
            "which bosses are there", answer, HK, "- the hollow knight", "radiance", "grimm", "pure vessel"
        )

        self.assertIn("here are hollow knight's bosses", _readable(final), final)
        self.assertIn("hornet", _readable(final), final)

    async def test_ganon_is_covered_and_his_phantom_and_castle_are_not(self) -> None:
        answer = "The bosses:\n- Phantom Ganon\n- Morpha\n- Ganondorf\n- Ganon\nGanon's Castle is a place.\n"
        final = await self._never_readable("list all bosses", answer, ZELDA, "ganondorf", "- ganon\n")

        for words in ("phantom ganon", "morpha", "ganon's castle"):
            self.assertIn(words, _readable(final), final)
        self.assertNotIn("- ganon ", _readable(final), final)

    async def test_a_game_with_no_boss_note_at_all_is_covered_too(self) -> None:
        answer = "- Benny\n- Legate Lanius\n"
        final = await self._never_readable("which bosses are there", answer, NOTELESS, "lanius")
        self.assertIn("benny", _readable(final), final)

    async def test_the_screen_is_told_no_typed_name_opens_it(self) -> None:
        answer = "After Hornet comes the Radiance.\n```bonsai-spoiler\nHornet, then the Radiance.\n```\n"
        _frames, result = await self._ask("who is the next boss after Hornet", answer, HK, mode_step=4)

        self.assertNotIn("bonsai-spoiler\n", result["response"])
        self.assertEqual(result["response"].count("bonsai-spoiler shut\n"), 2, result["response"])

    async def test_a_typed_name_shows_and_so_does_any_other_question(self) -> None:
        answer = "The Radiance is above.\n"
        _frames, result = await self._ask("who is the next boss after The Radiance", answer, HK, mode_step=4)
        self.assertIn("radiance", _readable(result["response"]))

        _frames, result = await self._ask("how do I get to the dream", answer, HK, mode_step=4)
        self.assertNotIn("shut", result["response"])
        self.assertIn("radiance", _readable(result["response"]))

    async def test_a_yes_to_spoilers_covers_nothing(self) -> None:
        _frames, result = await self._ask(
            "which bosses are there", "- The Radiance\n", HK, mode_step=4, spoiler_consent=True
        )
        self.assertIn("radiance", _readable(result["response"]))


class TheTitleInASentence(unittest.TestCase):
    def test_the_game_is_told_from_the_boss(self) -> None:
        def _aside(text: str) -> bool:
            return "Hades" not in set_aside(text, ("Hades",), (), ("Hades",))[0]

        for text in (
            "The bosses in Hades:", "A list of Hades bosses.", "Hades' first boss is Megaera.", "Hades has five bosses.",
            "Hades is an action roguelike.", "## Hades Bosses", "Hades, the game, is long.",
        ):
            self.assertTrue(_aside(text), text)
        for text in (
            "- Hades", "- Hades, your father.", "The final boss is Hades.", "Hades' final boss is waiting.",
            "You fight the Hades boss.", "Hades has three phases.", "Then comes Hades.",
        ):
            self.assertFalse(_aside(text), text)


class BesideBrokenMarks(unittest.TestCase):
    def test_he_is_covered_wherever_a_noted_boss_would_be(self) -> None:
        """The turn's own names are covered first, which can leave him standing in a box."""
        f = "`" * 3
        written = (
            f"{f}bonsai-spoiler\n\n{f}\nHe falls.\n{f}\nIn Hollow Knight, Hornet and The Radiance wait.\n"
            f"Here are the bosses:\n\nLook. {f}bonsai-spoiler\n"
        )
        names = TurnNames(
            ["Hornet"],
            BossList(frozenset({"Hornet"}), speaks_of_an_ending, (), ("Hollow Knight",), ("The Radiance",)),
        )
        for writing in (False, True):
            shown = cover_named_spoilers(written, names, hold_back_incomplete_trailing=writing)

            self.assertTrue(shown.startswith(f"{f}bonsai-spoiler shut\n"), shown)


class EveryStoryGameHasItsList(unittest.TestCase):
    def test_each_story_game_of_the_library_is_listed(self) -> None:
        root = tempfile.mkdtemp(prefix="unnoted-titles-")
        self.addCleanup(shutil.rmtree, root, ignore_errors=True)
        conn = sqlite3.connect(resolve_corpus_db_path(build_real_library(root)))
        try:
            games = conn.execute("SELECT app_id, canonical_title FROM games").fetchall()
        finally:
            conn.close()
        story = {title for app_id, title in games if not title_profile_is_low_narrative(app_id or "", app_name=title)}

        self.assertEqual(sorted(story - set(UNNOTED)), [], "write the list for these, an empty one too")
        self.assertEqual(sorted(set(UNNOTED) - {title for _app, title in games}), [], "no such game any more")


if __name__ == "__main__":
    unittest.main()
