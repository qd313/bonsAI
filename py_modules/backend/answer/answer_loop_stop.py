"""Title: Cutting an answer that has fallen into a loop

Purpose: A small model sometimes gets stuck and writes the same line again and again until its length
limit stops it. The plugin then asked it to carry on (a soft continue), twice more, and the person
watched the same line scroll past for five minutes (Deck, 2026-12-10: one line more than 60 times, 15,075
characters). This finds that case at the end of what has been written and gives back the text with the
repeats cut down to one copy, so the answer ends there and nothing more is asked for.
Used for: ollama_service.post_ollama_chat, after each piece is added to the answer: a looping end is
trimmed, and no further continue is scheduled. Also ollama_chat_stream._stream_ollama_chat_once, which
asks while the first piece is still streaming (with ``copies_factor`` 3) and closes the connection as a
normal finish, so the model stops writing within seconds instead of after its whole length limit.
Solves: Plan 111 lane LP, roadmap entry "An answer that loops has no stop". soft_continue_repeat_trim only
looks at the start of a new piece, so a loop inside one piece went through untouched.
The rule (a good long answer must never be cut, so it is strict):
  1. Only the END of the answer is looked at, ignoring blank lines. A run that is followed by anything
     else is not a loop. A last line cut mid-word by the length limit that starts the same way as the
     repeated line goes with the run.
  2. Lines are compared word for word, spacing and capitals ignored. A list number is a word: a list that
     counts "1. Pick damage" "2. Pick damage" is not called a loop (an answer is never cut on a doubt).
  3. One line written at least ``MIN_LINE_COPIES`` (8) times in a row, or a block of 2 to
     ``MAX_BLOCK_LINES`` (6) lines written at least ``MIN_BLOCK_COPIES`` (5) times in a row.
  4. The repeated text must hold at least ``MIN_WORD_CHARS`` (3) letters or digits (any script), so a
     table's "| - | - |" lines or a row of dashes is never a loop.
  5. Lines inside a code block (a settings list, code, a checklist or choice block) are never counted.
  The cut keeps the first copy and drops the rest.
Does not: touch a repeat that is not at the end, a loop written inside one line (one sentence said
again and again), a loop inside a code block, or an answer with fewer copies than the limits above.
Real ordinary answers are far from them: the longest run of one line the Deck's own saved answers hold is
2. How far an answer is allowed to run is not decided here (ollama_reply_limits and ollama_ask_budgets).
"""

from __future__ import annotations

import re
from typing import Optional

MIN_LINE_COPIES = 8
MIN_BLOCK_COPIES = 5
MAX_BLOCK_LINES = 6
MIN_WORD_CHARS = 3

_BARE_MARKER_RE = re.compile(r"^(?:[-*•+]|\d+[.)]?)$")
_WORD_CHAR_RE = re.compile(r"[^\W_]")


def _compare_form(line: str) -> str:
    """The line as compared: one space between words, no capitals."""
    return " ".join(line.split()).casefold()


def _tail_lines(text: str) -> "list[tuple[str, int]]":
    """(compare form, end offset in ``text``) for each line that can count toward a loop, in order.

    Blank lines are skipped. A line inside a code block, and the block's own marker lines, are kept
    as ``""`` so a run cannot reach across them (an empty form never counts).
    """
    out: list[tuple[str, int]] = []
    in_fence = False
    pos = 0
    for raw in text.split("\n"):
        end = pos + len(raw)
        pos = end + 1
        stripped = raw.strip()
        if stripped.startswith("```") or stripped.startswith("~~~"):
            in_fence = not in_fence
            out.append(("", end))
        elif not stripped:
            continue
        else:
            out.append(("" if in_fence else _compare_form(raw), end))
    return out


def trim_looping_tail(text: str, copies_factor: int = 1) -> Optional[str]:
    """``text`` cut back to one copy of the line (or block) it ends in a loop of, or None if it does not.

    ``copies_factor`` multiplies the number of copies that make a loop. The stream reader asks with 3
    while the answer is still arriving, because a run at the end of the text so far may be followed by
    more text that has not come yet; the finished text is asked with 1.
    """
    lines = _tail_lines(text)
    # A last line cut mid-word by the length limit: it goes with the run when it starts the same way
    # (or is only the start of the next list item, "3." or "-").
    if (
        not text.endswith("\n")
        and len(lines) >= 2
        and lines[-1][0]
        and lines[-1][0] != lines[-2][0]
        and (lines[-2][0].startswith(lines[-1][0]) or _BARE_MARKER_RE.match(lines[-1][0]))
    ):
        lines = lines[:-1]
    forms = [form for form, _ in lines]
    for period in range(1, MAX_BLOCK_LINES + 1):
        block = forms[-period:]
        if len(block) < period or not all(block):
            continue
        if sum(len(_WORD_CHAR_RE.findall(line)) for line in block) < MIN_WORD_CHARS:
            continue
        copies = 1
        while (
            len(forms) >= period * (copies + 1)
            and forms[len(forms) - period * (copies + 1) : len(forms) - period * copies] == block
        ):
            copies += 1
        needed = (MIN_LINE_COPIES if period == 1 else MIN_BLOCK_COPIES) * copies_factor
        if copies < needed:
            continue
        # Keep the first copy: the text up to the end of its last line.
        first_copy_last_line = len(forms) - period * copies + period - 1
        return text[: lines[first_copy_last_line][1]]
    return None
