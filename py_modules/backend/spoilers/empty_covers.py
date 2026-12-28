"""Title: A hidden part without words is not kept

Purpose: The AI sometimes opens a hidden part and closes it with nothing between, most often as the last lines of an
answer. There is nothing to show: kept, it was an empty stop for the D-pad, "[Spoiler hidden]" in Copy and a reason
to hold the notes back. This takes such a part out of an answer that is finished.
Used for: soft_continue_spoiler_join.end_cut_answer_cleanly, on every answer before it is saved, a stopped one too.
Solves: A box with nothing in it stayed in the saved chat.
Does not: Touch an answer that is still arriving, where the words may be on the way. Uncover anything: where a mark
cannot be placed for certain, or taking the marks out could change how a line below is read, the text stays exactly as
it was. The screen shows an empty part that stays in a saved chat as not there (src/features/spoilers/emptyCovers.ts).

How it works: the lines are read from the top for as long as every mark of three backticks or tildes plainly opens or
closes a block: at the start of its line, after quote marks, indent or one list mark, with each block ended by a mark
of its own kind. The first line that is not so ends the reading. A part read this way, with only blank lines or a
closing tag between its marks, goes. It stays when any mark stands below it, and when it stands behind a list number, a
quote mark or four blanks while the answer has other marks above. With words below it also stays when its
two marks are not exactly in line, when those words stand set in (they may belong to what stood above the part), or
when it is a list item with another item below (the numbers would move). One shape needs no reading below it: a hidden
part with nothing but bare marks and closing tags from there to the end of the answer.
"""
from __future__ import annotations

import re

from backend.spoilers.fence_marks_on_own_line import COVER_NAME

_ANY_MARK_RE = re.compile(r"```|~~~")
_QUOTE = r" {0,3}> ?"
_LIST = r"(?:[-*+]|\d{1,9}[.)]) {1,4}"
# A mark that starts its line, after nothing but quote marks, blanks and one list mark.
_MARK_LINE_RE = re.compile(
    rf"(?P<quote>(?:{_QUOTE})*)(?P<indent> *)(?P<item>{_LIST})?(?P<mark>`{{3,}}|~{{3,}})(?P<after>[^`~]*)"
)
_ITEM_RE = re.compile(rf" *{_LIST}(?=\S)")
# A whole hidden part written on one line: it leaves the reading where it was.
_ONE_LINE_COVER_RE = re.compile(
    rf"(?:{_QUOTE})* {{0,3}}(?:{_LIST})?(`{{3,}}){COVER_NAME}[ \t]+[^`~\s][^`~]*\1[^`~]*", re.IGNORECASE
)
_BARE_COVER_RE = re.compile(COVER_NAME, re.IGNORECASE)
_TAG = r"</bonsai[-_]spoiler[^>\n]*>"
_TAG_ONLY_RE = re.compile(rf"[ \t>]*{_TAG}[ \t]*", re.IGNORECASE)
_NO_WORDS_LINE_RE = re.compile(rf"[ \t]*(?:`{{3,}}|~{{3,}})?[ \t]*(?:{_TAG})?[ \t]*", re.IGNORECASE)


def _unquoted(line: str, depth: int) -> "str | None":
    """``line`` without ``depth`` quote marks, or None when it has fewer."""
    for _ in range(depth):
        found = re.match(_QUOTE, line)
        if not found:
            return None
        line = line[found.end() :]
    return line


def _opened(lines: list[str], at: int, column: int, ended: int) -> "tuple[int, int, str, str, bool] | None":
    """What the mark on line ``at`` opens: quote depth, the column its lines start at, the mark, the words beside it
    and whether it is a list item. None when nobody can say what it is. ``column``: where the words of the list item
    above start, 0 for none. ``ended``: the line the last block ended on."""
    found = _MARK_LINE_RE.fullmatch(lines[at])
    if not found or (found["mark"][0] == "`" and "`" in found["after"]):
        return None
    depth, indent, item = found["quote"].count(">"), len(found["indent"]), found["item"]
    if item:
        number = re.match(r"\d+", item)
        above = lines[at - 1] if at else ""
        # Markdown starts no list at "2." right under a line of words.
        if indent > 3 or (number and int(number.group()) != 1 and above.strip() and ended != at - 1
                          and not _ITEM_RE.match(above)):
            return None
        base = indent + len(item)
    elif column and column <= indent < column + 4:
        base = column
    elif indent <= 3:
        base = 0
    else:
        return None
    return depth, base, found["mark"], found["after"].strip(), bool(item)


def _empty_covers(lines: list[str]) -> list[tuple[int, int, int, bool, bool]]:
    """Every hidden part without words that can be placed for certain: its first and last line, how many quote marks
    stand before it, whether it is a list item, and whether its two marks stand exactly in line."""
    found: list[tuple[int, int, int, bool, bool]] = []
    block: "tuple[int, int, int, str, bool, bool] | None" = None  # start, depth, base, mark, cover, list item
    has_words = in_line = False
    column = 0
    ended = -2
    for at, line in enumerate(lines):
        if block is None:
            if not _ANY_MARK_RE.search(line):
                words = re.sub(rf"\A(?:{_QUOTE})+", "", line)
                listed = _ITEM_RE.match(words)
                if listed:
                    column = listed.end()
                elif words.strip() and not words.startswith(" "):
                    column = 0
                continue
            if _ONE_LINE_COVER_RE.fullmatch(line):
                ended = at
                continue
            opened = _opened(lines, at, column, ended)
            if opened is None:
                break
            depth, base, mark, after, item = opened
            column = base  # a mark set further out than a list item's words ends that item
            cover = after.lower().startswith("bonsai-spoiler")
            if cover and all(_NO_WORDS_LINE_RE.fullmatch(_unquoted(below, depth) or below) for below in lines[at + 1 :]):
                if _BARE_COVER_RE.fullmatch(after):
                    found.append((at, len(lines) - 1, depth, False, False))
                break
            block = (at, depth, base, mark, cover, item)
            opening = _unquoted(line, depth) or line
            in_line = item or len(opening) - len(opening.lstrip(" ")) == base
            has_words = cover and not _BARE_COVER_RE.fullmatch(after)
            continue
        start, depth, base, mark, cover, item = block
        rest = _unquoted(line, depth)
        if rest is None or (rest.strip() and not rest.startswith(" " * base)):
            break  # the quote or the list ended inside the block
        rest = rest[base:]
        if _ANY_MARK_RE.search(rest):
            closer = re.fullmatch(r" {0,3}(`{3,}|~{3,}) *", rest)
            if not closer or closer.group(1)[0] != mark[0] or len(closer.group(1)) < len(mark):
                break
            if cover and not has_words:
                found.append((start, at, depth, item, in_line and rest.startswith(mark[0])))
            block, ended = None, at
        elif rest.strip() and not _TAG_ONLY_RE.fullmatch(rest):
            has_words = True
    return found


def _at_the_edge(line: str) -> bool:
    """Whether the mark on ``line`` stands where every reader sees it: no quote or list mark, at most three blanks in."""
    return line.lstrip(" ").startswith(("```", "~~~")) and len(line) - len(line.lstrip(" ")) <= 3


def _may_go(lines: list[str], start: int, end: int, depth: int, item: bool, in_line: bool) -> bool:
    """Whether the part that ends on line ``end`` can go and leave every line below read as before.

    Not with any mark below. The screen covers what a stray mark opens only while a hidden part stands above it, and it
    cuts the answer into parts by what stands above: either can change how a hidden part further down is read."""
    if any(_ANY_MARK_RE.search(line) for line in lines[end + 1 :]):
        return False
    if not (_at_the_edge(lines[start]) and _at_the_edge(lines[end])) and any(map(_ANY_MARK_RE.search, lines[:start])):
        return False  # the screen may take it for broken, and keeps the parts above shut while it does
    below = next((line for line in lines[end + 1 :] if line.strip(" \t>") and not _TAG_ONLY_RE.fullmatch(line)), None)
    if below is None:
        return True  # no word below: nothing that could be read another way
    if not in_line:
        return False  # the screen and this reading can differ on where such a part ends
    words = _unquoted(below, depth)
    words = below if words is None else words
    return not (words.startswith((" ", "\t")) or (item and _ITEM_RE.match(words)))


def drop_empty_covers(text: str) -> str:
    """``text``, a finished answer, without the hidden parts that hold no word."""
    if "bonsai-spoiler" not in text.lower():
        return text
    lines = text.split("\n")
    for start, end, depth, item, in_line in reversed(_empty_covers(lines)):
        if not _may_go(lines, start, end, depth, item, in_line):
            continue
        before, after = lines[:start], lines[end + 1 :]
        while before and not before[-1].strip():
            before.pop()
        while after and not after[0].strip():
            after.pop(0)
        quoted = depth and before and after and before[-1].startswith(">") and after[0].startswith(">")
        gap = [">" * depth] if quoted else [""]
        lines = before + (gap if before and after else []) + after
    return "\n".join(lines)
