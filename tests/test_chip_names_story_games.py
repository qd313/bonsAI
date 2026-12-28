"""Title: The buttons of a story game name nobody the player has not named

Purpose: Pin the picked design of mock-up board 18, way A, on the buttons as the back end hands them to the
screen: with spoiler covers on, a story game's buttons name no boss, no enemy and no place until the player
has said the name in this chat. Items, upgrades and rules keep their buttons, except the few notes marked
"comes late". Other games stay as they were.
Used for: chip_name_rule.py, knowledge_base_chips.py and the chips call in rag_corpus_rpc.py.
Solves: In Hades, just started, the buttons named a late boss and a late area while the answer above them hid
the same things.
Does not: Need the meaning model. The library is the real notes, built without vectors; the two tests about the
closest notes put in short hand-made ones.
"""

import json
import os
import sqlite3
import tempfile
import unittest
from unittest import mock

from backend_module_stubs import install_fcntl_and_decky_stubs

install_fcntl_and_decky_stubs()

from backend.chats import chat_slot_service  # noqa: E402
from backend.knowledge import knowledge_base_chips as chips  # noqa: E402
from backend.knowledge.knowledge_base_cards import close_connection  # noqa: E402
from backend.knowledge.knowledge_base_schema import CREATE_SCHEMA_SQL, pack_embedding_vector  # noqa: E402
from backend.spoilers.spoiler_title_profiles import resolve_title_spoiler_profile  # noqa: E402
from main import Plugin  # noqa: E402
from script_loader import load_script  # noqa: E402

HADES = ("1145360", "Hades")
PORTAL_2 = ("620", "Portal 2")
HOLLOW_KNIGHT = ("367520", "Hollow Knight")
NO_STORY = ("2321470", "Deep Rock Galactic: Survivor")
NAMING_KINDS = ("boss", "enemy", "area", "dungeon", "quest")
SHORTER_ROWS = {  # the games with fewer than ten notes that give nothing away
    "The Legend of Zelda: Ocarina of Time": 6,
    "Half-Life 2": 8,
    "Paper Mario: The Thousand-Year Door": 8,
    "Baldur's Gate 3": 9,
}


def _build_library(path: str, builder=None) -> None:
    """The shipped notes in a real library file, without the meaning vectors."""
    conn = sqlite3.connect(path)
    try:
        conn.executescript(CREATE_SCHEMA_SQL)
        (builder or load_script("build_rag_db"))._seed_strategy_corpus(conn)
        conn.commit()
    finally:
        conn.close()


class StoryGameButtonBase(unittest.IsolatedAsyncioTestCase):
    """The plugin's own chips call, on the library file ``self.library``."""

    library = ""

    async def asyncSetUp(self) -> None:
        chips._LAST_QUESTIONS.clear()
        self.home = tempfile.TemporaryDirectory()
        self.addCleanup(self.home.cleanup)
        self.addCleanup(close_connection, self.library)
        for patcher in (
            mock.patch.object(Plugin, "_settings_path", return_value=os.path.join(self.home.name, "settings.json")),
            mock.patch.object(Plugin, "_chat_slots_settings_dir", return_value=self.home.name),
            mock.patch.object(chips, "resolve_corpus_db_path", side_effect=lambda _settings: self.library),
        ):
            patcher.start()
            self.addCleanup(patcher.stop)
        self.plugin = Plugin()

    def _sql(self, sql: str, args: tuple = ()) -> list:
        conn = sqlite3.connect(self.library)
        try:
            return conn.execute(sql, args).fetchall()
        finally:
            conn.close()

    def _names(self, game: tuple[str, str], kinds: tuple[str, ...] = NAMING_KINDS) -> list[str]:
        marks = ",".join("?" for _ in kinds)
        return [
            row[0]
            for row in self._sql(
                "SELECT s.name FROM sections s JOIN games g ON g.game_id = s.game_id "
                f"WHERE g.canonical_title = ? AND s.section_type IN ({marks}) ORDER BY s.section_id",
                (game[1], *kinds),
            )
        ]

    async def _buttons(self, game: tuple[str, str], *, open_chat: str | None = None, **settings) -> list[str]:
        """The game's own buttons as the screen receives them. ``open_chat``: the chat the screen says is open."""
        with open(os.path.join(self.home.name, "settings.json"), "w", encoding="utf-8") as handle:
            json.dump({"use_local_knowledge_base": True, **settings}, handle)
        if open_chat is None:
            out = await self.plugin.get_session_rag_chip_candidates(*game)
        else:
            out = await self.plugin.get_session_rag_chip_candidates(*game, chat_slot_id=open_chat)
        self.assertTrue(out["ok"], out)
        self.closest = [c["text"] for c in out["candidates"][: out["closest_count"]]]
        return [c["text"] for c in out["candidates"] if c["domain"] == "strategy"]

    def _naming(self, buttons: list[str], game: tuple[str, str]) -> list[str]:
        return [b for b in buttons if any(name in b for name in self._names(game))]

    def _asked(self, *turns: tuple[str, str]) -> None:
        """A saved chat with these (role, text) turns, the last question asked in it."""
        slot = chat_slot_service.create_slot(self.home.name)
        for role, text in turns:
            chat_slot_service.append_turn(self.home.name, slot["id"], role=role, text=text)
        last = [text for role, text in turns if role == "user"][-1]
        self.plugin._background_state.update(chat_slot_id=slot["id"], question=last)


class StoryGameButtonTests(StoryGameButtonBase):
    @classmethod
    def setUpClass(cls) -> None:
        cls._library_dir = tempfile.TemporaryDirectory()
        cls.addClassCleanup(cls._library_dir.cleanup)
        cls.library = os.path.join(cls._library_dir.name, "corpus.db")
        _build_library(cls.library)

    async def test_hades_just_started_names_nobody_and_still_has_ten(self) -> None:
        got = await self._buttons(HADES)
        self.assertEqual(self._naming(got, HADES), [])
        self.assertEqual(len(got), 10)
        self.assertIn("How do I use Stygian Blade?", got)

    async def test_every_story_game_names_nobody_and_has_the_promised_number(self) -> None:
        story = [
            (app_id or "", title)
            for app_id, title in self._sql("SELECT app_id, canonical_title FROM games")
            if resolve_title_spoiler_profile(app_id or "", title) == "protect_progression"
        ]
        self.assertEqual(len(story), 18)
        for game in story:
            with self.subTest(game=game[1]):
                got = await self._buttons(game)
                self.assertEqual(self._naming(got, game), [])
                self.assertEqual(len(got), SHORTER_ROWS.get(game[1], 10))

    async def test_what_opens_after_the_ending_of_hades_waits_until_it_is_named(self) -> None:
        heat = "What should I know about Heat and the Pact of Punishment?"
        self.assertNotIn(heat, await self._buttons(HADES))
        self._asked(("user", "how does heat and the pact of punishment work"))
        self.assertIn(heat, await self._buttons(HADES))

    async def test_a_mark_sits_only_on_a_note_that_would_have_a_button_without_it(self) -> None:
        marked = self._sql(
            "SELECT g.app_id, g.canonical_title, s.section_type, s.name FROM late_names l "
            "JOIN sections s ON s.section_id = l.section_id JOIN games g ON g.game_id = s.game_id"
        )
        self.assertTrue(marked)
        for app_id, title, kind, name in marked:
            with self.subTest(note=name):
                self.assertNotIn(kind, NAMING_KINDS)
                self.assertEqual(resolve_title_spoiler_profile(app_id or "", title), "protect_progression")

    async def test_covers_off_or_hide_less_changes_nothing(self) -> None:
        for settings in ({"strategy_spoiler_masking_enabled": False}, {"spoiler_tier": "open"}):
            with self.subTest(settings=settings):
                got = await self._buttons(HADES, **settings)
                self.assertEqual(len(self._naming(got, HADES)), 3)
                self.assertEqual(got[0], f"How do I beat {self._names(HADES, ('boss',))[0]}?")

    async def test_a_game_without_a_story_changes_only_with_hide_more(self) -> None:
        self.assertGreater(len(self._naming(await self._buttons(NO_STORY), NO_STORY)), 3)
        self.assertEqual(self._naming(await self._buttons(NO_STORY, spoiler_tier="strict"), NO_STORY), [])

    async def test_a_shortcut_name_the_lists_do_not_know_is_judged_by_the_librarys_title(self) -> None:
        self.assertEqual(resolve_title_spoiler_profile("", "SM64"), "unknown")
        self.assertTrue(self._naming(await self._buttons(("", "SM64")), ("", "Super Mario 64")))

    async def test_a_boss_the_player_named_earlier_in_the_chat_has_its_button_and_no_other(self) -> None:
        named = self._names(HADES, ("boss",))[0]
        self._asked(("user", f"how do i beat {named.lower()}"), ("assistant", "Dodge."), ("user", "and then what"))
        self.assertEqual(self._naming(await self._buttons(HADES), HADES), [f"How do I beat {named}?"])

    async def test_a_name_only_the_answer_said_stays_back(self) -> None:
        self._asked(("user", "who is the first boss"), ("assistant", f"That is {self._names(HADES)[0]}."))
        self.assertEqual(self._naming(await self._buttons(HADES), HADES), [])

    async def test_a_question_outside_a_saved_chat_counts_too(self) -> None:
        named = self._names(HADES, ("boss",))[0]
        self.plugin._background_state.update(chat_slot_id=None, question=f"{named} help")
        self.assertEqual(self._naming(await self._buttons(HADES), HADES), [f"What should I know about {named}?"])

    def _library_with_close_notes(self, close: list[str]) -> None:
        """This test's own copy of the library, with these Hades notes close to the question's vector."""
        self.library = os.path.join(self.home.name, "corpus.db")
        self.addCleanup(close_connection, self.library)
        _build_library(self.library)
        conn = sqlite3.connect(self.library)
        for section_id, name in conn.execute(
            "SELECT s.section_id, s.name FROM sections s JOIN games g ON g.game_id = s.game_id "
            "WHERE g.canonical_title = 'Hades'"
        ).fetchall():
            vector = [1.0, 0.0] if name in close else [0.0, 1.0]
            conn.execute("INSERT INTO section_vectors VALUES (?, ?)", (section_id, pack_embedding_vector(vector)))
        conn.commit()
        self.game_id = conn.execute("SELECT game_id FROM games WHERE canonical_title = 'Hades'").fetchone()[0]
        conn.close()

    async def test_after_asking_about_the_ending_the_closest_buttons_name_nobody(self) -> None:
        question = "how does the story of hades end"
        self._library_with_close_notes([*self._names(HADES), "Mirror of Night"])
        self._asked(("user", question))
        chips.remember_last_question(self.game_id, question, [1.0, 0.0])
        got = await self._buttons(HADES)
        self.assertEqual(self._naming(got, HADES), [])
        self.assertEqual(self.closest[0], "What should I know about Mirror of Night?")

    async def test_a_boss_named_two_questions_ago_leads_when_its_note_is_close(self) -> None:
        named = self._names(HADES, ("boss",))[-1]
        self._library_with_close_notes([named])
        self._asked(("user", f"stuck at {named}"), ("assistant", "Dodge."), ("user", "what about the second phase"))
        chips.remember_last_question(self.game_id, "what about the second phase", [1.0, 0.0])
        await self._buttons(HADES)
        self.assertEqual(self.closest[0], f"How do I beat {named}?")

    async def _wheatley(self, *questions: str) -> list[str]:
        """Portal 2's buttons about Wheatley after these questions in one chat."""
        self._asked(*[("user", question) for question in questions])
        return [b for b in await self._buttons(PORTAL_2) if "Wheatley" in b]

    async def test_asking_who_somebody_is_does_not_bring_a_button_that_says_to_beat_him(self) -> None:
        self.assertEqual(await self._wheatley("Who is Wheatley?"), ["What should I know about Wheatley?"])

    async def test_asking_who_an_enemy_is_does_not_bring_a_button_that_says_to_deal_with_it(self) -> None:
        for question, button in (
            ("what is a primal aspid", "What should I know about Primal Aspid?"),
            ("how do i beat the primal aspid", "How do I deal with Primal Aspid?"),
        ):
            with self.subTest(question=question):
                self._asked(("user", question))
                self.assertEqual([b for b in await self._buttons(HOLLOW_KNIGHT) if "Aspid" in b], [button])

    async def test_once_asked_how_to_beat_him_the_button_says_beat_even_a_question_later(self) -> None:
        got = await self._wheatley("How do I beat Wheatley?", "how do i save battery")
        self.assertEqual(got, ["How do I beat Wheatley?"])

    async def test_the_ways_of_asking_how_to_beat_somebody(self) -> None:
        for question in (
            "how can i defeat wheatley",
            "what is the best way to beat Wheatley",
            "help me beat wheatley",
            "any tips for beating Wheatley?",
            "I can't beat Wheatley",
            "Wheatley keeps killing me",
            "stuck on wheatley",
            "how do i get past Wheatley",
        ):
            with self.subTest(question=question):
                self.assertEqual(await self._wheatley(question), ["How do I beat Wheatley?"])

    async def test_a_story_question_about_him_is_not_asking_how_to_beat_him(self) -> None:
        for question in (
            "what happens to wheatley",
            "does wheatley die",
            "how does wheatley kill the others",
            "did Wheatley beat anyone",
            "will wheatley help me kill time",
        ):
            with self.subTest(question=question):
                self.assertEqual(await self._wheatley(question), ["What should I know about Wheatley?"])

    async def test_asking_how_to_beat_one_boss_gives_no_other_the_word(self) -> None:
        first, last = self._names(HADES, ("boss",))[0], self._names(HADES, ("boss",))[-1]
        self._asked(("user", f"who is {last}"), ("user", f"how do i beat {first}"))
        got = self._naming(await self._buttons(HADES), HADES)
        self.assertIn(f"How do I beat {first}?", got)
        self.assertIn(f"What should I know about {last}?", got)

    async def test_with_covers_off_a_boss_button_says_beat_as_before(self) -> None:
        self._asked(("user", "Who is Wheatley?"))
        got = await self._buttons(PORTAL_2, strategy_spoiler_masking_enabled=False)
        self.assertIn("How do I beat Wheatley?", got)

    def _new_chat(self) -> str:
        return chat_slot_service.create_slot(self.home.name)["id"]

    async def test_a_boss_named_in_the_chat_you_came_from_does_not_count_in_a_new_one(self) -> None:
        named = self._names(HADES, ("boss",))[0]
        self._asked(("user", f"how do i beat {named.lower()}"), ("assistant", "Dodge."))
        self.assertEqual(self._naming(await self._buttons(HADES, open_chat=self._new_chat()), HADES), [])
        self.assertEqual(self._naming(await self._buttons(HADES, open_chat=""), HADES), [])

    async def test_the_open_chat_counts_even_when_the_last_question_was_asked_elsewhere(self) -> None:
        named = self._names(HADES, ("boss",))[0]
        self._asked(("user", f"how do i beat {named.lower()}"), ("assistant", "Dodge."))
        older = self.plugin._background_state["chat_slot_id"]
        self._asked(("user", "how do i save battery"))
        got = self._naming(await self._buttons(HADES, open_chat=older), HADES)
        self.assertEqual(got, [f"How do I beat {named}?"])

    async def test_the_last_question_of_another_chat_neither_names_nor_leads(self) -> None:
        named = self._names(HADES, ("boss",))[-1]
        self._library_with_close_notes([named])
        self._asked(("user", f"how do i beat {named}"))
        chips.remember_last_question(self.game_id, f"how do i beat {named}", [1.0, 0.0])
        got = await self._buttons(HADES, open_chat=self._new_chat())
        self.assertEqual(self._naming(got, HADES), [])
        self.assertEqual(self.closest, [])


class ComesLateMarkTests(StoryGameButtonBase):
    """A note stored as an ordinary rule or item whose name still gives the story away."""

    LATE, PLAIN = "Late Rule", "Plain Rule"

    def _library(self, mark: object = True, *, kinds: tuple[str, str] = ("mechanic", "mechanic")) -> None:
        """A Hades library of two notes, the first one marked (no mark at all when ``mark`` is None)."""
        rows = [
            {"section_id": i, "game_id": 1, "section_type": kind, "name": name, "card": "Words."}
            for i, (kind, name) in enumerate(zip(kinds, (self.LATE, self.PLAIN)), start=1)
        ]
        if mark is not None:
            rows[0]["comes_late"] = mark
        game = {"game_id": 1, "app_id": HADES[0], "canonical_title": HADES[1]}
        notes = {"games": [game], "aliases": [], "sections": rows, "genre_patterns": []}
        builder = load_script("build_rag_db")
        self.library = os.path.join(self.home.name, "corpus.db")
        self.addCleanup(close_connection, self.library)
        origins = {"games": ["seed"], "sections": ["seed", "seed"]}
        with mock.patch.object(builder, "_merged_strategy_data", return_value=(notes, origins)):
            _build_library(self.library, builder)

    async def test_a_marked_note_waits_until_the_player_says_its_name(self) -> None:
        self._library()
        self.assertEqual(await self._buttons(HADES), [f"What should I know about {self.PLAIN}?"])
        self._asked(("user", "what does the late rule do"))
        self.assertIn(f"What should I know about {self.LATE}?", await self._buttons(HADES))

    async def test_the_mark_does_nothing_with_covers_off(self) -> None:
        self._library()
        self.assertEqual(len(await self._buttons(HADES, spoiler_tier="open")), 2)

    async def test_an_older_library_without_the_mark_works_as_if_nothing_were_marked(self) -> None:
        self._library()
        conn = sqlite3.connect(self.library)
        conn.execute("DROP TABLE late_names")
        conn.commit()
        conn.close()
        self.assertEqual(len(await self._buttons(HADES)), 2)

    async def test_a_note_without_the_mark_is_not_marked(self) -> None:
        self._library(mark=None)
        self.assertEqual(len(await self._buttons(HADES)), 2)

    async def test_the_build_refuses_a_mark_that_is_not_true(self) -> None:
        with self.assertRaisesRegex(SystemExit, "comes_late.*Late Rule"):
            self._library(mark="yes")


if __name__ == "__main__":
    unittest.main()
