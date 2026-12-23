"""Title: Joining the pieces of a long answer around a hidden mark the length limit cut

Purpose: A long answer comes in pieces, and the length limit may end one in the middle of a hidden mark such as
"<bonsai-status>". This joins the pieces so that both readers of the marks know where one piece ended.
Used for: ollama_service.post_ollama_chat (the finished and the stopped answer) and ollama_chat_stream (the live
answer), both of which hand the joined text to bonsai_stream_tags.
Solves: Glued together blindly, the first sentence of the next piece looked like part of the cut mark and was
hidden with it. Always kept apart, a mark cut inside its name was two scraps, and the words after it were lost.
Does not: Take marks out of the text (bonsai_stream_tags does) or trim repeats (soft_continue_repeat_trim does).
"""
from __future__ import annotations

import re

# Put between the soft-continue pieces of one answer before it goes to extract_final_bonsai_status, so a
# mark cut by the length limit ends its line where the next piece starts. Never part of the text returned.
PIECE_BREAK = "\x00"
# A mark, or the first letters of one, that the end of a piece cuts off. A mark whose closing tag is there is whole.
_CUT_MARK_RE = re.compile(r"<(?:b(?:o(?:n(?:s(?:(?!</bonsai-status>)[^\n])*)?)?)?)?\Z", re.IGNORECASE)


# The name of a mark, or of its closing tag, that the end of a piece cuts off, and the names it can be.
_CUT_NAME_RE = re.compile(r"</?([a-z-]*)\Z", re.IGNORECASE)
_MARK_NAMES = ("bonsai-status", "bonsai-spy-lies", "bonsai-spoiler-risk", "status")


def _next_piece_goes_on_with_the_mark(text: str, piece: str) -> bool:
    """True when ``piece`` goes on with a mark that the end of ``text`` cut in the middle of its name.

    "<bo" and "nsai-status>" are one mark, and so are the two halves of a run of backticks. Once "<bons" is there
    the next piece may just as well start a sentence: a capital letter after a small one, or the word "a", does.
    """
    first = piece[:1].lower()
    if first in ("`", "~"):
        return text.endswith(first)
    cut = _CUT_NAME_RE.search(text)
    if not cut:
        return False
    name = cut.group(1)
    if len(name) >= 4 and ((name[-1].islower() and piece[0].isupper()) or re.match(r"(?:a|ai)(?![\w-])", piece)):
        return False
    if first == ">":
        return len(name) >= 4
    if first == "/":
        return cut.group(0) == "<"
    return any(known.startswith(name.lower() + first) for known in _MARK_NAMES)


def pieces_for_finished_answer(parts: list[str]) -> str:
    """The pieces of an answer joined for ``extract_final_bonsai_status``: ``PIECE_BREAK`` between two pieces, but
    none inside a mark cut in the middle of its name, which reads as the same mark uncut."""
    text = ""
    for part in filter(None, parts):
        text += part if not text or _next_piece_goes_on_with_the_mark(text, part) else PIECE_BREAK + part
    return text


def pieces_for_live_view(parts: list[str]) -> str:
    """The pieces of an answer joined for the live view, ``PIECE_BREAK`` before a mark that a piece ends in.

    Such a mark's line ends where its piece does, but the words of the next piece follow it on the same line. The
    finished answer keeps those words, so the live view waits at the mark rather than show only the lines below them.
    A mark cut in the middle of its name is joined as in ``pieces_for_finished_answer`` and waits for nothing.
    """
    text = ""
    for part in filter(None, parts):
        if not _next_piece_goes_on_with_the_mark(text, part):
            text = _CUT_MARK_RE.sub(lambda m: PIECE_BREAK + m.group(0), text)
        text += part
    return text
