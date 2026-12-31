"""Title: A short follow-up in Quick keeps the chat's boss under a cover

Purpose: Ask about a boss of a story game without naming him, then ask a bare follow-up that is answered the Quick
way and finds no note ("and in the second phase?"). The stand-in AI names the boss, as a real one does from the
earlier turns it is sent. The name must never be readable, after any letter or at the end, and what is sent to the AI
and listed on screen as used must stay as it was. A boss the person typed in the first question stays in the open.
Used for: the names ask/ask_earlier_subject_covers.py adds to a turn that would otherwise cover nothing.
Solves: In Quick the covers hung on a note being found. A bare follow-up finds none, so the plugin covered
nothing in that answer and the boss of the question before stood in plain view.
Does not: Test how a sentence is covered (test_response_verify.py) or what a Strategy turn covers
(test_unfound_boss_is_covered.py).

How it works: the whole shipped library, word search only, the real background Ask with its saved chats, and a
stand-in AI that writes a few letters at a time.
"""

from __future__ import annotations

import json
import shutil
import tempfile
import unittest
from typing import Any, Optional
from unittest.mock import patch

from backend_module_stubs import install_fcntl_and_decky_stubs, install_pwd_stub

install_fcntl_and_decky_stubs()
install_pwd_stub()

from kb_real_library_support import build_real_library  # noqa: E402
from test_game_ai_request_spoiler_cover import _text_outside_spoiler_fences  # noqa: E402
from whole_ask_support import WholeAskHarness  # noqa: E402

from backend.chats.chat_slot_service import load_slot, save_slot  # noqa: E402
from backend.knowledge import kb_followup_memory  # noqa: E402

HOLLOW_KNIGHT = {"appId": "367520", "appName": "Hollow Knight"}
HADES = {"appId": "1145360", "appName": "Hades"}
BLACK_MESA = {"appId": "362890", "appName": "Black Mesa"}
HALF_LIFE_2 = {"appId": "220", "appName": "Half-Life 2"}
PORTAL_2 = {"appId": "620", "appName": "Portal 2"}
DRG = {"appId": "2321470", "appName": "Deep Rock Galactic: Survivor"}
RDR2 = {"appId": "1174180", "appName": "Red Dead Redemption 2"}
#: "Bear" is Red Dead Redemption 2's one boss, and an everyday word.
BEAR_IN_MIND = "Bear in mind that it is dark."

#: First questions that bring a boss's own note and do not name him: he is a surprise then, and stays covered.
ABOUT_SOUL_MASTER = "how do i beat the boss that teleports in the soul sanctum"
ABOUT_GONARCH = "how do i beat the giant headcrab mother in xen"
ABOUT_THE_BEAR = "how do i beat the boss with dead eye headshots"
#: (game, the boss asked about, the first question, the same with his name typed)
STORY_GAMES = (
    (HOLLOW_KNIGHT, "Soul Master", ABOUT_SOUL_MASTER, "how do i beat the soul master"),
    (BLACK_MESA, "Gonarch", ABOUT_GONARCH, "how do i beat the gonarch"),
    (HALF_LIFE_2, "Strider", "how do i beat the boss with the warp cannon", "how do i kill a strider"),
    (PORTAL_2, "Wheatley", "how do i beat the boss that throws bombs", "how do i beat wheatley"),
)
#: Each of these is answered the Quick way after a boss question, and finds no note.
FOLLOW_UPS = ("and in the second phase?", "in the second phase too?", "why do i keep losing there?")

LIBRARY: dict[str, Any] = {}


def setUpModule() -> None:
    root = tempfile.mkdtemp(prefix="quick-follow-up-library-")
    unittest.addModuleCleanup(shutil.rmtree, root, True)
    LIBRARY.update(build_real_library(root))


class _Chat(WholeAskHarness):
    async def asyncSetUp(self) -> None:
        await super().asyncSetUp()
        self.settings = dict(LIBRARY)
        kb_followup_memory.forget()
        self.addCleanup(kb_followup_memory.forget)

    async def first_question(self, question: str, game: dict, boss: str, *, control: str = "quick", **how: Any) -> str:
        """A new chat with one answered boss question in it."""
        chat = self.new_chat()
        self.answer = f"Strike the {boss} after each jump."
        await self.ask(question, chat=chat, game=game, **{"answer_control": control, **how})
        return chat

    async def follow_up(self, question: str, game: dict, chat: str, answer: str, **payload: Any) -> dict[str, Any]:
        self.answer = answer
        payload.setdefault("answer_control", "quick")
        return await self.ask(question, chat=chat, game=game, **payload)

    def listed(self, chat: str) -> list[dict]:
        """The note list the last saved answer keeps, which is what a reopened chat draws from."""
        return (self.saved_answers(chat)[-1].get("transparency") or {}).get("kb_attached_notes") or []

    def assert_never_readable(self, name: str, done: dict, polls: Optional[list] = None) -> None:
        for poll in polls or []:
            for key, value in poll.items():
                if key in ("question", "kb_attached_notes") or not isinstance(value, str):
                    continue
                self.assertNotIn(name, _text_outside_spoiler_fences(value + "\n```\n"), f"{key}: {value!r}")
        self.assertNotIn(name, _text_outside_spoiler_fences(str(done["response"])))
        self.assertNotIn(name, str(done.get("reasoning_text") or ""))

    def assert_no_cover(self, name: str, done: dict) -> None:
        self.assertIn(name, str(done["response"]))
        self.assertNotIn("bonsai-spoiler", str(done["response"]))


class TheBossStaysCovered(_Chat):
    async def test_several_games_and_several_wordings(self) -> None:
        for control in ("quick", "auto"):
            for game, boss, first, _typed in STORY_GAMES:
                for follow_up in FOLLOW_UPS:
                    with self.subTest(control=control, game=game["appName"], follow_up=follow_up):
                        kb_followup_memory.forget()
                        chat = await self.first_question(first, game, boss, control=control)

                        got = await self.follow_up(
                            follow_up, game, chat, f"In the second phase {boss} gets faster.",
                            answer_control=control,
                        )

                        self.assertEqual(got["done"]["ask_mode"], "speed", "this is about a Quick answer")
                        self.assert_never_readable(boss, got["done"])
                        self.assertIn(boss, str(got["done"]["response"]), "covered, not dropped")
                        listed = self.listed(chat)
                        self.assertIn(boss, [n["name"] for n in listed])
                        self.assertEqual({n.get("names_only") for n in listed}, {True}, "no note was used")

    async def test_never_readable_after_any_letter(self) -> None:
        for game, boss, first, _typed in STORY_GAMES[:3]:
            with self.subTest(game=game["appName"]):
                kb_followup_memory.forget()
                chat = await self.first_question(first, game, boss)
                answer = f"<bonsai-status>Looking at {boss}</bonsai-status>\nJump. Then {boss} turns red."

                polls, done = await self.letter_by_letter(
                    "and in the second phase?", game, chat, answer, f"They mean {boss}. Answer."
                )

                self.assertGreater(len(polls), 30)
                self.assert_never_readable(boss, done, polls)

    async def test_the_screen_that_sends_no_auto_or_quick(self) -> None:
        chat = self.new_chat()
        self.answer = "Strike the Gonarch low."
        await self.ask(ABOUT_GONARCH, chat=chat, game=BLACK_MESA, ask_mode="speed")

        got = await self.ask("and in the second phase?", chat=chat, game=BLACK_MESA, ask_mode="speed")

        self.assertIn("Gonarch", [n["name"] for n in self.listed(chat)])
        self.assert_never_readable("Gonarch", got["done"])

    async def test_an_enemy_the_chat_was_about(self) -> None:
        """An enemy is not on the library's list of bosses. The earlier answer's own note is what names it."""
        chat = await self.first_question(
            "how do i beat the alien that throws energy balls", BLACK_MESA, "Alien Controller"
        )

        got = await self.follow_up("and in the second phase?", BLACK_MESA, chat, "Alien Controller floats.")

        self.assert_never_readable("Alien Controller", got["done"])

    async def test_the_third_question_and_a_restarted_plugin(self) -> None:
        """Nothing of this is kept in memory: the saved chat is what is read."""
        chat = await self.first_question(ABOUT_SOUL_MASTER, HOLLOW_KNIGHT, "Soul Master")
        await self.follow_up("and in the second phase?", HOLLOW_KNIGHT, chat, "Soul Master dives.")
        kb_followup_memory.forget()

        got = await self.follow_up("in the second phase too?", HOLLOW_KNIGHT, chat, "Soul Master dives.")

        self.assert_never_readable("Soul Master", got["done"])

    async def test_a_deep_follow_up_that_finds_nothing(self) -> None:
        chat = await self.first_question(ABOUT_SOUL_MASTER, HOLLOW_KNIGHT, "Soul Master")
        self.answer = "Soul Master dives."

        got = await self.ask("so what now?", chat=chat, game=HOLLOW_KNIGHT, ask_mode="expert")

        self.assertEqual({n.get("names_only") for n in self.listed(chat)}, {True}, "no note was found")
        self.assert_never_readable("Soul Master", got["done"])

    async def test_the_game_named_in_the_first_question_with_nothing_running(self) -> None:
        nothing = {"appId": "", "appName": ""}
        chat = await self.first_question(f"{ABOUT_SOUL_MASTER} in hollow knight", nothing, "Soul Master")

        got = await self.follow_up("and in the second phase?", nothing, chat, "Soul Master dives.")

        self.assert_never_readable("Soul Master", got["done"])

    async def test_going_back_to_the_first_game_covers_again(self) -> None:
        chat = await self.first_question(ABOUT_SOUL_MASTER, HOLLOW_KNIGHT, "Soul Master")
        await self.follow_up("how do i beat megaera", HADES, chat, "Dash past Megaera.")

        got = await self.follow_up("and in the second phase?", HOLLOW_KNIGHT, chat, "Soul Master dives.")

        self.assert_never_readable("Soul Master", got["done"])

    async def test_what_is_sent_to_the_ai_is_as_it_was(self) -> None:
        async def the_follow_up_sends() -> str:
            kb_followup_memory.forget()
            chat = await self.first_question(ABOUT_SOUL_MASTER, HOLLOW_KNIGHT, "Soul Master")
            got = await self.follow_up("and in the second phase?", HOLLOW_KNIGHT, chat, "Soul Master dives.")
            return json.dumps(got["request"], sort_keys=True)

        mended = await the_follow_up_sends()
        with patch(
            "backend.ask.game_ai_request.names_with_the_chats_earlier_subject",
            side_effect=lambda names, *_a, **_k: names,
        ):
            as_before = await the_follow_up_sends()

        self.assertEqual(mended, as_before)

    async def test_a_boss_typed_in_this_question_stays_in_view(self) -> None:
        chat = await self.first_question(ABOUT_SOUL_MASTER, HOLLOW_KNIGHT, "Soul Master")

        got = await self.follow_up(
            "false knight next?", HOLLOW_KNIGHT, chat, "False Knight is easier than the Soul Master."
        )

        self.assertNotIn("Soul Master", _text_outside_spoiler_fences(got["done"]["response"]))
        self.assertNotIn("False Knight", [n["name"] for n in self.listed(chat) if n.get("spoiler_protected")])

    async def test_an_answer_that_writes_no_boss_is_left_letter_for_letter(self) -> None:
        """A cover closed in the middle of a line hides all that follows. Tidying it would show those words."""
        broken = "Go left.\n```bonsai-spoiler\nThe knight falls.```\nHe wakes again."
        chat = await self.first_question(ABOUT_SOUL_MASTER, HOLLOW_KNIGHT, "Soul Master")

        got = await self.follow_up("and in the second phase?", HOLLOW_KNIGHT, chat, broken)

        self.assertTrue(got["done"]["response"].startswith(broken), got["done"]["response"])


class ABossNamedByAnEverydayWord(_Chat):
    """Such a name is covered only where it is written as a name, unless the chat was about that boss: then it is
    covered like any other, also in a list that holds it already and on a Strategy turn."""

    async def test_the_chats_boss_is_covered_wherever_he_is_written(self) -> None:
        for how in ({"answer_control": "quick"}, {"answer_control": "auto"}, {"ask_mode": "strategy"}):
            with self.subTest(**how):
                kb_followup_memory.forget()
                chat = await self.first_question(ABOUT_THE_BEAR, RDR2, "Bear")

                got = await self.follow_up("how do i craft better ammo", RDR2, chat, BEAR_IN_MIND, **how)

                self.assert_never_readable("Bear", got["done"])

    async def test_he_stays_covered_through_a_second_follow_up(self) -> None:
        chat = await self.first_question(ABOUT_THE_BEAR, RDR2, "Bear")
        await self.follow_up("how do i craft better ammo", RDR2, chat, "Buy it in town.")
        kb_followup_memory.forget()

        got = await self.follow_up("and in the second phase?", RDR2, chat, BEAR_IN_MIND)

        self.assert_never_readable("Bear", got["done"])

    async def test_a_chat_about_something_else_leaves_the_everyday_word_alone(self) -> None:
        for how in ({"answer_control": "quick"}, {"ask_mode": "strategy"}):
            with self.subTest(**how):
                kb_followup_memory.forget()
                chat = await self.first_question("how do i hunt legendary animals", RDR2, "cougar", **how)

                for question in ("and in the second phase?", "in the second phase too?"):
                    got = await self.follow_up(question, RDR2, chat, BEAR_IN_MIND, **how)

                    self.assert_no_cover("Bear", got["done"])


class ABossTypedEarlierStaysInTheOpen(_Chat):
    """The pair to the first class, over the same games: whoever the person typed earlier in the chat is not added back,
    and every other boss of the game stays covered."""

    async def test_typed_earlier_he_is_open_and_another_one_is_not(self) -> None:
        for control in ("quick", "auto"):
            for game, boss, _described, typed in STORY_GAMES:
                with self.subTest(control=control, game=game["appName"]):
                    kb_followup_memory.forget()
                    chat = await self.first_question(typed, game, boss, control=control)

                    got = await self.follow_up(
                        "and in the second phase?", game, chat, f"In the second phase {boss} gets faster.",
                        answer_control=control,
                    )

                    self.assertEqual(got["done"]["ask_mode"], "speed", "the turn that finds no note")
                    self.assert_no_cover(boss, got["done"])
                    self.assertNotIn(boss, [n["name"] for n in self.listed(chat) if n.get("spoiler_protected")])

    async def test_while_it_is_written_and_beside_a_boss_never_typed(self) -> None:
        chat = await self.first_question("how do i beat the soul master", HOLLOW_KNIGHT, "Soul Master")
        answer = "Jump. Soul Master turns red.\n\nFalse Knight does not."

        polls, done = await self.letter_by_letter("and in the second phase?", HOLLOW_KNIGHT, chat, answer, "Soul Master.")

        self.assert_never_readable("False Knight", done, polls)
        shown = [_text_outside_spoiler_fences(str(poll.get("partial_response"))) for poll in polls]
        self.assertTrue(any("Soul Master turns red." in words for words in shown), shown[-1])
        self.assertIn("Soul Master turns red.", _text_outside_spoiler_fences(done["response"]))
        self.assertIn("False Knight", done["response"], "covered, not dropped")

    async def test_an_everyday_word_typed_earlier_covers_no_sentence(self) -> None:
        for how in ({"answer_control": "quick"}, {"ask_mode": "strategy"}):
            with self.subTest(**how):
                kb_followup_memory.forget()
                chat = await self.first_question("how do i beat the bear", RDR2, "Bear")

                got = await self.follow_up("how do i craft better ammo", RDR2, chat, BEAR_IN_MIND, **how)

                self.assert_no_cover("Bear", got["done"])

    async def test_a_name_typed_in_another_chat_opens_nothing(self) -> None:
        await self.first_question("how do i beat the soul master", HOLLOW_KNIGHT, "Soul Master")
        kb_followup_memory.forget()
        chat = await self.first_question(ABOUT_SOUL_MASTER, HOLLOW_KNIGHT, "Soul Master")

        got = await self.follow_up("and in the second phase?", HOLLOW_KNIGHT, chat, "Soul Master dives.")

        self.assert_never_readable("Soul Master", got["done"])


class NothingElseIsCovered(_Chat):
    async def _soul_master_chat(self) -> str:
        return await self.first_question(ABOUT_SOUL_MASTER, HOLLOW_KNIGHT, "Soul Master")

    async def assert_left_alone(self, question: str, chat: str, **payload: Any) -> None:
        got = await self.follow_up(question, HOLLOW_KNIGHT, chat, "Soul Master dives.", **payload)
        self.assert_no_cover("Soul Master", got["done"])
        self.assertEqual(self.listed(chat), [])

    async def test_a_thank_you_and_an_off_topic_question(self) -> None:
        chat = await self._soul_master_chat()

        await self.assert_left_alone("thanks, that is great", chat)
        await self.assert_left_alone("what time is it?", chat)

    async def test_a_troubleshooting_question(self) -> None:
        chat = await self._soul_master_chat()

        got = await self.follow_up(
            "the game keeps crashing on proton, how do i fix it", HOLLOW_KNIGHT, chat, "Soul Master dives."
        )

        self.assert_no_cover("Soul Master", got["done"])
        self.assertEqual({"Soul Master", "False Knight"} & {n["name"] for n in self.listed(chat)}, set())

    async def test_a_new_chat_and_a_cleared_chat(self) -> None:
        await self._soul_master_chat()
        await self.assert_left_alone("and in the second phase?", self.new_chat())

        chat = await self._soul_master_chat()
        slot = load_slot(self.tmp, chat)
        assert slot is not None
        save_slot(self.tmp, {**slot, "turns": []})
        await self.assert_left_alone("and in the second phase?", chat)

    async def test_another_game_lends_nothing(self) -> None:
        """Hades' own bosses may be hidden there, as before. Hollow Knight's are not."""
        chat = await self._soul_master_chat()

        got = await self.follow_up("and in the second phase?", HADES, chat, "Go left.\n\nSoul Master dives.")

        self.assertIn("Soul Master dives.", _text_outside_spoiler_fences(got["done"]["response"]))
        self.assertEqual({"Soul Master", "False Knight"} & {n["name"] for n in self.listed(chat)}, set())

    async def test_spoilers_allowed_by_the_person(self) -> None:
        chat = await self._soul_master_chat()

        await self.assert_left_alone("spoilers are okay, and in the second phase?", chat)
        await self.assert_left_alone("and in the second phase?", chat, spoiler_consent=True)

    async def test_hide_less_the_library_off_and_a_game_with_no_story(self) -> None:
        chat = await self._soul_master_chat()
        self.settings = {**LIBRARY, "spoiler_tier": "open"}
        await self.assert_left_alone("and in the second phase?", chat)
        self.settings = {**LIBRARY, "use_local_knowledge_base": False}
        await self.assert_left_alone("in the second phase too?", chat)

        self.settings = dict(LIBRARY)
        kb_followup_memory.forget()
        chat = await self.first_question("how do i beat the dreadnought", DRG, "Glyphid Dreadnought")
        got = await self.follow_up("and in the second phase?", DRG, chat, "The Glyphid Dreadnought turns.")
        self.assert_no_cover("Glyphid Dreadnought", got["done"])

    async def test_a_chat_with_no_boss_in_it(self) -> None:
        """A first question that finds nothing, and one after it, are answered as before."""
        chat = self.new_chat()
        await self.assert_left_alone("and in the second phase?", chat)
        await self.assert_left_alone("in the second phase too?", chat)


if __name__ == "__main__":
    unittest.main()
