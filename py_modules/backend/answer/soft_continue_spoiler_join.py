"""Title: Joining a continued answer onto a hidden block it was cut off inside

Purpose: When a long answer hits its length limit, the plugin hands the model the answer so far and
asks it to carry on (a soft continue). If the limit fell inside a hidden (spoiler) block, the model
usually starts its next piece by opening that block again. Glued on as it came, the saved answer
then carries the block's opening marker twice. This drops that repeated opening marker, so the
next piece simply continues the block it was cut off inside. When the limit fell while the marker
itself was being typed ("```bons"), the next piece's whole marker finishes the half one instead.
A cut-off answer that is not carried on (Stop pressed, or the last allowed piece cut) is tidied by
``end_cut_answer_cleanly``: no bare opening marker or half-typed one at its end. That call also takes out any hidden
block without words from an answer that is finished (spoilers/empty_covers.py).
Used for: ollama_chat_stream._stream_ollama_chat_once, on each later piece of a soft continue: both
what the screen is shown while it streams and the words it hands back, which
ollama_service.post_ollama_chat stitches into the answer that is saved.
Solves: A stopped answer saved ending on a bare "```bonsai-spoiler" and
a finished answer ending on a half-typed "```bons" both reopened as an empty code box.
Also: a saved answer with a doubled opening marker
at a joining point was a long guide cut off inside a hidden block (some saved answers
had a hidden block's markers written twice).
Does not: touch a piece when the answer so far is outside a hidden block (a new block is the
model's own choice), touch any other kind of block, or touch a marker that is not the first thing
the piece writes. A doubling the model writes inside one piece is the model's own and is left to
the chat memory's guard (chat_memory_service) and the screen.
"""

from __future__ import annotations

import re

from backend.answer.response_verify import (
    _fence_chunk_is_closed,
    _fence_opener,
    _fence_opener_is_spoiler,
    _split_fenced_segments,
)
from backend.spoilers.empty_covers import drop_empty_covers
from backend.spoilers.fence_marks_on_own_line import move_midline_fence_openers_to_line_start, spell_cover_names

# The piece's first words: optional blank space and status lines, then a hidden block's opening
# marker alone on its line, or with the block's text after it on the same line. The status line
# matters: with the Deck's model (gemma4:e2b-it-qat) nearly every continued piece starts with one,
# "<bonsai-status>Continuing the guide</bonsai-status>", and the marker right after it.
# Not the label-between-backticks mark ("```bonsai-spoiler```"): inside a block that one closes it.
_LEADING_SPOILER_OPENER_RE = re.compile(
    r"\A((?:[ \t\r\n]*<bonsai-status>(?:(?!</bonsai-status>).)*</bonsai-status>)*[ \t\r\n]*)"
    r"```bonsai-spoiler(?!`)[ \t]*(\n?)",
    re.IGNORECASE | re.DOTALL,
)
_STATUS_LINE_RE = re.compile(r"<bonsai-status>(?:(?!</bonsai-status>).)*</bonsai-status>", re.IGNORECASE | re.DOTALL)
_COVER_MARKS_RE = re.compile(r"(`{3,})[ \t]*bonsai-spoiler", re.IGNORECASE)
_SPOILER_OPENER = "```bonsai-spoiler"
# The answer so far ends half way through typing that marker: three backticks and at least the
# "b", on a line of its own or glued to a word (the covers give such a marker a line of its own).
_SPOILER_OPENER_AT_START_RE = re.compile(r"\A\s*```bonsai-spoiler", re.IGNORECASE)
_HALF_TYPED_OPENER_TAIL_RE = re.compile(r"(?<!`)(```b[a-z-]{0,13})\Z", re.IGNORECASE)


def _ends_inside_hidden_block(text: str, answer_is_whole: bool = True, every_mark_ends: bool = True) -> bool:
    """True when ``text`` ends inside a hidden block that has no closing marker yet."""
    text = spell_cover_names(text)
    if "bonsai-spoiler" not in text:
        return False
    # The answer so far is read the way the finished-answer cover reads it (an opener glued to a
    # word counts as on its own line), and its last line as finished: the next piece starts after it.
    read = move_midline_fence_openers_to_line_start(text, answer_is_whole, every_mark_ends)
    segments = _split_fenced_segments(read + "\n")
    if not segments:
        return False
    kind, chunk = segments[-1]
    return kind == "fence" and _fence_opener_is_spoiler(chunk) and not _fence_chunk_is_closed(chunk)


def drop_repeated_spoiler_opener(prefix: str, piece: str) -> str:
    """``piece`` without a leading hidden-block opener when ``prefix`` ends inside such a block.

    ``prefix`` is the answer so far, ``piece`` the next piece's words. A piece that so far holds
    only the marker comes back unchanged; the same call on a later, longer copy of it decides.
    """
    m = _LEADING_SPOILER_OPENER_RE.match(piece or "") if prefix else None
    if m is None:
        return piece
    rest = piece[m.end() :]
    if not m.group(2) and not rest:
        # Nothing after the marker yet: it may still grow into another label. Wait for more.
        return piece
    lead = m.group(1)
    half = _HALF_TYPED_OPENER_TAIL_RE.search(prefix)
    if half and _SPOILER_OPENER.startswith(half.group(1).lower()):
        # The limit fell while the marker itself was being typed ("```bons") and the next piece
        # types it again in full. Glued, the half marker opens an ordinary block with the whole
        # one as text inside it, and the hidden words show in plain view. Finish the half marker
        # instead (status lines stay where they are; the screen never shows them).
        tags = "".join(_STATUS_LINE_RE.findall(lead))
        return tags + _SPOILER_OPENER[len(half.group(1)) :] + "\n" + rest
    if not _ends_inside_hidden_block(prefix):
        return piece
    if "\n" not in lead and not prefix.endswith("\n"):
        # Glued to the last cut-off word: keep the next piece on a line of its own, as the screen
        # showed it while the marker was still there.
        lead += "\n"
    return lead + rest


def end_cut_answer_cleanly(text: str, answer_is_whole: bool = False) -> str:
    """``text``, an answer no more of which will arrive, without a stray marker at its end or a hidden block that
    holds no word, wherever it stands (empty_covers.py)."""
    return drop_empty_covers(_end_the_last_block(text, answer_is_whole))


def _end_the_last_block(text: str, answer_is_whole: bool) -> str:
    """``text``, a cut-off answer, without a stray marker at its end.

    Used on a stopped answer and on a finished one whose last allowed piece was cut. Two shapes:
    a half-typed hidden-block marker at the very end ("```bons") is dropped; a hidden block still
    open at the end is dropped when nothing was written inside it yet (the live cover holds its
    words back, so a Stop leaves only the marker), and closed when words were written inside it,
    so those words stay inside the cover and never show as plain text.
    """
    text = spell_cover_names(text or "")
    if "```" not in text and "~~~" not in text:  # a block of tildes needs its end too
        return text
    half = _HALF_TYPED_OPENER_TAIL_RE.search(text)
    if half and _SPOILER_OPENER.startswith(half.group(1).lower()) and half.group(1).lower() != _SPOILER_OPENER:
        text = text[: half.start()].rstrip()
    if not _ends_inside_hidden_block(text):
        # Open, at most, because of a mark that does not end its cover. Read anew, other words of it could leave a
        # cover they are in on screen, so it is kept as it stands. A mark stuck to a word ends its cover once an
        # answer is taken as finished: the closing mark added here says this one is not.
        if answer_is_whole or _ends_inside_hidden_block(text, True, every_mark_ends=False):
            return text
        if not _ends_inside_hidden_block(text, False, every_mark_ends=False):
            return text
        return text.rstrip() + "\n" + max(_COVER_MARKS_RE.findall(text), key=len)
    # Read the way the covers read it: an opener glued to a word counts as on its own line.
    segments = _split_fenced_segments(move_midline_fence_openers_to_line_start(text, answer_is_whole) + "\n")
    before = "".join(chunk for _, chunk in segments[:-1])
    block = segments[-1][1][:-1]  # without the line break added above
    written = _SPOILER_OPENER_AT_START_RE.sub("", block, count=1)
    if not written.strip():
        return before.rstrip()
    return before + _first_line_alone(block.rstrip()) + "\n" + _end_mark(block)


def _end_mark(block: str) -> str:
    """The mark that really ends ``block``, a hidden block: of its own kind, as long as its opening mark and as far in.
    A shorter one or the other kind ends nothing, and the plugin's own lines, put below, stood under the cover."""
    first = block.split("\n", 1)[0]
    opener = _fence_opener(first)
    return first[: len(first) - len(first.lstrip(" "))] + opener[0] * opener[1] if opener else "`" * 3


def _first_line_alone(block: str) -> str:
    """``block``, a hidden block the AI never ended, with an empty line below its first line of words.

    Nobody knows where it should have ended: the answer's own words may stand in it, and name the thing asked about.
    The screen opens a cover that does so in its first paragraph (unwrapAskedEntitySpoilerFences.ts), and the hidden
    words above would come open with it.
    """
    lines = block.split("\n")
    beside = _SPOILER_OPENER_AT_START_RE.sub("", lines[0], count=1).strip()
    first = 0 if beside else next((n for n, line in enumerate(lines[1:], 1) if line.strip()), 0)
    if first + 1 < len(lines) and lines[first + 1].strip():
        lines.insert(first + 1, "")
    return "\n".join(lines)
