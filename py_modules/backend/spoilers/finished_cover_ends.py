"""Title: Where a cover ends when the AI is done writing and its closing mark is broken

Purpose: The AI sometimes writes on beside a cover's closing mark ("``` Then heal."), or forgets the closing mark
of a cover in a list. By the rules both leave the cover open, and the rest of the answer stands inside it. In an
answer that is whole, this writes the closing mark where it belongs.
Used for: ollama_service.post_ollama_chat, on an answer the AI ended by itself, before the answer is saved or shown.
Solves: The rest of an answer swallowed by a cover.
Does not: Touch an answer that is still arriving, was stopped, broke off or was cut by the length limit. There the
real closing mark may still be missing, and the words below may be hidden words. The screen has no such rule.

How it works: only a whole sentence beside the mark counts, and only in a cover that already holds words. What
comes next decides. Any other mark further down may be the cover's real end, so everything up to it stays hidden.
Another cover, or no mark at all, says the cover had ended. A list ends its cover only when the first hidden words
stood inside the list.
"""
from __future__ import annotations

import re

from backend.spoilers.fence_marks_on_own_line import COVER_NAME

_COVER_RE = re.compile(rf"(`{{3,}}|~{{3,}})[ \t]*{COVER_NAME}:?([^`\n]*)$", re.IGNORECASE)
_LIST_RE = re.compile(r"^[ \t]*(?:[-*+]|\d+[.)])[ \t]+$")
# A mark with a sentence beside it: a space, a start that is no small letter (a language's name is), and a full stop.
_SENTENCE_RE = re.compile(r"^([ \t>]*)(`{3,}|~{3,})([ \t]+[^\sa-z{][^\n]*?[.!?][\"')\]*_]*(?:\s.*)?)$")
_BARE_RE = re.compile(r"^[ \t>]*(`{3,}|~{3,})[ \t]*$")
_NEXT_MARK_RE = re.compile(r"(`{3,}|~{3,})([ \t]*bonsai[-_]spoiler)?", re.IGNORECASE)


def _had_ended(rest: str, mark: str) -> bool:
    """True when ``rest``, what stands after a cover's likely end, holds no mark that may be its real end."""
    for found in _NEXT_MARK_RE.finditer(rest):
        if found.group(2):
            return True
        if found.group(1).startswith(mark):
            return False
    return True


def end_covers_of_a_finished_answer(text: str) -> str:
    """``text``, a whole answer, with a closing mark where a cover had plainly ended."""
    if "bonsai-spoiler" not in text.lower().replace("_", "-"):
        return text
    lines = text.split("\n")
    out: list[str] = []
    mark = ""  # the open cover's mark, "" for none
    indent = 0  # how far in its words stand, for a cover in a list with its first words inside that list
    holds_words = False
    for at, line in enumerate(lines):
        words = line.strip(" \t>")
        left_the_list = mark and words and len(line) - len(line.lstrip()) < indent
        if left_the_list and (not holds_words or out[-1].strip()):
            indent = 0  # the hidden words themselves stand outside the list, so its end says nothing
        elif left_the_list and _had_ended("\n".join(lines[at:]), mark):
            out.insert(len("\n".join(out).rstrip().split("\n")), " " * indent + mark)
            mark = ""
        if mark:
            bare = _BARE_RE.match(line)
            beside = _SENTENCE_RE.match(line)
            if bare and bare.group(1).startswith(mark):
                mark = ""
            elif beside and beside.group(2).startswith(mark) and holds_words:
                lead, closer, sentence = beside.groups()
                if _had_ended("\n".join([sentence, *lines[at + 1 :]]), mark):
                    out.append(lead + closer)
                    line = lead + sentence.strip()
                    mark = ""
            holds_words = holds_words or bool(words)
        else:
            opener = _COVER_RE.search(line)
            if opener:
                before = line[: opener.start()]
                mark, holds_words = opener.group(1), bool(re.search(r"\w", opener.group(2)))
                indent = len(before) if _LIST_RE.match(before) else 0
        out.append(line)
    return "\n".join(out)
