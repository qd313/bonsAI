"""Title: Cutting the copied power-range sentences out of an answer that is not about power

Purpose: The instructions tell the AI the Deck's power limits (3 to 15 watts, 200 to 1600 MHz), and a
small model sometimes copies that into an answer about something else ("Hardware appendix: the APU
supports a TDP range of 3-15 watts"). This takes such sentences out of the words on screen.
Used for: ask_answer_cleanup (the finished answer), ollama_stream_delta (every text the screen is
handed while the AI writes) and stop_keeps_prose (what Stop keeps).
Solves: Game and crash answers ended with power limits nobody asked about. Leaving the limits out of
what is sent would have taken them from power questions that use no power word; cutting afterwards
keeps what is sent as it is.
Does not: Touch a power question's answer, anything inside a box or a spoiler cover, a table row (a
cut header breaks the table), the power suggestion (it is read from the AI's own text first) or the thinking.

How it works: only when nothing shows the turn is about power: not the question, not the two
questions before it in the same chat (a follow-up such as "how low can I go?" names no power), and
no power suggestion in the answer. The sign list is wide on purpose: taking a sign that is not there only leaves a copied sentence, missing one takes limits from
a power answer. A sentence goes when it repeats words only the instructions use. The sentences are
the ones the name cover uses, so cutting one cannot change what is covered around it. The marks are
read by tdp_block's walk, and every cut is checked with the cover reader: if a person could read a
word that was not readable before, the sentence stays.

While the answer is written, what is shown only grows. The last, unfinished sentence waits from its
first letter when it opens the way a copy does, or follows a cut sentence, and from the start of a
sign ("TDP", "3 to") when one turns up in the middle. An ordinary sentence is then shown whole. Only
words in front of a sign can be shown and then go, in a sentence that proves to be a copy.
"""
from __future__ import annotations

import re
from typing import Any

from backend.answer.response_verify import _split_sentence_units, _trailing_unit_is_terminated
from backend.power.tdp_block import (
    _MARK_RE,
    _box_holding,
    _boxes,
    _cut,
    _lines,
    _opens_nothing,
    _pulls_a_box_into_a_list,
    take_out_power_block,
)
from backend.power.tdp_intent import question_is_about_power_or_performance, without_game_power
from backend.prompts.ask_topic_instructions import _user_asks_sweet_spot_tuning

# Signs that a question is about power or speed, beside the two readings the power suggestion uses.
_WIDE_SIGNS_RE = re.compile(
    r"\b(?:tdp|watt\w*|gpu|apu|clocks?|mhz|fps|frames?|framerate|stutter\w*|slow\w*|sluggish|choppy|slideshow|"
    r"smooth\w*|perform\w*|batter(?:y|ies)|charg(?:e|er|ing)|(?:un)?plugged|hot|hott\w*|heat\w*|overheat\w*|warm\w*|"
    r"temps?|temperatures?|cool\w*|fans?|loud\w*|noisy|sweat\w*|burn\w*|cooks?|cooking|thermal\w*|throttl\w*|"
    r"settings?|graphics|refresh\w*|hz|hertz|resolution|optimi[sz]\w*|playable|delay(?:ed)?|latency|drain\w*|juice|"
    r"dies|dying|turn(?:ing)?\s+(?:\w+\s+)?down|(?:less|more|low|max|maximum|save|saving)\s+power|"
    r"power\s+(?:limit|cap|draw|saving|saver|usage|use|mode|profile|settings?)|"
    r"run(?:s|ning)?\s+(?:\w+\s+)?(?:bad\w*|poor\w*|terribl\w*|awful\w*|rough\w*|like|better|worse|faster|smoother)|"
    r"quiet\w*|toasty|roast\w*|scorch\w*|melt\w*|chug\w*|crawl\w*|struggl\w*|judder\w*|hitch\w*|jerky|jank\w*|"
    r"(?:over|under)clock\w*)\b|"
    r"\bhow\s+long\b[^?.]{0,40}\blast(?:s|ing)?\b|"  # "how long will the Deck last"
    r"\b(?:deck|it)\b[^?.]{0,20}\bhandle\b|"
    # "can I get 45 out of it", "will it hold 60"
    r"\b(?:get|getting|hit|hold|holds|reach|lock(?:ed)?(?:\s+at)?|do)\s+(?:a\s+)?(?:steady\s+|solid\s+|stable\s+)?"
    r"(?:30|40|45|50|60|90|120)\b|"
    r"\b\d+(?:[.,]\d+)?\s*(?:w|fps|hz|[mg]hz)\b",  # a unit stuck to its number: "5w", "25fps"
    re.IGNORECASE,
)
# "lag" is speed unless the sentence is about the network.
_LAG_RE = re.compile(r"\blag(?:s|gy|ging)?\b", re.IGNORECASE)
_NETWORK_RE = re.compile(
    r"\b(?:wi-?fi|internet|network|router|server|online|multiplayer|co-?op|connect\w*|ping|download\w*|family|"
    r"remote\s+play|stream\w*)\b",
    re.IGNORECASE,
)

_TO = r"\s*(?:-|–|—|to|and)\s*"
# Words only the instructions use. "Within the hardware limits" alone is ordinary talk and stays.
_COPIED_RE = re.compile(
    rf"\b3{_TO}15\s*(?:w\b|watts?\b|wattage\b)|\bTDP\b[^.\n]{{0,30}}\b3{_TO}15\b|\b200{_TO}1600\s*mhz\b|"
    r"\bhardware\s+appendix\b|\bnever\s+suggest\s+power\s+values\b|\bdeck\s+power\s+talk\b|"
    r"\b(?:omit|skip|include|apply)\w*\b[^.\n]{0,30}\bJSON\s+block\b|\bJSON\s+block\b[^.\n]{0,40}\bapplied\b|"
    r"\bwhen\s+actively\s+recommending\b|\bapply\s+only\s+when\s+relevant\b",
    re.IGNORECASE,
)
# "You must stay within these hardware limits", right after a sentence that was cut.
_FOLLOWS_ON_RE = re.compile(r"\b(?:these|those)\s+(?:hardware\s+)?limits\b", re.IGNORECASE)
# While a sentence is still being written: it may yet be a copy.
_EARLY_SIGN_RE = re.compile(
    rf"\bapu\b|\btdp\b|\bhardware\s+app|\bjson\s+block\b|\b3{_TO}1|\b200{_TO}|\bpower\s+values\b", re.IGNORECASE
)
# A sentence that opens like this is a copy or about to be one, and waits from its first letter.
_COPY_OPENINGS = (
    "the steam deck apu",
    "the steam deck's apu",
    "the steam deck has a tdp",
    "since the steam deck apu",
    "remember that the steam deck apu",
    "remember that the steam deck has a tdp",
    "remember, the steam deck apu",
    "hardware appendix",
    "never suggest power",
)
# Waits only while the sentence is still spelling it out: what follows may be ordinary talk.
_OPENINGS = _COPY_OPENINGS + ("the steam deck hardware", "remember, the steam deck")
# The same signs as _EARLY_SIGN_RE, for the moment they are half written.
_SIGN_WORDS = ("apu", "tdp", "hardware app", "json block", "power values")
_HALF_RANGE_RE = re.compile(r"(?:3|2(?:0(?:0)?)?)(?:\s*(?:-|–|—|to?|a(?:nd?)?)?\s*)?")
_WORD_START_RE = re.compile(r"\b(?=\w)")

# Two, so that "what are the limits?" and then "how low can I go?" both keep theirs.
_EARLIER_QUESTIONS_COUNTED = 2

_MARKER_RE = re.compile(r"[ \t>]*(?:(?:[-*+]|\d{1,3}[.)])[ \t]+)?")
_LEAD_RE = re.compile(r"[ \t>#]*(?:(?:[-*+]|\d{1,3}[.)])[ \t]+)?(?:\*\*|\*|_)?\(?")
_ONLY_MARKS_RE = re.compile(r"[ \t>#]*(?:(?:[-*+]|\d{1,3}[.)])[ \t]*)?[*_()\[\]: \t]*")
# A line so far only marks or a list number: shown now, it could go again with the sentence after it.
_NOTHING_SAID_RE = re.compile(r"[ \t>#*_()\[\]:+-]*(?:\d{1,3}[.)]?[ \t*_(]*)?")
_NUMBER_ALONE_RE = re.compile(r"[ \t>]*(?:\d{1,3}[.)]|[-*+])[ \t]*")
_ABBREVIATION_END_RE = re.compile(r"\b(?:e\.g|i\.e|vs|approx|etc)\.[ \t]*\Z", re.IGNORECASE)
_SIGN_AT_ALL_RE = re.compile(rf"{_COPIED_RE.pattern}|{_EARLY_SIGN_RE.pattern}|steam\s+deck|hardware", re.IGNORECASE)


def question_may_be_about_power(question: str) -> bool:
    """True when the question shows any sign of being about the Deck's power or speed."""
    q = str(question or "")
    plain = without_game_power(q)
    return bool(
        question_is_about_power_or_performance(plain)
        or _user_asks_sweet_spot_tuning(q)
        or _WIDE_SIGNS_RE.search(plain)
        or (_LAG_RE.search(plain) and not _NETWORK_RE.search(plain))
    )


def earlier_questions(chat_turns: Any) -> tuple[str, ...]:
    """The last questions of the chat before the one being answered, which is saved as its last turn."""
    turns = [t for t in chat_turns if isinstance(t, dict)] if isinstance(chat_turns, list) else []
    if turns and turns[-1].get("role") == "user":
        turns = turns[:-1]
    return tuple(str(t.get("text") or "") for t in turns if t.get("role") == "user")[-_EARLIER_QUESTIONS_COUNTED:]


def _sentences(line: str) -> list[str]:
    """The sentences of one line, as the name cover has them, with a list number or an "e.g." kept
    with what follows it."""
    out: list[str] = []
    for unit in _split_sentence_units(line):
        if out and (_NUMBER_ALONE_RE.fullmatch(out[-1]) or _ABBREVIATION_END_RE.search(out[-1])):
            out[-1] += unit
        else:
            out.append(unit)
    return out


def _held_from(sentence: str, cut_before: bool) -> int | None:
    """Where in the unfinished last sentence the wait begins: 0 for all of it, None for nowhere."""
    copied = _COPIED_RE.search(sentence)
    # A match that ends on the last letter may still turn into another word ("3-15 w" of "3-15 waves").
    if cut_before or (copied and copied.end() < len(sentence)) or _NOTHING_SAID_RE.fullmatch(sentence):
        return 0
    lead = _LEAD_RE.match(sentence).end()
    words = " ".join(sentence[lead:].lower().split())
    if any(opening.startswith(words) for opening in _OPENINGS) or words.startswith(_COPY_OPENINGS):
        return 0
    starts = [found.start() for found in (_EARLY_SIGN_RE.search(sentence), copied) if found]
    lower = sentence.lower()
    for word_start in _WORD_START_RE.finditer(sentence):
        rest = lower[word_start.start():]
        if _HALF_RANGE_RE.fullmatch(rest) or any(word.startswith(rest) for word in _SIGN_WORDS):
            starts.append(word_start.start())
            break
    if not starts:
        return None
    return 0 if min(starts) <= lead else min(starts)


def _spans(text: str, writing: bool) -> list[tuple[int, int, bool]]:
    """``(start, end, whole line)`` of every stretch to cut, from the top."""
    boxes = _boxes(text)
    found: list[tuple[int, int, bool]] = []
    cut_before = False
    for start, end in _lines(text):
        line = text[start:end]
        if not line.strip():
            continue
        table_row = line.lstrip(" \t>").startswith("|")
        if table_row or _MARK_RE.match(line) or _box_holding(boxes, start) or "```" in line or "~~~" in line:
            cut_before = False
            continue
        pos, gone = start, []
        sentences = _sentences(line)
        for index, sentence in enumerate(sentences):
            unfinished = (
                writing and end == len(text) and index == len(sentences) - 1
                # "1. " looks finished, though nothing is said yet.
                and (not _trailing_unit_is_terminated(sentence) or bool(_NOTHING_SAID_RE.fullmatch(sentence)))
            )
            if unfinished:
                held = _held_from(sentence, cut_before)
            else:
                cut_before = bool(_COPIED_RE.search(sentence)) or (
                    cut_before and bool(_FOLLOWS_ON_RE.search(sentence))
                )
                held = 0 if cut_before else None
            if held is not None and sentence.count("`") % 2 == 0:
                # A list mark or quote mark in front stays for the words that are left on the line.
                lead = _MARKER_RE.match(sentence).end() if pos == start and not held else 0
                gone.append((pos + lead + held, pos + len(sentence)))
            pos += len(sentence)
        if not gone:
            continue
        kept = line
        for a, b in reversed(gone):
            kept = kept[: a - start] + kept[b - start:]
        if _ONLY_MARKS_RE.fullmatch(kept):
            found.append((start, end + 1 if text[end:end + 1] == "\n" else end, True))
        else:
            found.extend((a, b, False) for a, b in gone)
    return found


def cut_copied_power_range(
    text: str, question: str, *, writing: bool = False, before: tuple[str, ...] = (), answer: str = ""
) -> str:
    """``text`` without the copied power-range sentences, when the turn is not about power.

    ``before`` is ``earlier_questions`` of the chat. ``answer`` is the AI's own text, or as much of it
    as is written: a whole power suggestion in it means the turn is about power.

    ``writing`` is for an answer still being written: its last, unfinished sentence is held back
    while it may still be a copy. A finished answer that is nothing but copies is left as it is,
    since an empty answer would be worse.
    """
    # While writing every text is read: the first letter of a copy carries no sign yet.
    if (
        not text
        or not (writing or _SIGN_AT_ALL_RE.search(text))
        or any(question_may_be_about_power(q) for q in (question, *before))
        or take_out_power_block(answer) != answer
    ):
        return text
    out = text
    for start, end, whole_line in reversed(_spans(text, writing)):  # from the end, so places stay put
        if whole_line and _pulls_a_box_into_a_list(out, start, min(end, len(out))):
            continue
        shorter = _cut(out, start, min(end, len(out)))
        if _opens_nothing(out, shorter):
            out = shorter
    if out == text:
        return text
    out = re.sub(r"\A(?:[ \t]*\n)+", "", out).rstrip()
    return out if writing or re.search(r"\w", out) else text
