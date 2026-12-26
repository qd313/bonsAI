"""Title: Closing a block of JSON the model cut off

Purpose: The AI sometimes stops in the middle of the JSON of a checklist or a choice box. This adds
the quote marks, braces and brackets that are missing, so the block can still be read. It also puts
back a bracket the AI left out just before the block's last one.
Used for: `strategy_guide_parse._parse_strategy_json_blob()` tries the repaired text when the text as
written cannot be read. `cut_box_rest.py` asks it whether a block already ends right. The reader of the
choice list asks `add_missing_end_brackets()` last, when neither gave a list.
Solves: A block that stops a few letters short would otherwise give no buttons and no steps.
Does not: Read the JSON or decide what it means, or invent a missing value.
"""
from __future__ import annotations

import json
import re

# The closing marks a block ends with, and any blanks between them.
_END_CLOSERS_RE = re.compile(r"[\]}\s]*\Z")


def add_missing_end_brackets(blob: str) -> str:
    """``blob`` with the closing brackets left out of its very end put back, or "" when more is wrong.

    Only when every closing mark before the end matches, the marks at the end are the right ones with some
    left out, and the result reads as written: no other mending on top of this one.
    """
    text = (blob or "").strip()
    end = _END_CLOSERS_RE.search(text)
    body, tail = text[: end.start()], "".join(end.group().split())
    if not body.startswith("{") or not tail:
        return ""
    in_string = escape = False
    stack: list[str] = []
    for ch in body:
        if in_string:
            in_string, escape = escape or ch != '"', not escape and ch == "\\"
        elif ch == '"':
            in_string = True
        elif ch in "{[":
            stack.append("}" if ch == "{" else "]")
        elif ch in "}]" and (not stack or stack.pop() != ch):
            return ""
    needed = "".join(reversed(stack))
    left = iter(needed)
    if in_string or len(tail) >= len(needed) or not all(mark in left for mark in tail):
        return ""
    try:
        json.loads(body + needed, strict=False)
    except ValueError:
        return ""
    return body + needed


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
