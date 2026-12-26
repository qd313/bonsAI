"""Title: Closing a block of JSON the model cut off

Purpose: The AI sometimes stops in the middle of the JSON of a checklist or a choice box. This adds
the quote marks, braces and brackets that are missing, so the block can still be read.
Used for: `strategy_guide_parse._parse_strategy_json_blob()` tries the repaired text when the text as
written cannot be read. `cut_box_rest.py` asks it whether a block already ends right.
Solves: A block that stops a few letters short would otherwise give no buttons and no steps.
Does not: Read the JSON or decide what it means, or invent a missing value.
"""
from __future__ import annotations


def _repair_truncated_json(blob: str) -> str:
    """Close unclosed braces/brackets/strings when the model cuts off mid-JSON."""
    s = (blob or "").rstrip()
    if not s:
        return s
    in_string = False
    escape = False
    stack: list[str] = []
    for ch in s:
        if in_string:
            if escape:
                escape = False
            elif ch == "\\":
                escape = True
            elif ch == '"':
                in_string = False
            continue
        if ch == '"':
            in_string = True
        elif ch == "{":
            stack.append("}")
        elif ch == "[":
            stack.append("]")
        elif ch in "}]" and stack and stack[-1] == ch:
            stack.pop()
    if in_string:
        s += '"'
    while stack:
        s += stack.pop()
    return s
