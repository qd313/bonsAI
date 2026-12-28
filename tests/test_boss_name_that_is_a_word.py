"""Title: A boss whose only name is an ordinary word hides only where it is written as a name

Purpose: Red Dead Redemption 2's only boss note is "Bear". Ask beside that game about something else and let the AI
write "Bear in mind": no cover, neither while it is written nor at the end. Let it speak of the Bear: hidden.
Used for: knowledge/boss_names_of_game.py (which titles are ordinary words) and spoilers/ordinary_word_names.py.
Solves: Every sentence with "bear" went under a cover.
Does not: Change a name a found note brought, or a name no note of the library writes in small letters.

How it works: a small library on disk with the one boss and another game that writes "bear" in small letters.
"""

from __future__ import annotations

import unittest

from backend_module_stubs import install_fcntl_and_decky_stubs, install_pwd_stub

install_fcntl_and_decky_stubs()
install_pwd_stub()

import test_unfound_boss_is_covered as beside_hollow_knight  # noqa: E402
from plugin_settings_file_harness import PluginSettingsFileMixin  # noqa: E402
from test_game_ai_request_story_game_named import SmallLibraryAskSetup  # noqa: E402
from test_held_back_notes_cover_the_live_answer import ask_piece_by_piece  # noqa: E402

from backend.answer.response_verify import cover_named_spoilers, cover_thinking_text  # noqa: E402
from backend.knowledge.boss_names_of_game import boss_titles_of_game  # noqa: E402
from backend.spoilers.button_names import words_without_protected_names  # noqa: E402
from backend.spoilers.strategy_spoiler_policy import protected_spoiler_names  # noqa: E402
from backend.spoilers.unfound_boss_names import names_with_unfound  # noqa: E402

RDR = {"app_id": "1174180", "app_name": "Red Dead Redemption 2"}
HK = {"app_id": "367520", "app_name": "Hollow Knight"}
_GAMES = ((1, RDR["app_id"], RDR["app_name"], ("rdr2",)), (2, HK["app_id"], HK["app_name"], ("hollow knight",)))
_SECTIONS = (
    (1, "boss", "Bear", "Dead Eye on entry; headshots during slow."),
    (2, "boss", "Soul Master", "A boss who teleports. His orbs hit like a bear."),
    (2, "boss", "Hornet in Greenpath", "Her needle flies far."),
)
ORDINARY = "Bear in mind that nights are cold. You will not bear it long. Buy bear bait in town."
SPOKEN_OF = "Ride north at dawn. Then shoot the Bear in the head."
F = "`" * 3


class _SmallLibrary(SmallLibraryAskSetup):
    games = _GAMES
    sections = _SECTIONS


def _outside_covers(text: str) -> str:
    """What can be read: every other piece between two marks of three is a cover."""
    return "".join(text.split(F)[0::2])


class WhichTitlesAreOrdinaryWords(_SmallLibrary, unittest.TestCase):
    def _names(self, game: dict) -> list[str]:
        titles = boss_titles_of_game(self.settings, **game)
        return list(names_with_unfound("where do i go", [], titles, protected_spoiler_names))

    def _covered(self, text: str, game: dict = RDR, **how) -> str:
        return cover_named_spoilers(text, self._names(game), **how)

    def test_words_that_are_not_the_boss_stay_as_they_are(self) -> None:
        for text in (ORDINARY, "- Bear in mind the cold.", "Take bear spray.", "**Tip:** Bear with it."):
            with self.subTest(text):
                self.assertEqual(self._covered(text), text)

    def test_the_boss_written_as_a_name_is_hidden(self) -> None:
        for text in (SPOKEN_OF, "Bear: keep your distance.", "Bear, the big one, is near.", "- **Bear** - run.",
                     "Wait for Bear's charge.", "BEAR"):
            with self.subTest(text):
                self.assertNotIn("bear", _outside_covers(self._covered(text)).lower())

    def test_a_mark_stuck_to_the_word_does_not_lose_the_name(self) -> None:
        for text in ("Run from the Bear]now.", "Bear```bash stuff", "]The Bear| is here."):
            with self.subTest(text):
                self.assertNotIn("Bear", _outside_covers(self._covered(text)))

    def test_once_it_is_used_as_a_name_every_capital_one_counts(self) -> None:
        shown = _outside_covers(self._covered("Bear is tough. Aim at the Bear and do not bear arms."))
        self.assertNotIn("Bear", shown)
        self.assertNotIn("Bear", _outside_covers(self._covered("Bear is slow.\n\n```\nx\n```\nShoot the Bear.")))

    def test_the_word_waits_at_the_end_of_a_live_answer_while_it_cannot_be_told(self) -> None:
        for soon in ("Go. Bear", "Go. Bear ", "Go. **Bear"):
            with self.subTest(soon):
                live = self._covered(soon, hold_back_incomplete_trailing=True)
                self.assertNotIn("Bear", live)
                self.assertNotIn(F, live)
        live = self._covered("Go. Bear in", hold_back_incomplete_trailing=True)
        self.assertEqual(live, "Go. Bear in")
        self.assertNotIn("Bear", _outside_covers(self._covered("Go. Bear")), "a finished answer ends there")

    def test_the_thinking_reads_it_the_same_way(self) -> None:
        names = self._names(RDR)
        self.assertEqual(cover_thinking_text(ORDINARY, names), ORDINARY)
        self.assertNotIn("Bear", cover_thinking_text(SPOKEN_OF, names))

    def test_a_button_keeps_the_small_word_and_hides_the_name(self) -> None:
        names = self._names(RDR)
        self.assertEqual(words_without_protected_names("Use bear spray", names), "Use bear spray")
        self.assertEqual(words_without_protected_names("Bear fight", names), "this boss fight")
        self.assertEqual(words_without_protected_names("Fight the Bear", names), "Fight the boss")

    def test_a_name_no_note_writes_small_counts_everywhere(self) -> None:
        for text in ("Soul Master is near.", "soul master is near.", "Hornet in mind.", "hornet waits."):
            with self.subTest(text):
                self.assertIn(F, self._covered(text, HK))

    def test_a_note_found_for_the_question_keeps_the_word_hidden_everywhere(self) -> None:
        titles = boss_titles_of_game(self.settings, **RDR)
        names = names_with_unfound("where do i go", ["Bear"], titles, protected_spoiler_names)
        self.assertIn(F, cover_named_spoilers("Bear in mind the cold.", names))


class AskedBesideTheGame(PluginSettingsFileMixin, _SmallLibrary, unittest.IsolatedAsyncioTestCase):
    asyncSetUp = beside_hollow_knight.AnUnfoundBossIsNeverReadable.asyncSetUp  # the plugin, ready for one Ask

    async def _frames(self, answer: str) -> tuple[list[str], str]:
        polls, result, _sent = await ask_piece_by_piece(
            self.plugin, "Where do I go after the camp", answer, "", step=1, **RDR
        )
        return [str(poll.get("partial_response") or "") for poll in polls], str(result["response"])

    async def test_bear_in_mind_is_never_covered(self) -> None:
        frames, finished = await self._frames(ORDINARY)

        self.assertGreater(len(frames), 20)
        for text in [*frames, finished]:
            self.assertNotIn("bonsai-spoiler", text)
        self.assertIn(ORDINARY, finished)

    async def test_the_boss_is_never_readable(self) -> None:
        frames, finished = await self._frames(f"{SPOKEN_OF}\n\nBear: keep your distance.")

        for text in [*frames, finished]:
            self.assertNotIn("Bear", _outside_covers(text), text)
        self.assertIn("Ride north at dawn.", _outside_covers(finished))


if __name__ == "__main__":
    unittest.main()
