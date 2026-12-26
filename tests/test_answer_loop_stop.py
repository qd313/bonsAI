"""An answer that loops ends after its first piece, trimmed; a long good answer is never cut.

Plan 111 lane LP (roadmap: "An answer that loops has no stop"). Deck 2026-12-10: qwen2.5:1.5b, an
Expert question ("a full Scout build ... every upgrade in order"), 15,075 characters over three passes:
a numbered list whose items 10 to 66 are the same words with the number counting up.
``fixtures/answer_loop_real_looping.json`` is the real start of that answer. The good answers are real
too: ``fixtures/answer_loop_real_answers.json`` (plan 108c evidence and plan 110's H1 to H12 and T2) and
``fixtures/kb_eval_borrowed_hand_reading.json``, plus hand-built ones for the shapes the evidence does
not hold (a table, a settings list, short equal items, a checklist and a choice block, Cyrillic, Chinese).
"""
import json
import unittest
from pathlib import Path
from unittest.mock import MagicMock, patch

from backend.answer.answer_loop_stop import trim_looping_tail
from backend.answer.answer_loop_stop import MAX_LOOK_CHARS
from backend.ask.ollama_ask_budgets import SOFT_CONTINUE_CUE, resolve_ask_token_budgets
from backend.ask.ollama_chat_stream import _stream_ollama_chat_once
from backend.ask.ollama_service import post_ollama_chat
from fake_ollama_stream import ndjson_response

FIXTURES = Path(__file__).parent / "fixtures"
URL = "http://127.0.0.1:11434/api/chat"

LOOP_LINE = "- Upgrade the Pistol: +10% damage, then the Pistol: +10% damage."
SCOUT_START = (
    "Here is a full Scout build for Deep Rock Galactic Survivor, in upgrade order.\n\n"
    "1. Take the Pistol first and pick damage.\n"
    "2. Take the Grappling Hook and pick range.\n"
    "3. Take Flare Gun and pick burn time.\n\n"
    "Upgrades in order:\n"
)


def _piece(text: str, done_reason: str):
    """One streamed piece: the text a line at a time, then the end line with its done_reason."""
    lines = [
        json.dumps({"message": {"role": "assistant", "content": line}})
        for line in text.splitlines(keepends=True)
    ]
    lines.append(
        json.dumps({"message": {"role": "assistant", "content": ""}, "done": True, "done_reason": done_reason})
    )
    return ndjson_response(lines)


def _ask(pieces: list, mode: str = "expert") -> tuple[dict, MagicMock, list]:
    """Run post_ollama_chat against the given streamed pieces; returns (result, urlopen mock, deltas)."""
    deltas: list[tuple[str, bool]] = []
    with patch("backend.ask.ollama_service.urllib.request.urlopen") as urlopen:
        urlopen.side_effect = pieces
        out = post_ollama_chat(
            URL, "qwen2.5:1.5b", [{"role": "user", "content": "q"}], 60, [], [], [], [],
            MagicMock(), mode, "5m", cancel_requested=lambda: False,
            on_delta=lambda text, done, _thinking=None, **_kw: deltas.append((text, done)),
        )
    return out, urlopen, deltas


def _real_loop() -> str:
    with open(FIXTURES / "answer_loop_real_looping.json", encoding="utf-8") as fh:
        return json.load(fh)["reply"]


def _real_answers() -> list[tuple[str, str]]:
    found = []
    with open(FIXTURES / "answer_loop_real_answers.json", encoding="utf-8") as fh:
        found += [(a["source"], a["reply"]) for a in json.load(fh)["answers"]]
    with open(FIXTURES / "kb_eval_borrowed_hand_reading.json", encoding="utf-8") as fh:
        for index, one_set in enumerate(json.load(fh)["sets"]):
            found += [(f"hand_reading set {index} answer {a['n']}", a["reply"]) for a in one_set["answers"]]
    return found


def _handbuilt_answers() -> dict[str, str]:
    walkthrough = "Full upgrade walkthrough:\n\n" + "\n".join(
        f"{n}. Take {gear} number {n} and pick {perk}, then move on to the next one."
        for n, (gear, perk) in enumerate(
            [("the Pistol", "damage"), ("the Hook", "range"), ("the Flare", "burn time")] * 6, start=1
        )
    )
    short_items = (
        "Press order:\n" + "\n".join(f"{n}. Jump" for n in range(1, 13)) + "\n\nScores:\n"
        + "\n".join(["3. Attack"] * 10) + "\n\nWaves:\n" + "\n".join(["- Wave: 12 enemies"] * 10)
    )
    table = "| Level | Damage | Range |\n|---|---|---|\n" + "\n".join(
        f"| {n} | 10 | 5 |" for n in range(1, 21)
    ) + "\n" + "\n".join(["| 0 | 0 | 0 |"] * 7) + "\n| - | - | - |\n" * 12
    settings = "Settings to change:\n" + "\n".join(
        f"- {name}: On" for name in ("Shadows", "Bloom", "Fog", "Glare", "Blur", "Grain", "Haze", "Mist", "Rain", "Glow")
    ) + "\n\n```ini\n" + "\n".join(["enabled = true"] * 12) + "\n```\n"
    steps = "".join(
        f"Section {n}: do the steps above.\nRepeat steps 1-3.\n\n" for n in range(1, 9)
    ) + "Repeat steps 1-3.\nRepeat steps 1-3.\nRepeat steps 1-3."
    checklist = (
        "Do these in order:\n\n```bonsai-strategy-checklist\n"
        '{"title":"Build","items":[\n'
        + ",\n".join(f'{{"id":"{n}","label":"Pick perk {n}"}}' for n in range(1, 13))
        + "\n]}\n```\n"
    )
    choice = (
        "Kill the exploders first.\n\n```bonsai-strategy-branches\n"
        '{"question":"Which next?","options":[\n'
        + ",\n".join(f'{{"id":"o{n}","label":"Option {n}"}}' for n in range(1, 9))
        + "\n]}\n```\n"
    )
    russian = "\n".join(
        f"{n}. Возьмите улучшение {n} и выберите урон, затем переходите к следующему." for n in range(1, 31)
    ) + "\n" + "\n".join(["Повторите шаги 1-3."] * 3)
    chinese = "\n".join(f"{n}. 选择升级{n}，然后提高伤害，再继续下一个。" for n in range(1, 31)) + "\n" + "\n".join(
        ["重复步骤1-3。"] * 3
    )
    return {
        "walkthrough": walkthrough, "short equal items": short_items, "table": table, "settings and code": settings,
        "repeat steps": steps, "checklist fence": checklist, "choice fence": choice,
        "cyrillic": russian, "chinese": chinese,
    }


class LoopingAnswerStopTests(unittest.TestCase):
    """The answer on screen and in the chat: the loop is trimmed and nothing more is asked for."""

    def test_a_loop_at_the_end_of_the_first_piece_asks_for_no_more_and_is_trimmed(self) -> None:
        looping = SCOUT_START + "\n".join([LOOP_LINE] * 63) + "\n"
        # Three pieces ready: today the plugin asks for the two spare ones and stitches all three.
        more = "- Then upgrade the Hook: +5 range.\n" * 40
        out, urlopen, deltas = _ask([_piece(looping, "length"), _piece(more, "length"), _piece(more, "stop")])

        self.assertTrue(out.get("success"))
        self.assertEqual(urlopen.call_count, 1, "a looping piece must not schedule another continue")
        self.assertEqual(out.get("soft_continue_count"), 0)
        response = out["response"]
        self.assertEqual(response.count(LOOP_LINE), 1, "the repeats are cut to one copy")
        self.assertTrue(response.startswith("Here is a full Scout build"))
        self.assertIn("3. Take Flare Gun and pick burn time.", response)
        self.assertLess(len(response), len(looping) // 3)
        self.assertEqual(deltas[-1], (response, True), "the answer the screen settles on is the trimmed one")
        self.assertNotIn(SOFT_CONTINUE_CUE, "".join(text for text, done in deltas if done))

    def test_the_real_looping_answer_ends_after_its_first_piece_at_the_first_copy(self) -> None:
        """The Deck's own loop: items 10 on are the same words with the number counting up."""
        real = _real_loop()
        out, urlopen, deltas = _ask([_piece(real, "length"), _piece(real, "length"), _piece(real, "stop")])

        self.assertEqual(urlopen.call_count, 1)
        self.assertEqual(out.get("soft_continue_count"), 0)
        response = out["response"]
        self.assertTrue(response.startswith("To build a Scout in Deep Rock Galactic Survivor"))
        self.assertIn("9. **Overclock (O)**", response)
        self.assertTrue(response.rstrip().endswith("without overreliance on any single resource."))
        self.assertIn("10. **Nitra (N)**", response)
        self.assertNotIn("11. **Nitra (N)**", response, "the numbering ends at the kept first copy")
        self.assertLess(len(response), len(real) // 3)
        self.assertEqual(deltas[-1], (response, True))

    def test_a_loop_that_starts_in_a_later_piece_is_trimmed_and_ends_the_answer(self) -> None:
        first = "Step one: take the Pistol and pick damage.\nStep two: take the Hook and pick range.\n"
        second = "Step three: take the Flare.\n" + "\n".join([LOOP_LINE] * 40) + "\n"
        third = "Step four: take the Grenade.\n" * 20
        out, urlopen, _ = _ask([_piece(first, "length"), _piece(second, "length"), _piece(third, "stop")])

        self.assertEqual(urlopen.call_count, 2, "no third request after the looping piece")
        self.assertEqual(out.get("soft_continue_count"), 1)
        self.assertEqual(out["response"].count(LOOP_LINE), 1)
        self.assertIn("Step two: take the Hook and pick range.", out["response"])
        self.assertIn("Step three: take the Flare.", out["response"])

    def test_a_loop_cut_mid_line_by_the_length_limit_is_trimmed_whole(self) -> None:
        looping = SCOUT_START + "\n".join([LOOP_LINE] * 30) + "\n" + LOOP_LINE[:27]
        out, urlopen, _ = _ask([_piece(looping, "length"), _piece("more", "stop")])

        self.assertEqual(urlopen.call_count, 1)
        self.assertEqual(out["response"].count(LOOP_LINE[:27]), 1)
        self.assertTrue(out["response"].rstrip().endswith(LOOP_LINE))

    def test_an_answer_that_loops_in_a_block_of_lines_is_trimmed_too(self) -> None:
        block = "Pick the Pistol damage.\nThen pick the Pistol range.\nThen the Pistol cooling."
        looping = SCOUT_START + "\n".join([block] * 12) + "\n"
        out, urlopen, _ = _ask([_piece(looping, "length"), _piece("Next, the Hook.", "stop")])

        self.assertEqual(urlopen.call_count, 1)
        self.assertEqual(out["response"].count("Then the Pistol cooling."), 1)

    def test_a_long_real_answer_cut_by_the_limit_still_continues_untouched(self) -> None:
        """Rule 8: real answers (lists of one shape, repeated headings, a fence) are never cut."""
        for source, reply in _real_answers():
            with self.subTest(source=source):
                out, urlopen, _ = _ask([_piece(reply, "length"), _piece("\n\nAnd that is all.", "stop")])
                self.assertEqual(urlopen.call_count, 2)
                self.assertEqual(out.get("soft_continue_count"), 1)
                self.assertTrue(out["response"].startswith(reply.strip()[:200]))
                self.assertIn("And that is all.", out["response"])

    def test_long_hand_built_answers_continue_untouched(self) -> None:
        """Walkthrough, table, settings and code, "Repeat steps 1-3", checklist, choice, Cyrillic, Chinese."""
        for name, text in _handbuilt_answers().items():
            with self.subTest(shape=name):
                out, urlopen, _ = _ask([_piece(text, "length"), _piece("\n\nThe end.", "stop")], mode="strategy")
                self.assertEqual(urlopen.call_count, 2)
                self.assertEqual(out.get("soft_continue_count"), 1)
                self.assertIn("The end.", out["response"])
                self.assertIn(text.strip().splitlines()[0], out["response"])


class _SlowStream:
    """A fake streamed response that hands out one JSON line per read, like a live model, and counts them."""

    def __init__(self, lines: list[str]) -> None:
        self.lines = [line.encode("utf-8") + b"\n" for line in lines]
        self.read_count = 0
        self.closed = False

    def read1(self, _n: int) -> bytes:
        if self.read_count >= len(self.lines):
            return b""
        self.read_count += 1
        return self.lines[self.read_count - 1]

    def close(self) -> None:
        self.closed = True

    def __enter__(self):
        return self

    def __exit__(self, *_):
        self.closed = True


class LoopingAnswerStopsWhileItStreamsTests(unittest.TestCase):
    """The first piece itself is ended once the loop is plain, as a normal end and not as a Stop or a failure."""

    def _endless_loop(self, copies: int) -> _SlowStream:
        lines = [json.dumps({"message": {"role": "assistant", "content": line}}) for line in SCOUT_START.splitlines(keepends=True)]
        lines += [json.dumps({"message": {"role": "assistant", "content": LOOP_LINE + "\n"}})] * copies
        lines.append(json.dumps({"message": {"role": "assistant", "content": ""}, "done": True, "done_reason": "length"}))
        return _SlowStream(lines)

    def test_a_looping_first_piece_is_closed_long_before_its_length_limit(self) -> None:
        stream = self._endless_loop(400)
        out, urlopen, deltas = _ask([stream, _piece("never asked for", "stop")])

        self.assertTrue(out.get("success"), "ending the loop early is a normal end, not a failure")
        self.assertFalse(out.get("cancelled"), "and not a Stop")
        self.assertEqual(urlopen.call_count, 1)
        self.assertEqual(out.get("soft_continue_count"), 0)
        self.assertTrue(stream.closed, "the connection is closed so the model stops writing")
        self.assertLess(stream.read_count, 100, "far fewer of the 400 repeated lines were read")
        self.assertEqual(out["response"].count(LOOP_LINE), 1)

    def test_the_real_looping_answer_is_closed_while_it_streams(self) -> None:
        """The Deck's own loop, sent a few letters at a time as a live model sends it."""
        real = _real_loop()
        chunks = [real[i : i + 7] for i in range(0, len(real), 7)]
        lines = [json.dumps({"message": {"role": "assistant", "content": c}}) for c in chunks]
        lines.append(json.dumps({"message": {"role": "assistant", "content": ""}, "done": True, "done_reason": "length"}))
        stream = _SlowStream(lines)
        with patch("backend.ask.ollama_chat_stream.OLLAMA_DELTA_PARSE_INTERVAL_S", 0):
            out, urlopen, deltas = _ask([stream, _piece(real, "stop")])

        self.assertTrue(out.get("success"))
        self.assertFalse(out.get("cancelled"))
        self.assertEqual(urlopen.call_count, 1)
        self.assertTrue(stream.closed)
        self.assertLess(stream.read_count, len(lines) * 0.7, "the stream was closed before the end of the text")
        self.assertIn("10. **Nitra (N)**", out["response"])
        self.assertNotIn("11. **Nitra (N)**", out["response"])
        partials = [text for text, done in deltas if not done]
        for before, after in zip(partials, partials[1:]):
            self.assertTrue(after.startswith(before), "the shown text only grows while the answer streams")

    def test_the_screen_only_loses_the_repeated_lines_at_the_end(self) -> None:
        """No jump: what was shown only grew while it streamed; the final answer is its start, repeats cut."""
        # Publish every piece (the real throttle is 0.1 s; the fake stream is faster than that).
        with patch("backend.ask.ollama_chat_stream.OLLAMA_DELTA_PARSE_INTERVAL_S", 0):
            out, _, deltas = _ask([self._endless_loop(400)])

        partials = [text for text, done in deltas if not done]
        self.assertTrue(partials)
        for before, after in zip(partials, partials[1:]):
            self.assertTrue(after.startswith(before), "the shown text only grows while the answer streams")
        final = out["response"]
        self.assertEqual(deltas[-1], (final, True))
        self.assertTrue(partials[-1].startswith(final))
        self.assertLessEqual(partials[-1].count(LOOP_LINE), 40, "no more than a short stretch of the loop was shown")

    def test_a_call_that_does_not_trim_is_never_ended_early(self) -> None:
        """The chat summary and the picture guess use the same reader and never trim: they read to the end."""
        stream = self._endless_loop(400)
        with patch("backend.ask.ollama_chat_stream.urllib.request.urlopen", return_value=stream):
            out = _stream_ollama_chat_once(
                URL, "qwen2.5:1.5b", [{"role": "user", "content": "q"}], 60, MagicMock(),
                resolve_ask_token_budgets("speed"), "speed", "5m", lambda: False, None, None, None,
            )

        self.assertTrue(out.get("success"))
        self.assertEqual(out["done_reason"], "length")
        self.assertEqual(stream.read_count, len(stream.lines), "read to the end, as before")
        self.assertEqual(out["assistant_raw"].count(LOOP_LINE), 400)

    def test_an_ordinary_long_piece_is_read_to_its_end(self) -> None:
        """Rule 8 at the stream: 20 identical lines in the middle of a real answer do not end it."""
        middle = [json.dumps({"message": {"role": "assistant", "content": "| 0 | 0 | 0 |\n"}})] * 20
        tail = [json.dumps({"message": {"role": "assistant", "content": "And the rest of the answer.\n"}})]
        done = [json.dumps({"message": {"role": "assistant", "content": ""}, "done": True, "done_reason": "stop"})]
        stream = _SlowStream(middle + tail + done)
        out, _, _ = _ask([stream])

        self.assertEqual(stream.read_count, len(stream.lines))
        self.assertIn("And the rest of the answer.", out["response"])


class TrimLoopingTailTests(unittest.TestCase):
    """The loop rule itself: where it starts to count, and what it must never count."""

    def test_eight_copies_in_a_row_at_the_end_is_a_loop_seven_is_not(self) -> None:
        head = "Intro line.\n"
        self.assertEqual(trim_looping_tail(head + "\n".join([LOOP_LINE] * 8)), head + LOOP_LINE)
        self.assertIsNone(trim_looping_tail(head + "\n".join([LOOP_LINE] * 7)))

    def test_five_copies_of_a_block_is_a_loop_four_is_not(self) -> None:
        block = ["Pick the Pistol damage first.", "Then pick the Pistol range."]
        self.assertEqual(trim_looping_tail("Intro.\n" + "\n".join(block * 5)), "Intro.\n" + "\n".join(block))
        self.assertIsNone(trim_looping_tail("Intro.\n" + "\n".join(block * 4)))

    def test_blank_lines_between_the_copies_do_not_hide_a_loop(self) -> None:
        line = "- Pick the damage upgrade again, then pick it again."
        self.assertEqual(trim_looping_tail("Intro.\n" + "\n\n".join([line] * 12)), "Intro.\n" + line)

    def test_a_list_whose_number_counts_up_over_the_same_sentence_is_a_loop(self) -> None:
        """The Deck's loop: "10. X", "11. X", "12. X". The kept copy is the first; the numbering ends there."""
        sentence = "**Nitra (N)**: Nitra is the resource that pays for weapons rather than for your dwarf."
        text = "Order:\n\n" + "\n\n".join(f"{n}. {sentence}" for n in range(10, 22))
        self.assertEqual(trim_looping_tail(text), f"Order:\n\n10. {sentence}")
        self.assertEqual(trim_looping_tail(text.replace(". **", ") **")), f"Order:\n\n10) {sentence}")
        self.assertIsNotNone(trim_looping_tail("Order:\n" + "\n".join(f"* {sentence}" for _ in range(9))))

    def test_short_equal_items_are_never_a_loop(self) -> None:
        """The floor: 30 letters or digits (about a six-word sentence) once the marker is left out."""
        for name, text in {
            "press order": "\n".join(f"{n}. Jump" for n in range(1, 21)),
            "short items": "\n".join(["3. Attack"] * 20),
            "wave list": "\n".join(["- Wave: 12 enemies"] * 20),
            "score table": "\n".join(["| Ana | 10 | 12 |"] * 20),
            "repeat steps": "\n".join(["Repeat steps 1-3."] * 20),
        }.items():
            with self.subTest(name):
                self.assertIsNone(trim_looping_tail("Intro.\n" + text))
        sentence = "Pick the Pistol damage upgrade now."  # 29 letters: just under the floor
        self.assertIsNone(trim_looping_tail("\n".join(f"{n}. {sentence}" for n in range(1, 21))))
        self.assertIsNotNone(trim_looping_tail("\n".join(f"{n}. {sentence}s" for n in range(1, 21))))

    def test_no_real_answer_is_a_loop_at_any_point_while_it_streams(self) -> None:
        """The stream reader asks at every line end of the answer so far, so every such start is tried."""
        for source, reply in _real_answers():
            with self.subTest(source=source):
                for at in [i + 1 for i, ch in enumerate(reply) if ch == "\n"] + [len(reply)]:
                    self.assertIsNone(trim_looping_tail(reply[:at]), reply[:at][-80:])

    def test_a_run_that_is_not_at_the_end_is_left_alone(self) -> None:
        text = "\n".join([LOOP_LINE] * 20) + "\nAnd then a real ending."
        self.assertIsNone(trim_looping_tail(text))

    def test_lines_without_words_and_lines_inside_a_code_block_are_never_a_loop(self) -> None:
        self.assertIsNone(trim_looping_tail("Table:\n" + "\n".join(["| - | - |"] * 30)))
        self.assertIsNone(trim_looping_tail("Config:\n```ini\n" + "\n".join(["enabled = true"] * 30)))
        self.assertIsNone(trim_looping_tail("Config:\n```ini\n" + "\n".join(["enabled = true"] * 30) + "\n```"))

    def test_text_past_the_look_limit_is_never_called_a_loop(self) -> None:
        """Every look re-reads the whole text, so a huge one is left alone (the stream's own cap is 8,000,000)."""
        line = LOOP_LINE + "\n"
        inside = line * (MAX_LOOK_CHARS // len(line))
        self.assertIsNotNone(trim_looping_tail(inside))
        self.assertIsNone(trim_looping_tail(inside + line * 2))

    def test_no_text_and_short_text_are_left_alone(self) -> None:
        self.assertIsNone(trim_looping_tail(""))
        self.assertIsNone(trim_looping_tail("One line."))

    def test_the_loop_in_other_scripts_is_found_the_same_way(self) -> None:
        russian = "Возьмите улучшение урона, потом улучшение дальности."
        chinese = "选择伤害升级，然后选择射程升级，之后继续选择冷却时间升级，最后选择弹匣容量升级。"
        self.assertEqual(trim_looping_tail("Начало.\n" + "\n".join([russian] * 9)), "Начало.\n" + russian)
        self.assertEqual(trim_looping_tail("开始。\n" + "\n".join([chinese] * 9)), "开始。\n" + chinese)


if __name__ == "__main__":
    unittest.main()
