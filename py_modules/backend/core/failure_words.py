"""Title: The pair a person reads when something fails

Purpose: Build the two things that always stand together when a call to the AI fails: a plain sentence, and
the real error under it, in the error's own name and words. Also says in one word how the call failed
(refused, timed out, lost, a reply that cannot be read, the AI's own error, bonsAI's own).
Used for: ollama_stream_failures.py and no_models_reply.py (a question that got no answer), and
ollama_connection_test.py (the AI tab, the first-run screens and the AI models box). The screen has its own
twin for a failure that never reached the back end: src/shared/failureWords.tsx.
Solves: Each place wrote its own technical sentence, and the real error was only in the log. The maintainer's
rule: "When it fails, give the error message." New people read the first line, advanced ones the second.
Does not: Log anything (the caller logs the whole text), or decide where the pair is drawn. In a pop-up with
one line the plain words stand alone.

How it works: ``real_error`` makes one line of at most 240 letters. Line breaks, back-ticks, tags and the JSON
around an error are taken out, of a Python traceback only its last line stays, and what helps to find the
cause (the address of a PC, the model) follows behind a middle dot. ``pair`` puts both together as one text
with an empty line between, so the pair is saved with the chat and copied with it as it is. The screen finds a
failed answer by its two openings (NO_ANSWER, BROKE_OFF; src/features/answer/transcript/noAnswerNotice.tsx).
"""

from __future__ import annotations

import http.client
import json
import re
import socket
import urllib.error
import urllib.parse
from typing import Any

MAX_ERROR_LETTERS = 240

# How a call failed. The screen knows the same words (`failure` in developerConnectionStatus.ts).
REFUSED, TIMED_OUT, LOST, BAD_REPLY = "refused", "timed_out", "lost", "bad_reply"
AI_ERROR, OWN_ERROR = "error", "own_error"

NO_ANSWER = "No answer arrived."
# The AI had written something, but nothing that may be shown (a half status line, words under a cover).
BROKE_OFF = "The answer broke off."

_CUT_OFF = (ConnectionResetError, ConnectionAbortedError, BrokenPipeError)


def how_it_failed(error: Any) -> str:
    """In: the exception of a failed call. Out: one of the six words above.

    ``urllib`` wraps only what goes wrong while connecting and sending in a ``URLError``: that is a machine nobody
    reached, a time limit included. A time limit with the connection open means the AI is there and slow.
    """
    if isinstance(error, urllib.error.HTTPError):
        return AI_ERROR
    if isinstance(error, urllib.error.URLError):
        return LOST if isinstance(error.reason, _CUT_OFF) else REFUSED
    if isinstance(error, (TimeoutError, socket.timeout)):
        return TIMED_OUT
    if isinstance(error, ConnectionRefusedError):
        return REFUSED
    if isinstance(error, http.client.BadStatusLine) and not isinstance(error, http.client.RemoteDisconnected):
        return BAD_REPLY
    if isinstance(error, (OSError, http.client.HTTPException)):
        return LOST
    return BAD_REPLY if isinstance(error, ValueError) else OWN_ERROR


def what_happened(how: str, on_this_deck: bool) -> str:
    """The plain sentence for one of the six words."""
    if how == REFUSED:
        return "The AI on this Deck did not answer." if on_this_deck else "bonsAI could not reach your PC."
    return {
        TIMED_OUT: "The AI took too long.",
        LOST: "The connection to the AI was lost.",
        BAD_REPLY: "The AI sent a reply that bonsAI cannot read.",
        OWN_ERROR: "bonsAI stopped with an error.",
    }.get(how, "The AI stopped with an error.")


def _words_of(text: Any) -> str:
    """An error text as one plain line: the message out of a JSON body, no tags, no code marks, no line breaks."""
    words = str(text or "").strip()
    if words.startswith("{"):
        try:
            said = json.loads(words).get("error")
            said = (said.get("message") or said.get("detail")) if isinstance(said, dict) else said
            words = str(said or words)
        except (ValueError, AttributeError):
            pass
    if "Traceback (most recent call last)" in words:
        words = [line for line in words.splitlines() if line.strip()][-1]
    words = re.sub(r"<(script|style)\b.*?</\1\s*>|<[/!?a-zA-Z][^<>]{0,300}>", " ", words, flags=re.DOTALL | re.IGNORECASE)
    return " ".join("".join(ch if ch.isprintable() else " " for ch in words.replace("`", "")).split())


def _named(error: BaseException) -> str:
    """An exception as its own name and its own words."""
    inner = error.reason if isinstance(error, urllib.error.URLError) else error
    words = _words_of(inner)
    if not words and isinstance(inner, BaseException) and inner is not error:
        words = type(inner).__name__
    return f"{type(error).__name__}: {words}" if words else type(error).__name__


def http_error_words(status: Any, body: Any) -> str:
    """The AI's own error: its status and the first words of what it sent with it."""
    words = _words_of(body)
    return f"HTTP {status}: {words}" if words else f"HTTP {status}"


def real_error(error: Any, *behind: Any) -> str:
    """In: an exception or an error text, and what stands behind it. Out: the small line under the plain words."""
    if isinstance(error, urllib.error.HTTPError):
        words = http_error_words(error.code, error.reason)
    else:
        words = _named(error) if isinstance(error, BaseException) else _words_of(error)
    if len(words) > MAX_ERROR_LETTERS:
        words = words[: MAX_ERROR_LETTERS - 1].rstrip() + "…"
    return " · ".join([words, *(str(part) for part in behind if part)])


def file_error(error: BaseException) -> str:
    """A failed file write as its own name and words, without the path (it holds the person's home folder)."""
    words = getattr(error, "strerror", None)
    return real_error(f"{type(error).__name__}: {words}" if words else type(error).__name__)


def address_of(url: str) -> str:
    """``192.168.1.20:11434`` out of an address, with nothing else of it (a password in it stays out)."""
    parts = urllib.parse.urlsplit(url if "//" in url else f"//{url}")
    try:
        return f"{parts.hostname or ''}:{parts.port}" if parts.port else parts.hostname or ""
    except ValueError:
        return parts.hostname or ""


def pair(plain: str, error: str) -> str:
    """The plain words and the real error as one text."""
    return f"{plain}\n\n{error}" if error else plain
