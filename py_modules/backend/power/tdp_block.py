"""Title: Taking the AI's power block out of an answer, finished or still being written

Purpose: The AI is taught to suggest a power setting as a small block of data, {"tdp_watts": 8, ...},
bare on a line or alone in a code box. The plugin reads it; a person should never see it. This takes
it out of the words on screen: in a finished answer, at every moment while an answer is written, and
in what Stop keeps.
Used for: tdp_intent.strip_tdp_recommendation_block (the finished answer), ollama_stream_delta (every
text the screen is handed while the AI writes) and stop_keeps_prose (what Stop keeps).
Solves: The line could be read while the answer was written, for 11 to 19 seconds on the Deck, and a
block with no number in it stayed as a code box.
Does not: Read the suggestion (tdp_intent.parse_tdp_recommendation does), apply a power setting, or
decide what is a spoiler.

How it works: the marks are read in order, box after box from the top, as the cover reader does. A
block goes only when it stands outside every box on its own lines (or at the end of a sentence with no
mark on that line), or when a box opens and holds nothing else. Every removal is then checked with the
cover reader: if a person could read any word that was not readable before, the block stays. While the
answer is written the end of the text is also held back for as long as it may still become a block.
"""
from __future__ import annotations

import re
from typing import NamedTuple, Optional

from backend.answer.response_verify import _fence_opener_is_spoiler, _split_fenced_segments
from backend.spoilers.fence_marks_on_own_line import COVER_NAME, move_midline_fence_openers_to_line_start

# The block: braces holding the key, with a number or nothing for it. No box mark fits inside.
_BLOCK_RE = re.compile(r'\{\s*"tdp_watts"\s*:\s*(?:\d+|null)(?:(?!~~~)[^{}`])*\}')
_KEY_START = '{"tdp_watts":'
_AFTER_KEY_RE = re.compile(r"(?:\d[^{}`]*\}?|n(?:u(?:l(?:l[^{}`]*\}?)?)?)?)?")
_LONGEST = 200  # letters; a real block is about 40
_EMPTY_LINE_RE = re.compile(r"\n[ \t>]*\n")
# A box mark at the start of a line, after nothing but indent, quote marks and list marks.
_LEAD = r"[ \t>]*(?:(?:[-*+]|\d{1,9}[.)])[ \t][ \t>]*)*"
_MARK_RE = re.compile(rf"^({_LEAD})(`{{3,}}|~{{3,}})(.*)$")
_COVER_NAME_RE = re.compile(COVER_NAME, re.IGNORECASE)  # every spelling of it, as the cover reader takes them
_COVER_MARK_RE = re.compile(rf"(?:`{{3,}}|~{{3,}})[ \t]*{COVER_NAME}", re.IGNORECASE)
_LIST_MARK_RE = re.compile(r"[-*+\d]")
_BOX_MARKS_RE = re.compile(r"`{3,}|~{3,}")
_LINE_START_RE = re.compile(r"[>#|]|[-*+][ \t]|\d{1,9}[.)][ \t]")
_LIST_ITEM_RE = re.compile(r"[ \t>]*(?:[-*+]|\d{1,9}[.)])(?:[ \t]|$)")
# A block with the closing mark of its box stuck behind it.
_GLUED_CLOSER_RE = re.compile(rf"[ \t>]*(?:{_BLOCK_RE.pattern})[ \t]*(`{{3,}}|~{{3,}})[ \t]*")
_PLAIN_WORD_RE = re.compile(r"[A-Za-z0-9_+-]*")
# A box that holds the block and nothing else, wherever its two marks stand: `` ```json {...}``` Then go left. ``. The
# second mark is no opening one: no cover's name behind it, and no single word that names the next box.
_BOX_OF_A_BLOCK_RE = re.compile(
    rf"(`{{3,}}|~{{3,}})[ \t]*[A-Za-z0-9_+-]*\s*(?:{_BLOCK_RE.pattern})\s*\1(?![`~])"
    rf"(?![ \t]*{COVER_NAME})(?![A-Za-z0-9_+-]+[ \t]*(?:\n|\Z))", re.IGNORECASE,
)
# The first marks of a box that may turn out to hold the block: "`", "```", "```js". Any plain language name, so a
# box that is still empty never shows its opening line and then loses it again.
_HALF_OPENER_RE = re.compile(rf"(?P<lead>{_LEAD})(?:`{{1,2}}|~{{1,2}}|(?:`{{3,}}|~{{3,}})[ \t]*[A-Za-z0-9_+-]*)[ \t]*")
_HALF_CLOSER_RE = re.compile(r"\n[ \t>]*(?:`{1,2}|~{1,2})[ \t]*\Z")
# The closing mark stuck to the block, whole or not, and the first letters stuck to it in turn.
_STUCK_CLOSER_RE = re.compile(r"(?<=\})[ \t]*(?:`+|~+)[ \t]*[A-Za-z0-9_+-]*[ \t]*\Z")


class _Box(NamedTuple):
    start: int  # where its opening line begins
    mark: str
    info: str  # the words after the opening mark
    end: Optional[int] = None  # where its closing line ends; None while it is open
    body_end: Optional[int] = None  # where its closing line begins


def _too_much_for_a_block(words: str) -> bool:
    """A block is short and has no empty line. Past that, a brace that never closed is not waited for, and a
    far-off closing brace does not take the sentences in between with it."""
    return len(words) > _LONGEST or _EMPTY_LINE_RE.search(words.strip()) is not None


def _without_blocks(text: str) -> str:
    return _BLOCK_RE.sub(lambda m: m.group(0) if _too_much_for_a_block(m.group(0)) else "", text)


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


def _holds_a_block(text: str, box: _Box, until: int) -> bool:
    """True when a power block is all that ``box`` holds up to ``until``."""
    body = _body(text, box._replace(body_end=until))
    return not _too_much_for_a_block(body) and _BLOCK_RE.fullmatch(body) is not None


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
            elif box and opens and _COVER_NAME_RE.match(info) and not box.info.lower().startswith("bonsai"):
                boxes.append(box._replace(end=pos, body_end=pos))
                box = _Box(pos, mark, info)
            elif box and opens and mark.startswith(box.mark) and not _LIST_MARK_RE.search(lead) and _holds_a_block(text, box, pos):
                # The box of a power block ends here all the same: with words stuck to its mark ("```Then go left."),
                # or left open before the next box ("```bash").
                next_box = _PLAIN_WORD_RE.fullmatch(info) is not None
                boxes.append(box._replace(end=pos if next_box else end - len(info), body_end=pos))
                box = _Box(pos, mark, info) if next_box else None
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
    """The words a person can read without opening a cover. A box mark is no word, nor a part of the one stuck to it."""
    shown = "".join(
        chunk for kind, chunk in _split_fenced_segments(text + "\n")
        if not (kind == "fence" and _fence_opener_is_spoiler(chunk))
    )
    return _BOX_MARKS_RE.sub(" ", shown).split()


def _opens_nothing(before: str, after: str) -> bool:
    """True when every word readable in ``after`` was readable in ``before``, read both ways: as written,
    and with every mark on a line of its own."""
    for read in (str, move_midline_fence_openers_to_line_start):
        left = iter(_readable_words(read(_without_blocks(before))))
        if not all(word in left for word in _readable_words(read(_without_blocks(after)))):
            return False
    return True


def take_out_power_block(text: str) -> str:
    """``text`` without the power blocks that can go without opening a cover."""
    if not text or '"tdp_watts"' not in text:
        return text
    boxes = _boxes(text)
    spans: list[tuple[int, int]] = []
    for found in _BLOCK_RE.finditer(text):
        if _too_much_for_a_block(found.group(0)):
            continue
        span = _span_of(text, boxes, found)
        if span and not _pulls_a_box_into_a_list(text, *span):
            spans.append(span)
    out = text
    for start, end in reversed(spans):  # from the end, so the places still ahead do not move
        shorter = _cut(out, start, min(end, len(out)))
        if _opens_nothing(out, shorter):
            out = shorter
    for found in reversed(list(_BOX_OF_A_BLOCK_RE.finditer(out)) if '"tdp_watts"' in out else []):
        shorter = _cut(out, *found.span())
        if not _too_much_for_a_block(found.group(0)) and _opens_nothing(out, shorter):
            out = shorter
    if out == text:
        return text
    return re.sub(r"\A(?:[ \t]*\n)+", "", out).rstrip()


def _may_become_block(words: str) -> bool:
    """True when ``words`` are a power block as far as they go, finished or not."""
    compact = "".join(words.split())
    if not compact or _too_much_for_a_block(words):
        return False
    if len(compact) <= len(_KEY_START):
        return _KEY_START.startswith(compact)
    return compact.startswith(_KEY_START) and _AFTER_KEY_RE.fullmatch(compact[len(_KEY_START) :]) is not None


def _held_back_from(text: str) -> int:
    """Where the end of ``text`` may still grow into a power block; ``len(text)`` when it cannot."""
    boxes = _boxes(text)
    last = boxes[-1] if boxes else None
    line_start = text.rfind("\n") + 1
    if last and last.end is None and last.start < line_start:  # inside a box still being written
        if last.info.lower().startswith("bonsai"):
            return len(text)
        body = _STUCK_CLOSER_RE.sub("", _HALF_CLOSER_RE.sub("", "\n" + _body(text, last))).strip()
        on_opening_line = _PLAIN_WORD_RE.sub("", last.info, count=1).strip()  # "```json {...}", its end still to come
        waiting = _may_become_block(on_opening_line or body) if on_opening_line or body else True
        # A bullet or a quote mark in front of the box was on screen already, and stays.
        return last.start + len(_MARK_RE.match(text[last.start :].split("\n", 1)[0]).group(1)) if waiting else len(text)
    brace = text.find("{", line_start)
    one_line = _HALF_OPENER_RE.fullmatch(text, line_start, brace) if brace >= 0 else None
    if one_line and _may_become_block(_STUCK_CLOSER_RE.sub("", text[brace:])):  # "```json {" on one line
        return one_line.end("lead")
    outside = 0 if last is None else len(text) if last.end is None else last.end
    half = _HALF_OPENER_RE.fullmatch(text, line_start)
    if half and (last is None or last.start == line_start or line_start >= outside):
        return half.end("lead")
    at = text.rfind("\n{", max(outside, 0)) + 1  # a bare block, perhaps over several lines
    if at >= outside and _may_become_block(text[at:]):
        return at
    brace = text.rfind("{", max(outside, line_start))  # glued to the end of a sentence
    if brace >= 0 and "```" not in text[line_start:] and _may_become_block(text[brace:]):
        return brace
    return len(text)


def hide_power_block_while_writing(text: str) -> str:
    """The text the screen is handed while the AI writes: no power block, whole or half written."""
    if not text or ("{" not in text and "`" not in text and "~" not in text):
        return text
    return take_out_power_block(text[: _held_back_from(text)])
