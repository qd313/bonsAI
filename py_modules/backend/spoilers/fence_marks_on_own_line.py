"""Title: Every fence mark on a line of its own

Purpose: A small model glues the opening or closing backticks of a block to the end of a sentence. This moves
each run of three or more backticks to the start of a line, so a cover it meant to write is read as one.
Used for: response_verify.cover_named_spoilers and ending_question_cover (the live and the finished answer), and
the two soft-continue helpers that must know whether an answer so far ends inside a cover.
Solves: Hidden words in plain view, because a mark in the middle of a line opens nothing.
Does not: Shorten a long mark, touch tildes, or decide what is a spoiler. The screen does the same for covers in
src/features/spoilers/expandOneLineSpoilerFences.ts.
"""
from __future__ import annotations

import re

from backend.spoilers.code_in_a_sentence import code_marks
from backend.spoilers.set_covers_apart import set_covers_apart
from backend.spoilers.spoiler_empty_label_marks import repair_empty_label_marks
from backend.spoilers.stuck_closing_mark import mark_leaves_cover_open
from backend.spoilers.tidy_answer import ONE_LINE_COVER_RE

# The model sometimes glues a fence
# marker to the end of running prose ("The```bonsai-spoiler"), which neither this checker's own
# fence-open pattern nor the screen's own line-by-line scanner (streamMarkdownPrepare.ts's
# isFenceLine) will ever recognise as a fence-open -- both require a fence marker to start its
# own line. Measured on the Deck: the marker itself showed as raw backtick text, and the
# model's own later, well-formed closing ``` was misread as *opening* a fresh, unlabelled fence
# instead of closing the intended one. This fixes that at the text level,
# shared by response_verify.py's live and finished-reply coverers alike.
_ANY_FENCE_MARKER_RE = re.compile(r"`{3,}")
_WORD_RE = re.compile(r"\w")
# The cover's name in any spelling that is taken for it, a tail on it included ("bonsai_spoilers", "bonsai-spoiler-1").
COVER_NAME = r"bonsai[-_]spoiler[\w-]*"
# A cover's opening mark in any of them (tests/contracts/cover-name-spellings.json), and a colon stuck to the name.
_COVER_NAME_RE = re.compile(rf"(`{{3,}}|~{{3,}})[ \t]*{COVER_NAME}(:?)", re.IGNORECASE)



def has_cover_mark(text: str) -> bool:
    """True when the AI drew a cover of its own somewhere in ``text``, in any spelling."""
    return _COVER_NAME_RE.search(text) is not None


# A bullet or a quote mark, and nothing else.
_LIST_OR_QUOTE_RE = re.compile(r"^(?=.*[^ \t])[ \t>]*(?:(?:[-*+]|\d+[.)])[ \t][ \t>]*)*$")
# A cover's opening mark with its first words beside it.
_COVER_WITH_WORDS_RE = re.compile(r"(`{3,}bonsai-spoiler)[ \t]+([^`\s][^\n]*)", re.IGNORECASE)
# The same where the words start with code in ticks, and no mark stands below but the one that ends this cover.
_LAST_COVER_STARTS_WITH_CODE_RE = re.compile(
    r"(?<!`)(`{3,})bonsai-spoiler[ \t]+(?=`(?!``))"
    r"(?=(?:(?!```|~~~)[^\n])*(?:(?<!`)\1(?!`))?(?:(?!```|~~~)[\s\S])*\Z)",
    re.IGNORECASE,
)
# A whole cover written on one line with nothing behind it. With words behind it, this file reads it as still open.
_ONE_LINE_COVER_ALONE_RE = re.compile(rf"(?:{ONE_LINE_COVER_RE.pattern})(?=[ \t]*(?:\n|\Z))", re.IGNORECASE)
# A list number in front of the mark. Read as it stands, such a line can be what keeps the screen's words below shut.
_NUMBERED_RE = re.compile(r"[ \t>]*(?:(?:[-*+]|\d+[.)])[ \t][ \t>]*)*\d+[.)][ \t]+")


def _open_out_code_first(text: str, arriving: bool) -> str:
    """``text`` with its last cover's words, when they start with code in ticks, on a line of their own: written
    beside the mark they were no cover at all. Only the last one, and only with no mark above it but those of whole
    one-line covers with nothing behind them: anywhere else the cover made could end a cover or a box kept shut. ``arriving``: the
    answer is still being written. Then its closing mark stays where it is, so nothing below comes into view yet.
    The screen does the same in expandOneLineSpoilerFences.ts."""
    found = _LAST_COVER_STARTS_WITH_CODE_RE.search(text)
    if not found:
        return text
    before = text[: found.start()]
    above = _ONE_LINE_COVER_ALONE_RE.sub(" ", before)
    if _NUMBERED_RE.fullmatch(before[before.rfind("\n") + 1 :]) or "```" in above or "~~~" in above:
        return text
    stop = text.find("\n", found.end())
    stop = len(text) if stop < 0 else stop
    words = text[found.end() : stop]
    closer = words.find(found.group(1))
    if closer >= 0 and not arriving:
        words = words[:closer] + "\n" + words[closer:]
    return before + found.group(1) + "bonsai-spoiler\n" + words + text[stop:]


def _words_with_code_off_the_opening_line(found: "re.Match[str]") -> str:
    """The cover's words on a line of their own when they hold code: Markdown opens no block with backticks beside
    its mark. A closing mark among them gets its line too, so it is not taken for a mark stuck to a word."""
    words = found.group(2)
    code = code_marks(words)
    closer = next((m.start() for m in _ANY_FENCE_MARKER_RE.finditer(words) if m.start() not in code), len(words))
    if "`" not in words[:closer]:
        return found.group(0)
    return found.group(1) + "\n" + (words[:closer] + "\n" + words[closer:] if closer < len(words) else words)


def _spelled(found: "re.Match[str]") -> str:
    """The mark and the one name. Anything else stuck to the name would still make it another name to Markdown, so a
    space goes in between: a colon goes, other marks stay as words."""
    after = found.string[found.end() : found.end() + 1]
    gap = " " if found.group(2) or after not in ("", " ", "\t", "\r", "\n", "`", "~") else ""
    before = found.string[found.string.rfind("\n", 0, found.start()) + 1 : found.start()]
    # A cover of tildes glued to a sentence gets its own line; the backticks get theirs further down.
    glued = found.group(1)[0] == "~" and before.strip() and not _LIST_OR_QUOTE_RE.match(before)
    return ("\n" if glued else "") + found.group(1) + "bonsai-spoiler" + gap


def spell_cover_names(text: str) -> str:
    """``text`` with every cover's opening mark spelled the one way every reader knows. The screen does the same in
    expandOneLineSpoilerFences.ts."""
    return _COVER_NAME_RE.sub(_spelled, text)


def _next_cover(text: str, words_from: int, mark: "re.Match[str]", code: set[int], length: int) -> str:
    """What to write where ``mark`` of an open cover is thrown away: that cover's end, and the opening mark of a second
    cover for what stands below. "" where either of the two would hold no word. ``words_from``: where the words of the
    open cover start. ``length``: how many backticks it has."""
    below = next((m for m in _ANY_FENCE_MARKER_RE.finditer(text, mark.end()) if m.start() not in code), None)
    words = text[mark.end() : below.start() if below else len(text)]
    if below and not _WORD_RE.search(words):
        beside = text[below.end() :].split("\n", 1)[0]  # "```ini" ends no cover: it is the first of the words below
        words = "" if beside.lstrip().lower().startswith("bonsai-") else beside
    if not (_WORD_RE.search(words) and _WORD_RE.search(text[words_from : mark.start()])):
        return ""
    beside_the_mark = text[mark.end() :].split("\n", 1)[0].strip()
    return "\n" + "`" * length + "\n" + "`" * length + "bonsai-spoiler" + "\n" * bool(beside_the_mark)


def _part(out: list[str], parts: "list[tuple[int, str]] | None") -> "list[tuple[int, str]] | None":
    """The cover has its end: write the marks that part it into ``out``. Gives back an empty list for the next one."""
    for at, marks in parts or ():
        out[at] = marks
    return None if parts is None else []


def move_midline_fence_openers_to_line_start(
    text: str, answer_is_whole: bool = False, every_mark_ends: bool = False, as_drawn: bool = False,
    two_covers: bool = False, arriving: bool = False,
) -> str:
    """Give every ``` a line of its own, wherever the model glued one to running prose.

    Fixes three things at once: the marker stops showing as raw backtick text, a real
    ```bonsai-spoiler``` fence the model DID try to write gets recognised (rather than the
    caller wrapping a second, redundant cover around the same sentence), and a later closing
    ``` stops being misread as the opener of a fresh fence neither side meant to start.

    The longer mark of a cover moves whole, with all its backticks: cut into threes, six of them opened
    a plain code block with the hidden words in view. They are not shortened to three either, since a long
    mark is what lets a block hold a ``` line. The one run that is cut is a closer with the next
    bonsai- block's opener stuck to it, inside a block still open. A cover that then stands inside a code
    block ends that block (set_covers_apart.py).

    A mark with a partner on its line is code in a sentence and stays where it is (code_in_a_sentence.py).
    A mark stuck to a word may not end its cover (stuck_closing_mark.py): it goes then, and so do loose marks below
    the cover, which would now be counted the wrong way round. ``answer_is_whole`` is True
    only when no more of the answer can arrive. In a bullet inside a bullet, or from step 10 on, a cover's words start
    four blanks in or more, and a mark right there is its end. Any other mark too far in to close its block goes too,
    and behind a bullet or a quote mark the screen does see it as the cover's end: from there no mark alone ends that
    cover, so the rest of the answer stays hidden. ``every_mark_ends`` leaves both rules out, for a reader that asks
    what stood closed. After a mark that went, one at the very end of a live answer waits: it may start the next cover.

    ``as_drawn``: a cover's marks read as the screen draws an answer nobody has tidied (unfound_boss_names.py). A
    mark stuck to a word under a cover opened on an earlier line stays where it is, as the cover's own text, so
    nothing below is counted differently for it. So does one under a code box once a cover has stood above it: the
    screen shuts such a box, and the mark on its own line would show what it holds. A cover written on one line ends at its second mark, the words
    after it starting a line of their own.

    ``two_covers``, for the text the screen draws: where a mark of an open cover goes, that cover ends and a second one
    holds the words below. They stay hidden, but may be the answer's own and name the thing asked about, and the screen
    opens a cover that does: in one cover the hidden words above that mark came open with them. Only once the cover
    has its end, and not where it ran on over the mark of another cover: until then, and there, nothing opens it.
    """
    text = spell_cover_names(text)
    if "```" not in text:
        return set_covers_apart(text)
    text = _open_out_code_first(repair_empty_label_marks(text), arriving)
    text = _COVER_WITH_WORDS_RE.sub(_words_with_code_off_the_opening_line, text)
    code = code_marks(text)
    out: list[str] = []
    pos = 0
    open_length = 0
    in_cover = cover_seen = False
    named_at = 0  # where the last mark with a cover's name stands
    open_indent = 0
    words_at = 0  # where the words of the list item start that holds the open cover, when four blanks in or more
    opened_at = 0  # where the line of the open block's mark starts
    on_list = False  # that mark stood behind a bullet, a number or a quote mark
    held = False  # a mark of that cover was thrown away as too far in: no mark alone ends it any more
    ran_on = False  # any mark of the open cover was thrown away
    thrown = loose = False  # a stuck mark of the open cover went; that cover has ended, and loose marks go too
    opened_behind = ""  # what stood before the open block's mark, bullets blank: a closer may stand behind the same
    words_from = 0  # where the words of the open cover start, or of its last part
    parts: "list[tuple[int, str]] | None" = [] if two_covers else None  # where in ``out`` to part it, once it ends
    for m in _ANY_FENCE_MARKER_RE.finditer(text):
        start, length = m.start(), len(m.group(0))
        out.append(text[pos:start])
        rest_of_line = text[m.end():].split("\n", 1)[0]
        before = text[text.rfind("\n", 0, start) + 1 : start]
        # Behind a bullet, or behind a quote mark the block did not start with, a mark is the block's own text.
        inner = open_length and not rest_of_line.strip() and _LIST_OR_QUOTE_RE.match(before) and before != opened_behind
        if start in code or inner:
            pos = start
            continue
        indent = 0 if before.strip() else len(before)
        too_far_in = open_length and indent >= open_indent + 4 and indent != words_at
        if too_far_in and not rest_of_line.lstrip().lower().startswith("bonsai-"):
            held, ran_on = held or (in_cover and on_list), ran_on or in_cover
            pos = m.end()  # too far in to close the block it stands in: the mark goes, or it would end a cover
            if parts is not None and in_cover and (parted := _next_cover(text, words_from, m, code, open_length)):
                parts.append((len(out), parted))
                out.append("")
                words_from = pos
            continue
        # With the stuck mark gone one mark fewer is counted: a loose one below would open a code box, where no
        # name is covered. It goes, and so do those after it, until a mark with words beside it.
        loose = loose and not rest_of_line.strip()
        if loose and not open_length:
            pos = m.end()
            continue
        named = rest_of_line.lstrip().lower().startswith("bonsai-spoiler")
        if named and in_cover and open_length and length - open_length < 3:
            parts = None if parts is None else []
            words_from = len(text)  # it runs on over another cover's mark: no name opens it, so it stays one
        if named and not in_cover and length - open_length < 3:
            open_length = 0  # a cover ends the code block it stands in
        in_cover = named or (in_cover and open_length > 0)
        named_at = start if named else named_at
        cover_seen = cover_seen or in_cover
        if as_drawn and cover_seen and length >= open_length > 0 and not rest_of_line.lstrip().lower().startswith("bonsai-"):
            if in_cover and "\n" not in text[named_at:start]:  # a cover on one line ends here, what follows starts a line
                out.append(("" if text[start - 1] == "\n" else "\n") + m.group(0) + "\n" * bool(rest_of_line.strip()))
                open_length, in_cover, pos = 0, False, m.end()
                parts = _part(out, parts)
                continue
            if before.strip() and not _LIST_OR_QUOTE_RE.match(before) and not rest_of_line.strip():
                pos = start  # stuck to a word: the screen reads it as the cover's own text, and counts it no further
                continue
        if in_cover and open_length and length >= open_length and not rest_of_line.strip():
            stuck = before.strip() and not _LIST_OR_QUOTE_RE.match(before)
            cover = (opened_at, open_indent, open_length)
            waits = ran_on and not answer_is_whole and not text[m.end() :].strip()
            stays = held or waits or (stuck and mark_leaves_cover_open(text, cover, m, answer_is_whole))
            if stays and not every_mark_ends:
                thrown = ran_on = True
                pos = m.end()  # the mark goes, and the words below it stay hidden
                if parts is not None and (parted := _next_cover(text, words_from, m, code, open_length)):
                    parts.append((len(out), parted))
                    out.append("")
                    words_from = pos
                continue
        if not open_length:
            words_from = m.end() + len("bonsai-spoiler")
            opened_at, on_list, held = start - len(before), bool(_LIST_OR_QUOTE_RE.match(before)), False
            open_indent, ran_on = indent, False
            words_at = len(before) if on_list and named and not re.search(r"[>\t]", before) else 0
            opened_behind = re.sub(r"[^\s>]", " ", before)
        if start > 0 and text[start - 1] != "\n":
            out.append("\n")
        pos = start
        if not open_length and length >= 6 and not rest_of_line.lstrip().lower().startswith("bonsai-"):
            # No cover starts here: read as marks of three side by side, which open and close in turn. Whole, the
            # run opened a block that only as long a run closes, and the next cover's words stood in it in view.
            marks = length // 3
            out.append("```\n" * (marks - 1))
            pos = start + 3 * (marks - 1)
            last = length - 3 * (marks - 1)
            open_length = last if marks % 2 else (3 if rest_of_line.strip() else 0)
        elif not open_length:
            open_length = length
        elif length >= open_length and not rest_of_line.strip():
            open_length, loose, thrown = 0, thrown, False
            parts = _part(out, parts)
        elif length - open_length >= 3 and rest_of_line.lower().startswith("bonsai-"):
            out.append("`" * open_length + "\n")
            parts = _part(out, parts)
            pos = start + open_length
            open_length = length - open_length
            opened_at, on_list, held, thrown = start - len(before), False, False, False
            words_from = m.end() + len("bonsai-spoiler")
            words_at, ran_on = 0, False
    out.append(text[pos:])
    return set_covers_apart("".join(out))
