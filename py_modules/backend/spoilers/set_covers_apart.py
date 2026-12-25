"""Title: Where a cover starts and ends when the marks beside it are broken

Purpose: The AI sometimes opens a code block and never closes it, or writes a stray mark or a long row of
backticks, and then a cover. Read by the rules, the cover is more code, and its words can be read. This closes the
code block in front of the cover, so the cover is a cover. The AI also writes on beside a cover's closing mark
("``` Then heal."), which closes nothing by the rules; that sentence gets a line of its own.
Used for: fence_marks_on_own_line.move_midline_fence_openers_to_line_start, once every mark has its own line.
Solves: Hidden words in plain view inside a code box, and the rest of an answer swallowed by a cover.
Does not: Decide what is a spoiler, look inside a cover, or touch a code block with no cover in it. The screen has
the same rule in src/features/spoilers/setCoversApart.ts, and tests/contracts/covers-beside-broken-marks.json
holds the two together.

How it works: the lines are read one by one with the block that is open. A cover's opening mark inside a code block
gets that block's closing mark in front of it. A code block with nothing in it was no block: its mark goes, and
words written beside the mark stay as words. Words beside a cover's closing mark count only when they are a whole
sentence and the cover already holds words: anything less may open a code block inside the cover, and stays hidden.
"""
from __future__ import annotations

import re

# A mark at the start of a line, after nothing but indent, quote marks and list marks.
_MARK_LINE_RE = re.compile(r"^([ \t>]*(?:(?:[-*+]|\d+[.)])[ \t]+[ \t>]*)*)(`{3,}|~{3,})(.*)$")
_LANGUAGE_RE = re.compile(r"^[\w+#.-]*\s*$")
# A sentence beside a mark: a space, a start that is no small letter (a language's name is), and a full stop.
_SENTENCE_RE = re.compile(r"^[ \t]+[^\sa-z{][^\n]*?[.!?][\"')\]*_]*(?:\s|$)")


def _holds_words(cover: tuple, out: list[str]) -> bool:
    """True when the open cover has words so far, on its opening line or below it."""
    beside = cover[2].strip()[len("bonsai-spoiler") :]
    return bool(beside.strip()) or any(row.strip(" \t>") for row in out[cover[4] + 1 :])


def set_covers_apart(text: str) -> str:
    """``text`` with every cover outside any code block, and closed where a sentence stands beside its mark."""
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
                block = None
            elif block[3] and mark.startswith(block[1]) and _SENTENCE_RE.match(after) and _holds_words(block, out):
                out.append(re.sub(r"[^\s>]", " ", lead) + mark)
                line = lead + after.strip()
                block = None
        out.append(line)
    return "\n".join(out)
