"""The Deck's power limits, copied into an answer that is not about power, are cut out of it: in the
finished answer, at every moment while it is written, and in what Stop keeps. Plan 118, package 11.

Tested where a person reads it. The copied sentences are ones saved from real answers.
"""

import asyncio
import tempfile
import threading
import unittest

from backend_module_stubs import install_fcntl_and_decky_stubs

install_fcntl_and_decky_stubs()

from backend.answer.response_verify import _fence_opener_is_spoiler, _split_fenced_segments  # noqa: E402
from backend.answer.response_verify import build_live_spoiler_cover  # noqa: E402
from backend.ask.ollama_stream_delta import make_delta_publisher  # noqa: E402
from backend.ask.stop_keeps_prose import STOPPED_TEXT_KEY  # noqa: E402
from backend.power.copied_range import cut_copied_power_range, question_may_be_about_power  # noqa: E402
from test_user_notes_in_ask import _ask, _FakePlugin  # noqa: E402

COPY = "The Steam Deck APU supports a TDP range of 3-15 watts and a GPU clock of 200-1600 MHz."
GAME_Q = "what changes if I turn on hardcore mode?"
POWER_Q = "what settings stop my Deck getting hot in Hades?"
LEAK = (
    "Hardcore mode makes hunger matter.\n\n"
    f"Food spoils faster too. {COPY} You must stay within these hardware limits.\n\n"
    "Hardware appendix\n"
    f"{COPY}"
)
CLEAN = "Hardcore mode makes hunger matter.\n\nFood spoils faster too."


class FinishedAnswerTests(unittest.TestCase):
    def _screen(self, question, answer):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)

        class Plugin(_FakePlugin):
            async def ask_ollama(self, *args, **kwargs):
                return {"success": True, "response": answer, "model": "test-model"}

        return _ask(Plugin(tmp.name), question=question)["response"]

    def test_a_game_answer_loses_the_copied_limits(self):
        self.assertEqual(self._screen(GAME_Q, LEAK), CLEAN)

    def test_a_power_question_keeps_every_word(self):
        self.assertIn(COPY, self._screen(POWER_Q, f"Cap the frame rate at 40. {COPY}"))

    def test_ordinary_talk_of_limits_stays(self):
        text = "This is usually the game pushing the hardware limits. Lower the draw distance."
        self.assertEqual(self._screen("why does it crash in dogtown?", text), text)

    def test_an_answer_that_is_only_a_copy_is_not_emptied(self):
        self.assertIn("TDP range", self._screen(GAME_Q, COPY))


LIMITS = "You can go from 3 to 15 watts."
BLOCK = '{"tdp_watts": 8, "gpu_clock_mhz": null}'


def _chat(*questions):
    """A saved chat as the back end reads it: the last question is the one being asked now."""
    turns = []
    for question in questions[:-1]:
        turns += [{"role": "user", "text": question}, {"role": "assistant", "text": "Sure."}]
    return {"id": "c1", "turns": turns + [{"role": "user", "text": questions[-1]}]}


class FollowUpTests(unittest.TestCase):
    """A follow-up in a chat about power shows no sign of it, and keeps its limits."""

    def _finished(self, answer, *questions):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)

        class Plugin(_FakePlugin):
            def chat_for_request(self, request_id):
                return _chat(*questions)

            async def ask_ollama(self, *args, **kwargs):
                return {"success": True, "response": answer, "model": "test-model"}

        return _ask(Plugin(tmp.name), question=questions[-1])["response"]

    def _both(self, answer, *questions):
        """What is on screen at the last moment of writing, and when finished."""
        plugin = _LivePlugin(_chat(*questions))
        on_delta = _publisher(plugin, questions[-1])
        for upto in range(1, len(answer) + 1):
            on_delta(answer[:upto], False, raw_text=answer[:upto])
        written = plugin.shown[-1]
        on_delta(answer, True)
        return written, plugin.shown[-1], self._finished(answer, *questions)

    def test_the_question_before_was_about_power(self):
        for questions in (
            ("What TDP for Hades?", "what are the limits?"),
            ("What TDP for Hades?", "how low can I go?"),
            ("What TDP for Hades?", "what are the limits?", "how low can I go?"),
        ):
            with self.subTest(questions=questions):
                answer = f"It depends. {LIMITS}"
                self.assertEqual(self._both(answer, *questions), (answer, answer, answer))

    def test_a_game_chat_is_still_cut(self):
        written, done, finished = self._both(f"It depends. {LIMITS}", "who is the first boss?", "how low can I go?")
        self.assertEqual((written, done, finished), ("It depends.",) * 3)

    def test_a_power_question_long_ago_does_not_count(self):
        chat = ("What TDP for Hades?", "who is the first boss?", "where is the key?", "how low can I go?")
        self.assertEqual(self._finished(f"It depends. {LIMITS}", *chat), "It depends.")

    def test_an_answer_with_a_power_suggestion_keeps_its_limits(self):
        answer = f"It depends. {LIMITS}\n{BLOCK}"
        written, done, finished = self._both(answer, "how low can I go?")
        for text in (written, done, finished):
            self.assertIn(LIMITS, text)
            self.assertNotIn("tdp_watts", text)

    def test_stop_keeps_them_too(self):
        plugin = _LivePlugin(_chat("What TDP for Hades?", "what are the limits?"))
        on_delta = _publisher(plugin, "what are the limits?")
        raw = f"It depends. {LIMITS} And"
        on_delta(raw, False, raw_text=raw, stopped=True)
        self.assertIn(LIMITS, plugin._partial_stream_snapshot[STOPPED_TEXT_KEY])


class _LivePlugin:
    def __init__(self, chat=None):
        self.chat = chat or {}
        self.shown = []
        self._partial_response_lock = threading.Lock()
        self._partial_stream_snapshot = {"request_id": 1}

    def chat_for_request(self, request_id):
        return self.chat

    def _publish_thinking_phase_key(self, *args, **kwargs):
        pass

    def _update_partial_response(self, rid, text, done, *args, **kwargs):
        self.shown.append(text)


def _publisher(plugin, question, names=()):
    cover = build_live_spoiler_cover(
        consent=False, strategy_domain=bool(names), app_name="Hades", question=question,
        system_content="", names_to_cover=names,
    )
    return make_delta_publisher(
        plugin, 1, threading.Event(), {"question": question, "app_name": "Hades"}, cover, False, False
    )


class WhileWrittenTests(unittest.TestCase):
    def _write(self, question, answer, names=()):
        plugin = _LivePlugin()
        on_delta = _publisher(plugin, question, names)
        for upto in range(1, len(answer) + 1):
            on_delta(answer[:upto], False, raw_text=answer[:upto])
        on_delta(answer, True)
        return plugin.shown

    def test_no_moment_shows_the_copied_limits(self):
        shown = self._write(GAME_Q, LEAK)
        for text in shown:
            for word in ("TDP", "APU", "200-1600", "3-15", "appendix", "hardware limits"):
                self.assertNotIn(word, text)
        self.assertEqual(shown[-1], CLEAN)

    def test_a_power_question_is_written_as_before(self):
        answer = f"Cap the frame rate at 40. {COPY}"
        self.assertEqual(self._write(POWER_Q, answer)[-1], answer)
        self.assertIn("Cap the frame rate at 40. The Steam Deck APU", self._write(POWER_Q, answer)[60])

    def test_stop_keeps_no_copy_either(self):
        plugin = _LivePlugin()
        on_delta = _publisher(plugin, GAME_Q)
        raw = f"Hardcore mode makes hunger matter. {COPY} And"
        on_delta(raw, False, raw_text=raw, stopped=True)
        kept = plugin._partial_stream_snapshot[STOPPED_TEXT_KEY]
        self.assertIn("hunger matter", kept)
        self.assertNotIn("TDP", kept)

    def test_a_covered_name_stays_covered_at_every_moment(self):
        answer = f"Start with the sword. {COPY} Megaera is the first boss.\n\nDash often."
        for text in self._write("who is first?", answer, names=("Megaera",)):
            self.assertNotIn("Megaera", _readable(text))


def _readable(text):
    return "".join(
        chunk for kind, chunk in _split_fenced_segments(text + "\n")
        if not (kind == "fence" and _fence_opener_is_spoiler(chunk))
    )


class CoverAndBoxTests(unittest.TestCase):
    def test_nothing_inside_a_box_or_cover_is_touched(self):
        for text in (
            f"Spoiler below.\n```bonsai-spoiler\n{COPY}\n```\nDone.",
            f"```\n{COPY}\n```",
            f"~~~bonsai-spoiler\nThe king dies. {COPY}\n",
            f"Read on ```bonsai-spoiler\n{COPY}\n```",
        ):
            with self.subTest(text=text):
                self.assertEqual(cut_copied_power_range(text, GAME_Q), text)

    def test_a_table_is_left_alone(self):
        for table in (
            "| Setting | TDP range 3-15 watts |\n| --- | --- |\n| Handheld | 8 |",
            "| Part | Limit |\n| --- | --- |\n| APU | 3-15 watts |",
            "> | TDP | 3 to 15 |",
        ):
            answer = f"Here it is.\n\n{table}"
            with self.subTest(table=table):
                self.assertEqual(cut_copied_power_range(answer, GAME_Q), answer)
                for upto in range(answer.index("|") + 1, len(answer) + 1):
                    part = answer[:upto]
                    self.assertEqual(cut_copied_power_range(part, GAME_Q, writing=True), part)

    def test_a_copy_between_two_covers_goes_and_both_stay_shut(self):
        text = (
            f"```bonsai-spoiler\nThe king dies.\n```\n{COPY}\n```bonsai-spoiler\nThe queen lives.\n```\n"
            f"1. {COPY} Bring water.\n- {COPY}\n- Sleep."
        )
        out = cut_copied_power_range(text, GAME_Q)
        self.assertNotIn("TDP", out)
        self.assertNotIn("king", _readable(out))
        self.assertNotIn("queen", _readable(out))
        self.assertIn("1. Bring water.\n- Sleep.", out)

    def test_an_unfinished_sentence_is_held_back_only_while_it_may_be_a_copy(self):
        for start in ("The Steam Deck APU", "Hardware appendix"):
            with self.subTest(start=start):
                self.assertEqual(cut_copied_power_range(f"Go left. {start}", GAME_Q, writing=True), "Go left.")
        # Nothing shows a copy until the sign itself, so only the words from there on wait.
        self.assertEqual(
            cut_copied_power_range("Go left. You can use the TDP", GAME_Q, writing=True), "Go left. You can use the"
        )
        going_on = "Go left. The Steam Deck controls work well"
        self.assertEqual(cut_copied_power_range(going_on, GAME_Q, writing=True), going_on)


_ORDINARY_ANSWERS = (
    "The Steam Deck's screen is 7 inches. The boss waits at the end.",
    "The boss is quick. These limits are set by the game.",
    "Go left.\n\nThe Steam Deck controls work well. These are the best boons.",
    "- The Steam Deck hardware is solid.\n- Remember that the Steam Deck is portable.\n- Sleep.",
    "1. The boss.\n2. The Steam Deck has a touchscreen.\n3. Done.",
    "**The Steam Deck** runs it. Since the Steam Deck came out, mods got easier.",
    "Wait 3 to 10 seconds, then jump. You get 200 and more coins.",
    "The APU is quick, and a TDP is a power limit. Power users love the hardware.",
    "## Hardware\nAll of it is fine.\n\n## Tips\nHave a key ready, and a torch.",
    "Since you ask, the third tower has 3 keys and 200 coins",
)


class NothingShownIsTakenBackTests(unittest.TestCase):
    """While an answer is written, what is on screen only grows: it is never pulled back and redrawn."""

    def _moments(self, answer):
        shown = [cut_copied_power_range(answer[:upto], GAME_Q, writing=True) for upto in range(1, len(answer) + 1)]
        return shown + [cut_copied_power_range(answer, GAME_Q)]

    def _only_grows(self, shown):
        for earlier, later in zip(shown, shown[1:]):
            self.assertTrue(later.startswith(earlier.rstrip()), f"{earlier!r} then {later!r}")

    def test_an_ordinary_answer_only_grows_and_ends_whole(self):
        for answer in _ORDINARY_ANSWERS:
            with self.subTest(answer=answer):
                shown = self._moments(answer)
                self._only_grows(shown)
                self.assertEqual(shown[-1], answer)

    def test_the_saved_leak_only_grows_too(self):
        shown = self._moments(LEAK)
        self._only_grows(shown)
        self.assertEqual(shown[-1], CLEAN)

    def test_a_copy_that_opens_like_one_is_never_shown_at_all(self):
        for copy in (
            COPY,
            "Hardware appendix",
            "Since the Steam Deck APU is limited, stay within 3-15 watts.",
            "Remember that the Steam Deck has a TDP range of 3-15 watts.",
            "## Hardware appendix",
        ):
            with self.subTest(copy=copy):
                shown = self._moments(f"Go left.\n\n{copy}\n\nBring water.")
                self._only_grows(shown)
                self.assertEqual(shown[-1], "Go left.\n\nBring water.")


class PowerQuestionTests(unittest.TestCase):
    def test_power_questions_with_no_power_word_are_still_seen(self):
        for question in (
            "My hands are sweating, Hades cooks this thing",
            "Can I get 45 out of DOOM Eternal?",
            "DOOM is a slideshow during arenas",
            "Skyrim input feels delayed",
            "What should I turn down to make Palworld playable?",
            "how long will the Deck last playing Brotato",
            "Hades is lagging",
        ):
            with self.subTest(question=question):
                self.assertTrue(question_may_be_about_power(question))

    def test_a_unit_stuck_to_its_number_is_a_power_question(self):
        for question in (
            "surely this little game does not need more than 5w",
            "it sits at 25fps whatever I change",
            "is 40Hz better than 60Hz for this one",
        ):
            with self.subTest(question=question):
                self.assertTrue(question_may_be_about_power(question))

    def test_game_and_crash_questions_are_not(self):
        for question in (
            GAME_Q,
            "how do quickhacks work?",
            "the whole thing locks up when i pick a boon, have to hold power",
            "cant join my mates server, it hangs on connecting forever?",
            "can anything be done about the lag when the family is all home?",
            "a game won't start since it updated, should I reset its Proton prefix?",
        ):
            with self.subTest(question=question):
                self.assertFalse(question_may_be_about_power(question))


if __name__ == "__main__":
    unittest.main()
