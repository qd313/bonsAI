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

# The model sometimes glues a fence
# marker to the end of running prose ("The```bonsai-spoiler"), which neither this checker's own
# fence-open pattern nor the screen's own line-by-line scanner (streamMarkdownPrepare.ts's
# isFenceLine) will ever recognise as a fence-open -- both require a fence marker to start its
# own line. Measured on the Deck: the marker itself showed as raw backtick text, and the
# model's own later, well-formed closing ``` was misread as *opening* a fresh, unlabelled fence
# instead of closing the intended one. This fixes that at the text level,
# shared by response_verify.py's live and finished-reply coverers alike.
_ANY_FENCE_MARKER_RE = re.compile(r"`{3,}")
# The cover's name in any spelling that is taken for it, a tail on it included ("bonsai_spoilers", "bonsai-spoiler-1").
COVER_NAME = r"bonsai[-_]spoiler[\w-]*"
# A cover's opening mark in any of them (tests/contracts/cover-name-spellings.json), and a colon stuck to the name.
_COVER_NAME_RE = re.compile(rf"(`{{3,}}|~{{3,}})[ \t]*{COVER_NAME}(:?)", re.IGNORECASE)



def has_cover_mark(text: str) -> bool:
    """True when the AI drew a cover of its own somewhere in ``text``, in any spelling."""
    return _COVER_NAME_RE.search(text) is not None


# A cover of tildes behind a bullet or a number (not one written on a single line), and a line that closes such a block.
_TILDE_COVER_BEHIND_A_LIST_MARK_RE = re.compile(r"(?m)^([ \t]*(?:(?:[-*+]|\d{1,9}[.)])[ \t]+)+)(?=~{3,}bonsai-spoiler(?![^\n]*~~~))")
_TILDE_CLOSER_LINE_RE = re.compile(r"(?m)^([ \t]*)~{3,}[ \t\r]*$")
# A bullet or a quote mark, and nothing else.
_LIST_OR_QUOTE_RE = re.compile(r"^(?=.*[^ \t])[ \t>]*(?:(?:[-*+]|\d+[.)])[ \t][ \t>]*)*$")
# A cover's opening mark with its first words beside it.
_COVER_WITH_WORDS_RE = re.compile(r"(`{3,}bonsai-spoiler)[ \t]+([^`\s][^\n]*)", re.IGNORECASE)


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


def _tilde_cover_off_the_list_line(found: "re.Match[str]") -> str:
    """The list mark and, where the cover needs it, a line break: its own line, as a cover of backticks gets. A closing
    mark four blanks in or more is read as the block's end as it stands, and would close nothing below a moved mark."""
    closer = _TILDE_CLOSER_LINE_RE.search(found.string, found.end())
    return found.group(1) if closer and len(closer.group(1)) > 3 else found.group(1) + "\n"


def move_midline_fence_openers_to_line_start(
    text: str, answer_is_whole: bool = False, every_mark_ends: bool = False, as_drawn: bool = False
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
    only when no more of the answer can arrive. A mark too far in to close its block goes too, and behind a bullet or
    a quote mark the screen does see it as the cover's end: from there no mark alone ends that cover, so the rest of
    the answer stays hidden. It stays when it can only be the end of a code box: the answer is whole and no mark
    follows. ``every_mark_ends`` leaves both rules out, for a reader that asks what stood closed.

    ``as_drawn``: a cover's marks read as the screen draws an answer nobody has tidied (unfound_boss_names.py). A
    mark stuck to a word under a cover opened on an earlier line stays where it is, as the cover's own text, so
    nothing below is counted differently for it. A cover written on one line ends at its second mark, the words
    after it starting a line of their own.

    No reader here sees a block open behind a list mark, so a cover of tildes there read its own closing mark as the
    start of a box, and no name inside a box is covered.
    """
    text = _TILDE_COVER_BEHIND_A_LIST_MARK_RE.sub(_tilde_cover_off_the_list_line, spell_cover_names(text))
    if "```" not in text:
        return set_covers_apart(text)
    text = _COVER_WITH_WORDS_RE.sub(_words_with_code_off_the_opening_line, repair_empty_label_marks(text))
    code = code_marks(text)
    out: list[str] = []
    pos = 0
    open_length = 0
    in_cover = False
    open_indent = 0
    opened_at = 0  # where the line of the open block's mark starts
    on_list = False  # that mark stood behind a bullet, a number or a quote mark
    held = False  # a mark of that cover was thrown away as too far in: no mark alone ends it any more
    thrown = loose = False  # a stuck mark of the open cover went; that cover has ended, and loose marks go too
    opened_behind = ""  # what stood before the open block's mark, bullets blank: a closer may stand behind the same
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
        if open_length and indent >= open_indent + 4 and not rest_of_line.lstrip().lower().startswith("bonsai-"):
            # A code box with no mark below would never close, and a name in it would stand in view.
            if in_cover or not answer_is_whole or _ANY_FENCE_MARKER_RE.search(text, m.end()):
                held = held or (in_cover and on_list)
                pos = m.end()  # too far in to close the block it stands in: the mark goes, or it would end a cover
                continue
        # With the stuck mark gone one mark fewer is counted: a loose one below would open a code box, where no
        # name is covered. It goes, and so do those after it, until a mark with words beside it.
        loose = loose and not rest_of_line.strip()
        if loose and not open_length:
            pos = m.end()
            continue
        named = rest_of_line.lstrip().lower().startswith("bonsai-spoiler")
        if named and not in_cover and length - open_length < 3:
            open_length = 0  # a cover ends the code block it stands in
        in_cover = named or (in_cover and open_length > 0)
        if as_drawn and in_cover and length >= open_length > 0 and not rest_of_line.lstrip().lower().startswith("bonsai-"):
            if "\n" not in text[opened_at:start]:  # a cover on one line ends here, and what follows starts a line
                out.append(("" if text[start - 1] == "\n" else "\n") + m.group(0) + "\n" * bool(rest_of_line.strip()))
                open_length, in_cover, pos = 0, False, m.end()
                continue
            if before.strip() and not _LIST_OR_QUOTE_RE.match(before) and not rest_of_line.strip():
                pos = start  # stuck to a word: the screen reads it as the cover's own text, and counts it no further
                continue
        if in_cover and open_length and length >= open_length and not rest_of_line.strip():
            stuck = before.strip() and not _LIST_OR_QUOTE_RE.match(before)
            cover = (opened_at, open_indent, open_length)
            stays = held or (stuck and mark_leaves_cover_open(text, cover, m, answer_is_whole))
            if stays and not every_mark_ends:
                thrown = True
                pos = m.end()  # the mark goes, and the words below it stay hidden
                continue
        if not open_length:
            opened_at, on_list, held = start - len(before), bool(_LIST_OR_QUOTE_RE.match(before)), False
            open_indent = indent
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
        elif length - open_length >= 3 and rest_of_line.lower().startswith("bonsai-"):
            out.append("`" * open_length + "\n")
            pos = start + open_length
            open_length = length - open_length
            opened_at, on_list, held, thrown = start - len(before), False, False, False
    out.append(text[pos:])
    return set_covers_apart("".join(out))
