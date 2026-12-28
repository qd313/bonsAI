"""Title: Taking out a choice block the reader refused, and keeping the sentences around it

Purpose: When the AI writes a choice block (the "where are you stuck" buttons) that cannot be read
-- cut off, one option, wrong shape -- the block must not be shown, but the sentences the AI wrote
before it or after it are the answer and must be. This file takes the block out and hands the rest
back.
Used for: ollama_service.post_ollama_chat: in a Strategy answer once the choice reader has refused the
block, and in a plain question for any choice block, readable or not, since no buttons are drawn there.
The answer a person reads, and the spoiler covers that run on it afterwards, see the same text as any
other answer.
Solves: Before this, the whole text from the block on was cut away, so a block followed by real
sentences left the bubble empty ("No response text.").
Does not: Read the block (strategy_guide_parse does that), invent words for an answer that was only
a block (ollama_service puts the plugin's own sentence there, no_words_answers.py), or look inside the block: its words can hold spoiler hints,
so none of them is ever returned.

How it works: `take_out_unread_branch_block()` finds each block by the menu's name
(`find_branch_fence_name`), cuts from its three backticks to its closing three backticks, and joins
what is before and after. A block that a cover or a named code block interrupts is closed there first
(broken_box_close.py). Any other block with no closing fence cannot say where it ends, so it takes
everything after it. A code box left open before the block is closed again when the block's mark had closed it
(box_left_open.py). Whatever is left then goes through
`hide_incomplete_strategy_branch_fence` once more, which cuts a ```json menu the same way.

Some models write the list as a second block inside the block, ```json and its own closing mark. The outer
block's closing mark then goes with the list: left behind it would open a code box, and a cover in a code
box is read in plain view. When what is kept still holds pieces of a list (a list closed too early), only
the words before the first list are handed back.

A plain question used to hide everything from the list on, so there `covers_stay_covers()` is asked as
well: a strict reading of the marks, line by line. Unless every cover is sure to stay a cover, the words
after the list stay hidden as before.
"""

from __future__ import annotations

import re

from backend.strategy.box_left_open import join_after_block
from backend.strategy.broken_box_close import FENCE_OPENER_RE, close_broken_box
from backend.strategy.strategy_guide_parse import (
    find_branch_fence_name,
    hide_incomplete_strategy_branch_fence,
)

# A closing fence: three backticks with a space, a line end or the text's end after them. Marks that open a
# block close nothing: a word right behind them, or a cover's name, with a space before it too.
_FENCE_CLOSE_RE = re.compile(rf"(?!(?i:{FENCE_OPENER_RE.pattern}))```(?=\s|$)")
# The shortest the menu's name can be ("bonsai-branches"): the closing fence is looked for after it, so a
# block written all on one line ("```bonsai-branches {...}```") still closes.
_SHORTEST_NAME = len("bonsai-branches")
_MOST_BLOCKS = 4
# Matched from the menu's name: the line under it opens a ```json block that holds the list.
_SECOND_BLOCK_RE = re.compile(r"[\w-]*[ \t]*\n\s*```json[ \t]*(?=\n)", re.IGNORECASE)
# What is left of a list that was closed before its end: a choice's key, or the end of the choices.
_LIST_PIECES_RE = re.compile(r'"(?:options|label)"\s*:|"\s*[\]}]\s*,?\s*[\]{}]')
# What may stand on a line before a block's opening mark and belongs to it: a quote or list marker.
_LINE_MARKER_RE = re.compile(r"[ \t>]*(?:(?:[-*+]|\d{1,2}[.)])[ \t]+)?")
# A line that is one opening or closing mark: at its start, no second run of marks behind it.
_MARK_LINE_RE = re.compile(
    r"[ \t]{0,3}(?:>[ \t]?)*(?:(?:[-*+]|\d{1,2}[.)])[ \t]+)?(`{3,}|~{3,})((?:(?!```|~~~).)*)"
)
_ONE_LINE_COVER_RE = re.compile(r"[ \t]{0,3}(?:(?:[-*+>]|\d{1,2}[.)])[ \t]+)?```bonsai-spoiler[^`]*```[^`~]*")
_COVER_NAME_RE = re.compile(r"[ \t]*bonsai[-_]spoiler", re.IGNORECASE)
# The one spelling this check counts as a cover. The screen draws the others too (expandOneLineSpoilerFences.ts);
# here a box spelled otherwise still counts against the answer, so a doubt shows less and never more.
_DRAWN_COVER_RE = re.compile(r"[ \t]*bonsai-spoiler(?=\s|$)", re.IGNORECASE)


def _after_the_list(raw: str, name_at: int) -> str:
    """The words after the list whose name stands at ``name_at``, "" when nothing says where the list ends."""
    second = _SECOND_BLOCK_RE.match(raw, name_at)
    if second:
        mark = raw.find("```", second.end())
        if mark >= 0 and not _FENCE_CLOSE_RE.match(raw, mark):  # cut off: the next block starts here
            line = raw.rfind("\n", 0, mark) + 1
            return raw[line if _LINE_MARKER_RE.fullmatch(raw, line, mark) else mark :].strip()
    close = _FENCE_CLOSE_RE.search(raw, second.end() if second else name_at + _SHORTEST_NAME)
    after = raw[close.end():].strip() if close else ""
    if second and _FENCE_CLOSE_RE.match(after) and after[3:].count("```") % 2 == 0:
        after = after[3:].strip()  # the outer block's own closing mark: it pairs with nothing that follows
    return after


def take_out_unread_branch_block(text: str) -> tuple[str, bool, bool]:
    """Return (text without the block, had sentences before it, had sentences after it).

    The two flags describe the first block only; they exist for the log line.
    """
    raw = close_broken_box(text or "")  # or the next cover's opening mark is taken for this box's end
    first_before = first_after = False
    head = None  # the words before the first list
    for count in range(_MOST_BLOCKS):
        name_at = find_branch_fence_name(raw)
        opener = raw.rfind("```", 0, name_at) if name_at >= 0 else -1
        if opener < 0 or raw[opener + 3 : name_at].strip():
            break  # no fence opens right before the name (a [bracket] form): the cut below handles it
        before = raw[:opener].rstrip()
        head = before if head is None else head
        after = _after_the_list(raw, name_at)
        if count == 0:
            first_before, first_after = bool(before), bool(after)
        raw = join_after_block(before, after).strip()
    kept = hide_incomplete_strategy_branch_fence(raw)
    if head is not None and _LIST_PIECES_RE.search(kept):
        kept = hide_incomplete_strategy_branch_fence(head)
    return kept, first_before, first_after


def covers_stay_covers(text: str) -> bool:
    """False when a cover in ``text`` might be drawn as code, where its words can be read.

    Anything unusual about the marks counts against it: a mark in the middle of a line, a code box whose
    closing mark has words behind it. A cover's own closing mark may have them, the screen puts that right.
    """
    if "spoiler" not in text.lower():
        return True
    box, cover = "", False  # the mark that opened the box we are in, and whether that box is a cover
    for line in text.split("\n"):
        mark = _MARK_LINE_RE.fullmatch(line)
        if not mark:
            if "```" in line or "~~~" in line:
                if box or not _ONE_LINE_COVER_RE.fullmatch(line):
                    return False
            elif not (box and cover) and _COVER_NAME_RE.search(line):  # its opening mark may be lost
                return False
            continue
        run, rest = mark[1], mark[2]
        if run[0] == "`" and "`" in rest:
            return False
        if not box:
            box, cover = run, _DRAWN_COVER_RE.match(rest) is not None
            if not cover and "spoiler" in rest.lower():
                return False
        elif run.startswith(box) and (not rest.strip() or (cover and rest[0] in " \t" and "bonsai" not in rest)):
            box = ""
        elif "spoiler" in rest.lower():
            return False
    return True
