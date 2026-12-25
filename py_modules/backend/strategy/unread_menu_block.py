"""Title: Taking out a choice block the reader refused, and keeping the sentences around it

Purpose: When the AI writes a choice block (the "where are you stuck" buttons) that cannot be read
-- cut off, one option, wrong shape -- the block must not be shown, but the sentences the AI wrote
before it or after it are the answer and must be. This file takes the block out and hands the rest
back.
Used for: ollama_service.post_ollama_chat, once the choice reader has refused the block, so the
answer a person reads, and the spoiler covers that run on it afterwards, see the same text as any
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
"""

from __future__ import annotations

import re

from backend.strategy.broken_box_close import close_broken_box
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


def take_out_unread_branch_block(text: str) -> tuple[str, bool, bool]:
    """Return (text without the block, had sentences before it, had sentences after it).

    The two flags describe the first block only; they exist for the log line.
    """
    raw = close_broken_box(text or "")  # or the next cover's opening mark is taken for this box's end
    first_before = first_after = False
    for count in range(_MOST_BLOCKS):
        name_at = find_branch_fence_name(raw)
        opener = raw.rfind("```", 0, name_at) if name_at >= 0 else -1
        if opener < 0 or raw[opener + 3 : name_at].strip():
            break  # no fence opens right before the name (a [bracket] form): the cut below handles it
        before = raw[:opener].rstrip()
        close = _FENCE_CLOSE_RE.search(raw, name_at + _SHORTEST_NAME)
        after = raw[close.end():].strip() if close else ""
        if count == 0:
            first_before, first_after = bool(before), bool(after)
        raw = (before + "\n\n" + after).strip() if (before and after) else (before or after)
    return hide_incomplete_strategy_branch_fence(raw), first_before, first_after
