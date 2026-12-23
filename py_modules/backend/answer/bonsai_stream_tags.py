"""Title: The "thinking…" line you see while waiting for an answer

Purpose: While the AI works on your question, the Deck screen shows a line
describing what is happening -- "Searching knowledge base…", "Writing your
answer…" -- instead of a plain, silent spinner. This file both reads that
line out of the model's own reply, when the model reports it, and writes the
fallback lines the plugin shows itself the rest of the time, including a
personality (witty or deadpan) when a character is enabled.

Used for: The pending-Ask screen, on every chunk of a streaming reply.
main.py's token-streaming path calls `extract_bonsai_status()` on each
chunk, and calls `format_thinking_phase()` itself for the phases it already
knows about before the model has said anything. The screen no longer builds
any of this wording on its own -- Python is the only writer of the line now.

Solves: A blank or unchanging wait reads as the plugin having frozen,
especially on a Deck where a local model can genuinely take a long time.
Picking a line has to be repeatable -- the same request re-rendering should
not flash a different joke each time -- while still not staying frozen once
the work has clearly moved on, or once it has sat still long enough that
"warming up" is no longer even true.

Does not: Own how the line fades or animates on screen -- see
useSmoothStreamReveal on the frontend. This file only decides which words
appear.

How it works:

Reading the model's own status, through `extract_bonsai_status()`: a model
that supports it can wrap a short status inside a
<bonsai-status>…</bonsai-status> tag as it streams. This keeps only the last
*complete* tag seen -- not the first, so the line keeps moving instead of
freezing the moment the earliest tag closes -- and a tag still being typed
out is hidden by `_strip_incomplete_bonsai_status_open()` rather than shown
half-written. A misspelled opening tag stops hiding the answer once its line has
ended (`_let_words_after_ruled_out_marks_through()`); in any doubt the words wait.

Building the plugin's own line, when the model has not said anything yet:
 1. `format_thinking_phase()` is the entry point, given a known phase name
    (`AskThinkingPhase`, e.g. "searching_kb", "generating") for a step the
    plugin itself is doing, before the model is even involved.
 2. When there is a real question to weave in, it calls `_phase_pool()` for
    a small set of matching lines for that phase and tone, and
    `_pick_template()` chooses one of them -- deterministically, from a hash
    of the request id, so the same request always shows the same line
    (`_stable_bucket()`).
 3. The very first phase, "starting", instead goes through
    `compose_thinking_blurb()`, which reads the question itself
    (`_resolve_compose_intent()`) to open with a line about troubleshooting,
    power, screenshots or strategy specifically, rather than a generic one.
 4. Without a question to weave in, `format_thinking_phase()` falls back to
    a short, plain phrase per phase instead of trying to compose one.

When a first word is more than about 10 s away, the Ask path publishes the phase "loading_model",
whose one fixed line (`LOADING_MODEL_LINE`) says the AI is loading and the first time takes a
minute or two; `escalate_static_thinking_line()` leaves that line alone.

Once the wait runs long, `escalate_static_thinking_line()` notices when a
line has not changed in a while -- the model went quiet with no new status
tag -- and rotates in a "still working" line instead, one that gets more
direct about the wait the longer it goes on (`_still_working_pool()`'s
tiers). Timing is intentionally irregular so it never ticks on a visible
metronome, but which line shows next is not random, so two lines never
repeat back to back.

Gotchas:
 - `_stable_bucket()` mixes a per-phase "salt" into its hash on purpose:
   keying every phase of one Ask on the request id alone made the trailing
   emoji line every pool ends with show up disproportionately often. The
   salted version keeps that from clustering.
 - `escalate_static_thinking_line()` is the one place in this file where the
   line changes on a timer rather than only on a phase change -- its own
   comment explains why: once the model stops sending status tags, nothing
   else would ever move the line again, and a truly static line during a
   long wait reads as broken.
 - "building_context" and "connecting_model" deliberately read as
   encouraging rather than sarcastic, unlike the rest of this file's lines --
   those are the two stretches of an Ask most likely to look stalled to the
   person watching it, and a joke there reads as a fault report.
"""

from __future__ import annotations

import re
from typing import Literal, Optional, Tuple

from backend.answer.answer_pieces_join import PIECE_BREAK
from backend.prompts.ollama_prompts import (
    _user_asks_resolution_relevant_performance,
    question_matches_troubleshooting_log_context,
    user_asks_ollama_bonsai_host_or_latency,
    user_wants_power_or_performance_topic,
)
from backend.strategy.strategy_guide_parse import STRATEGY_FOLLOWUP_PREFIX
from backend.power.tdp_intent import is_current_tdp_read_intent

AskThinkingPhase = Literal[
    "starting",
    "proton_logs",
    "tdp_read",
    "screenshot_prep",
    "searching_kb",
    "building_context",
    "connecting_model",
    "loading_model",
    "model_retry",
    "generating",
    "summing_up",
]

# Shown while the chat's own summary of its older turns is being written, just before
# an answer that needed one. One fixed line, the same for every tone and character on purpose --
# every other phase's line is woven around the question or dressed up for a character voice, but
# this is bookkeeping the plugin is doing about the CHAT, not about what was asked, so weaving the
# question into it would read oddly ("Summing up the chat about is it worth it to buy the season
# pass so far"). The maintainer picked this exact wording.
SUMMING_UP_LINE = "Summing up the chat so far"

# Shown once a question has waited more than about 10 s for its first word. After a
# fresh install the model loads cold on the first question and the first word takes 95 to 120 s
# (measured on the Deck), with only "Still going..." lines and no reason. One fixed sentence for
# every tone and character, like the summing-up line: it is a fact about the AI, not about the
# question, and it is never rotated away by `escalate_static_thinking_line()`. The maintainer
# picked this exact wording. It goes when the first word, or the model's own status line, arrives.
LOADING_MODEL_LINE = "Loading the AI. The first time takes a minute or two."


def summing_up_line(seconds: float) -> str:
    """The wait line while the chat's own summary is being written, with whole seconds counted
    since that line first went up appended: "Summing up the chat so far · 12 s".

    Unlike every other pending-Ask line, this one is never handed to
    ``escalate_static_thinking_line()`` -- the caller (main.py's status merge) must skip that
    call outright for this phase, however long it sits on screen. Seconds are always shown, even
    at zero, so the counter is visibly live from the first poll.
    """
    return f"{SUMMING_UP_LINE} · {max(0, int(seconds))} s"[:_PHASE_MAX_LEN]

_PHASE_MAX_LEN = 240
_APP_NAME_MAX_LEN = 40
_SNIPPET_MAX_LEN = 56
_BUILDING_CONTEXT_MAX_SECONDS = 1.0

_THINKING_TONE = Literal["neutral", "witty", "deadpan"]

_EMOJI_ONLY_LINES = ("🙄", "😮‍💨", "🫠", "🌳")

_BONSAI_STATUS_RE = re.compile(
    r"<bonsai-status>\s*(.*?)\s*</bonsai-status>",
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
_BROKEN_PAIR_RE = re.compile(r"<bons(?!ai-status>)[^<\n]*</bonsai-status>", re.IGNORECASE)
_STRAY_CLOSE_RE = re.compile(r"</bonsai-status>?", re.IGNORECASE)
# The Spy's confession (spy_confession_service.py), to its closing mark or, with none, to the end.
_SPY_LIES_BLOCK_RE = re.compile(r"<bonsai-spy-lies>(?:.*?</bonsai-spy-lies>|.*\Z)", re.IGNORECASE | re.DOTALL)
_WRONG_CLOSE_RE = re.compile(r"</status\b>?", re.IGNORECASE)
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
            pos = m.end()
        elif raw[eol:].replace(PIECE_BREAK, "").strip():
            out.append(raw[pos:m.start()].rstrip(" \t"))
            pos = eol
        else:
            out.append(raw[pos:m.start()].rstrip())
            pos = len(raw)
            break
        cases.append(case)
    out.append(raw[pos:])
    text = "".join(out)
    text, closers = _STRAY_CLOSE_RE.subn("", text)
    text, wrong = _WRONG_CLOSE_RE.subn("", text)
    if closers or wrong:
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


def _let_words_after_ruled_out_marks_through(raw: str) -> str:
    """Take out the broken status marks that can no longer become real ones, while the answer still streams.

    ``raw`` has no complete status tag left in it. A misspelled opener counts as closed only by a closing tag on
    its own line, so once that line has ended it is a slip, and the words on the next lines are the answer. The
    mark goes with its line, exactly as in ``_remove_broken_status_marks`` when the answer has ended.

    It stops at the first mark it is not sure of, and the caller hides everything from there on: a correct
    ``<bonsai-status>`` (its closing tag may come lines later and take the words between with it), a mark that
    may be something else (``_RULED_OUT_OPEN_RE``), a line holding another ``<`` or a hint of a cover, a mark
    inside a block still open, a line too long to be a status (at the end its words are kept), and a mark the
    length limit cut off (``pieces_for_live_view``). What stands before the first mark is on the screen already
    and is handed back untouched.
    """
    out: list[str] = []
    pos = 0
    for m in _BROKEN_OPEN_RE.finditer(raw):
        start = m.start()
        if start < pos:
            continue
        eol = raw.find("\n", m.end())
        if eol < 0 or m.group(0).lower() == _BONSAI_STATUS_OPEN or not _RULED_OUT_OPEN_RE.match(raw, start):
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
    text = _WRONG_CLOSE_RE.sub("", _STRAY_CLOSE_RE.sub("", text))
    broken_close = re.search("</bons", text, re.IGNORECASE)
    return before + (text[: broken_close.start()] if broken_close else text)


def _strip_incomplete_bonsai_status_open(raw: str) -> str:
    """Hide a still-streaming status tag (full open, partial `<bons…`, or broken `<bons you're…`)."""
    lower = raw.lower()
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
    stripped = raw
    while True:
        match = _BONSAI_STATUS_RE.search(stripped)
        if not match:
            # A broken opener the model did close with the real closing tag goes with the words between them.
            if not _BROKEN_PAIR_RE.search(stripped):
                break
            stripped = _BROKEN_PAIR_RE.sub("", stripped, count=1)
            continue
        candidate = sanitize_thinking_summary((match.group(1) or "").replace(PIECE_BREAK, "").strip())
        if candidate:
            summary = candidate[:240]
        stripped = _BONSAI_STATUS_RE.sub("", stripped, count=1).lstrip()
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
        stripped = _let_words_after_ruled_out_marks_through(stripped).replace(PIECE_BREAK, "")
        # A closing tag with no opener goes, as it does at the end. Left at the start of a line it also made the
        # panel read a cover on the lines below it as plain text.
        stripped = _CLOSE_ARRIVING_RE.sub("", _WRONG_CLOSE_RE.sub("", _STRAY_CLOSE_RE.sub("", stripped)))
    stripped = _strip_incomplete_bonsai_status_open(stripped)
    stripped = re.sub(r"\n{3,}", "\n\n", stripped + confession).strip()
    return summary, stripped, cases


def _sanitize_app_name(app_name: str) -> str:
    """Truncate and strip control chars from game title for user-visible status lines."""
    raw = (app_name or "").strip()
    if not raw:
        return ""
    cleaned = re.sub(r"[\x00-\x1f\x7f]", "", raw)
    if len(cleaned) > _APP_NAME_MAX_LEN:
        return cleaned[: _APP_NAME_MAX_LEN - 1].rstrip() + "…"
    return cleaned


def extract_question_snippet(question: str, max_len: int = _SNIPPET_MAX_LEN) -> str:
    """First meaningful clause from the user question for status-line weaving."""
    text = (question or "").strip()
    # A branch pick is sent to the model as "[Strategy follow-up] I'm at: ...", and the lines built from
    # this snippet are read by the person: quote their words, not the internal tag.
    if text.startswith(STRATEGY_FOLLOWUP_PREFIX):
        text = text[len(STRATEGY_FOLLOWUP_PREFIX):].strip()
    raw = re.sub(r"\s+", " ", text)
    if not raw:
        return ""
    for sep in (". ", "? ", "! ", "; ", " — ", " - "):
        if sep in raw:
            raw = raw.split(sep, 1)[0].strip()
            break
    if len(raw) > max_len:
        return raw[: max_len - 1].rstrip() + "…"
    return raw


def _stable_bucket(request_id: int, salt: str = "") -> int:
    """Deterministic template index seed.

    ``salt`` exists because every phase pool ends with an emoji-only line, so keying every phase
    of one Ask on ``request_id`` alone meant one Ask in five rendered a bare 🙄 / 🌳 next to the
    spinner for *every* transition (measured: 11 of 50 request ids). Mixing the phase key in makes
    the pick independent per phase; the emoji lines stay, they just stop clustering.

    An empty salt must reproduce the pre-salt value exactly: ``compose_thinking_blurb`` is mirrored
    by ``composeThinkingBlurb.ts`` on the client, and the two must still pick the same opener.
    """
    rid = max(0, int(request_id or 0))
    bucket = (rid * 2654435761) & 0x7FFFFFFF
    for ch in salt:
        bucket = ((bucket * 31) + ord(ch)) & 0x7FFFFFFF
    return bucket


def _resolve_thinking_tone(
    character_enabled: bool,
    character_preset_id: Optional[str],
) -> _THINKING_TONE:
    """Default witty sarcasm; deadpan when a deadpan character preset is active."""
    if not character_enabled:
        return "witty"
    from backend.characters.ai_character_service import thinking_status_tone_for_preset

    tone = thinking_status_tone_for_preset(character_preset_id)
    return tone if tone in ("witty", "deadpan") else "witty"


def _pick_template(templates: list[str], request_id: int, salt: str = "") -> str:
    if not templates:
        return "Working on your question…"
    idx = _stable_bucket(request_id, salt) % len(templates)
    return templates[idx]


def _thinking_weave_bits(question: str, app_name: str) -> tuple[str, str, str]:
    """Return (quote, game_bit, game_title) for woven status lines."""
    snippet = extract_question_snippet(question)
    game_title = _sanitize_app_name(app_name)
    quote = f'"{snippet}"' if snippet else "your question"
    game_bit = f" in {game_title}" if game_title else ""
    return quote, game_bit, game_title


def _witty_generic_pool(quote: str, game_bit: str, game_title: str) -> list[str]:
    pool = [
        f"🔥🔥Another crisis 🔥🔥: {quote}. Give me a moment{game_bit}.",
        f"On it — {quote}{game_bit}…",
        f'"Fascinating" request: {quote}. Processing anyway.',
        f"Great. {quote}. Just what I needed{game_bit}.",
        f"Copy that. Wrestling with {quote}{game_bit}…",
        f"Noted. {quote}. I'll pretend this is exciting.",
        f"Standing by while I dig into {quote}{game_bit}…",
        f'Ticket received: {quote}. Filing it under "urgent to you."',
        f"Alright, alright — {quote}{game_bit}…",
        *_EMOJI_ONLY_LINES,
    ]
    if game_title:
        pool.extend(
            [
                f"Still struggling with {game_title}?",
                f"Back to wrestling with {game_title}…",
                f"{game_title} again? Alright…",
                f"Having a moment with {game_title}, I see.",
            ]
        )
    return pool


def _deadpan_generic_pool(quote: str, game_bit: str, game_title: str) -> list[str]:
    pool = [
        f"{quote}. Acknowledged{game_bit}.",
        f"Processing {quote}{game_bit}. No enthusiasm detected.",
        f"Working on {quote}. Try not to interrupt.",
        f"{quote}{game_bit}. Inevitably.",
        f"Examining {quote}. Results pending.",
        f"Request logged: {quote}. Continuing.",
        *_EMOJI_ONLY_LINES,
    ]
    if game_title:
        pool.extend(
            [
                f"{game_title}. Again.",
                f"Still {game_title}. Noted.",
                f"Resuming {game_title}. Proceeding.",
            ]
        )
    return pool


def _witty_screenshot_pool(quote: str, game_bit: str) -> list[str]:
    return [
        f"Staring at your screenshot for {quote}…",
        f"Squinting at pixels for {quote}{game_bit}…",
        f"Let me decode this screenshot about {quote}…",
        f"Your screenshot and {quote} — delightful{game_bit}.",
        f"Comparing the capture to {quote}{game_bit}…",
        "🫠",
    ]


def _deadpan_screenshot_pool(quote: str, game_bit: str) -> list[str]:
    return [
        f"Screenshot received for {quote}. Analyzing.",
        f"Visual input noted. Relating to {quote}.",
        f"Image attached. Context: {quote}{game_bit}.",
        f"Processing visual data for {quote}.",
        f"Screenshot queued for {quote}{game_bit}.",
        "🌳",
    ]


def _witty_troubleshooting_pool(quote: str, game_bit: str) -> list[str]:
    return [
        f"Log-diving for {quote}{game_bit}. Try not to enjoy this.",
        f"Proton archaeology on {quote} — my favorite hobby{game_bit}.",
        f"Cross-referencing crash vibes with {quote}{game_bit}…",
        f"Someone said {quote}? Time to read logs{game_bit}.",
        f"Tracing {quote} through the wreckage{game_bit}…",
        "😮‍💨",
    ]


def _deadpan_troubleshooting_pool(quote: str, game_bit: str) -> list[str]:
    return [
        f"Reading logs for {quote}{game_bit}. Standard procedure.",
        f"Proton log scan: {quote}. Proceeding.",
        f"Crash context for {quote}{game_bit}. No commentary.",
        f"Host/latency check on {quote}. As requested.",
        f"Diagnostic pass for {quote}{game_bit}.",
        "🙄",
    ]


def _witty_power_pool(quote: str, game_bit: str) -> list[str]:
    return [
        f"Watts, frames, regrets — {quote}{game_bit}…",
        f"TDP theater for {quote}. Curtain up{game_bit}.",
        f"Benchmarking my patience with {quote}{game_bit}…",
        f"Power math on {quote}. Hold the applause{game_bit}.",
        f"Thermal feelings about {quote}{game_bit}…",
        "🙄",
    ]


def _deadpan_power_pool(quote: str, game_bit: str) -> list[str]:
    return [
        f"TDP read for {quote}{game_bit}. Expect numbers.",
        f"Power context: {quote}. Collecting.",
        f"Performance data for {quote}{game_bit}.",
        f"Wattage inquiry noted: {quote}.",
        f"Sysfs peek for {quote}{game_bit}.",
        "🌳",
    ]


def _witty_resolution_pool(quote: str, game_bit: str) -> list[str]:
    return [
        f"Resolution roulette for {quote}{game_bit}…",
        f"FPS fantasies vs {quote} — let's see{game_bit}.",
        f"Graphics settings guilt trip: {quote}{game_bit}.",
        f"Balancing pixels and battery on {quote}…",
        f"FSR prayer circle for {quote}{game_bit}.",
        "🫠",
    ]


def _deadpan_resolution_pool(quote: str, game_bit: str) -> list[str]:
    return [
        f"Graphics settings review: {quote}{game_bit}.",
        f"FPS/resolution analysis for {quote}.",
        f"Display tradeoffs on {quote}{game_bit}.",
        f"Settings pass: {quote}.",
        f"Frame pacing review: {quote}{game_bit}.",
        "😮‍💨",
    ]


def _witty_strategy_pool(quote: str, game_bit: str) -> list[str]:
    return [
        f"Strategy mode: {quote}{game_bit} — spoilers locked.",
        f"Scouting {quote} without ruining the surprise{game_bit}…",
        f"Puzzle patrol on {quote}. Minimal hints{game_bit}.",
        f"Map in my head for {quote}{game_bit}…",
        f"Boss? What boss? Just {quote}{game_bit}.",
        "🌳",
    ]


def _deadpan_strategy_pool(quote: str, game_bit: str) -> list[str]:
    return [
        f"Strategy notes for {quote}{game_bit}. Spoiler-safe.",
        f"Guide lookup: {quote}. No plot leaks.",
        f"Tactical review of {quote}{game_bit}.",
        f"Puzzle context: {quote}. Restricted detail.",
        f"Spoiler-free pass on {quote}{game_bit}.",
        "🙄",
    ]


def _resolve_compose_intent(question: str, ask_mode: str, has_shot: bool) -> str:
    if question_matches_troubleshooting_log_context(question) or user_asks_ollama_bonsai_host_or_latency(
        question
    ):
        return "troubleshooting"
    if is_current_tdp_read_intent(question) or user_wants_power_or_performance_topic(question):
        return "power"
    if _user_asks_resolution_relevant_performance(question):
        return "resolution"
    if ask_mode == "strategy":
        return "strategy"
    if has_shot:
        return "screenshot"
    return "generic"


def _compose_intent_pool(intent: str, tone: _THINKING_TONE, quote: str, game_bit: str, game_title: str) -> list[str]:
    if tone == "deadpan":
        if intent == "troubleshooting":
            return _deadpan_troubleshooting_pool(quote, game_bit)
        if intent == "power":
            return _deadpan_power_pool(quote, game_bit)
        if intent == "resolution":
            return _deadpan_resolution_pool(quote, game_bit)
        if intent == "strategy":
            return _deadpan_strategy_pool(quote, game_bit)
        if intent == "screenshot":
            return _deadpan_screenshot_pool(quote, game_bit)
        return _deadpan_generic_pool(quote, game_bit, game_title)
    if intent == "troubleshooting":
        return _witty_troubleshooting_pool(quote, game_bit)
    if intent == "power":
        return _witty_power_pool(quote, game_bit)
    if intent == "resolution":
        return _witty_resolution_pool(quote, game_bit)
    if intent == "strategy":
        return _witty_strategy_pool(quote, game_bit)
    if intent == "screenshot":
        return _witty_screenshot_pool(quote, game_bit)
    return _witty_generic_pool(quote, game_bit, game_title)


def _phase_pool(
    phase: AskThinkingPhase,
    tone: _THINKING_TONE,
    *,
    quote: str,
    game_bit: str,
    attachment_count: int = 0,
    still_building: bool = False,
) -> list[str]:
    """What line to show while the AI is "thinking", for one moment in an Ask.

    In: `phase` is which stage of answering is happening right now
    (`AskThinkingPhase`, e.g. "searching_kb", "generating"). `tone` picks
    which personality voice to use, witty or deadpan. `quote`, `game_bit` and
    `attachment_count` are pre-built bits of text this stitches into the
    line -- a snippet of the question, a mention of which game, how many
    screenshots. `still_building` overrides everything else: it is set only
    when context assembly is taking longer than normal, and needs its own
    line regardless of which phase is technically active.

    Out: a small list of candidate lines for that exact phase and tone, the
    last one always a bare emoji. The caller, not this function, picks one of
    them, and does so the same way for the same question, so the line does
    not change every time the screen re-renders.

    Nothing here can raise -- an unrecognised phase falls through to a
    generic "working on it" pair at the very end rather than erroring, so a
    new phase added to `AskThinkingPhase` without updating this function
    degrades to something plain instead of crashing the Ask.

    1. `still_building` is checked first and, if set, returns its own pair of
       lines regardless of `phase` -- this is the one case that is not
       phase-specific.
    2. "proton_logs", "tdp_read", "searching_kb" and "screenshot_prep" each
       return their own pool; "screenshot_prep" also branches on whether more
       than one screenshot is attached, since "sorting 3 screenshots" reads
       differently than "sorting a screenshot".
    3. "building_context" and "connecting_model" are the two stretches where
       an Ask can look stalled to the person watching it -- a cold model can
       take real time to load before the first word appears. Their lines are
       deliberately encouraging rather than sarcastic like the rest of this
       function, because a sarcastic sigh during a long wait reads as
       something having broken, not as personality.
    4. "generating" fires the moment the first word of the actual answer
       arrives, replacing whatever came before it.
    5. "model_retry" covers a fallback to a second model after the first one
       failed.
    6. Anything else -- an unrecognised or future phase -- falls through to
       one last plain "working on it" pair.
    """
    if still_building:
        if tone == "deadpan":
            return [
                f"Still preparing {quote}{game_bit}.",
                f"Context load: {quote}. Ongoing.",
                f"Assembly continues: {quote}.",
                f"Still working on {quote}{game_bit}.",
                "🌳",
            ]
        return [
            f"Still wrestling {quote}{game_bit}. Almost…",
            f"Context isn't instant: {quote}…",
            f"Bear with me on {quote}{game_bit}.",
            f"Still loading the drama around {quote}…",
            "🫠",
        ]

    if phase == "proton_logs":
        if tone == "deadpan":
            return [
                f"Proton logs: {quote}{game_bit}. Reading.",
                f"Log excerpt search for {quote}.",
                f"Crash log correlation: {quote}{game_bit}.",
                f"Log scan in progress: {quote}.",
                "🙄",
            ]
        return [
            f"Log spelunking for {quote}{game_bit}. Glamorous.",
            f"Proton logs vs {quote} — fight!{game_bit}",
            f"Reading crash tea leaves in {quote}{game_bit}…",
            f"Journal of pain: {quote}{game_bit}.",
            "😮‍💨",
        ]

    if phase == "tdp_read":
        if tone == "deadpan":
            return [
                f"Current TDP for {quote}{game_bit}. Querying.",
                f"Power limits: {quote}. Reading.",
                f"Wattage snapshot for {quote}{game_bit}.",
                f"TDP inquiry: {quote}.",
                "🌳",
            ]
        return [
            f"How many watts is {quote} worth{game_bit}?",
            f"TDP peek for {quote}. Brace{game_bit}.",
            f"Power meter on {quote}{game_bit}…",
            f"Thermal interrogation: {quote}{game_bit}.",
            "🫠",
        ]

    if phase == "searching_kb":
        if tone == "deadpan":
            return [
                f"Searching knowledge base for {quote}{game_bit}.",
                f"Local knowledge lookup: {quote}.",
                f"Offline strategy notes for {quote}{game_bit}.",
                f"Knowledge base query: {quote}.",
                "🙄",
            ]
        return [
            f"Searching knowledge base for {quote}{game_bit}.",
            f"Looking up strategy notes on {quote}…",
            f"Checking offline cards for {quote}{game_bit}.",
            f"Pulling local tips about {quote}…",
            "🌳",
        ]

    if phase == "screenshot_prep":
        n = max(0, int(attachment_count or 0))
        if n > 1:
            if tone == "deadpan":
                return [
                    f"Preparing {n} screenshots for {quote}.",
                    f"{n} images queued for {quote}{game_bit}.",
                    f"Batch visual prep: {quote}.",
                    f"{n} captures for {quote}{game_bit}.",
                    "🌳",
                ]
            return [
                f"Sorting {n} screenshots for {quote}{game_bit}.",
                f"{n} images, one question: {quote}.",
                f"Gallery night for {quote}{game_bit}.",
                f"Stacking {n} proofs of {quote}…",
                "🫠",
            ]
        if tone == "deadpan":
            return [
                f"Screenshot prep for {quote}{game_bit}.",
                f"Visual attach: {quote}. Processing.",
                f"Image pipeline for {quote}{game_bit}.",
                f"Capture queued: {quote}.",
                "🙄",
            ]
        return [
            f"Polishing pixels for {quote}{game_bit}.",
            f"Screenshot runway for {quote} — cleared{game_bit}.",
            f"Loading your proof of {quote}…",
            f"Attaching evidence of {quote}{game_bit}.",
            "😮‍💨",
        ]

    # building_context and connecting_model cover the two stretches where an Ask looks stalled:
    # context assembly, and the cold-model load before the first token. Their copy is the one
    # place in these pools that leans encouraging rather than put-upon — the user is staring at a
    # spinner wondering whether it broke, and a line that sighs at them there reads as a fault
    # report. Still literally true: each fires immediately before the work it names.
    if phase == "building_context":
        if tone == "deadpan":
            return [
                f"Building context for {quote}{game_bit}.",
                f"Worth doing properly: gathering facts on {quote}.",
                f"Context assembly for {quote}{game_bit}. Reasonable question.",
                f"Collecting what I have on {quote}.",
                "🌳",
            ]
        return [
            f"Good one — pulling together everything on {quote}{game_bit}…",
            f"Lining up the facts for {quote}{game_bit}. Won't be long.",
            f"Worth answering properly: gathering context on {quote}…",
            f"Digging up what I know about {quote}{game_bit}…",
            "🌳",
        ]

    if phase == "connecting_model":
        if tone == "deadpan":
            return [
                f"Handing {quote} to the model. This part takes the longest.",
                f"Model loading for {quote}{game_bit}. Expected.",
                f"Connecting for {quote}. Stay put.",
                f"{quote} is with the model now{game_bit}.",
                "🌳",
            ]
        return [
            f"Waking the model up for {quote}{game_bit}…",
            f"Handed {quote}{game_bit} over — this is the slow bit, not a crash.",
            f"Model's warming up for {quote}. Hang in there…",
            f"{quote} is in good hands now{game_bit}…",
            # Not the melting face the other pools use. This is the longest pause in an Ask, and a
            # distress glyph during it reads as the thing having died.
            "🌳",
        ]

    # Fires on the first content token. Without it "waking the model up" stayed on screen for the
    # whole generation, which is not just static — by then it is false.
    if phase == "generating":
        if tone == "deadpan":
            return [
                f"Writing the answer for {quote}{game_bit}.",
                f"Reply in progress: {quote}.",
                f"Answer forming for {quote}{game_bit}.",
                f"Composing on {quote}.",
                "🌳",
            ]
        return [
            f"Writing your answer on {quote}{game_bit}…",
            f"Words are happening for {quote}…",
            f"Answer taking shape for {quote}{game_bit}…",
            f"Drafting the reply to {quote}…",
            "🌳",
        ]

    if phase == "model_retry":
        if tone == "deadpan":
            return [
                f"Retrying models for {quote}{game_bit}.",
                f"Alternate model for {quote}.",
                f"Fallback chain: {quote}{game_bit}.",
                f"Second attempt on {quote}.",
                "🙄",
            ]
        return [
            f"Plan B for {quote}{game_bit}. Typical.",
            f"Another model, same {quote}. Joy{game_bit}.",
            f"Fallback round on {quote}…",
            f"Round two for {quote}{game_bit}.",
            "😮‍💨",
        ]

    if tone == "deadpan":
        return [f"Working on {quote}{game_bit}.", f"Processing {quote}.", "🌳"]
    return [f"Working on {quote}{game_bit}…", f"On it — {quote}{game_bit}…", "🙄"]


def compose_thinking_blurb(
    question: str,
    *,
    app_name: str = "",
    attachment_count: int = 0,
    ask_mode: str = "speed",
    request_id: int = 0,
    character_enabled: bool = False,
    character_preset_id: Optional[str] = None,
    elapsed_seconds: float = 0.0,
) -> str:
    """Instant, question-woven pending status (Tier A composer — no extra model call)."""
    del elapsed_seconds  # kept for API parity; selection is request_id-only
    quote, game_bit, game_title = _thinking_weave_bits(question, app_name)
    has_shot = int(attachment_count or 0) > 0
    tone = _resolve_thinking_tone(character_enabled, character_preset_id)
    intent = _resolve_compose_intent(question, ask_mode, has_shot)
    pool = _compose_intent_pool(intent, tone, quote, game_bit, game_title)
    text = _pick_template(pool, request_id)
    return text[:_PHASE_MAX_LEN]


def format_thinking_phase(
    phase: AskThinkingPhase,
    *,
    app_name: str = "",
    attachment_count: int = 0,
    ask_mode: str = "speed",
    elapsed_seconds: float = 0.0,
    question: str = "",
    request_id: int = 0,
    character_enabled: bool = False,
    character_preset_id: Optional[str] = None,
) -> str:
    """Build a deterministic, context-aware status line for pending Ask phases."""
    if phase == "summing_up":
        return SUMMING_UP_LINE[:_PHASE_MAX_LEN]
    if phase == "loading_model":
        return LOADING_MODEL_LINE
    woven_q = (question or "").strip()
    if woven_q:
        if phase == "starting":
            return compose_thinking_blurb(
                woven_q,
                app_name=app_name,
                attachment_count=attachment_count,
                ask_mode=ask_mode,
                request_id=request_id,
                character_enabled=character_enabled,
                character_preset_id=character_preset_id,
                elapsed_seconds=elapsed_seconds,
            )
        quote, game_bit, _game_title = _thinking_weave_bits(woven_q, app_name)
        tone = _resolve_thinking_tone(character_enabled, character_preset_id)
        still_building = phase == "building_context" and elapsed_seconds > _BUILDING_CONTEXT_MAX_SECONDS
        pool = _phase_pool(
            phase,
            tone,
            quote=quote,
            game_bit=game_bit,
            attachment_count=attachment_count,
            still_building=still_building,
        )
        text = _pick_template(pool, request_id, salt=str(phase))
        return text[:_PHASE_MAX_LEN]

    game = _sanitize_app_name(app_name)
    game_clause = f" for {game}" if game else ""

    if phase == "starting":
        text = "Starting…"
    elif phase == "proton_logs":
        text = f"Reading Proton logs{game_clause}…" if game else "Reading Proton logs…"
    elif phase == "tdp_read":
        text = "Checking current power limits…"
    elif phase == "searching_kb":
        text = f"Searching knowledge base{game_clause}…" if game else "Searching knowledge base…"
    elif phase == "screenshot_prep":
        n = max(0, int(attachment_count or 0))
        if n <= 1:
            text = "Preparing screenshot…"
        else:
            text = f"Preparing {n} screenshots…"
    elif phase == "building_context":
        text = f"Building context{game_clause}…" if game else "Building context…"
    elif phase == "connecting_model":
        text = "Connecting to model…"
    elif phase == "generating":
        text = "Writing your answer…"
    elif phase == "model_retry":
        text = "Trying another model…"
    else:
        text = "Working…"

    return text[:_PHASE_MAX_LEN]


# The stale-line ladder runs on irregular windows, not a fixed beat. A line changing on an exact
# metronome reads as a spinner animation -- the eye locks onto the period and stops reading the
# words. Each window is drawn from a range instead.
#
# The first window is longer: it is the one holding a *real* phase line ("Searching knowledge base
# for X"), which is more specific than anything that replaces it, so it earns a fair showing before
# a generic duration line takes the screen.
_STATIC_LINE_FIRST_WINDOW_SECONDS = (7.0, 13.0)
_STATIC_LINE_STEP_WINDOW_SECONDS = (4.0, 12.0)
# A very long Ask cannot walk the schedule forever; 256 windows is over 17 minutes at the minimum.
_STATIC_LINE_MAX_STEPS = 256
# Tier boundaries, in seconds of *unchanged* line. Later tiers acknowledge the wait more openly.
_STATIC_LINE_TIER_SECONDS = (21.0, 40.0)


def _static_window_bucket(request_id: int, index: int) -> int:
    """Well-mixed hash of (request_id, window index).

    Deliberately not ``_stable_bucket`` with a per-index salt. That salt loop is
    ``bucket * 31 + ord(ch)``, so two salts differing only in their last character produce buckets
    a few apart -- which, taken modulo a window range, yields near-identical and monotonically
    creeping durations. The whole point here is that consecutive windows are unrelated, so this
    needs an avalanche step.
    """
    h = (max(0, int(request_id or 0)) * 2654435761) ^ ((index + 1) * 2246822519)
    h &= 0xFFFFFFFF
    h ^= h >> 15
    h = (h * 2246822519) & 0xFFFFFFFF
    h ^= h >> 13
    h = (h * 3266489917) & 0xFFFFFFFF
    h ^= h >> 16
    return h & 0x7FFFFFFF


def _static_window_seconds(request_id: int, index: int) -> float:
    """How long window ``index`` holds, in seconds. Deterministic: a poll must not reshuffle it."""
    low, high = (
        _STATIC_LINE_FIRST_WINDOW_SECONDS if index == 0 else _STATIC_LINE_STEP_WINDOW_SECONDS
    )
    centis = int(round((high - low) * 100))
    return low + (_static_window_bucket(request_id, index) % (centis + 1)) / 100.0


def _static_step_for(request_id: int, static_seconds: float) -> int:
    """Rotation step at ``static_seconds``, or ``-1`` while the original line still holds."""
    boundary = 0.0
    for index in range(_STATIC_LINE_MAX_STEPS):
        boundary += _static_window_seconds(request_id, index)
        if static_seconds < boundary:
            return index - 1
    return _STATIC_LINE_MAX_STEPS - 1


def _still_working_pool(tone: _THINKING_TONE, tier: int) -> list[str]:
    """Lines that stay true no matter which phase went quiet — the work is simply still running."""
    if tone == "deadpan":
        if tier >= 2:
            return [
                "Still running. Local models take their time.",
                "Not stuck. Still generating.",
                "Long reply. Still going.",
                "Still working. This is normal for a handheld.",
            ]
        if tier == 1:
            return [
                "Still going.",
                "Still generating.",
                "Still working on it.",
                "In progress.",
            ]
        return [
            "Working on it…",
            "Still here…",
            "Processing…",
            "Thinking it through…",
        ]
    if tier >= 2:
        return [
            "Still going — long answers take a while on a handheld.",
            "Not stuck, just slow silicon. Still writing.",
            "Still here. This one's a marathon.",
            "Taking its time. Local models do that.",
        ]
    if tier == 1:
        return [
            "Still working on it…",
            "Still going — hang in there…",
            "Not forgotten, still thinking…",
            "Give it a moment longer…",
        ]
    return [
        "Still on it…",
        "Working…",
        "Still thinking…",
        # Nothing here may predict how much longer. The duration is unknown at this point, and a
        # "nearly there" that is followed by another 40 seconds is worse than saying less.
        "Still chewing on it…",
    ]


def escalate_static_thinking_line(
    base: str,
    *,
    static_seconds: float,
    request_id: int = 0,
    tone: _THINKING_TONE = "witty",
) -> str:
    """Replace a line that has not changed in a while with a rotating "still working" line.

    This is the one deliberate exception to the rule that copy changes only on a phase key or a
    model tag. That rule exists because rotating *interchangeable* copy on a
    timer felt random and fake. This is the opposite failure: after the last prep phase publishes,
    nothing else fires unless the model emits a ``<bonsai-status>`` tag, and small models often do
    not -- so the line sat on "Model's warming up…" for a whole 40-second generation. Static there
    reads as crashed, and by then the line is also no longer true.

    What rotates is a statement about *duration*, which is real information the user does not
    otherwise have, not a reshuffle of the same joke.

    Timing is irregular and content is not. The windows are drawn from a range so the line does not
    tick on a metronome, but the *choice* of line steps additively through the pool, so two
    consecutive windows can never show the same words. Randomising both would let a line repeat
    itself back to back, which looks like a stall -- the exact impression this exists to avoid.
    """
    text = (base or "").strip()
    if text == LOADING_MODEL_LINE:
        # Already the honest explanation for a long wait; "Still going" would only replace it.
        return text
    step = _static_step_for(request_id, static_seconds)
    if step < 0:
        return text
    tier = sum(1 for bound in _STATIC_LINE_TIER_SECONDS if static_seconds >= bound)
    pool = _still_working_pool(tone, tier)
    idx = (_stable_bucket(request_id, salt="still_working") + step) % len(pool)
    return pool[idx][:_PHASE_MAX_LEN]


def deterministic_thinking_phase_fallback(
    *,
    streaming: bool,
    has_partial: bool,
    elapsed_seconds: float,
) -> str:
    """Phase label when the model did not emit ``<bonsai-status>``."""
    if streaming and has_partial:
        return "Drafting your masterpiece…"
    if elapsed_seconds >= 8:
        return "Still here. Still thinking…"
    if elapsed_seconds >= 2:
        return "Pretending this is hard…"
    return "Warming up the brain cells…"
