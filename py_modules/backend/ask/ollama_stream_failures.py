"""Title: Failure replies for the streamed Ollama call

Purpose: When the one streamed call to Ollama goes wrong, the person sees a plain sentence
instead of a stack trace: "Request stopped", "Ollama returned HTTP 500", "Could not reach Ollama",
"Ollama did not respond within N seconds", and so on. This file builds those small result
dicts, so the streaming file can say "return the stopped reply" in one line instead of spelling
out the same dict in five places.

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

from backend.core.constants import OLLAMA_TAB_WHERE_AI_RUNS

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


def broke_off(reply: dict, why: str, deltas: list[str]) -> dict:
    """``reply`` (a failure) with why it broke off and what the piece had delivered by then.

    ``post_ollama_chat`` takes both keys out again, to decide whether any words are left to keep.
    """
    return {**reply, "broke_off": why, "stopped_raw": "".join(deltas)}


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


def streamed_error_reply(model_name: str, error_text: str) -> dict:
    """The reply for an error the AI sent inside its own stream."""
    return {
        "success": False,
        "response": f"Ollama streamed an error for model '{model_name}'. {error_text[:600]}",
        "body": error_text[:4000],
    }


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


def http_error_reply(status: Any, body: str, model_name: str, thinking_unsupported: bool) -> dict:
    """The reply for an HTTP error status from Ollama.

    The error body is kept in ``body`` for the caller and the log; it is not copied into the
    sentence the person reads.
    """
    return {
        "success": False,
        "response": (
            f"Ollama returned HTTP {status} for model '{model_name}'. "
            "Check the host Ollama log. The full error body is not copied into the chat UI."
        ),
        "status": status,
        "body": body,
        "thinking_unsupported": thinking_unsupported,
    }


def url_error_reply(reason: Any, model_name: str, timeout_seconds: int) -> dict:
    """The reply for a connection that failed: a timeout while connecting, or no route to the host."""
    if isinstance(reason, (TimeoutError, socket.timeout)):
        return {
            "success": False,
            "response": (
                f"Ollama did not respond within {timeout_seconds} seconds. "
                "Check that Ollama is running and your PC IP is correct."
            ),
        }
    return {
        "success": False,
        "response": (
            f"Could not reach Ollama at the configured host for model '{model_name}'. "
            "Verify PC IP, firewall, and that Ollama is listening."
        ),
    }


def timed_out_reply(model_name: str, timeout_seconds: int) -> dict:
    """The reply for a request that connected but did not finish in time; marked ``timed_out``."""
    return {
        "success": False,
        "timed_out": True,
        "response": (
            f"Ollama did not finish within {timeout_seconds} seconds for model '{model_name}'. "
            "On Steam Deck this usually means inference is on CPU — configure Ollama to use the GPU, "
            f"or pull a smaller model in {OLLAMA_TAB_WHERE_AI_RUNS} (e.g. qwen2.5:1.5b for Speed mode)."
        ),
    }


def request_failed_reply(model_name: str) -> dict:
    """The reply for any other error: points the person at the plugin log, where the detail is."""
    return {
        "success": False,
        "response": f"Ollama request failed for model '{model_name}'. Check the Deck plugin log.",
    }
