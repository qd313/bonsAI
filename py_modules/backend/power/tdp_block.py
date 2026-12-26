"""Title: Taking the AI's power block out of a finished answer

Purpose: The AI is taught to suggest a power setting as a small block of data, {"tdp_watts": 8, ...},
bare on a line or alone in a code box. The plugin reads it; a person should never see it. This takes
it out of the words of a finished answer.
Used for: tdp_intent.strip_tdp_recommendation_block.
Solves: A block with no number in it stayed in the answer as a code box.
Does not: Read the suggestion (tdp_intent.parse_tdp_recommendation does), apply a power setting, or
decide what is a spoiler.

How it works: the marks are read in order, box after box from the top, as the cover reader does. A
block goes only when it stands outside every box on its own lines (or at the end of a sentence with no
mark on that line), or when a box opens and holds nothing else. Every removal is then checked with the
cover reader: if a person could read any word that was not readable before, the block stays.
"""
from __future__ import annotations

import re
from typing import NamedTuple, Optional

from backend.answer.response_verify import _fence_opener_is_spoiler, _split_fenced_segments
from backend.spoilers.fence_marks_on_own_line import move_midline_fence_openers_to_line_start

# The block: braces holding the key, with a number or nothing for it. No box mark fits inside.
_BLOCK_RE = re.compile(r'\{\s*"tdp_watts"\s*:\s*(?:\d+|null)(?:(?!~~~)[^{}`])*\}')
# A box mark at the start of a line, after nothing but indent, quote marks and list marks.
_LEAD = r"[ \t>]*(?:(?:[-*+]|\d{1,9}[.)])[ \t]+[ \t>]*)*"
_MARK_RE = re.compile(rf"^({_LEAD})(`{{3,}}|~{{3,}})(.*)$")
_COVER_MARK_RE = re.compile(r"(?:`{3,}|~{3,})[ \t]*bonsai-spoiler", re.IGNORECASE)
_LIST_MARK_RE = re.compile(r"[-*+\d]")
_LINE_START_RE = re.compile(r"[>#|]|[-*+][ \t]|\d{1,9}[.)][ \t]")
_LIST_ITEM_RE = re.compile(r"[ \t>]*(?:[-*+]|\d{1,9}[.)])(?:[ \t]|$)")
# A block with the closing mark of its box stuck behind it.
_GLUED_CLOSER_RE = re.compile(rf"[ \t>]*(?:{_BLOCK_RE.pattern})[ \t]*(`{{3,}}|~{{3,}})[ \t]*")
_PLAIN_WORD_RE = re.compile(r"[A-Za-z0-9_+-]*")


class _Box(NamedTuple):
    start: int  # where its opening line begins
    mark: str
    info: str  # the words after the opening mark
    end: Optional[int] = None  # where its closing line ends; None while it is open
    body_end: Optional[int] = None  # where its closing line begins


def _lines(text: str) -> list[tuple[int, int]]:
    """(start, end) of every line, a cover's mark stuck to words counting as the start of its own line,
    as the cover reader has it."""
    lines: list[tuple[int, int]] = []
    pos = 0
    for row in text.split("\n"):
        stuck = [m.start() for m in _COVER_MARK_RE.finditer(row) if not re.fullmatch(_LEAD, row[: m.start()])]
        cuts = [0, *stuck, len(row)]
        lines.extend((pos + a, pos + b) for a, b in zip(cuts, cuts[1:]))
        pos += len(row) + 1
    return lines


def _boxes(text: str) -> list[_Box]:
    """Every box in ``text``, read line by line from the top. A cover ends a plain box it stands in."""
    boxes: list[_Box] = []
    box: Optional[_Box] = None
    for pos, end in _lines(text):
        line = text[pos:end]
        found = _MARK_RE.match(line)
        glued = None if found or box is None else _GLUED_CLOSER_RE.fullmatch(line)
        if glued and glued.group(1).startswith(box.mark):
            boxes.append(box._replace(end=end, body_end=pos + glued.start(1)))
            box = None
        if found:
            lead, mark, info = found.group(1), found.group(2), found.group(3).strip()
            opens = not (mark[0] == "`" and "`" in info)
            if box and mark.startswith(box.mark) and not info and not _LIST_MARK_RE.search(lead):
                boxes.append(box._replace(end=end, body_end=pos))
                box = None
            elif box and opens and info.lower().startswith("bonsai-spoiler") and not box.info.lower().startswith("bonsai"):
                boxes.append(box._replace(end=pos, body_end=pos))
                box = _Box(pos, mark, info)
            elif box is None and opens:
                box = _Box(pos, mark, info)
    if box:
        boxes.append(box)
    return boxes


def _box_holding(boxes: list[_Box], at: int) -> Optional[_Box]:
    return next((b for b in boxes if b.start < at and (b.end is None or at < b.end)), None)


def _unquoted(words: str) -> str:
    """``words`` without the quote marks in front of their lines."""
    return re.sub(r"(?m)^[ \t]*(?:>[ \t]?)+", "", words)


def _body(text: str, box: _Box) -> str:
    """The words inside ``box``, quote marks in front of its lines taken off."""
    opening_end = text.find("\n", box.start)
    if opening_end < 0:
        return ""
    return _unquoted(text[opening_end + 1 : len(text) if box.body_end is None else box.body_end]).strip()


def _span_of(text: str, boxes: list[_Box], found: "re.Match[str]") -> Optional[tuple[int, int]]:
    """What to cut for the block ``found``: its own lines, the glued block, or the box it is alone in."""
    start, end = found.span()
    lines = _lines(text)
    line_start = max(a for a, _ in lines if a <= start)
    line_end = min(b for _, b in lines if b >= end)
    box = _box_holding(boxes, start)
    if box:
        if not _PLAIN_WORD_RE.fullmatch(box.info) or _body(text, box) != _unquoted(found.group(0)):
            return None
        return box.start, len(text) if box.end is None else box.end  # a cover that ended it stays
    before, after = text[line_start:start].strip(), text[end:line_end].strip()
    if before == after and before in ("", "`"):
        return line_start, line_end
    if not before and _LINE_START_RE.match(after):
        return None  # what is left would start a quote, a list or a heading
    around = text[line_start:line_end]
    if "```" in around or "~~~" in around or text[start - 1 : start] == "`" or text[end : end + 1] == "`":
        return None
    return start, end


def _pulls_a_box_into_a_list(text: str, start: int, end: int) -> bool:
    """True when a list is still running above the block and the next line with words is an indented mark.
    With the block gone the list could take that box in, and words standing further left inside it would
    fall out of its cover."""
    if not re.match(r"(?:[ \t]*\n)*[ \t]+(?:`{3}|~{3})", text[end:].lstrip("\n")):
        return False
    listed = after_blank = False
    for line in text[:start].split("\n"):
        if not line.strip():
            after_blank = True
            continue
        if _LIST_ITEM_RE.match(line):
            listed = True
        elif after_blank and line[0] not in " \t>":
            listed = False
        after_blank = False
    return listed


def _cut(text: str, start: int, end: int) -> str:
    """``text`` without ``text[start:end]``, and no more than one blank line left where it stood."""
    before, after = text[:start], text[end:]
    if not after or after.startswith("\n"):
        before = before.rstrip(" \t")
    above = len(before) - len(before.rstrip("\n"))
    below = len(after) - len(after.lstrip("\n"))
    if above + below > 2:
        before = before[: len(before) - min(above, above + below - 2)]
    return before + after


def _readable_words(text: str) -> list[str]:
    """The words a person can read without opening a cover."""
    return "".join(
        chunk for kind, chunk in _split_fenced_segments(text + "\n")
        if not (kind == "fence" and _fence_opener_is_spoiler(chunk))
    ).split()


def _opens_nothing(before: str, after: str) -> bool:
    """True when every word readable in ``after`` was readable in ``before``, read both ways: as written,
    and with every mark on a line of its own."""
    for read in (str, move_midline_fence_openers_to_line_start):
        left = iter(_readable_words(read(_BLOCK_RE.sub("", before))))
        if not all(word in left for word in _readable_words(read(_BLOCK_RE.sub("", after)))):
            return False
    return True


def take_out_power_block(text: str) -> str:
    """``text`` without the power blocks that can go without opening a cover."""
    if not text or '"tdp_watts"' not in text:
        return text
    boxes = _boxes(text)
    spans: list[tuple[int, int]] = []
    for found in _BLOCK_RE.finditer(text):
        span = _span_of(text, boxes, found)
        if span and not _pulls_a_box_into_a_list(text, *span):
            spans.append(span)
    out = text
    for start, end in reversed(spans):  # from the end, so the places still ahead do not move
        shorter = _cut(out, start, min(end, len(out)))
        if _opens_nothing(out, shorter):
            out = shorter
    if out == text:
        return text
    return re.sub(r"\A(?:[ \t]*\n)+", "", out).rstrip()
