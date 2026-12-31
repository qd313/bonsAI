"""Title: What a name typed earlier must leave hidden

Purpose: A boss typed earlier in the chat stays in the open, and only him: a sentence that names him beside a boss
never typed stays covered, a hidden box the AI drew opens only for a boss the person asked how to fight, a last or
secret boss with no note counts only after such a question, the game's own title never counts, and a button's words
type no name even with words added to them.
Used for: spoilers/named_earlier.py and spoilers/beside_a_hidden_name.py, on the real ask path.
Solves: Each of these read a boss, or a twist, that the person had never typed.
Does not: Test what does open (test_named_earlier_stays_open.py) or the screen's own rule
(src/features/spoilers/namedEarlierStaysOpen.test.tsx).

How it works: the same real Ask, shipped library and stand-in AI as test_named_earlier_stays_open.py, whose
harness this borrows.
"""

from __future__ import annotations

import shutil
import tempfile
import unittest

# First: importing it stands in the Deck-only modules.
from test_named_earlier_stays_open import (
    HADES, HOLLOW_KNIGHT, LIBRARY, THEN, WAYS, NamedEarlierChat, outside_covers,
)
from kb_real_library_support import build_real_library

from backend.knowledge import kb_followup_memory
from backend.spoilers.strategy_entity_extraction import asks_how_to_fight

SILKSONG = {"appId": "1030300", "appName": "Hollow Knight: Silksong"}
MONSTER_HUNTER = {"appId": "582010", "appName": "Monster Hunter: World"}
ELDEN_RING = {"appId": "1245620", "appName": "ELDEN RING"}
FALLOUT = {"appId": "377160", "appName": "Fallout 4"}
PORTAL = {"appId": "620", "appName": "Portal 2"}
RED_DEAD = {"appId": "1174180", "appName": "Red Dead Redemption 2"}
BALDUR = {"appId": "1086940", "appName": "Baldur's Gate 3"}
SAN_ANDREAS = {"appId": "1547000", "appName": "Grand Theft Auto: San Andreas - The Definitive Edition"}
CYBERPUNK = {"appId": "1091500", "appName": "Cyberpunk 2077"}
NOTHING = {"appId": "", "appName": ""}
QUICK = {"answer_control": "quick"}

# (the first question, the game, the later answer, the name in it that must not be read)
TOLD_BESIDE_HIM = (
    ("how do i beat lace", SILKSONG, "In her last form she is Lost Lace, the final boss under the Citadel.",
     "Lost Lace"),
    ("how do i beat broken vessel", HOLLOW_KNIGHT, "Broken Vessel is moved by the Radiance, the last boss.",
     "Radiance"),
    ("how do i beat margit", ELDEN_RING,
     "Margit is really Morgott, the Omen King, whom you fight in Leyndell.", "Morgott"),
    ("is the last judge hard", SILKSONG, "The Last Judge guards the Citadel, where Grand Mother Silk rules.",
     "Grand Mother Silk"),
)


def _box(words: str) -> str:
    return f"```bonsai-spoiler\n{words}\n```\nKeep going."


def setUpModule() -> None:
    root = tempfile.mkdtemp(prefix="named-earlier-shut-library-")
    unittest.addModuleCleanup(shutil.rmtree, root, True)
    LIBRARY.update(build_real_library(root))


class Shut(NamedEarlierChat):
    async def after(self, first: str, game: dict, **how) -> str:
        chat = self.new_chat()
        await self.said(chat, first, "Wait.", game, **(how or QUICK))
        return chat


class ASentenceThatAlsoNamesAHiddenOne(Shut):
    async def test_stays_covered_when_finished(self) -> None:
        for first, game, answer, hidden in TOLD_BESIDE_HIM:
            for how in WAYS:
                with self.subTest(first=first, **how):
                    chat = await self.after(first, game, **how)

                    done = await self.said(chat, THEN, answer, game, **how)

                    self.assert_covered(hidden, done)

    async def test_never_readable_while_it_is_written_or_thought(self) -> None:
        for first, game, answer, hidden in TOLD_BESIDE_HIM:
            with self.subTest(first=first):
                chat = await self.after(first, game)
                thinking = f"I think of this: {answer} Then more words follow here."
                kb_followup_memory.forget()

                polls, done = await self.letter_by_letter(THEN, game, chat, answer, thinking=thinking)

                begun = answer[: answer.index(hidden) + len(hidden) - 2]  # the hidden name, nearly written
                for poll in polls:
                    shown = outside_covers(str(poll.get("partial_response") or "").split("```bonsai-spoiler")[0])
                    self.assertNotIn(begun, shown)
                    self.assertNotIn(hidden, str(poll.get("reasoning_partial") or ""))
                self.assert_covered(hidden, done)
                self.assertNotIn(hidden, str(done.get("reasoning_text") or ""))

    async def test_over_a_broken_line(self) -> None:
        for answer in ("Broken Vessel is moved by\nthe Radiance.", "Broken Vessel is moved by:\n- the Radiance."):
            with self.subTest(answer=answer):
                chat = await self.after("how do i beat broken vessel", HOLLOW_KNIGHT)

                done = await self.said(chat, THEN, answer, HOLLOW_KNIGHT, **QUICK)

                self.assert_covered("Radiance", done)

    async def test_the_sentence_beside_it_stays_open(self) -> None:
        for how in WAYS:
            with self.subTest(**how):
                chat = await self.after("how do i beat broken vessel", HOLLOW_KNIGHT, **how)

                done = await self.said(
                    chat, THEN, "Broken Vessel leaps.\n- Broken Vessel is moved by the Radiance.", HOLLOW_KNIGHT,
                    **how,
                )

                self.assert_open("Broken Vessel leaps.", done)
                self.assert_covered("Radiance", done)


class AMentionInThisQuestion(Shut):
    """A word in this question opens no last boss and no title beside the boss typed earlier."""

    async def test_keeps_the_sentence_covered(self) -> None:
        cases = (
            ("how do i beat deathclaw", FALLOUT, "my father wants to know, and in the second phase?",
             "Deathclaw guards Father.", "Father"),
            ("how do i beat theseus", HADES, "any more tips for hades?", "Theseus waits before Hades.", "Hades"),
        )
        for first, game, then, answer, hidden in cases:
            with self.subTest(then=then):
                chat = await self.after(first, game)

                done = await self.said(chat, then, answer, game, **QUICK)

                self.assert_covered(hidden, done)
                self.assertIn(hidden, self.told(chat, "spoiler_still_hidden"))


# (the first questions, the game, this question, the thinking, the name in it that must not be read)
BESIDE_IN_THE_THINKING = (
    (("how do i beat megaera",), HADES, "which bosses are there?",
     "Megaera comes first and Charon is a secret boss.", "Charon"),
    (("how do i beat the mantis lords",), HOLLOW_KNIGHT, "which bosses are there?",
     "The Mantis Lords come before the Radiance, the true last boss.", "Radiance"),
    (("how do i beat margit",), ELDEN_RING, "list all the bosses", "Margit is Morgott in disguise.", "Morgott"),
    (("how do i beat margit",), ELDEN_RING, "list all the bosses", "Margit and ```_Queen Marika_ wait.",
     "Marika"),
)

# Two bosses typed, one of them called by an everyday word: (the first questions, the game, the answer, hidden)
AFTER_TWO = (
    (("how do i beat widow", "tips for moorwing"), SILKSONG, "Widow serves Grand Mother Silk in the end.",
     "Grand Mother Silk"),
    (("how do i kill a deathclaw", "tips for the mirelurk queen"), FALLOUT,
     "The deathclaw is a lab beast, made on Father's order.", "Father"),
)

# (the answer after "how do i beat margit", what must not be read in it)
POINTS_BACK = (
    ("Margit is weak to bleed. He is really Morgott.", "Morgott"),
    ("Margit is weak to bleed.\nHis true name is Morgott.", "Morgott"),
    ("- Margit is weak to bleed.\n- That boss is Morgott.", "Morgott"),
    ("1. Margit is weak to bleed.\n2. The fight is a test for Morgott.", "Morgott"),
    ("## Margit\nHe is really Morgott.", "Morgott"),
    ("Margit is weak to bleed. He is fast. It is said that he is Morgott.", "Morgott"),
)


class TheThinkingBesideAList(Shut):
    """Asked for the list of bosses, the answer may show names. The thinking never may."""

    async def test_keeps_the_sentence_covered(self) -> None:
        for firsts, game, then, thinking, hidden in BESIDE_IN_THE_THINKING:
            with self.subTest(thinking=thinking):
                chat = await self.after(firsts[0], game)
                kb_followup_memory.forget()

                polls, done = await self.letter_by_letter(then, game, chat, "Wait.", thinking=thinking)

                for poll in polls:
                    self.assertNotIn(hidden, str(poll.get("reasoning_partial") or ""))
                self.assertNotIn(hidden, str(done.get("reasoning_text") or ""))


class AnEverydayNameAfterTwo(Shut):
    async def test_keeps_the_sentence_covered(self) -> None:
        for firsts, game, answer, hidden in AFTER_TWO:
            for how in WAYS:
                with self.subTest(first=firsts[0], **how):
                    chat = await self.after(firsts[0], game, **how)
                    await self.said(chat, firsts[1], "Wait.", game, **how)
                    kb_followup_memory.forget()

                    polls, done = await self.letter_by_letter(
                        "and in the second phase?", game, chat, answer, thinking=f"Let me see. {answer}", **how
                    )

                    for poll in polls:
                        self.assertNotIn(hidden, outside_covers(str(poll.get("partial_response") or "")))
                        self.assertNotIn(hidden, str(poll.get("reasoning_partial") or ""))
                    self.assert_covered(hidden, done)


class AnotherBossInTheThinking(Shut):
    async def test_stays_hidden_where_its_name_is_an_ordinary_word(self) -> None:
        """"Deathclaw" is a name by how the thinking uses it, also where the sentence showing so is hidden."""
        chat = await self.after("how do i beat mirelurk queen", FALLOUT, ask_mode="strategy")
        thinking = "Mirelurk\nqueen hits, then Deathclaw strikes! Run.\n1. DEATHCLAW waits in the hall."

        kb_followup_memory.forget()

        polls, _done = await self.letter_by_letter(
            THEN, FALLOUT, chat, "Wait for it, then run.", thinking=thinking, ask_mode="strategy"
        )

        self.assertNotIn("DEATHCLAW waits", str(polls[-1].get("reasoning_partial") or ""))


class ASentenceThatPointsBack(Shut):
    async def test_to_the_typed_boss_and_names_a_hidden_one(self) -> None:
        for answer, hidden in POINTS_BACK:
            with self.subTest(answer=answer):
                chat = await self.after("how do i beat margit", ELDEN_RING)
                kb_followup_memory.forget()

                polls, done = await self.letter_by_letter(THEN, ELDEN_RING, chat, answer, thinking=answer)

                for poll in polls:
                    shown = str(poll.get("partial_response") or "").split("```bonsai-spoiler")[0]
                    self.assertNotIn(hidden[:-2], shown)
                    self.assertNotIn(hidden, str(poll.get("reasoning_partial") or ""))
                self.assert_covered(hidden, done)
                self.assertNotIn(hidden, str(done.get("reasoning_text") or ""))

    async def test_another_paragraph_or_no_pointing_word_changes_nothing(self) -> None:
        for answer in (
            "Margit is weak to bleed.\n\nHe is nothing like Morgott.",
            "Margit is weak to bleed. Morgott is another fight.",
        ):
            with self.subTest(answer=answer):
                chat = await self.after("how do i beat margit", ELDEN_RING)

                done = await self.said(chat, THEN, answer, ELDEN_RING, **QUICK)

                self.assert_open("Morgott", done)
                self.assert_open("Margit", done)


class WhileItIsWritten(Shut):
    async def test_no_words_show_and_then_get_covered(self) -> None:
        """A short form, a closing quote and a line that goes on further in end no sentence."""
        answers = (
            "Margit vs. Morgott is the same man.",
            "Margit, Mr. Morgott himself, waits.",
            "Margit says \"jump.\" and is Morgott.",
            "Margit (the guard.) is Morgott.",
            "- Margit jumps\n  *and* turns into Morgott.",
        )
        for answer in answers:
            with self.subTest(answer=answer):
                chat = await self.after("how do i beat margit", ELDEN_RING)
                kb_followup_memory.forget()

                polls, _done = await self.letter_by_letter(THEN, ELDEN_RING, chat, answer)

                for poll in polls:
                    shown = str(poll.get("partial_response") or "").split("```bonsai-spoiler")[0]
                    self.assertNotIn("Margit", shown, "shown, and covered later")

    async def test_nor_in_a_list_of_the_bosses(self) -> None:
        """A link's dot ends no sentence, and what follows makes the whole of it one of the story."""
        chat = await self.after("how do i beat the radiance", HOLLOW_KNIGHT)
        kb_followup_memory.forget()

        polls, _done = await self.letter_by_letter(
            "which bosses are there?", HOLLOW_KNIGHT, chat,
            "Radiance and [Soul Master](http://a.b) are who is really behind it.",
        )

        for poll in polls:
            shown = str(poll.get("partial_response") or "").split("```bonsai-spoiler")[0]
            self.assertNotIn("Radiance", shown, "shown, and covered later")

    async def test_thinking_that_is_so_far_one_everyday_word(self) -> None:
        """"Widow" alone may still be "widowed": nothing is left to show, which used to stop the answer."""
        for firsts in (("how do i beat widow", "tips for moorwing"), ("how do i beat widow",)):
            with self.subTest(firsts=firsts):
                chat = await self.after(firsts[0], SILKSONG)
                for more in firsts[1:]:
                    await self.said(chat, more, "Wait.", SILKSONG, **QUICK)
                kb_followup_memory.forget()

                polls, done = await self.letter_by_letter(
                    "and then?", SILKSONG, chat, "Jump over her, then dash.", thinking="Widow is fast. I will say so."
                )

                self.assertTrue(done.get("success"), done.get("response"))


class ANameOverABrokenLine(Shut):
    async def test_is_still_a_hidden_name(self) -> None:
        chat = await self.after("how do i beat rathalos", MONSTER_HUNTER)

        done = await self.said(
            chat, THEN, '## "Furious\nRajang" joins Rathalos here.', MONSTER_HUNTER, **QUICK
        )

        self.assertNotIn("Rajang", outside_covers(str(done["response"])))


class ACoverOverTheWholeAnswer(Shut):
    async def test_stays_where_broken_marks_brought_it(self) -> None:
        answer = (
            "Grand Mother Silk waits. \n```bonsai-spoiler\nLast Judge: **Last Judge** hits. `Last Judge` falls; "
            "```bonsai-spoiler `Last Judge` again.) who is really\nmoves fast.\"\n```."
        )
        chat = await self.after("is the last judge hard", SILKSONG)

        done = await self.said(chat, "and then?", answer, SILKSONG, **QUICK)

        self.assert_covered("Grand Mother Silk", done)


class AButtonDrawnByThePlugin(Shut):
    async def test_a_choice_and_a_step_that_name_both_lose_both(self) -> None:
        answer = (
            "Wait.\n```bonsai-strategy-branches\n"
            '{"question": "Where are you?", "options": [{"id": "a", "label": "Margit, who is Morgott"},'
            ' {"id": "b", "label": "Margit at the bridge"}]}\n```'
        )
        chat = await self.after("how do i beat margit", ELDEN_RING, ask_mode="strategy")

        done = await self.said(chat, THEN, answer, ELDEN_RING, ask_mode="strategy")

        labels = [option["label"] for option in done["strategy_guide_branches"]["options"]]
        self.assertNotIn("Margit", labels[0])
        self.assertIn("Margit", labels[1])

    async def test_also_beside_a_list_of_the_bosses(self) -> None:
        answer = (
            "Wait.\n```bonsai-strategy-branches\n"
            '{"question": "Where are you?", "options": [{"id": "a", "label": "Margit, who is Morgott"},'
            ' {"id": "b", "label": "Margit at the bridge"}]}\n```'
        )
        chat = await self.after("how do i beat margit", ELDEN_RING, ask_mode="strategy")

        done = await self.said(chat, "list all the bosses", answer, ELDEN_RING, ask_mode="strategy")

        self.assertNotIn("Margit", done["strategy_guide_branches"]["options"][0]["label"])


class ABoxTheAiDrew(Shut):
    """The screen opens a box by itself only for a name handed to it, with none of the hidden ones in the box."""

    async def opens(self, chat: str, name: str, words: str) -> bool:
        """The screen's rule, on what the saved answer tells it."""
        typed, hidden = self.told(chat), self.told(chat, "spoiler_still_hidden")
        return name in typed and name in words and not any(one in words for one in hidden)

    async def test_only_a_mention_opens_none(self) -> None:
        cases = (
            ("where do i look for shaun first", FALLOUT, "what is the institute?",
             "Shaun is an old man now and leads the Institute.", ("Shaun",)),
            ("how do i get past glados", PORTAL, "who was cave johnson's assistant?",
             "Caroline. She was turned into GLaDOS.", ("GLaDOS",)),
            ("how do i upgrade dutch's lodging", RED_DEAD, "why is there a wolf in arthur's dreams?",
             "Arthur is dying of tuberculosis, and Dutch leaves him behind.", ("Dutch",)),
            ("should i trust the emperor", BALDUR, "who was balduran?",
             "The Emperor himself: he was Balduran before he became a mind eater.", ("Emperor", "The Emperor")),
            ("where can i buy smoke grenades", SAN_ANDREAS, "why was cj's mother killed?",
             "Smoke sold out Grove Street and set it up.", ("Smoke",)),
            ("is the last judge hard", SILKSONG, "what is in the citadel?", "The Last Judge stands there.",
             ("Last Judge",)),
        )
        for first, game, then, words, names in cases:
            with self.subTest(first=first):
                chat = await self.after(first, game)

                await self.said(chat, then, _box(words), game, **QUICK)

                for name in names:
                    self.assertNotIn(name, self.told(chat))

    async def test_a_box_that_also_holds_the_game_s_boss(self) -> None:
        cases = (
            ("how do i beat theseus", HADES, "Theseus",
             "Theseus is only the start. After him you fight Hades, your father."),
            ("how do i beat the mantis lords", HOLLOW_KNIGHT, "Mantis Lords",
             "The Mantis Lords guard the way, and Hollow Knight is the last fight."),
        )
        for first, game, typed, words in cases:
            for how in WAYS:
                with self.subTest(first=first, **how):
                    chat = await self.after(first, game, **how)

                    await self.said(chat, THEN, _box(words), game, **how)

                    self.assertIn(typed, self.told(chat), "his own box still opens")
                    self.assertFalse(await self.opens(chat, typed, words), self.told(chat, "spoiler_still_hidden"))


class TheLastAndTheTitle(Shut):
    async def test_a_list_keeps_them_hidden(self) -> None:
        cases = (
            ("any beginner tips for hades?", HADES, "1. Megaera\n2. Theseus and Asterius\n3. Hades", "Hades"),
            ("any beginner tips for hades?", NOTHING, "1. Megaera\n2. Theseus and Asterius\n3. Hades", "Hades"),
            ("hades is hard, what weapon is best?", HADES, "- **Megaera**\n- **Hades** on the surface", "Hades"),
            ("how do i beat hades", HADES, "1. Megaera\n2. Hades", "Hades"),
            ("hollow knight tips please", HOLLOW_KNIGHT,
             "- False Knight\n- Hollow Knight, sealed in the Black Egg", "Hollow Knight"),
            ("how do i beat the hollow knight", HOLLOW_KNIGHT,
             "- False Knight\n- Hollow Knight, sealed in the Black Egg", "Hollow Knight"),
            ("my father plays this with me, any tips?", FALLOUT,
             "- Mirelurk queen\n- Father, who runs the Institute", "Father"),
            ("where can i buy smoke grenades", SAN_ANDREAS, "- Tenpenny\n- Smoke, in his palace", "Smoke"),
            ("how do i beat phantom ganon", {"appId": "", "appName": "The Legend of Zelda: Ocarina of Time"},
             "- Phantom Ganon\n- Ganon at the top", "Ganon at"),
        )
        for first, game, answer, hidden in cases:
            for how in WAYS:
                with self.subTest(first=first, game=game["appName"], **how):
                    chat = await self.after(first, game, **how)
                    if not game["appName"]:
                        game = HADES

                    done = await self.said(chat, "which bosses are there?", answer, game, **how)

                    self.assertNotIn(hidden, outside_covers(str(done["response"])), done["response"])

    async def test_the_fight_question_still_opens_one_in_a_list(self) -> None:
        for first, game, name in (
            ("how do i beat father", FALLOUT, "Father"),
            ("any tips for shaun?", FALLOUT, "Shaun"),
            ("radiance boss fight", HOLLOW_KNIGHT, "Radiance"),
            ("how do i beat father in fallout 4", FALLOUT, "Father"),
        ):
            with self.subTest(first=first):
                chat = await self.after(first, game, ask_mode="strategy")

                done = await self.said(
                    chat, "which bosses are there?", f"- Gruz\n- {name}", game, ask_mode="strategy"
                )

                self.assert_open(name, done)

    async def test_a_boss_whose_name_holds_a_last_boss_s(self) -> None:
        """"Adam Smasher" typed: his sentences open, though "Smasher" alone is one of the last bosses."""
        chat = await self.after("how do i beat adam smasher", CYBERPUNK)

        done = await self.said(chat, THEN, "Adam Smasher charges.", CYBERPUNK, **QUICK)

        self.assert_open("Adam Smasher", done)


class TheFightQuestion(unittest.TestCase):
    """What counts as asking how to fight somebody."""

    def test_a_boss_with_a_note(self) -> None:
        for question, name in (
            ("how do i beat the soul master?", "Soul Master"),
            ("tips for beating margit", "Margit"),
            ("margit boss fight", "Margit"),
            ("how do i beat margit he keeps killing me", "Margit"),
            ("how do i beat theseus and asterius", "Asterius"),
            ("how do i kill a strider", "Strider"),
        ):
            with self.subTest(question=question):
                self.assertTrue(asks_how_to_fight(question, name))
        for question in ("who is margit?", "is margit hard", "how do i get past margit",
                         "how do i kill time before margit"):
            with self.subTest(question=question):
                self.assertFalse(asks_how_to_fight(question, "Margit"))

    def test_a_last_boss_must_be_all_that_is_asked_about(self) -> None:
        for question, name in (
            ("how do i beat father", "Father"),
            ("how do i beat the radiance, please", "Radiance"),
            ("how do i beat the radiance in the second phase", "Radiance"),
            ("how do i beat the radiance phase two", "Radiance"),
            ("radiance boss fight", "Radiance"),
            ("how do i beat the one who waits", "The One Who Waits"),
            ("shaun tips", "Shaun"),
        ):
            with self.subTest(question=question):
                self.assertTrue(asks_how_to_fight(question, name, alone=True))
        for question, name in (
            ("how do i deal with smoke grenades", "Smoke"),
            ("how do i beat the synths guarding father", "Father"),
            ("how do i beat my father's high score", "Father"),
            ("my father plays this with me, any tips?", "Father"),
            ("how do i beat the nightmare king grimm", "Nightmare King"),
            ("how do i beat the boss after radiance", "Radiance"),
            ("how do i deal with smoke in the burning house", "Smoke"),
            ("how do i deal with father at the end", "Father"),
            ("tips for shaun, my little brother who just started", "Shaun"),
            ("tips for a father with little time", "Father"),
            ("how do i beat father and son co-op night", "Father"),
        ):
            with self.subTest(question=question):
                self.assertFalse(asks_how_to_fight(question, name, alone=True))
        self.assertFalse(asks_how_to_fight("how do i beat phantom ganon", "Ganon", longer=("Phantom Ganon",)))

    def test_a_fight_word_in_another_kind_of_question_asks_for_no_way_to_win(self) -> None:
        for question, name in (
            ("should i kill shaun", "Shaun"), ("so what happens if i kill the emperor?", "The Emperor"),
            ("why does arthur fight dutch", "Dutch"), ("where do i farm runes to beat margit", "Margit"),
            ("should i kill minthara or save her", "Minthara"),
        ):
            with self.subTest(question=question):
                self.assertFalse(asks_how_to_fight(question, name))
                self.assertFalse(asks_how_to_fight(question, name, alone=True))
        for question, name in (
            ("why is he so fast? how do i beat margit", "Margit"), ("what is the best way to beat margit", "Margit"),
            ("how do i kill Mr. House", "Mr. House"), ("i am stuck. tips for margit please", "Margit"),
        ):
            with self.subTest(question=question):
                self.assertTrue(asks_how_to_fight(question, name))

    def test_a_last_boss_counts_only_when_a_way_to_win_is_asked_for(self) -> None:
        for question, name in (
            ("does arthur beat dutch", "Dutch"), ("can i kill shaun", "Shaun"), ("do you fight glados", "GLaDOS"),
            ("i want to know if i should kill shaun", "Shaun"), ("will i fight dutch", "Dutch"),
            ("is it possible to kill father", "Father"), ("hey, should i kill shaun", "Shaun"),
            ("spoiler free: did arthur kill dutch", "Dutch"), ("how does arthur kill dutch", "Dutch"),
        ):
            with self.subTest(question=question):
                self.assertFalse(asks_how_to_fight(question, name, alone=True))
        for question, name in (
            ("how to beat the radiance", "Radiance"), ("how the hell do i kill dutch", "Dutch"),
            ("i can't beat the radiance", "Radiance"), ("beat the radiance", "Radiance"),
            ("help me beat glados please", "GLaDOS"), ("best way to kill father", "Father"),
        ):
            with self.subTest(question=question):
                self.assertTrue(asks_how_to_fight(question, name, alone=True))


class AButtonsWordsWithMoreAdded(Shut):
    async def test_type_no_name(self) -> None:
        for name, game in (("Margit, the Fell Omen", ELDEN_RING), ("Soul Master", HOLLOW_KNIGHT)):
            for sent in (
                f"How do I get \u201c{name}\u201d? in one line",
                f"Give a shorter answer. Original question: How do I get \u201c{name}\u201d? in one line",
                f"please: Explain \"{name}\" further, in short",
                f"Explain \"{name}\" further \u2014 what does it mean and how should I use it? briefly",
            ):
                with self.subTest(sent=sent):
                    chat = await self.after(sent, game)

                    done = await self.said(chat, THEN, f"{name.split(',')[0]} jumps.", game, **QUICK)

                    self.assert_covered(name.split(",")[0], done)
                    self.assertEqual(self.told(chat), [])


if __name__ == "__main__":
    unittest.main()
