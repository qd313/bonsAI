"""Title: A broken mark beside a cover does not open it, on either side of the plugin

Purpose: Read the answers of tests/contracts/covers-beside-broken-marks.json (a code block the AI forgot to close,
three backticks on a cover's own line, a long row of backticks above one, a sentence beside its closing mark) with a protected name in play, on
every step of the live answer and on the finished one: the hidden words are outside no cover, the rest is.
Then ask the stand-in AI for them through the plugin. The answers of tests/contracts/cover-marks-handed-on.json go
the same way, and the back end hands the screen exactly the text written there. The answers under
loose_mark_after_a_cover reach the screen as written on a turn with no name, and are covered on one with a name.
Used for: the back end's half of the rule. src/features/spoilers/coversBesideBrokenMarks.test.tsx draws the same answers.
Solves: The two sides read a cover's start and end by code of their own, so they could disagree.
Does not: Draw the answer.

How it works: `_uncovered()` returns what stands outside every block labelled as a cover, read as the panel reads.
"""

import json
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

from stand_in_ask_harness import StandInAsk, readable_outside_a_cover, reply

from backend.answer.destructive_advice_guard import append_destructive_advice_notice
from backend.answer.proton_data_advice import (
    append_proton_data_line,
    proton_data_found_line,
    proton_data_gone_line,
    proton_data_none_line,
)
from backend.answer.response_verify import (
    _fence_opener_is_spoiler,
    _split_fenced_segments,
    build_live_spoiler_cover,
    cover_named_spoilers,
)
from backend.answer.soft_continue_spoiler_join import end_cut_answer_cleanly
from backend.chats.chat_memory_service import (
    HIDDEN_NOTE_PLACEHOLDER,
    build_chat_memory,
    build_memory_lines,
    strip_fenced_blocks,
)
from backend.media import screenshot_media
from backend.prompts.ollama_prompts import format_ai_response
from backend.knowledge.kb_not_in_notes_notice import (
    append_no_close_match_notice,
    append_no_notes_for_game_notice,
    append_not_in_notes_notice,
)
from backend.ask.stop_keeps_prose import with_safety_notice
from backend.spoilers.finished_cover_ends import end_covers_of_a_finished_answer

CONTRACT = json.loads(
    (Path(__file__).parent / "contracts" / "covers-beside-broken-marks.json").read_text(encoding="utf-8")
)
HIDDEN = CONTRACT["hidden"]
# A mark that does not end its cover: stuck to a word, or thrown away under a bullet.
HANDED_ON = json.loads(
    (Path(__file__).parent / "contracts" / "cover-marks-handed-on.json").read_text(encoding="utf-8")
)["cases"]
CASES = [case for group in CONTRACT.values() if isinstance(group, list) for case in group] + HANDED_ON
F = "`" * 3
# The cover's name in every spelling that is taken for it, around the same hidden words.
SPELLED = []
for opener in json.loads(
    (Path(__file__).parent / "contracts" / "cover-name-spellings.json").read_text(encoding="utf-8")
)["openers"]:
    mark = opener[: len(opener) - len(opener.lstrip(opener[0]))]
    written = f"Go left.\n\n{opener}\n{HIDDEN}\n{mark}\n\nThen rest at the bench."
    SPELLED.append({"name": repr(opener), "written": written, "shown": ["Go left.", "Then rest at the bench."],
                    "finished": written.replace(opener, mark + "bonsai-spoiler" + (" " if opener.endswith(":") else ""))})
# A stuck mark with no mark alone below it.
STUCK_AT_THE_END = f"{F}bonsai-spoiler\nPress A.{F}\nThen rest at the bench."
# A name that no answer holds: the plugin then reads every mark, and adds no cover of its own.
NAMES = ["Grey Prince"]


def _uncovered(text: str) -> str:
    return "".join(c for kind, c in _split_fenced_segments(text) if kind == "text" or not _fence_opener_is_spoiler(c))


class CoversBesideBrokenMarks(unittest.TestCase):
    def test_an_extra_mark_after_a_cover_with_and_without_a_name_to_protect(self) -> None:
        cover = build_live_spoiler_cover(
            consent=False, strategy_domain=False, question="Where do I go?", system_content=""
        )
        for case in CONTRACT["loose_mark_after_a_cover"]["cases"]:
            written, hidden, named = case["written"], case["hidden"], case.get("named")
            with self.subTest(case["name"]):
                # With no name the screen does the covering (shutLeftOpenBlocks.test.tsx), on the text as written.
                self.assertEqual(cover.answer(written, True), written)
                if not named:
                    continue
                for end in range(1, len(written) + 1):
                    live = cover_named_spoilers(written[:end], [named], hold_back_incomplete_trailing=True)
                    self.assertNotIn(hidden[:8], _uncovered(live + "\n"), live)
                self.assertNotIn(hidden, _uncovered(cover_named_spoilers(written, [named]) + "\n"))

    def test_the_hidden_words_are_never_outside_the_cover(self) -> None:
        for case in CASES:
            written = case["written"]
            with self.subTest(case["name"]):
                for end in range(1, len(written) + 1):
                    live = cover_named_spoilers(written[:end], NAMES, hold_back_incomplete_trailing=True)
                    self.assertNotIn("The boss", _uncovered(live + "\n"), live)
                whole = end_covers_of_a_finished_answer(written)
                self.assertEqual(whole, case.get("finished", written))
                finished = cover_named_spoilers(whole, NAMES)
                self.assertNotIn(HIDDEN, _uncovered(finished), finished)
                self.assertIn(HIDDEN, finished)
                for words in case["shown"]:
                    self.assertIn(words, _uncovered(finished), finished)
                self.assertEqual(cover_named_spoilers(finished, NAMES), finished, "read twice, it must stay the same")

    def test_every_spelling_of_the_cover_name_is_a_cover(self) -> None:
        for case in SPELLED:
            written = case["written"]
            with self.subTest(case["name"]):
                for end in range(1, len(written) + 1):
                    live = cover_named_spoilers(written[:end], NAMES, hold_back_incomplete_trailing=True)
                    self.assertFalse(readable_outside_a_cover(live, "The boss"), repr(live))
                whole = end_cut_answer_cleanly(end_covers_of_a_finished_answer(written), answer_is_whole=True)
                self.assertEqual(whole, case["finished"])
                self.assertEqual(end_cut_answer_cleanly(written), case["finished"], "a stopped answer is spelled too")
                self.assertFalse(readable_outside_a_cover(cover_named_spoilers(whole, NAMES), "The boss"))

    def test_the_screen_is_handed_the_written_text(self) -> None:
        for case in HANDED_ON:
            with self.subTest(case["name"]):
                whole = end_cut_answer_cleanly(end_covers_of_a_finished_answer(case["written"]), answer_is_whole=True)
                handed = cover_named_spoilers(whole, NAMES)
                self.assertEqual(handed, case["handed_on"])

    def test_a_sentence_beside_a_second_mark_stays_hidden_when_the_cover_holds_no_words_yet(self) -> None:
        text = f"```bonsai-spoiler\n``` {HIDDEN}\n```"
        self.assertEqual(cover_named_spoilers(end_covers_of_a_finished_answer(text), NAMES), text)

    def test_a_tail_on_the_name_is_not_taken_for_the_covers_first_words(self) -> None:
        text = f"```bonsai-spoilers\n``` {HIDDEN}"
        finished = end_covers_of_a_finished_answer(text)
        self.assertNotIn(HIDDEN, _uncovered(end_cut_answer_cleanly(finished, answer_is_whole=True)))

    def test_a_stuck_mark_stays_open_while_a_sentence_beside_a_mark_is_the_likely_end(self) -> None:
        """The finished answer ends the cover at that sentence, so the words above it may not show on the way there."""
        text = f"{F}bonsai-spoiler\nPress A.{F}\n{HIDDEN}\n{F} Then heal.\n\n{F}bonsai-spoiler\nx\n{F}"
        for end in range(1, len(text) + 1):
            live = cover_named_spoilers(text[:end], NAMES, hold_back_incomplete_trailing=True)
            self.assertNotIn("The boss", _uncovered(live + "\n"), live)
        self.assertNotIn(HIDDEN, _uncovered(cover_named_spoilers(end_covers_of_a_finished_answer(text), NAMES)))

    def test_loose_marks_after_a_stuck_one_never_put_a_name_in_a_code_box(self) -> None:
        """The stuck mark is thrown away, so one mark fewer is counted. A name below must still be reached."""
        for loose in (1, 2, 3):
            for gap in ("\n", "\n\n"):
                marks = gap.join([F] * loose)
                text = f"{F}bonsai-spoiler\nPress A. {F}{gap}{marks}{gap}Then Grey Prince wakes.\n"
                with self.subTest(loose=loose, gap=gap):
                    for end in range(1, len(text) + 1):
                        live = cover_named_spoilers(text[:end], NAMES, hold_back_incomplete_trailing=True)
                        self.assertNotIn("Prince wakes", _uncovered(live + "\n"), live)
                    finished = cover_named_spoilers(end_covers_of_a_finished_answer(text), NAMES)
                    self.assertNotIn("Grey Prince", _uncovered(finished), finished)
                    self.assertEqual(cover_named_spoilers(finished, NAMES), finished, "read twice, the same")

    def test_a_cover_deep_in_a_list_ends_at_its_own_mark(self) -> None:
        # It ran on over the rest, took in the name asked about, and the screen opened it for that name.
        after = f"- Grimthak is big.\n\n{F}bonsai-spoiler\nHe falls.\n{F}\n\nThen rest."
        for name, item, blanks in (("step 10", "10. ", 4), ("step 100", "100. ", 5), ("bullets", "- Look\n  - ", 4)):
            for mark in (F, F + "`"):
                written = f"Hornet waits.\n\n{item}{mark}bonsai-spoiler\n{' ' * blanks}He dies.\n{' ' * blanks}{mark}\n{after}"
                for end in range(1, len(written) + 1):
                    live = end < len(written)
                    out = cover_named_spoilers(
                        written[:end], ["Hornet"], hold_back_incomplete_trailing=live, answer_is_whole=not live
                    )
                    for kind, part in _split_fenced_segments(out):
                        if "He dies" in part:
                            self.assertEqual((kind, "Grimthak" in part), ("fence", False), (name, end, out))
                self.assertIn("Grimthak is big.", _uncovered(out))
                self.assertIn("Then rest.", _uncovered(out))

    def test_an_end_mark_further_in_than_the_words_of_its_list_does_not_end_the_cover(self) -> None:
        for item, blanks in (("- ", 4), ("10. ", 6), ("- Look\n  - ", 5)):
            written = f"{item}{F}bonsai-spoiler\n    Press A.\n{' ' * blanks}{F}\n{F}\n{HIDDEN}\n\nThen rest."
            self.assertNotIn(HIDDEN, _uncovered(cover_named_spoilers(written, ["Hornet"])), written)

    def test_a_mark_at_the_end_of_a_cover_that_ran_on_waits_for_what_follows(self) -> None:
        # The first letters of the next cover's mark look like this one's end, for one step.
        for end_mark in (f"He dies.{F}", f"He dies.\n    {F}"):
            written = f"Hornet waits.\n\n{F}bonsai-spoiler\n{end_mark}\n- Grimthak is big.\n\n{F}"
            out = cover_named_spoilers(written, ["Hornet"], hold_back_incomplete_trailing=True, answer_is_whole=False)
            self.assertNotIn("He dies", out)

    def test_the_next_question_does_not_carry_the_hidden_words(self) -> None:
        """Not in the chat's memory and not in the text its summary is made from, for a whole answer as it is saved
        and for one stopped inside the hidden words; every other word is told."""
        for case in CASES:
            written = case["written"]
            half = written[: written.index("The boss") + 12]
            for saved in (written, case.get("finished", written), end_cut_answer_cleanly(half)):
                with self.subTest(case["name"], saved=saved):
                    turns = [{"role": "user", "text": "q"}, {"role": "assistant", "text": saved}]
                    told = build_chat_memory(turns, 5000).text
                    lines, *_rest = build_memory_lines(turns, 10**9)
                    for text in (told, "\n".join(lines)):
                        self.assertNotIn("The boss", text)
                        self.assertIn(HIDDEN_NOTE_PLACEHOLDER, text)
            told = strip_fenced_blocks(case.get("finished", written))[0]
            for words in case["shown"]:
                self.assertIn(words, told)


class ThePluginsOwnLines(unittest.TestCase):
    """The screen keeps these lines out of a cover it puts over a broken answer, by their exact words."""

    def test_each_line_is_the_one_the_back_end_writes(self) -> None:
        def under(text: str) -> str:
            return text.split("\n\n\u2014\n", 1)[1]

        written = {
            "the safety line": under(append_destructive_advice_notice("x", {"flagged": True})),
            "the line about Proton folders": under(append_proton_data_line("x")),
            "the looked-up folder": proton_data_found_line("Portal 2", "~/.local/share/Steam/steamapps/compatdata/620"),
            "no folder found": proton_data_none_line("Portal 2"),
            "the looked-up folder on the SD card, with an older one elsewhere": proton_data_found_line(
                "Portal 2", "steamapps/compatdata/620", " on the SD card", older=True
            ),
            "no folder in use, one left over": proton_data_none_line("Portal 2", leftover=True),
            "gone from Steam's list": proton_data_gone_line("Portal 2"),
            "not in my notes": under(append_not_in_notes_notice("x", True)),
            "not in my notes, an achievement": under(append_not_in_notes_notice("x", True, asks_from_steam=True)),
            "no close match": under(append_no_close_match_notice("x", True)),
            "no notes for this game": under(append_no_notes_for_game_notice("x", True)),
        }
        held = {c["name"]: c["line"] for c in CONTRACT["plugin_lines"]["cases"] if not c.get("earlier")}
        self.assertEqual(held, written)

    def test_each_picture_sentence_is_the_one_the_back_end_writes(self) -> None:
        def refused(path: str) -> str:
            return screenshot_media.prepare_attachment_images([{"path": path}], "low")[2][0]

        with tempfile.TemporaryDirectory() as folder:
            picture, other = Path(folder, "a.jpg"), Path(folder, "a.bmp")
            picture.write_bytes(b"1234")
            other.write_bytes(b"1234")
            written = {
                "no path": refused(""),
                "file gone": refused(str(Path(folder, "gone.jpg"))),
                "a kind that cannot be read": refused(str(other)),
            }
            with patch.object(screenshot_media, "MAX_ATTACHMENT_FILE_BYTES", 1):
                written["too large"] = refused(str(picture))
            with patch.object(screenshot_media, "_pillow_installed", return_value=False), patch.object(
                screenshot_media, "encode_image_with_ffmpeg", return_value=(None, None, [])
            ):
                written["could not be made smaller"] = refused(str(picture))
            with patch.object(screenshot_media, "prepare_image_attachment", return_value={"ok": False}):
                written["no reason given"] = refused(str(picture))
        self.assertEqual({c["name"]: c["line"] for c in CONTRACT["picture_lines"]["cases"]}, written)
        two = [written["file gone"], written["no path"]]
        self.assertEqual(format_ai_response("x", [], [], two), "x\n\n" + " ".join(two))


    def test_a_stopped_answer_does_not_close_the_box_an_extra_mark_opened(self) -> None:
        # Closed by the plugin, the box reads as a code box the AI finished, and the screen leaves those alone.
        risky = "Then delete the compatdata folder."
        for case in CONTRACT["loose_mark_after_a_cover"]["cases"]:
            with self.subTest(case["name"]):
                kept = f"{case['written'].rstrip()} {risky}"
                said = with_safety_notice(kept)
                self.assertNotEqual(said, kept)
                self.assertTrue(said.startswith(kept + "\n\n\u2014\n**bonsAI safety check:**"), said)

    def test_a_stopped_code_box_with_no_cover_before_it_is_still_closed(self) -> None:
        for kept in ("Type this:\n```\nrm -rf compatdata", "```bonsai-spoiler\nA.\n```\n```bash\nrm -rf compatdata"):
            with self.subTest(kept):
                self.assertIn(f"{kept}\n```\n\n\u2014\n**bonsAI safety check:**", with_safety_notice(kept))


class AskedThroughThePlugin(StandInAsk, unittest.IsolatedAsyncioTestCase):
    """A whole Ask with a protected name in play, so the text the screen is handed is already put right."""

    async def asyncSetUp(self) -> None:
        await super().asyncSetUp()
        for name in ("resolve_turn_spoiler_protected_names", "boss_like_card_names"):
            where = "backend.ask.ask_spoiler_rules" if name.startswith("resolve") else "backend.answer.response_verify"
            how = patch(f"{where}.{name}", return_value=NAMES)
            how.start()
            self.addCleanup(how.stop)

    async def test_no_hidden_word_is_readable_while_the_answer_arrives_or_at_the_end(self) -> None:
        for case in [*CASES, SPELLED[0]]:
            with self.subTest(case["name"]):
                self.frames.clear()
                shown = self.shown(await self.ask([reply(case["written"])], every_letter=True))
                self.assertGreater(len(self.frames), 20, "the screen was not handed the answer letter by letter")
                for text in [*self.frames, shown]:
                    self.assertFalse(readable_outside_a_cover(text, "The boss"), repr(text))
                self.assertIn(HIDDEN, shown)
                for words in case["shown"]:
                    self.assertTrue(readable_outside_a_cover(shown, words), repr(shown))

    async def test_no_hidden_word_is_readable_after_a_stop(self) -> None:
        for case in [CASES[0], *CONTRACT["stays_covered"], *HANDED_ON]:
            whole = case["written"]
            for written in (whole, whole[: whole.index("The boss") + 12]):
                with self.subTest(case["name"], letters=len(written)):
                    self.frames.clear()
                    shown = self.shown(await self.ask([reply(written, then="stall")], stop=True))
                    self.assertFalse(readable_outside_a_cover(shown, "The boss"), repr(shown))

    async def test_a_sentence_beside_a_closing_mark_stays_hidden_in_an_answer_cut_at_the_length_limit(self) -> None:
        # Every part ends at the limit, so the plugin never learns whether a real closing mark was still to come.
        first = f"```bonsai-spoiler\nPress A.\n``` Phase two. {HIDDEN}"
        shown = self.shown(await self.ask([reply(first, reason="length"), reply(" Run.", reason="length")]))
        self.assertIn(HIDDEN, shown)
        self.assertFalse(readable_outside_a_cover(shown, "The boss"), repr(shown))

    async def test_no_hidden_word_is_readable_when_a_stuck_mark_answer_is_cut_at_the_length_limit(self) -> None:
        for case in HANDED_ON:
            half = case["written"][: case["written"].index("The boss") + 12]
            with self.subTest(case["name"]):
                # More replies than the plugin asks for: the stand-in would start over with the first.
                replies = [reply(half, reason="length"), *[reply(" x", reason="length")] * 8]
                shown = self.shown(await self.ask(replies))
                self.assertFalse(readable_outside_a_cover(shown, "The boss"), repr(shown))

    async def test_words_after_a_stuck_mark_wait_while_no_mark_alone_has_followed(self) -> None:
        self.frames.clear()
        shown = self.shown(await self.ask([reply(STUCK_AT_THE_END)], every_letter=True))
        for text in self.frames:
            self.assertFalse(readable_outside_a_cover(text, "Then rest") and text != shown, repr(text))
        self.assertTrue(readable_outside_a_cover(shown, "Then rest at the bench."), repr(shown))

    async def test_words_after_a_mark_show_early_once_nothing_can_close_past_it(self) -> None:
        for how, written in (
            ("a new cover opens", f"{STUCK_AT_THE_END}\n\n{F}bonsai-spoiler\n{HIDDEN}\n{F}\n\nGo left."),
            ("the cover is on one line", f"{F}bonsai-spoiler {HIDDEN}{F}\nThen rest.\n\n{F}\nGo left\n{F}"),
        ):
            with self.subTest(how):
                self.frames.clear()
                await self.ask([reply(written)], every_letter=True)
                early = [t for t in self.frames if readable_outside_a_cover(t, "Then rest") and "Go left" not in t]
                self.assertTrue(early, self.frames[-1])


if __name__ == "__main__":
    unittest.main()
