"""Title: A broken box ends where the next block starts

Purpose: The AI sometimes writes a checklist or a choice box and never closes it, then goes on to a cover or
a code block. This writes the missing closing mark in front of that next block, so every reader after it
(the box readers, the screen, the covers) sees two blocks and not one.
Used for: the box readers in strategy_guide_parse.py, which every live, stopped and finished answer goes
through, and cut_box_rest.py for its check on a lone closing mark.
Solves: The three backticks that opened a cover were taken for the ones that closed the box. The cover lost its
opening mark, and its words stood on screen as plain text.
Does not: Read the box, remove anything, or touch a block that is not a box.

How it works: `close_broken_box()` looks at the first three backticks after each box's name. They do not
close the box when they open a cover, or open a named block on a line of its own, or when pairing them as the
closing mark would leave a later cover inside a code block. In each case a closing mark goes in before them.
A box whose JSON is wrapped in a second ```json block is left alone: its reader handles that shape, and a
mark written inside it put the next cover in a code block.
"""
from __future__ import annotations

import re

# Three backticks that open a cover or a code block of their own, so they close nothing.
FENCE_OPENER_RE = re.compile(r"```(?=[`\w-]|[ \t]*bonsai)")
_BOX_RE = re.compile(
    r"```[ \t]*bonsai[-_](?:strategy[-_])?(?:checklist|branches)"  # a box by its name
    r"(?P<wrapped>[ \t]*\n\s*```json)?"  # ...whose JSON some models put in a second block
    r'|```(?:json)?[ \t]*\n\s*\{(?=\s*"(?:question|options)")',  # choices written as a plain code block
    re.IGNORECASE,
)
# A closing or opening mark. Tildes count only where they open a cover.
_MARK_RE = re.compile(r"```|~~~(?=[ \t]*bonsai)")
# What plainly starts another block: a cover wherever it stands, or a named block on a line of its own.
_NEXT_BLOCK_RE = re.compile(
    r"(?:`{3,}|~{3,})[ \t]*bonsai[-_]spoiler|(?<![^\n])`{3,}[\w-]+[ \t]*(?![^\n])", re.IGNORECASE
)


def cover_inside_code(text: str) -> bool:
    """True when pairing the marks in ``text``, from the first one on, leaves a cover's opener in a code block."""
    block = None  # the name after the mark that opened the block we are in
    for mark in re.finditer("```", text):
        name = text[mark.end() :].lstrip("` \t").lower()
        if block is None:
            block = name
        elif not FENCE_OPENER_RE.match(text, mark.start()):
            block = None
        elif name.startswith("bonsai") and not block.startswith("bonsai"):
            return True
    return False


def _interrupts(text: str, at: int) -> bool:
    """True when the mark at ``at``, the first after a box's name, starts another block and does not close it."""
    if _NEXT_BLOCK_RE.match(text, at):
        return True
    return (
        not FENCE_OPENER_RE.match(text, at)
        and cover_inside_code(text[at + 3 :])
        and not cover_inside_code(text[at:])
    )


def close_broken_box(text: str) -> str:
    """``text`` with a closing mark written before the block that interrupts an unclosed box."""
    out = text or ""
    for box in reversed(list(_BOX_RE.finditer(out))):  # from the end, so the earlier places stay right
        mark = _MARK_RE.search(out, box.end())
        if mark and not box["wrapped"] and _interrupts(out, mark.start()):
            out = out[: mark.start()] + "\n```\n\n" + out[mark.start() :]
    return out
