"""Title: The model's own status line, and the chat's summing-up line

Purpose: While the AI works, a model may say in a few words what it is doing, inside a
<bonsai-status>…</bonsai-status> tag in its own reply. This file reads that line out and takes the tag
out of the answer. It also writes the one waiting line that is the plugin's own: the count while a long
chat is summed up.

Used for: main.py's status poll and every reader of a streamed or finished reply, through
`extract_bonsai_status()` and `extract_final_bonsai_status()`.

Solves: A tag that is half typed, broken or never closed must not show as text, and must not swallow
the answer written after it.

Does not: Say what stage a question is at or how long it has left -- that is the status's ``wait``
(backend.ask.ollama_loading_line), and the screen chooses those words. The plugin writes no chatty
lines of its own, in a character's voice or otherwise.

How it works:

Reading the model's own status: this keeps only the last *complete* tag seen -- not the first, so the
line keeps moving instead of freezing the moment the earliest tag closes -- and a tag still being typed
out is hidden by `_strip_incomplete_bonsai_status_open()` rather than shown half-written. A misspelled
opening tag stops hiding the answer once its line has ended
(`_let_words_after_ruled_out_marks_through()`), and a wrong closing tag on the status's own line counts as
the right one; in any doubt the words wait. A closing mark that closes nothing goes, misspelled too, but never the
cover's or the Spy's (`drop_stray_closers()`). Two things wait for the end while an answer that may hold a cover is
written (`_MAY_HOLD_A_COVER_RE`): taking out misspelled marks, and letting words out after a wrong closing mark on
the status's next line.
"""

from __future__ import annotations

import re
from typing import Optional, Tuple

from backend.answer.answer_pieces_join import PIECE_BREAK
from backend.answer.stray_spoiler_closers import drop_stray_spoiler_closers
from backend.answer.stray_status_closers import STATUS_NAME, drop_plain_closers, drop_stray_closers

_PHASE_MAX_LEN = 240

# Shown while the chat's own summary of its older turns is being written, just before an answer that
# needed one. One fixed line whatever the character: it is bookkeeping about the chat, not about what
# was asked. The maintainer picked this exact wording.
SUMMING_UP_LINE = "Summing up the chat so far"


def summing_up_line(seconds: float) -> str:
    """``SUMMING_UP_LINE`` with how many whole seconds since that first went up appended:
    "Summing up the chat so far · 12 s".

    The one waiting line with a count of its own. Seconds are always shown, even at zero, so the
    counter is visibly live from the first poll.
    """
    return f"{SUMMING_UP_LINE} · {max(0, int(seconds))} s"[:_PHASE_MAX_LEN]


# A status and its closing mark. A wrong closing mark counts too ("</status>", "</bonsai-stat>"), but only on the
# status's own line, no further away than a status is long, and with no sign of a cover between the two: a cover
# must never lose its opening mark to a status. For the same reason a correct closing mark, which may come lines
# later, does not count past three backticks or tildes. Neither kind runs over a second opening mark: a status the model
# never closed would take every sentence, and any cover's opening mark, up to the next status with it.
_BONSAI_STATUS_RE = re.compile(
    r"<bonsai-status>(?:((?:(?!spoiler)[^<\n`~]){0,240})</(?:status|bons(?:ai(?:-st[a-z-]*)?)?)>"
    r"|((?:(?!<bons|`{3}|~{3}).)*?)</bonsai-status>)",
    re.IGNORECASE | re.DOTALL,
)
_BONSAI_STATUS_OPEN = "<bonsai-status>"
_BONSAI_STATUS_CLOSE = "</bonsai-status>"

_LAZY_THINKING_OPENER_RE = re.compile(
    r"^\s*(?:"
    r"yeah\b[,!?.\s—–-]*"
    r"|fine\b[.\s—–-]*"
    r"|sure\b[.\s—–-]*"
    r"|oh joy\b[,!\s—–-]*"
    r"|right\b[.\s—–-]*"
    r")",
    re.IGNORECASE,
)


def sanitize_thinking_summary(text: str) -> str:
    """Strip lazy sarcastic openers (Yeah/Fine/Sure/…) from any thinking blurb source."""
    raw = (text or "").strip()
    if not raw:
        return raw
    cleaned = raw
    for _ in range(3):
        next_text = _LAZY_THINKING_OPENER_RE.sub("", cleaned, count=1).strip()
        if next_text == cleaned:
            break
        cleaned = next_text
    return cleaned if cleaned else raw


# An opener the model broke (`<bons you're asking...`, a full `<bonsai-status>` that never closed), taken
# through its own `>` when it has one on the line, and a closing tag that matches no opener.
_BROKEN_OPEN_RE = re.compile(r"<bons(?:ai-status)?(?:[^<>\n]*>)?", re.IGNORECASE)
# The rest of a half-typed name after its "<bons". Letters of the other case are a word stuck to it.
_NAME_REST_RE = re.compile(r"ai[a-z-]*|AI[A-Z-]*|[aA]\b")
_BROKEN_PAIR_RE = re.compile(r"<bons(?!ai-status>)(?:(?!`{3}|~{3})[^<\n])*</bonsai-status>", re.IGNORECASE)
# The Spy's confession (spy_confession_service.py), to its closing mark or, with none, to the end.
_SPY_LIES_BLOCK_RE = re.compile(r"<bonsai-spy-lies>(?:.*?</bonsai-spy-lies>|.*\Z)", re.IGNORECASE | re.DOTALL)
# The wrong closing mark a status may end in, once it is complete with its ">".
_WRONG_STATUS_CLOSE_RE = re.compile(rf"</(?:status|{STATUS_NAME})>", re.IGNORECASE)
# Any sign that the text holds a cover. While an answer with one is written, the two newer steps (misspelled closing
# marks, a wrong one on the next line) are left out, so the screen shows exactly what it did before them.
_MAY_HOLD_A_COVER_RE = re.compile(r"`{3}|~{3}|spoiler", re.IGNORECASE)
# A status is capped at this many characters (see extract_bonsai_status); a longer unclosed line is prose.
_STATUS_CAP_CHARS = 240
# Three backticks or three tildes: where a cover or a choice block opens. The words of a broken mark stop here.
_FENCE_RUN_RE = re.compile(r"`{3}|~{3}")


def _remove_broken_status_marks(raw: str) -> tuple[str, list[str]]:
    """Take a broken status mark, and the status words on its line, out of text whose stream has ended.

    The words after a status opener are a note for the waiting line, not part of the answer, so they
    go with their mark: the cut runs from the mark to the end of its line (a new line, or the place
    where the next soft-continue piece starts, see ``PIECE_BREAK``). Two limits keep real sentences
    safe. A line longer than a status can be (``_STATUS_CAP_CHARS``) is prose, so only the mark goes.
    And when nothing follows the line, it is a status the stream cut off (a second tag begun at the
    very end), which goes as it always did.
    """
    cases: list[str] = []
    out: list[str] = []
    pos = 0
    for m in _BROKEN_OPEN_RE.finditer(raw):
        if m.start() < pos:
            continue
        eol = len(raw)
        for brk in ("\n", PIECE_BREAK):
            at = raw.find(brk, m.end())
            if at >= 0:
                eol = min(eol, at)
        case = "unclosed opener" if m.group(0).lower() == _BONSAI_STATUS_OPEN else "broken opener"
        # An opening mark of a cover or a choice block on the same line stays: the cut ends where it starts.
        # Looked for from the start of the mark, not its end: a short broken mark runs to the first ">" on the
        # line, which can lie past the opening mark ("<bons x ```bonsai-spoiler the boss -> ...").
        fence = _FENCE_RUN_RE.search(raw, m.start(), eol)
        if fence:
            lead = raw[pos:m.start()].rstrip(" \t")
            out.append(lead + "\n" if lead and not lead.endswith("\n") else lead)
            pos = fence.start()
        elif eol - m.start() > _STATUS_CAP_CHARS:
            out.append(raw[pos:m.start()])
            rest = _NAME_REST_RE.match(raw, m.end()) if m.group(0).lower() == "<bons" else None
            pos = rest.end() if rest else m.end()
        elif raw[eol:].replace(PIECE_BREAK, "").strip():
            out.append(raw[pos:m.start()].rstrip(" \t"))
            pos = eol
        else:
            out.append(raw[pos:m.start()].rstrip())
            pos = len(raw)
            break
        cases.append(case)
    out.append(raw[pos:])
    text, closers = drop_stray_closers("".join(out))
    if closers:
        cases.append("stray closer")
    return text, cases


def status_marks_for_log(raw: str) -> str:
    """How many status marks an answer holds, as words for a log line; never any of its text."""
    text = raw or ""
    lower = text.lower()
    broken = sum(1 for m in _BROKEN_OPEN_RE.finditer(text) if m.group(0).lower() != _BONSAI_STATUS_OPEN)
    return (
        f"status_open={lower.count(_BONSAI_STATUS_OPEN)} status_close={lower.count(_BONSAI_STATUS_CLOSE)} "
        f"broken_open={broken}"
    )


# A misspelled or cut-short status opener that cannot be the start of any other mark: "<bons" and then words,
# or at least "<bonsai-st" and then ">" or words. Anything else that starts "<bons" keeps hiding what follows:
# "<bonsai-spy-lies>" and "<bonsai-spoiler>" stand before words nobody may read yet, a shorter "<bonsai-s" could
# be either of them, and a name that breaks off at the end of its line may go on in the next one.
_RULED_OUT_OPEN_RE = re.compile(r"<(?:bons[ \t]+[^\s>]|bonsai-st(?:a(?:t(?:us?)?)?)?(?:>|[ \t]+[^\s>]))", re.IGNORECASE)
# On a broken mark's line, any of these may belong to a cover or a choice block.
_COVER_HINT_RE = re.compile(r"[`~]|spoiler", re.IGNORECASE)
# A closing tag still arriving at the very end of the text.
_CLOSE_ARRIVING_RE = re.compile(r"</(?:b(?:o(?:n(?:s[a-z-]*)?)?)?|s(?:t(?:a(?:tu?)?)?)?)?\Z", re.IGNORECASE)


def _closed_wrongly_on_next_line(raw: str, after_opener: int, eol: int) -> bool:
    """True when the line after a right opening mark's holds a wrong closing mark, no further away than a status is
    long, with no other mark and no sign of a cover up to it. The opening mark is then a slip like any other."""
    end = raw.find("\n", eol + 1)
    close = _WRONG_STATUS_CLOSE_RE.search(raw, eol + 1, len(raw) if end < 0 else end)
    if not close:
        return False
    status = raw[after_opener : close.start()]
    if len(status) > _STATUS_CAP_CHARS or "<" in status or PIECE_BREAK in status:
        return False
    return not _COVER_HINT_RE.search(raw, after_opener, close.end())


def _let_words_after_ruled_out_marks_through(raw: str) -> str:
    """Take out the broken status marks that can no longer become real ones, while the answer still streams.

    ``raw`` has no complete status tag left in it. A misspelled opener counts as closed only by a closing tag on
    its own line, so once that line has ended it is a slip, and the words on the next lines are the answer. The
    mark goes with its line, exactly as in ``_remove_broken_status_marks`` when the answer has ended.

    It stops at the first mark it is not sure of, and the caller hides everything from there on: a correct
    ``<bonsai-status>`` (its closing tag may come lines later and take the words between with it) unless a wrong
    closing tag stands on the next line (``_closed_wrongly_on_next_line``), a mark that
    may be something else (``_RULED_OUT_OPEN_RE``), a line holding another ``<`` or a hint of a cover, a mark
    inside a block still open, a line too long to be a status (at the end its words are kept), and a mark the
    length limit cut off (``pieces_for_live_view``). What stands before the first mark is on the screen already
    and is handed back untouched.
    """
    may_cover = bool(_MAY_HOLD_A_COVER_RE.search(raw))
    out: list[str] = []
    pos = 0
    for m in _BROKEN_OPEN_RE.finditer(raw):
        start = m.start()
        if start < pos:
            continue
        eol = raw.find("\n", m.end())
        if eol < 0:
            break
        if m.group(0).lower() == _BONSAI_STATUS_OPEN:
            if may_cover or not _closed_wrongly_on_next_line(raw, m.end(), eol):
                break
        elif not _RULED_OUT_OPEN_RE.match(raw, start):
            break
        if raw[start - 1 : start] == PIECE_BREAK:
            break
        if eol - start > _STATUS_CAP_CHARS or "<" in raw[start + 1 : eol]:
            break
        if _COVER_HINT_RE.search(raw, raw.rfind("\n", 0, start) + 1, eol) or len(_FENCE_RUN_RE.findall(raw[:start])) % 2:
            break
        out.append(raw[pos:start].rstrip(" \t"))
        pos = eol
    if not out:
        return raw
    before, text = out[0], "".join(out[1:]) + raw[pos:]
    # The status may have run on to a later line, so its closing tag can still come: whole, it goes as it does
    # at the end; half-written or misspelled, it hides what follows.
    text = drop_plain_closers(text) if may_cover else drop_stray_closers(text)[0]
    broken_close = re.search("</bons", text, re.IGNORECASE)
    return before + (text[: broken_close.start()] if broken_close else text)


def _strip_incomplete_bonsai_status_open(raw: str) -> str:
    """Hide a still-streaming status tag (full open, partial `<bons…`, or broken `<bons you're…`)."""
    # The Turkish capital I with a dot is two characters in small letters, which would shift every place found below.
    lower = raw.replace("\u0130", "i").lower()
    # Hide from the FIRST broken mark and from a full opener that has not closed, whichever comes first: a
    # broken mark left earlier in the text would otherwise show raw. A broken opener that has not met its
    # closing tag yet hides from its own start: the later `<` of the closing tag arriving must not be read
    # as the start of the tag.
    cuts = [m.start() for m in _BROKEN_OPEN_RE.finditer(raw) if m.group(0).lower() != _BONSAI_STATUS_OPEN][:1]
    open_idx = lower.find(_BONSAI_STATUS_OPEN)
    if open_idx >= 0 and _BONSAI_STATUS_CLOSE not in lower[open_idx:]:
        cuts.append(open_idx)
    if cuts:
        return raw[: min(cuts)].rstrip()
    if open_idx >= 0:
        return raw
    # Tokens arrive as `<`, `<b`, `<bons`, … before the full opener exists.
    # Models also emit broken forms like `<bons you're asking…` (prefix then prose).
    lt = lower.rfind("<")
    if lt < 0:
        return raw
    target = "bonsai-status>"
    rest = lower[lt + 1 :]
    matched = 0
    for ch in rest:
        if matched < len(target) and ch == target[matched]:
            matched += 1
            continue
        # Diverged after matching at least "bons" → treat as broken status opener.
        if matched >= 4:
            return raw[:lt].rstrip()
        return raw
    # Exhausted input while still matching an incomplete opener (`<bons`, `<bonsai-stat`, …).
    # Reaching here means every character after the `<` matched the opener, because any divergence
    # returns inside the loop above. `matched == 0` therefore means nothing followed the `<` at all
    # — a bare trailing `<`, which is the first token of a tag far more often than it is content.
    # Hiding it costs nothing when it is real: the next token reveals the divergence and the `<`
    # comes straight back. Leaving it visible is what put a one-character `<` in the reply bubble
    # when Stop landed within the first second of a stream.
    return raw[:lt].rstrip()


def partial_stream_has_content(text: Optional[str]) -> bool:
    """True when a streamed partial is worth keeping as an answer rather than discarding.

    Stop can land on the first frame of a reply, when all that has arrived is the opening of some
    markup — a status tag (`<`), a code fence (```` ``` ````), a list bullet. Publishing that as
    the answer shows the user punctuation debris where a reply should be; the abort path already
    has a better string for the empty case ("Request cancelled.").

    One alphanumeric character is enough. Short real answers ("42", "Yes") must survive, so this
    deliberately does not impose a minimum length.
    """
    return any(ch.isalnum() for ch in (text or ""))


def extract_bonsai_status(text: str) -> Tuple[Optional[str], str]:
    """Return (status_summary, text_with_status_tags_removed), for an answer still streaming in."""
    summary, stripped, _cases = _extract_status(text, final=False)
    return summary, stripped


def extract_final_bonsai_status(text: str) -> Tuple[Optional[str], str, list[str]]:
    """The same for an answer whose stream has ended: (summary, text, which broken marks were removed).

    While an answer streams, a tag that may still close is hidden, together with everything
    after it, because the next piece may close it. Once the stream has ended nothing more is
    coming, so a tag that never closed, or whose opener or closing tag is broken, is a slip of the
    model's, and the sentences written after it are the answer. Only the broken marks come out.
    Each broken mark goes with the status words on its line (see ``_remove_broken_status_marks``).
    The cases are short names for the log ("unclosed opener", "broken opener", "stray closer").
    Pieces of a soft-continued answer are joined by ``pieces_for_finished_answer`` so a cut mark ends where
    its piece ends.
    """
    return _extract_status(text, final=True)


def _extract_status(text: str, final: bool) -> Tuple[Optional[str], str, list[str]]:
    """Return (status_summary, text_with_status_tags_removed, broken_mark_cases).

    The summary is the **last** complete tag in the text, not the first. This runs against the
    full joined stream on every delta, so keeping the first meant the thinking line froze the
    moment the opening tag closed and stayed frozen for the whole generation -- the longest part
    of a Deck Ask, and the part where a static line reads as a hang.

    Only complete tags count. A tag still arriving has no closing marker, does not match, and
    therefore cannot flicker a half-written status onto the line; the previous one stays up until
    the new one finishes. ``final`` is True only once the stream has ended (see
    ``extract_final_bonsai_status``).
    """
    raw = text or ""
    summary: Optional[str] = None
    for match in _BONSAI_STATUS_RE.finditer(raw):
        candidate = sanitize_thinking_summary((match.group(1) or match.group(2) or "").replace(PIECE_BREAK, "").strip())
        if candidate:
            summary = candidate[:240]
    # Taken out in one go: searched again, an opening mark left over would pair with a later, spare closing mark. A
    # broken opener the model did close with the real closing tag goes with the words between them.
    stripped = _BROKEN_PAIR_RE.sub("", _BONSAI_STATUS_RE.sub("", raw))
    cases: list[str] = []
    confession = ""
    if final:
        # The Spy's list of lies starts "<bons" too, but it is no slip: it is handed on whole, at the end, for
        # parse_spy_lies_tag to read. It counts as a case, since the live view this answer had does not hold it.
        found = _SPY_LIES_BLOCK_RE.search(stripped)
        if found:
            confession = "\n\n" + found.group(0).replace(PIECE_BREAK, "")
            stripped = stripped[: found.start()] + stripped[found.end() :]
        stripped, cases = _remove_broken_status_marks(stripped)
        stripped = stripped.replace(PIECE_BREAK, "")
        if confession:
            cases.append("confession kept")
    else:
        may_cover = bool(_MAY_HOLD_A_COVER_RE.search(stripped))
        stripped = _let_words_after_ruled_out_marks_through(stripped).replace(PIECE_BREAK, "")
        # A closing tag with no opener goes, as it does at the end. Left at the start of a line it also made the
        # panel read a cover on the lines below it as plain text.
        stripped = drop_plain_closers(stripped) if may_cover else drop_stray_closers(stripped)[0]
        stripped = _CLOSE_ARRIVING_RE.sub("", stripped)
    stripped = drop_stray_spoiler_closers(stripped)
    stripped = _strip_incomplete_bonsai_status_open(stripped)
    stripped = re.sub(r"\n{3,}", "\n\n", stripped + confession).strip()
    return summary, stripped, cases
