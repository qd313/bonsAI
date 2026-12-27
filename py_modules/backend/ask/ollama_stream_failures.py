"""Title: Failure replies for the streamed Ollama call

Purpose: When the one streamed call to Ollama goes wrong, the person reads a plain sentence ("No answer
arrived. The connection to the AI was lost.") and the real error under it, never a stack trace. This file
builds those small result dicts, so the streaming file can say "return the stopped reply" in one line instead
of spelling out the same dict in five places. The words themselves come from core/failure_words.py.

Used for: `ollama_chat_stream.py`, which returns one of these from each place its request can end
early or fail.

Solves: The same "stopped" dict was written out five times, and the failure wording made the
streaming file long enough to hide the actual streaming steps.

It also names, in one word, why a streamed call broke off (too slow, connection lost, the AI's own error)
and keeps what had arrived with the reply, so that a failure can leave those words on screen with one line
saying what happened (see `post_ollama_chat`).

Does not: Decide when a failure happened, log anything, or retry. It only shapes the reply. Every
function returns a fresh dict each time, so a caller can add keys to it without touching another.
"""

import http.client
import socket
import urllib.error
from typing import Any

from backend.core.failure_words import (
    AI_ERROR,
    BROKE_OFF,
    LOST,
    NO_ANSWER,
    TIMED_OUT,
    address_of,
    how_it_failed,
    http_error_words,
    pair,
    real_error,
    what_happened,
)
from backend.ollama.ollama_keep_alive_rule import ai_is_on_this_deck

# Why the rest of an answer did not arrive. The screen's line is chosen from these three words, live and
# from the saved chat (src/features/answer/transcript/restMissingLine.tsx holds the sentences).
REST_TOO_SLOW, REST_LOST, REST_ERROR = "too_slow", "lost", "error"
REST_MISSING_REASONS = (REST_TOO_SLOW, REST_LOST, REST_ERROR)


def why_it_broke(exc: Any) -> str:
    """Which of the three reasons an error from the streamed call is.

    A time limit is "too slow", wherever it struck; a refused, reset or cut connection is "lost"; an HTTP error
    status is the AI's own error, and so is anything else.
    """
    if isinstance(exc, urllib.error.HTTPError):
        return REST_ERROR
    if isinstance(exc, urllib.error.URLError):
        exc = exc.reason if isinstance(exc.reason, BaseException) else OSError(exc.reason)
    if isinstance(exc, (TimeoutError, socket.timeout)):
        return REST_TOO_SLOW
    return REST_LOST if isinstance(exc, (OSError, http.client.HTTPException)) else REST_ERROR


def broke_off(reply: dict, why: str, deltas: list[str], wrote: bool = False) -> dict:
    """``reply`` (a failure) with why it broke off and what the piece had delivered by then.

    ``post_ollama_chat`` takes both keys out again, to decide whether any words are left to keep. ``wrote``: the AI
    had written something, although ``deltas`` may be empty (copied_status_example.py holds letters back) or hold
    nothing that may be shown. Then it is not true that no answer arrived, and the plain words say it broke off.
    """
    words = str(reply.get("response") or "")
    if wrote and words.startswith(NO_ANSWER):
        words = BROKE_OFF + words[len(NO_ANSWER):]
    return {**reply, "response": words, "broke_off": why, "stopped_raw": "".join(deltas)}


def _is_thinking_unsupported_error(status: Any, body: str) -> bool:
    """True when Ollama rejected the request because the model cannot think.

    Matched loosely on purpose: the wording is not a stable API surface, and the cost of a
    miss is only that the graceful fallback does not fire (the Ask still fails with the
    plain HTTP error it would have failed with anyway), never a wrong answer. The 400 body
    is logged by the caller so the real string can be confirmed on-device.
    """
    if status != 400:
        return False
    text = (body or "").lower()
    if "think" not in text:
        return False
    return "not support" in text or "unsupported" in text or "does not accept" in text


def _reply(how: str, url: str, model_name: str, error: str, *behind: str, **more: Any) -> dict:
    """A failure in the pair of failure_words.py: the plain sentence, then the real error, a PC's address and the model."""
    on_deck = ai_is_on_this_deck(url)
    small = real_error(error, *behind, "" if on_deck else address_of(url), model_name)
    return {"success": False, "failure": how, "response": pair(f"{NO_ANSWER} {what_happened(how, on_deck)}", small), **more}


def streamed_error_reply(url: str, model_name: str, error_text: str) -> dict:
    """The reply for an error the AI sent inside its own stream."""
    return _reply(AI_ERROR, url, model_name, error_text, body=error_text[:4000])


def cancelled_reply(stopped_raw: str = "") -> dict:
    """The reply for a request the person stopped: not a success, marked ``cancelled``.

    ``stopped_raw`` is what the piece being written had delivered when Stop landed, so a later piece of a
    long answer keeps its words (see ``post_ollama_chat``); it is left out when nothing had arrived.
    """
    reply = {
        "success": False,
        "response": "Request stopped (connection closed).",
        "cancelled": True,
    }
    if stopped_raw:
        reply["stopped_raw"] = stopped_raw
    return reply


def http_error_reply(url: str, status: Any, body: str, model_name: str, thinking_unsupported: bool) -> dict:
    """The reply for an HTTP error status from Ollama. The whole error body goes into ``body``, for the caller."""
    return _reply(
        AI_ERROR, url, model_name, http_error_words(status, body),
        status=status, body=body, thinking_unsupported=thinking_unsupported,
    )


def failed_call_reply(url: str, error: BaseException, model_name: str, timeout_seconds: int) -> dict:
    """The reply for any other failed call: refused, too slow, lost, or something nobody thought of.

    ``timed_out`` marks a machine that was reached and did not finish in time: another model may be tried then.
    """
    how = how_it_failed(error)
    late = how == TIMED_OUT
    more = {"timed_out": True} if late else {}
    return _reply(how, url, model_name, error, f"{timeout_seconds} s" if late else "", **more)


def ended_early_reply(url: str, model_name: str) -> dict:
    """The reply for a stream that closed before the AI said it was done."""
    return _reply(LOST, url, model_name, "The stream ended before the answer was complete")
