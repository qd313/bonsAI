"""Title: A cover starts outside every code block

Purpose: The AI sometimes opens a code block and never closes it, or writes a stray mark or a long row of
backticks, and then a cover. Read by the rules, the cover is more code, and its words can be read. This closes the
code block in front of the cover, so the cover is a cover.
Used for: fence_marks_on_own_line.move_midline_fence_openers_to_line_start, once every mark has its own line.
Solves: Hidden words in plain view inside a code box.
Does not: Decide what is a spoiler, look inside a cover, touch a code block with no cover in it, or say where a cover
ends (finished_cover_ends.py does, for a whole answer). The screen has the same rule in
src/features/spoilers/setCoversApart.ts, and tests/contracts/covers-beside-broken-marks.json holds the two together.

How it works: the lines are read one by one with the block that is open. A cover's opening mark inside a code block
gets that block's closing mark in front of it. A code block with nothing in it was no block: its mark goes, and
words written beside the mark stay as words.
"""
from __future__ import annotations

import re

# A mark at the start of a line, after nothing but indent, quote marks and list marks.
_MARK_LINE_RE = re.compile(r"^([ \t>]*(?:(?:[-*+]|\d+[.)])[ \t]+[ \t>]*)*)(`{3,}|~{3,})(.*)$")
_LANGUAGE_RE = re.compile(r"^[\w+#.-]*\s*$")


def set_covers_apart(text: str) -> str:
    """``text`` with every cover outside any code block."""
    if "bonsai-spoiler" not in text.lower():
        return text
    out: list[str] = []
    block = None  # the open block: (lead, mark, words after it, whether it is a cover, its line in ``out``)
    for line in text.split("\n"):
        found = _MARK_LINE_RE.match(line)
        if found:
            lead, mark, after = found.groups()
            cover = after.strip().lower().startswith("bonsai-spoiler")
            if block and not block[3] and cover:
                block_lead, block_mark, block_after, _, at = block
                if any(row.strip() for row in out[at + 1 :]):
                    out.append(re.sub(r"[^\s>]", " ", block_lead) + block_mark)
                else:
                    words = "" if _LANGUAGE_RE.match(block_after) else block_after.strip()
                    out[at : at + 1] = [block_lead + words] if (block_lead + words).strip() else []
                block = None
            if block is None:
                if mark[0] == "~" or "`" not in after:  # backticks later on the line make it code inside a sentence
                    block = (lead, mark, after, cover, len(out))
            elif mark.startswith(block[1]) and not after.strip():
                # Behind a bullet or a quote mark a cover did not start with, a mark is the cover's own text.
                if not (block[3] and lead.strip()) or lead == re.sub(r"[^\s>]", " ", block[0]):
                    block = None
        out.append(line)
    return "\n".join(out)
