"""Title: The answer when no model list came back, or bonsAI itself failed

Purpose: Two replies for a question that never reached a model. When the list of installed models is empty, say
whether the AI is really missing or only gave no list. When bonsAI's own code stops, say that with the error.
Used for: ollama_ask_service.run_ask_ollama (both), ask_turn_result.error_result and
background_ask_rpc.get_background_game_ai_status (a failure in the middle of a question).
Solves: The list is asked for with a five second limit and comes back empty when the AI is busy or gone. A busy
AI then read "The AI is not set up on this Deck yet", and asking again worked.
Does not: Ask Ollama anything. It reads what the last read on this thread noted (ollama_tags_read_state.py).
"""

from __future__ import annotations

import logging
from typing import Optional

from backend.core.failure_words import NO_ANSWER, OWN_ERROR, REFUSED, address_of, how_it_failed, pair, real_error, what_happened
from backend.ollama.local_ollama_setup_service import is_loopback_ollama_host, local_ollama_cli_home_ready
from backend.ollama.ollama_routing import ai_not_set_up_message
from backend.ollama.ollama_tags_read_state import tags_read_error_on_this_thread

logger = logging.getLogger("bonsai")


def no_models_message(host: str, base: str) -> str:
    """In: the AI's host and address, right after its model list came back empty. Out: what the person reads.

    "Not set up" only when the AI answered with no models, or when nothing answers on a Deck where it was never
    set up. Otherwise the read failed, and the words say how.
    """
    error = tags_read_error_on_this_thread()
    on_deck = is_loopback_ollama_host(host)
    if error is None:
        return ai_not_set_up_message()
    logger.warning("ask_ollama: no model list from %s: %s: %s", base, type(error).__name__, error)
    how = how_it_failed(error)
    if on_deck and how == REFUSED and not local_ollama_cli_home_ready():
        return ai_not_set_up_message()
    return pair(f"{NO_ANSWER} {what_happened(how, on_deck)}", real_error(error, "" if on_deck else address_of(base)))


def own_error_message(error: Optional[BaseException]) -> str:
    """bonsAI's own code stopped in the middle of a question: say so, with the error."""
    return pair(f"{NO_ANSWER} {what_happened(OWN_ERROR, True)}", real_error(error) if error else "")
