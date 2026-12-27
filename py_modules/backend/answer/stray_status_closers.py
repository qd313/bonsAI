"""Title: Closing marks of the status that close nothing, misspelled ones too

Purpose: The AI writes the status's closing mark wrong ("</bonsai-stauts>", "</status>") or writes it with no opening
mark in front. This takes such a leftover out of an answer.
Used for: bonsai_stream_tags, on the live text and on the finished answer.
Solves: The leftover stood in the answer and in the saved chat, and one extra letter left "s>" behind.
Does not: Touch the cover's mark or the Spy's, or read the words between an opening and a closing mark
(bonsai_stream_tags does).

How it works: `drop_stray_closers()` takes out "</status>", every spelling of the status mark's name (STATUS_NAME)
and the right spelling. A misspelled one stays where taking it out could move the edge of a cover and show hidden
words.
"""
from __future__ import annotations

import re
from typing import Tuple

# The status mark's own name, spelled right or not: "bonsai-stauts", "bonsai_stat", "bonsaistatus", a bare "bons". Its
# second word is made of the letters of "status" alone, so the cover's mark ("spoiler") and the Spy's never fit.
STATUS_NAME = r"b(?:on[sz]|osn)(?:ai|ia|a|i)?(?:[-_ ]?[staue]{2,10})?"
# The right spelling, its ">" or not, but never the head of a longer name: that left "s>" of "</bonsai-statuss>".
STRAY_CLOSE_RE = re.compile(r"</bonsai-status(?:>|(?![a-z]))", re.IGNORECASE)
# The right spelling as it was always taken out, for an answer with a cover while it is written.
_PLAIN_CLOSE_RE = re.compile(r"</bonsai-status>?", re.IGNORECASE)
WRONG_CLOSE_RE = re.compile(r"</status\b>?", re.IGNORECASE)
# A closing mark under such a name, closed by its ">" or standing at the end of its line.
_MISSPELLED_CLOSE_RE = re.compile(rf"</{STATUS_NAME}(?:>|(?=[ \t]*(?:\n|\x00|\Z)))", re.IGNORECASE)
# The start of anything the panel may read as raw page markup, which swallows the lines below it.
_TAG_RE = re.compile(r"<[/!?A-Za-z]")
_TAG_NEXT_RE = re.compile(r"\s*<[/!?A-Za-z]")
# A longer tag that starts with the right name and stands first on its line (behind a quote or list mark or not), with
# nothing or backticks after it: the cover step gives those a line of their own. Left whole and alone, it is raw page
# markup to the panel and swallows a cover under it, so there the head goes as it always did.
_LONE_LONG_TAG_RE = re.compile(
    r"^((?:[ \t]*(?:>|[-*+]|\d+[.)]))*[ \t]*)</bonsai-status(?=[a-z][^<>\n]*>[ \t\x00]*(?:$|`{3}|~{3}))",
    re.IGNORECASE | re.MULTILINE,
)
# Matched right after a mark: the next line with words is indented and holds three backticks or tildes.
_INDENTED_FENCE_NEXT_RE = re.compile(r"[ \t]*\n(?:[ \t]*\n)*[ \t]+(?=\S)[^\n]*(?:`{3}|~{3})")


def _drop_misspelled_closers(text: str) -> str:
    """``text`` without the misspelled closing marks that can go without moving the edge of a cover.

    One stays on a line that holds a backtick or a tilde; beside or above another tag, which would then stand alone
    and swallow the lines below; and at the very start in front of an indented line of backticks or tildes, whose
    indent the final trim would take with it.
    """

    def drop(m: re.Match[str]) -> str:
        line_end = text.find("\n", m.end())
        line = text[text.rfind("\n", 0, m.start()) + 1 : len(text) if line_end < 0 else line_end]
        if "`" in line or "~" in line or len(_TAG_RE.findall(line)) > 1 or _TAG_NEXT_RE.match(text, m.end()):
            return m.group(0)
        if not text[: m.start()].strip() and _INDENTED_FENCE_NEXT_RE.match(text, m.end()):
            return m.group(0)
        return ""

    return _MISSPELLED_CLOSE_RE.sub(drop, text)


def drop_plain_closers(text: str) -> str:
    """``text`` without ``</status>`` and the right spelling only, as before misspelled ones went. For an answer being
    written that may hold a cover: what the screen shows there must not change by a moment."""
    return WRONG_CLOSE_RE.sub("", _PLAIN_CLOSE_RE.sub("", text))


def drop_stray_closers(text: str) -> Tuple[str, bool]:
    """``text`` without the closing marks that close nothing (``</status>``, misspelled, spelled right), and whether
    there was one."""
    out, wrong = WRONG_CLOSE_RE.subn("", text)
    odd = False
    while (shorter := _drop_misspelled_closers(out)) != out:  # one taken out can free the one above it
        out, odd = shorter, True
    out, lone = _LONE_LONG_TAG_RE.subn(r"\1", out)
    out, right = STRAY_CLOSE_RE.subn("", out)
    return out, bool(wrong or odd or lone or right)
