"""Title: Did the last "which models are installed" read get an answer?

Purpose: Remembers, for the current thread, whether the last read of the Ollama model list failed
(no answer, timed out, bad reply) as opposed to answering with an empty list. The model-list reader
(`list_installed_ollama_tags`) still returns a plain list and still returns an empty one on failure,
because a dozen callers rely on that; this file is the side note that lets one caller ask "was that
empty because nothing is installed, or because Ollama did not answer?".
Used for: `list_installed_ollama_tags` in `local_ollama_setup_service.py` (writes the note) and
`nomic_embed_available` in `ollama_embed_service.py` (reads it, so one timeout while Ollama is busy
is not remembered as "the meaning-search model is not installed"), and `no_models_reply.py` (so a question to
a busy AI is not answered with "the AI is not set up").
Solves: A busy Ollama answering one `/api/tags` call too slowly switched the knowledge base's
meaning search off for thirty seconds, because the failure looked the same as an empty install list.
Does not: Change what any caller of the model list gets back, or make any request itself.
"""

from __future__ import annotations

import functools
import threading
from typing import Any, Callable, Optional

_STATE = threading.local()


def tags_read_failed_on_this_thread() -> bool:
    """True when the last model-list read on this thread got no answer."""
    return bool(getattr(_STATE, "failed", False))


def tags_read_error_on_this_thread() -> Optional[BaseException]:
    """What went wrong in the last model-list read on this thread, or None when it got an answer."""
    return getattr(_STATE, "error", None)


def clear_tags_read_failure() -> None:
    """Forget a failure noted on this thread, so the next read starts clean."""
    _STATE.failed, _STATE.error = False, None


def failed_read(error: Optional[BaseException] = None) -> list[str]:
    """Note a failed read, with what went wrong, and return the empty list the reader has always returned for one."""
    _STATE.failed, _STATE.error = True, error
    return []


def clears_failure_first(read: Callable[..., Any]) -> Callable[..., Any]:
    """Decorator for the reader: every read starts with no failure noted."""

    @functools.wraps(read)
    def wrapper(*args: Any, **kwargs: Any) -> Any:
        clear_tags_read_failure()
        return read(*args, **kwargs)

    return wrapper
