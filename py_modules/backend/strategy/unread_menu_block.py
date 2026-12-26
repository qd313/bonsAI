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
everything after it. Whatever is left then goes through
`hide_incomplete_strategy_branch_fence` once more, which cuts a ```json menu the same way.

Some models write the list as a second block inside the block, ```json and its own closing mark. The outer
block's closing mark then goes with the list: left behind it would open a code box, and a cover in a code
box is read in plain view. Two signs say the cut went wrong, and then only the words before the first list
are handed back: what is kept still holds pieces of a list (a list closed too early), or a cover in it
would be drawn as code.
"""

from __future__ import annotations

import re

from backend.strategy.broken_box_close import close_broken_box, cover_inside_code
from backend.strategy.strategy_guide_parse import (
    find_branch_fence_name,
    hide_incomplete_strategy_branch_fence,
)

# A closing fence: three backticks with a space, a line end or the text's end after them. Three backticks
# followed at once by a word open the next block instead.
_FENCE_CLOSE_RE = re.compile(r"```(?=\s|$)")
# The shortest the menu's name can be ("bonsai-branches"): the closing fence is looked for after it, so a
# block written all on one line ("```bonsai-branches {...}```") still closes.
_SHORTEST_NAME = len("bonsai-branches")
_MOST_BLOCKS = 4
# Matched from the menu's name: the line under it opens a ```json block that holds the list.
_SECOND_BLOCK_RE = re.compile(r"[\w-]*[ \t]*\n\s*```json[ \t]*(?=\n)", re.IGNORECASE)
# What is left of a list that was closed before its end: a choice's key, or the end of the choices.
_LIST_PIECES_RE = re.compile(r'"(?:options|label)"\s*:|"\s*\}\s*\]')


def _after_the_list(raw: str, name_at: int) -> str:
    """The words after the list whose name stands at ``name_at``, "" when nothing says where the list ends."""
    second = _SECOND_BLOCK_RE.match(raw, name_at)
    if second:
        mark = raw.find("```", second.end())
        if mark >= 0 and not _FENCE_CLOSE_RE.match(raw, mark):
            return raw[mark:].strip()  # the list was cut off and the next block starts here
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
        raw = (before + "\n\n" + after).strip() if (before and after) else (before or after)
    kept = hide_incomplete_strategy_branch_fence(raw)
    if head is not None and (_LIST_PIECES_RE.search(kept) or cover_inside_code(kept.replace("~~~", "```"))):
        kept = hide_incomplete_strategy_branch_fence(head)
    return kept, first_before, first_after
