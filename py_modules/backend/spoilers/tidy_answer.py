"""Title: Is this answer plain words and whole, tidy hidden parts, and nothing else?

Purpose: A step that lets words out of a cover, or puts a cover of its own into an answer, can open a hidden part when
the AI's marks are unusual. This says whether an answer is plain enough for such a step to be safe.
Used for: finished_cover_ends.py (words behind a cover written on one line) and response_verify.cover_named_spoilers
(the bosses of the game that no note of the question brought, through opens_nothing.py).
Solves: Hidden words in view after a tag, a box of tildes, a mark that ends nothing or a tab changed how the lines
below were read.
Does not: Mend anything, or try to read an unusual answer. In doubt the answer is not tidy, and nothing new is done.

How it works: line by line. A plain line holds no backtick, tilde, "<", tab or spoiler tag, and does not stand four
blanks in. A tidy hidden part is either written on one line, its two marks of backticks equally long, or has its
opening mark on one line and a mark exactly like it alone on a later one, with plain lines between. A line with a mark
is no table row. In an answer still being written the last line may be half a mark, and a part may still be open.
"""
from __future__ import annotations

import re

# A spoiler tag or a cover's name outside a mark, in any of the ways they are written.
_COVER_SIGN_RE = re.compile(r"bonsai[-_ \t]*spoiler|[\[<{|][ \t]*[/\\]?[ \t]*spoiler", re.IGNORECASE)
_UNUSUAL_RE = re.compile(rf"[`~<\t]|{_COVER_SIGN_RE.pattern}", re.IGNORECASE)
_NAME = r"bonsai[-_]spoiler[\w-]*:?"
# A cover written on one line: group 1 is its mark, group 2 its words.
ONE_LINE_COVER_RE = re.compile(rf"(?<!`)(`{{3,}})[ \t]*{_NAME}[ \t]+([^`~<\t\n]*\w[^`~<\t\n]*)(?<!`)\1(?!`)", re.IGNORECASE)
# A cover's opening mark that its words may stand beside, its closing mark on a later line.
_OPENER_RE = re.compile(rf"(?<![`~])(`{{3,}}|~{{3,}})[ \t]*{_NAME}(?=$|[ \t])", re.IGNORECASE)
# A bullet, a number or a quote mark and nothing else: a cover opened there may not hold what stands below it.
_LIST_OR_QUOTE_RE = re.compile(r"^(?=.*\S)[ >]*(?:(?:[-*+]|\d+[.)])(?: [ >]*|$))*$")
# The last line of an answer still being written: a mark of backticks on its way, its name perhaps half typed.
_HALF_MARK_RE = re.compile(r"(?<!`)(?:`{1,}|`{3,}[ \t]*(?:b|bo|bon|bons|bonsa|bonsai|bonsai[-_]s?p?o?i?l?e?r?))$")


# A tag of any spoiler spelling: "</bonsai-spoiler>", "[[spoiler]]", "<spoiler>". Not "<bonsai-status>".
_SPOILER_TAG_RE = re.compile(r"[\[<{|][ \t]*[/\\]?[ \t]*(?:bonsai[-_ \t]*)?spoiler", re.IGNORECASE)


def holds_a_spoiler_tag(written: str) -> bool:
    """True when ``written`` holds a spoiler tag. Asked of what the AI wrote: a closing tag with no opening one is
    taken out of the answer early, and still says the words in front of it were meant to be hidden."""
    return bool(_SPOILER_TAG_RE.search(written))


def holds_no_cover(text: str) -> bool:
    """True when nothing in ``text`` could be a hidden part: no cover's name and no spoiler tag."""
    return not _COVER_SIGN_RE.search(text)


def is_marked(line: str) -> bool:
    """True when ``line`` is more than plain words."""
    return bool(_UNUSUAL_RE.search(line))


def _after_the_line(line: str, mark: str, writing: bool) -> "str | None":
    """The mark of the cover open behind ``line``, "" for none, or None when the line is not tidy. ``mark``: the open
    cover's before the line. ``writing``: the line may still be growing."""
    if line.startswith("    ") or "\t" in line:
        return None
    if mark:
        words = line.strip(" ")
        if words == mark:
            return ""
        if writing and words and mark.startswith(words):
            return mark  # the closing mark on its way
        return None if is_marked(line) else mark
    if "|" in line and is_marked(line):
        return None
    rest = ONE_LINE_COVER_RE.sub(" ", line)
    if not is_marked(rest):
        return ""
    if opener := _OPENER_RE.search(rest):
        before, words = rest[: opener.start()], rest[opener.end() :]
        if writing:
            words = words.rstrip("`")  # a closing mark on its way
        if is_marked(before) or is_marked(words) or _LIST_OR_QUOTE_RE.match(before):
            return None
        return opener.group(1)
    half = _HALF_MARK_RE.search(rest) if writing else None
    return "" if half and not is_marked(rest[: half.start()]) else None


def is_tidy(text: str, writing: bool = False) -> bool:
    """True when ``text`` is plain lines and whole, tidy hidden parts. ``writing``: more may still arrive."""
    lines = text.split("\n")
    mark = ""
    for n, line in enumerate(lines):
        after = _after_the_line(line, mark, writing and n == len(lines) - 1)
        if after is None:
            return False
        mark = after
    return writing or not mark
