"""Title: Is the next part of a long answer really the rest of a cut box?

Purpose: A long answer that hits the length limit inside a choice box or a checklist is asked to go on. This
says whether the next part finishes that box, and if it does not, gives the part as it should be shown once
the box is dropped.
Used for: ollama_service.post_ollama_chat, for an answer that runs to its end and for one a Stop or a break
ends in a later part.
Solves: Any three backticks in the next part used to count as the rest of the box. A cover or a code block has
them, so the dead box stayed and swallowed the words and the cover, or showed the covered words.
Does not: Find or cut the open box (drop_unclosed_strategy_fence does) or read it into buttons.

How it works: the model goes on from the words it can see, and the box is not among them, so the next part is
nearly always ordinary writing. It counts as the rest of the box only when its first three backticks can
close something and the text before them completes the box's JSON. When the box is dropped, a lone closing
mark meant for it is taken out if it would put a cover inside a code block.
"""
from __future__ import annotations

import re

from backend.strategy.strategy_guide_parse import (
    _parse_strategy_json_blob,
    _repair_truncated_json,
    drop_unclosed_strategy_fence,
)

# Three backticks that open a cover or a code block of their own, so they close nothing.
_FENCE_OPENER_RE = re.compile(r"```(?=[`\w-]|[ \t]*bonsai)")


def piece_finishes_cut_box(raw_prefix: str, piece: str) -> bool:
    """True when ``piece``, the next part of an answer, really finishes the box ``raw_prefix`` was cut inside.

    With nothing before the piece's first backticks, the box's JSON must be whole already.
    """
    at = piece.find("```")
    if at < 0 or _FENCE_OPENER_RE.match(piece, at):
        return False
    cut = raw_prefix[len(drop_unclosed_strategy_fence(raw_prefix)) :]
    added = piece[:at].strip()
    body = (cut + piece[:at])[max(cut.find("{"), 0) :].strip()
    ends_right = added.endswith(("}", "]")) if added else _repair_truncated_json(body) == body
    return ends_right and _parse_strategy_json_blob(body) is not None


def piece_after_dropped_box(piece: str) -> str:
    """The next part as it stands once the box before it is dropped.

    A lone closing mark meant for that box would now open a code block, and a cover that follows would sit
    inside it with its words showing. Such a mark is taken out; any other piece is left as it is.
    """
    first = piece.find("```")
    if first < 0 or _FENCE_OPENER_RE.match(piece, first):
        return piece
    inside = False
    for mark in re.finditer("```", piece):
        if not inside:
            inside = True
        elif not _FENCE_OPENER_RE.match(piece, mark.start()):
            inside = False
        elif piece[mark.end() :].lstrip("` \t").lower().startswith("bonsai"):
            return piece[:first] + piece[first + 3 :]
    return piece
