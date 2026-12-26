"""Title: Reading what one model attempt came back with

Purpose: Small helpers for the Ask's walk down its list of models: one drops the raw HTTP body from an
attempt's result before it is handed back, one says whether a failed attempt's body reads like the
graphics chip or memory running out (the one failure worth trying a smaller model for when a picture is
attached), and one says whether an answer that broke off with words still goes on to the next model.
Used for: ollama_ask_service.run_ask_ollama, after every model attempt. It lives in its own file so
that one has room under its size limit.
Solves: Keeps the wording of "what counts as out of memory" in one place that can be tested without a
model call.
Does not: Walk the list itself (run_ask_ollama does), call Ollama, or look at anything but what it is
given.
"""
from __future__ import annotations

_OUT_OF_MEMORY_WORDS = (
    "out of memory",
    "failed to allocate",
    "resource exhausted",
    "cuda error",
    "vulkan",
)


def strip_ollama_http_body(payload: dict) -> dict:
    """A copy of ``payload`` without its ``body`` (the raw HTTP text), which the screen never needs."""
    out = dict(payload)
    out.pop("body", None)
    return out


def body_looks_out_of_memory(body: str) -> bool:
    """True when a failed attempt's ``body`` names memory or the graphics chip running out."""
    body_lower = body.lower()
    return any(s in body_lower for s in _OUT_OF_MEMORY_WORDS)


def another_model_takes_over(result: dict, requires_vision: bool) -> bool:
    """True when an answer that broke off with words is still passed to the next model, whose answer then counts.

    Only a break in the first piece (``broke_first``), and only for the two failures that move on when no words
    arrived: a time-out, and running out of memory on a picture. A Stop carries neither key.
    """
    return bool(result.get("broke_first")) and bool(
        result.get("timed_out") or (requires_vision and body_looks_out_of_memory(result.get("body") or ""))
    )
