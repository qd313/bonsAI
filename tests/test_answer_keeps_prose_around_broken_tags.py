"""Title: An answer keeps the AI's own words when a status tag around them is broken

Purpose: Feed the real answer path (post_ollama_chat, with a fake stream) text in which the AI
wrote real sentences next to a status tag that was never closed, or whose opener or closing tag is
broken, and check the person is shown the sentences and never the broken marks.
Used for: plan 111 (the empty "No response text." bubble after a Strategy question).
Solves: Before this, an unclosed status tag threw away every word after it.
Does not: Test the words shown when nothing but a status tag was written.

How it works: `_ask()` (from tests/fake_ollama_stream.py) streams the given pieces as the answer and
returns what post_ollama_chat hands back; the tests read its "response", the text a person is shown.
"""

import unittest
from unittest.mock import MagicMock, patch

from backend.answer.bonsai_stream_tags import extract_bonsai_status
from backend.answer.no_words_answers import UNREAD_CHOICES_TEXT
from backend.chats.chat_memory_service import strip_fenced_blocks
from fake_ollama_stream import ask_with_fake_pieces

PROSE = "Hit the weak point on the head twice, then back off and heal."


_ask = ask_with_fake_pieces


class BrokenStatusTagsKeepTheProse(unittest.TestCase):
    def _assert_clean(self, response: str) -> None:
        # Exactly the prose: the broken mark and the status words on its line are not answer text.
        self.assertEqual(response, PROSE)

    def test_a_status_tag_never_closed_keeps_the_prose_after_it(self) -> None:
        self._assert_clean(_ask("<bonsai-status>Checking the mantis lords\n" + PROSE)["response"])

    def test_a_broken_opener_keeps_the_prose_after_it(self) -> None:
        self._assert_clean(_ask("<bons you're asking about the mantis lords>\n" + PROSE)["response"])
        self._assert_clean(_ask("<bons you're asking about the mantis lords\n" + PROSE)["response"])

    def test_a_closing_tag_with_no_opener_is_removed(self) -> None:
        self._assert_clean(_ask("<bons you're asking</bonsai-status>\n" + PROSE)["response"])

    def test_a_wrong_closing_tag_is_removed(self) -> None:
        self._assert_clean(_ask("<bonsai-status>Checking the mantis lords</status>\n" + PROSE)["response"])

    def test_a_break_cut_by_the_length_wall_keeps_the_prose_of_the_next_piece(self) -> None:
        self._assert_clean(_ask("<bonsai-status>Checking the mantis", "\n" + PROSE)["response"])
        self._assert_clean(_ask("<bonsai-status>Checking the mantis", PROSE)["response"])
        self._assert_clean(_ask("<bons you're asking about the mantis", PROSE)["response"])

    def test_the_status_words_go_with_their_mark_but_the_next_line_stays(self) -> None:
        two = "Then back off and heal."
        out = _ask("<bonsai-status>Checking the mantis lords\nHit the weak point twice.\n" + two)["response"]
        self.assertEqual(out, "Hit the weak point twice.\n" + two)

    def test_a_long_unclosed_line_is_prose_so_only_the_mark_goes(self) -> None:
        long_line = "Hit the weak point twice and back off. " * 8
        out = _ask("<bonsai-status>" + long_line.strip())["response"]
        self.assertEqual(out, long_line.strip())

    def test_a_mark_on_the_line_of_a_cover_opener_leaves_the_words_covered(self) -> None:
        for fence in ("`" * 3, "~" * 3):
            with self.subTest(fence):
                out = _ask(f"<bonsai-status>Checking the ending{fence}bonsai-spoiler\nThe boss is your father")["response"]
                self.assertNotIn("Checking", out)
                self.assertIn("bonsai-spoiler", out)
                self.assertNotIn("father", strip_fenced_blocks(out)[0], out)

    def test_a_short_broken_mark_with_a_closing_bracket_after_the_cover_opener_leaves_the_words_covered(self) -> None:
        # The mark's own ">" comes after the cover's opening mark on the line (here in "->"): the cut must still end at the opener.
        for fence in ("`" * 3, "~" * 3):
            with self.subTest(fence):
                out = _ask(f"<bonsai-stat Checking {fence}bonsai-spoiler the boss -> your father\nand he is blind\n{fence}\n" + PROSE)["response"]
                self.assertNotIn("Checking", out)
                self.assertIn("bonsai-spoiler", out)
                self.assertNotIn("father", strip_fenced_blocks(out)[0], out)
                self.assertNotIn("blind", strip_fenced_blocks(out)[0], out)
                self.assertIn(PROSE, out)

    def test_a_one_line_cover_after_a_broken_mark_stays_covered(self) -> None:
        for fence in ("`" * 3, "~" * 3):
            with self.subTest(fence):
                out = _ask(f"<bonsai-status>Checking the ending {fence}bonsai-spoiler the boss is your father{fence}\n" + PROSE)["response"]
                self.assertNotIn("Checking", out)
                self.assertNotIn("father", strip_fenced_blocks(out)[0], out)
                self.assertIn(PROSE, out)

    def test_a_cover_after_two_broken_marks_stays_covered(self) -> None:
        for fence in ("`" * 3, "~" * 3):
            with self.subTest(fence):
                out = _ask(f"<bonsai-status>Checking <bons asking {fence}bonsai-spoiler\nThe boss is your father\n{fence}\n" + PROSE)["response"]
                self.assertNotIn("Checking", out)
                self.assertNotIn("asking", out)
                self.assertNotIn("father", strip_fenced_blocks(out)[0], out)
                self.assertIn(PROSE, out)

    def test_a_mark_on_the_line_of_a_choice_block_opener_keeps_the_block_out_of_sight(self) -> None:
        # Backticks only: the choice menu is read from backtick blocks alone, with or without a mark.
        out = _ask('<bonsai-status>Checking the ending```bonsai-strategy-branches\n{"question":"Wh')["response"]
        self.assertEqual(out, UNREAD_CHOICES_TEXT)  # nothing but the unread block: the plugin's own sentence

    def test_an_ordinary_long_ish_status_line_still_goes_whole(self) -> None:
        self.assertEqual(_ask("<bonsai-status>Checking the ending of the game (no fence here)\n" + PROSE)["response"], PROSE)

    def test_a_well_formed_status_still_works(self) -> None:
        out = _ask("<bonsai-status>Checking the mantis lords</bonsai-status>\n" + PROSE)
        self.assertEqual(out["response"], PROSE)
        self.assertEqual(out["thinking_summary"], "Checking the mantis lords")

    def test_a_cut_off_status_after_the_prose_is_still_dropped(self) -> None:
        self.assertEqual(_ask(PROSE + "\n<bonsai-status>Done")["response"], PROSE)

    def test_while_streaming_an_unclosed_tag_is_still_hidden(self) -> None:
        for live in ("<bonsai-status>Checking the", "<bonsai-status>Checking the mantis lords\n" + PROSE,
                     "<bons you're asking about", "<"):
            self.assertEqual(extract_bonsai_status(live)[1].count("bons"), 0, live)
        self.assertEqual(extract_bonsai_status("<bonsai-status>Checking the")[1], "")

    def test_the_log_names_the_case(self) -> None:
        logger = MagicMock()
        _ask("<bonsai-status>Checking the mantis lords\n" + PROSE, logger=logger)
        lines = " ".join(str(c.args[0]) % c.args[1:] for c in logger.info.call_args_list)
        self.assertIn("status tag marks removed", lines)
        self.assertIn("unclosed opener", lines)
        self.assertNotIn(PROSE, lines)


class BrokenOpenerWithItsCloserIsHiddenWhileStreaming(unittest.TestCase):
    def test_a_broken_opener_closed_by_the_real_closing_tag_goes_with_its_words(self) -> None:
        live = "<bons you're asking</bonsai-status>\n" + PROSE
        self.assertEqual(extract_bonsai_status(live)[1], PROSE)
        self.assertEqual(extract_bonsai_status("Hit it.\n<bons asking</bonsai-status>\nThen heal.")[1],
                         "Hit it.\n\nThen heal.")

    def test_a_broken_opener_not_yet_closed_is_still_hidden(self) -> None:
        self.assertEqual(extract_bonsai_status("<bons you're asking")[1], "")
        self.assertEqual(extract_bonsai_status("Hi\n<bons you're asking")[1], "Hi")

    def test_with_two_broken_marks_neither_shows_and_the_line_between_does(self) -> None:
        self.assertEqual(extract_bonsai_status("Hi\n<bons a\nmiddle line\n<bons b")[1], "Hi\n\nmiddle line")

    def test_a_broken_mark_before_a_full_unclosed_opener_is_hidden_too(self) -> None:
        self.assertEqual(extract_bonsai_status("Hi\n<bons a\nmiddle line\n<bonsai-status>Checking")[1],
                         "Hi\n\nmiddle line")

    def test_no_streamed_piece_the_screen_gets_shows_the_broken_opener(self) -> None:
        seen: list[str] = []
        with patch("backend.ask.ollama_chat_stream.OLLAMA_DELTA_PARSE_INTERVAL_S", 0):
            out = _ask("<bons you're asking</bonsai-status>\n" + PROSE, chunk=9,
                       on_delta=lambda text, done, thinking=None, **kw: seen.append(text))
        self.assertEqual(out["response"], PROSE)
        self.assertGreater(len(seen), 2)
        for shown in seen:
            self.assertNotIn("<bons", shown)
            self.assertNotIn("bonsai-status", shown)


class EmptyAnswerShapeIsLogged(unittest.TestCase):
    def _lines(self, *pieces: str) -> str:
        logger = MagicMock()
        _ask(*pieces, logger=logger)
        lines = [str(c.args[0]) % c.args[1:] for c in logger.warning.call_args_list + logger.info.call_args_list]
        return " ".join(line for line in lines if "ended empty" in line or "OK model" in line)

    def test_an_answer_that_ends_empty_though_the_ai_wrote_logs_its_shape_not_its_words(self) -> None:
        tag = "<bonsai-status>Checking the mantis lords</bonsai-status>"
        lines = self._lines(tag)
        self.assertIn("ended empty though the AI wrote text", lines)
        for fact in (f"raw_len={len(tag)}", "after_tags_len=0", "status_open=1", "status_close=1", "broken_open=0",
                     "done_reason=stop", "soft_continues=0", "fences=0"):
            self.assertIn(fact, lines)
        self.assertNotIn("mantis", lines)

    def test_a_block_alone_logs_the_marks_it_had(self) -> None:
        bad = '{"question":"Secret?","options":[{"id":"a","label":"Vasha"}]}'
        lines = self._lines("```bonsai-strategy-branches\n" + bad + "\n```")
        self.assertIn("ended empty though the AI wrote text", lines)
        self.assertIn("menu_marker=True", lines)
        self.assertIn("fences=2", lines)
        self.assertNotIn("Vasha", lines)

    def test_an_answer_with_sentences_logs_no_such_line(self) -> None:
        self.assertNotIn("ended empty", self._lines(PROSE))


class AMisspelledClosingMarkGoesToo(unittest.TestCase):
    MARKS = ("</bonsai-stauts>", "</bonsai-statuss>", "</bonsai-stat>", "</bonsai_status>", "</bonsai status>",
             "</bonsaistatus>", "</bonsai-sattus>", "</BONSAI-STATS>", "</bosnai-status>", "</bonsai>", "</bons>")

    def test_the_finished_answer_holds_no_part_of_it(self) -> None:
        for mark in self.MARKS:
            for answer in (f"{mark}\n{PROSE}", f"{PROSE}{mark}", f"{PROSE}\n{mark}", f"{PROSE}\n{mark[:-1]}"):
                with self.subTest(answer):
                    self.assertEqual(_ask(answer)["response"], PROSE)

    def test_the_screen_holds_no_part_of_it_once_it_is_whole(self) -> None:
        for mark in self.MARKS:
            with self.subTest(mark):
                self.assertEqual(extract_bonsai_status(f"{mark}\n{PROSE}")[1], PROSE)

    def test_the_marks_of_a_cover_and_of_the_spy_and_other_words_stay(self) -> None:
        # A stray "</bonsai-spoiler>" goes too, by its own rule (test_stray_spoiler_closing_tag.py).
        for mark in ("</bonsai-spoiler-risk>", "</bonsai-spy-lies>", "</bonsai-strategy-branches>",
                     "</bonsai-s>", "</bonsai-spoi", "</stats>", "</bonsais tree>"):
            answer = f"{PROSE}\n{mark}\n{PROSE}"
            with self.subTest(mark):
                self.assertEqual(_ask(answer)["response"], answer)

    def test_two_of_them_under_each_other_both_go(self) -> None:
        self.assertEqual(_ask(f"</bonsai-stats>\n</bonsai-stauts>\n{PROSE}")["response"], PROSE)

    def test_it_stays_where_the_next_tag_would_swallow_a_cover(self) -> None:
        # Alone at the start of a block, a tag line is raw markup to the panel: the cover's opening mark under it
        # would be read as part of it, and the hidden words would show.
        cover = f"{'`' * 3}bonsai-spoiler\nThe boss is your father\n{'`' * 3}"
        for junk in ("</bonsai-stauts>\n</bonsai>", "</bonsai-stauts>\n</bonsai-spoiler>\n", "</bonsai></bonsai-stauts>\n"):
            with self.subTest(junk):
                self.assertIn("</bonsai-stauts>", _ask(junk + cover)["response"])

    def test_one_that_must_stay_is_never_left_half_eaten(self) -> None:
        # The rule for the right spelling took the head of "</bonsai-statuss>" and left "s>".
        cover = f"{'`' * 3}bonsai-spoiler\nThe boss is your father\n{'`' * 3}"
        for answer in (f"{cover}</bonsai-statuss>\n{PROSE}", f"{PROSE}</bonsai-statuss> `x`"):
            with self.subTest(answer):
                # An open box is closed after it, its first line of words then alone (soft_continue_spoiler_join.py).
                shown = _ask(answer)["response"].replace("\n\n", "\n")
                self.assertTrue(shown.startswith(answer.replace("\n\n", "\n")), shown)

    def test_a_long_one_alone_above_a_cover_is_not_left_to_swallow_it(self) -> None:
        # Whole and alone on its line, a tag is raw markup to the panel, and the cover under it is read as part of
        # it. There, as before, only its head goes.
        cover = f"{'`' * 3}bonsai-spoiler\nThe boss is your father\n{'`' * 3}"
        for junk, left in (("</bonsai-statuss>\n</bonsai-spoiler>\n", "s>\n\n"),
                           ("> </bonsai-statuss>\n</stats>\n", "> s>\n</stats>\n")):
            with self.subTest(junk):
                self.assertEqual(_ask(junk + cover)["response"], left + cover)
        # Backticks behind it get a line of their own later, in the cover step, which leaves it alone just the same.
        for junk in ("</bonsai-statuss> ``` Then heal.\n", "</bonsai-statuss>```\n"):
            with self.subTest(junk):
                self.assertTrue(_ask(junk + cover)["response"].startswith("s>"), junk)

    def test_it_stays_where_taking_it_out_could_end_a_cover(self) -> None:
        for fence in ("`" * 3, "~" * 3):
            cover = f"{fence}bonsai-spoiler\nThe boss is your father\n"
            for answer in (
                f"{cover}{fence}</bonsai-stauts>\nand he is blind\n{fence}",
                f"{cover}</bonsai-stauts>{fence}\nand he is blind\n{fence}",
                f"</bonsai-stauts>\n    {fence}\n{cover}{fence}",
            ):
                with self.subTest(answer):
                    self.assertEqual(_ask(answer)["response"], answer)


if __name__ == "__main__":
    unittest.main()
