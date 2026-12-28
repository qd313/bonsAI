"""Title: Covering a boss's name never lets a hidden word be read

Purpose: To cover a sentence, the covering writes the AI's marks anew. Beside an unusual mark that can end a cover
the AI had left open, and words kept shut come into view. This notices it, and puts the whole answer under one cover.
Used for: answer/response_verify.cover_named_spoilers, for the bosses no note of the question brought, while the
answer is written and when it is finished.
Solves: Hidden words in view because the plugin knows one name more.
Does not: Take a cover off, leave the name in view, or put one of the plugin's own lines under the cover.

How it works: the answer is read as it stands with the found names alone, and as covered with all names too, each
twice: once taking only a plain closing mark as a cover's end, once taking any line with the mark alone. A word that
either reading finds only in the second is one the covering would open. The answer is asked about after every whole
line it has, so a cover put over all of it stays there to the end.
"""
from __future__ import annotations

import re
from collections import Counter, OrderedDict
from functools import partial
from typing import Callable, Sequence

from backend.spoilers.fence_marks_on_own_line import spell_cover_names
from backend.spoilers.ordinary_word_names import UnfoundBossName, as_this_answer_uses_them
from backend.spoilers.tidy_answer import holds_no_cover, is_tidy

# The covering itself: ``cover(text, names, writing)``.
Cover = Callable[[str, Sequence[str], bool], str]

_WORD_RE = re.compile(r"[^\W_]+")
_MARK_WORDS = frozenset({"bonsai", "spoiler", "spoilers", "shut"})
_OPENER_RE = re.compile(r"(`{3,}|~{3,})[ \t]*bonsai-spoiler[\w-]*:?", re.IGNORECASE)
# Marks the readings below cannot follow: a cover whose words start with code in ticks, which the screen does not
# take for a cover, and a long row of backticks with no cover's name, which the covering cuts into several marks.
_CANNOT_BE_TOLD_RE = re.compile(
    r"(?:`{3,}|~{3,})[ \t]*bonsai[-_]spoiler[\w-]*:?[ \t]*`|`{6,}(?![ \t]*bonsai[-_])", re.IGNORECASE
)
_BLOCK_MARK_RE = re.compile(r"(?:`{3,}|~{3,})(?:[ \t]*bonsai[-_]spoiler[\w-]*:?)?", re.IGNORECASE)
# A mark that starts its line, behind a list or quote mark or not, alone or with a language name: it opens a code box,
# as Markdown reads it. Backticks further on make backticks code inside a sentence.
_BOX_RE = re.compile(r"[ \t>]*(?:(?:[-*+]|\d{1,9}[.)])[ \t]+)*(?:(`{3,})[^`]*|(~{3,}).*)")
# What the plugin puts at the end of an answer: its lines under a dash, and what it says about a picture.
_PLUGINS_OWN_RE = re.compile(
    r"(?:\n\n(?:Attachment path is empty\.|The picture could not be found|Unsupported image type '|Image is too large \("
    r"|This picture is too big|Failed to prepare attachment\.)[^\n]*)?"
    r"(?:\n\n\u2014\n(?:\*\*bonsAI [^\n]*|\*(?:Not in my notes|No close match in my notes|No notes for|No tip for"
    r"|bonsAI note)[^\n]*))*\s*\Z"
)


def _closes(line: str, mark: str, any_indent: bool) -> bool:
    """True when ``line`` ends a cover opened with ``mark``: a plain closing mark, or with ``any_indent`` any line that
    holds only the mark."""
    if any_indent:
        words = line.strip(" \t>")
        return len(words) >= len(mark) and not words.strip(mark[0])
    run = re.escape(mark[0]) + "{%d,}" % len(mark)
    return re.fullmatch(r" {0,3}(?:> ?)* {0,3}" + run + r"[ \t]*", line) is not None


def _readable(text: str, any_indent: bool) -> Counter:
    """How often each word of ``text`` can be read, outside every cover. Once a cover has stood above it, a plain code
    box counts as read only if its own mark ends it: the screen keeps one left open shut."""
    shown: list[str] = []
    boxed: list[str] = []
    mark = box = ""
    covered = False
    for line in spell_cover_names(text).split("\n"):
        if mark:
            if _closes(line, mark, any_indent):
                mark = ""
            continue
        if box:
            if _closes(line, box, any_indent):
                shown += boxed
                boxed, box = [], ""
                continue
            if not _OPENER_RE.search(line):
                boxed.append(line)
                continue
            boxed, box = [], ""  # a cover's mark ends the box, and nothing says the box was ever drawn
        if covered and not _OPENER_RE.search(line) and (opened := _BOX_RE.fullmatch(line)):
            box = opened.group(1) or opened.group(2)
            shown.append(line[: opened.start(1 if opened.group(1) else 2)])  # a list's number in front is still drawn
            continue
        at = 0
        while found := _OPENER_RE.search(line, at):
            covered = True
            shown.append(line[at : found.start()])
            run = re.escape(found.group(1)[0]) + "{%d}" % len(found.group(1))
            end = re.compile(rf"(?<![`~]){run}(?![`~])").search(line, found.end())
            if not (end and line[found.end() : end.start()].strip()):
                mark = found.group(1)
                break
            at = end.end()  # a cover written on one line
        else:
            shown.append(line[at:])
    return Counter(w for w in _WORD_RE.findall(" ".join(shown).lower()) if w not in _MARK_WORDS)


def _would_open(with_all: str, without: str) -> bool:
    """True when a word can be read in ``with_all`` that is hidden in ``without``, or that cannot be told. The start
    of a word that can be read there, cut short by a name still being written, opens nothing."""
    if with_all == without:
        return False
    if _CANNOT_BE_TOLD_RE.search(without):
        return True
    for any_indent in (False, True):
        before = _readable(without, any_indent)
        more = _readable(with_all, any_indent) - before
        if any(not any(word.startswith(new) for word in before) for new in more) or any(
            count > 0 and new in before for new, count in more.items()
        ):
            return True
    return False


_asked: "OrderedDict[tuple, bool]" = OrderedDict()


def _opens_at(
    text: str, names: Sequence[str], *, found: Sequence[str], cover: Cover, writing: bool, listed: frozenset
) -> bool:
    """``_would_open`` for ``text``, the answer or its first lines. Kept, since each new line asks about them all.
    ``listed``: the names a list of bosses leaves readable, which the covering depends on too."""
    if holds_no_cover(text) or is_tidy(text, writing):
        return False  # nothing hidden, or marks that covering leaves alone
    key = (text, writing, listed, tuple((type(n).__name__, str(n), getattr(n, "as_a_name", False)) for n in names))
    if key not in _asked:
        _asked[key] = _would_open(cover(text, names, writing), cover(text, found, writing))
        while len(_asked) > 2048:
            _asked.popitem(last=False)
    return _asked[key]


def _all_under_one_cover(text: str, writing: bool) -> str:
    """The whole answer under one cover, its own marks taken out so that none can end it, and the plugin's own lines
    below. "shut": no name in the question opens it."""
    own = _PLUGINS_OWN_RE.search(text)
    words, lines = text[: own.start()], text[own.start() :]
    body = _BLOCK_MARK_RE.sub("", words).strip("\n")
    if writing and not lines:
        return f"```bonsai-spoiler shut\n{body}"
    return f"```bonsai-spoiler shut\n{body.rstrip()}\n```{lines}"


def _up_to_a_full_line(text: str, ends: Sequence[int]) -> str:
    """The most lines of ``text`` that end with a sentence, a mark or an empty line: a name broken over two lines
    stands in the middle of a sentence, so none of it is left at the end."""
    for end in reversed(ends):
        last = text[: end - 1].rsplit("\n", 1)[-1].rstrip(" \t*_")
        if not last or last[-1] in ".!?:`~":
            return text[:end]
    return ""


def cover_opening_nothing(
    text: str, names: Sequence[str], cover: Cover, writing: bool, listed: frozenset = frozenset()
) -> str:
    """``cover(text, names, writing)``, or the whole answer under one cover where that would open a hidden word."""
    found = [name for name in names if not isinstance(name, UnfoundBossName)]
    ends = [at.end() for at in re.finditer("\n", text)]
    opens = partial(_opens_at, found=found, cover=cover, listed=listed)
    if any(opens(text[:end], names, writing=True) for end in ends):
        return _all_under_one_cover(text, writing)
    if not writing:
        return _all_under_one_cover(text, False) if opens(text, names, writing=False) else cover(text, names, False)
    if not text.endswith("\n") and opens(text, names, writing=True):
        # Only the line being typed does it: keep that line back, so no cover is put up that may come down again.
        # A word it uses as a name still counts as one above it.
        above, marked = _up_to_a_full_line(text, ends), as_this_answer_uses_them(text, names)
        if opens(above, marked, writing=True):
            return _all_under_one_cover(text, writing)
        return cover(above, marked, True)
    return cover(text, names, True)
