"""Title: A boss typed earlier in the same chat stays in the open

Purpose: "How do I beat the Soul Master?" and then "and in the second phase?": the second answer must show his
name, while it is written, when it is finished and in the chat opened again, in Quick, Auto and Strategy alike.
Every boss never typed stays covered.
Used for: spoilers/named_earlier.py, on the real ask path.
Solves: The second question does not hold his name, so its answer hid what the answer above had already said.
Does not: Test what keeps a name shut (test_named_earlier_limits.py) or the screen's own opening rule
(src/features/spoilers/namedEarlierStaysOpen.test.tsx).

How it works: the whole shipped library, word search only, the real background Ask with its saved chats, and a
stand-in AI that writes a few letters at a time.
"""

from __future__ import annotations

import re
import shutil
import tempfile
import unittest
from typing import Any

from backend_module_stubs import install_fcntl_and_decky_stubs, install_pwd_stub

install_fcntl_and_decky_stubs()
install_pwd_stub()

from kb_real_library_support import build_real_library  # noqa: E402
from whole_ask_support import WholeAskHarness  # noqa: E402

from backend.knowledge import kb_followup_memory  # noqa: E402

HOLLOW_KNIGHT = {"appId": "367520", "appName": "Hollow Knight"}
HADES = {"appId": "1145360", "appName": "Hades"}
THEN = "and in the second phase?"
#: The three ways of asking, as the screen sends them.
WAYS = ({"answer_control": "quick"}, {"answer_control": "auto"}, {"ask_mode": "strategy"})

LIBRARY: dict[str, Any] = {}


def outside_covers(text: str) -> str:
    """``text`` with every cover taken out, the whole-answer kind ("bonsai-spoiler shut") too."""
    return re.sub(r"```bonsai-spoiler[^\n]*\n.*?```\n?", "", text, flags=re.DOTALL)


def setUpModule() -> None:
    root = tempfile.mkdtemp(prefix="named-earlier-library-")
    unittest.addModuleCleanup(shutil.rmtree, root, True)
    LIBRARY.update(build_real_library(root))


class NamedEarlierChat(WholeAskHarness):
    """A chat on the real library, asked one question after another."""

    async def asyncSetUp(self) -> None:
        await super().asyncSetUp()
        self.settings = dict(LIBRARY)
        kb_followup_memory.forget()
        self.addCleanup(kb_followup_memory.forget)

    async def said(self, chat: str, question: str, answer: str, game: dict, **how: Any) -> dict[str, Any]:
        """One Ask in ``chat`` whose stand-in AI writes ``answer``. The finished result."""
        kb_followup_memory.forget()
        self.answer = answer
        return (await self.ask(question, chat=chat, game=game, **how))["done"]

    def listed(self, chat: str) -> list[dict]:
        """The note list the last saved answer keeps, which is what a reopened chat draws from."""
        return (self.saved_answers(chat)[-1].get("transparency") or {}).get("kb_attached_notes") or []

    def told(self, chat: str, what: str = "spoiler_typed_names") -> list[str]:
        """The names the screen is told of under ``what``, from the saved chat."""
        return [name for note in self.listed(chat) for name in note.get(what, [])]

    def assert_open(self, name: str, done: dict) -> None:
        self.assertIn(name, outside_covers(str(done["response"])), done["response"])

    def assert_covered(self, name: str, done: dict) -> None:
        self.assertIn(name, str(done["response"]), "covered, not dropped")
        self.assertNotIn(name, outside_covers(str(done["response"])), done["response"])


class TypedEarlierIsOpen(NamedEarlierChat):
    async def after_soul_master(self, **how: Any) -> str:
        """A new chat in which the person has typed his name."""
        chat = self.new_chat()
        await self.said(chat, "how do i beat the soul master", "Wait.", HOLLOW_KNIGHT, **how)
        return chat

    async def test_in_quick_auto_and_strategy(self) -> None:
        for how in WAYS:
            with self.subTest(**how):
                chat = await self.after_soul_master(**how)

                done = await self.said(chat, THEN, "In the second phase Soul Master dives.", HOLLOW_KNIGHT, **how)

                self.assert_open("Soul Master", done)
                self.assertNotIn("bonsai-spoiler", done["response"])
                self.assertIn("Soul Master", self.told(chat))
                self.assertNotIn(
                    "Soul Master", [n["name"] for n in self.listed(chat) if n.get("spoiler_protected")]
                )

    async def test_never_covered_while_it_is_written(self) -> None:
        for how in WAYS:
            with self.subTest(**how):
                chat = await self.after_soul_master(**how)
                answer = "<bonsai-status>Looking at Soul Master</bonsai-status>\nJump when Soul Master dives."

                kb_followup_memory.forget()
                polls, done = await self.letter_by_letter(THEN, HOLLOW_KNIGHT, chat, answer, **how)

                self.assertGreater(len(polls), 30)
                for poll in polls:
                    self.assertNotIn("bonsai-spoiler", str(poll.get("partial_response") or ""), poll)
                self.assert_open("Soul Master", done)

    async def test_a_boss_never_typed_stays_covered_beside_him(self) -> None:
        for how in WAYS:
            with self.subTest(**how):
                chat = await self.after_soul_master(**how)

                done = await self.said(
                    chat, THEN, "Soul Master dives. False Knight does not.", HOLLOW_KNIGHT, **how
                )

                self.assert_open("Soul Master", done)
                self.assert_covered("False Knight", done)
                # The screen must not open a cover the AI wrote around both of them.
                self.assertIn("False Knight", self.told(chat, "spoiler_still_hidden"))
                self.assertNotIn("Soul Master", self.told(chat, "spoiler_still_hidden"))

    async def test_the_third_question_and_a_restarted_plugin(self) -> None:
        """Nothing of this is kept in memory: the saved chat is what is read."""
        chat = self.new_chat()
        await self.said(chat, "how do i beat the soul master", "Wait.", HOLLOW_KNIGHT, answer_control="quick")
        await self.said(chat, THEN, "He dives.", HOLLOW_KNIGHT, answer_control="quick")

        done = await self.said(chat, "why do i keep losing there?", "Soul Master dives.", HOLLOW_KNIGHT,
                               answer_control="quick")

        self.assert_open("Soul Master", done)
        self.assertIn("Soul Master", self.told(chat))

    async def test_a_suggestion_under_an_answer_counts_for_the_question_it_asks_about(self) -> None:
        chat = self.new_chat()
        chip = "Give a shorter answer—key points only, minimal preamble. Original question: how do i beat the soul master"
        await self.said(chat, chip, "Wait.", HOLLOW_KNIGHT, answer_control="quick")

        done = await self.said(chat, THEN, "Soul Master dives.", HOLLOW_KNIGHT, answer_control="quick")

        self.assert_open("Soul Master", done)

    async def test_in_a_list_of_the_bosses(self) -> None:
        """The library holds no note on the Radiance. A list hides that name until the person has typed it."""
        for typed, check in (("the boss at the end of the dream", self.assert_covered),
                             ("the radiance", self.assert_open)):
            with self.subTest(typed=typed):
                chat = self.new_chat()
                await self.said(chat, f"how do i beat {typed}", "Wait.", HOLLOW_KNIGHT, ask_mode="strategy")

                done = await self.said(
                    chat, "which bosses are there?", "Gruz Mother, Mantis Lords and the Radiance.", HOLLOW_KNIGHT,
                    ask_mode="strategy",
                )

                check("Radiance", done)

    async def test_one_of_two_bosses_of_a_note(self) -> None:
        for how in WAYS:
            with self.subTest(**how):
                chat = self.new_chat()
                done = await self.two_bosses(chat, "how do i beat theseus", **how)

                self.assert_open("Theseus", done)
                self.assert_covered("Asterius", done)
                self.assertIn("Theseus", self.told(chat))
                self.assertNotIn("Theseus and Asterius", self.told(chat))
                self.assertIn("Asterius", self.told(chat, "spoiler_still_hidden"))

    async def test_both_bosses_of_a_note(self) -> None:
        for how in WAYS:
            with self.subTest(**how):
                done = await self.two_bosses(self.new_chat(), "how do i beat theseus and asterius", **how)

                self.assert_open("Theseus", done)
                self.assert_open("Asterius", done)

    async def two_bosses(self, chat: str, first: str, **how: Any) -> dict[str, Any]:
        """Hades has one note on two bosses. ``first``, then a follow-up whose answer names them both."""
        await self.said(chat, first, "Wait.", HADES, **how)
        return await self.said(chat, THEN, "Theseus charges. Asterius stomps.", HADES, **how)

if __name__ == "__main__":
    unittest.main()
