"""Title: Ollama connection test

Purpose: Decide whether the AI is reachable, and on this Deck try once to start it.
Used for: The Test connection button on the Connection tab -- the one thing the screen
        asks the back end to check for this.
Solves: The whole decision -- bad address, unreachable host, not installed here, already
        running but not at this address, started it and it worked, started it and it
        still failed -- in one place that can be tested without a running Ollama and
        without the plugin object.
Does not: Touch plugin state. It returns what happened; main.py logs it.

A check that failed says it twice, by the rule of core/failure_words.py: plain words for everybody, and the real
error. ``failure`` tells refused, too slow, lost, an unreadable reply and the AI's own error apart, so the screen can
call an AI that answers with an error broken, and not silent.
"""

from __future__ import annotations

import asyncio
import logging
import time
import urllib.error
from dataclasses import dataclass
from typing import Any, Callable, Optional

from backend.core.failure_words import (
    AI_ERROR,
    BAD_REPLY,
    LOST,
    OWN_ERROR,
    REFUSED,
    TIMED_OUT,
    address_of,
    how_it_failed,
    http_error_words,
    real_error,
    what_happened,
)
from backend.ollama.ollama_reply_limits import read_error_body
from backend.ollama.ollama_urls import HTTPS_NOT_SUPPORTED_MESSAGE, is_https_ollama_address, normalize_ollama_base
from backend.ollama.local_ollama_setup_service import (
    DEFAULT_BASE,
    is_loopback_ollama_host,
    local_ollama_cli_home_ready,
    probe_ollama_http_ok,
    recover_loopback_ollama_listening,
)
from backend.ask.ollama_service import probe_ollama_health

logger = logging.getLogger("bonsai")

# Longest and shortest the caller's timeout is allowed to be, in seconds. A zero or a
# missing value means five, not one: the old code read `int(timeout_seconds or 5)`.
MIN_TIMEOUT_SECONDS = 1
MAX_TIMEOUT_SECONDS = 120
DEFAULT_TIMEOUT_SECONDS = 5

# Extra seconds allowed on top of the caller's timeout before the wait is abandoned.
# The probe gets one second; starting Ollama from cold gets thirty-five.
PROBE_GRACE_SECONDS = 1.0
RECOVERY_GRACE_SECONDS = 35.0

NO_IP_ERROR = "No PC IP provided."
NOT_INSTALLED_ERROR = "Ollama is not set up on this Deck yet. Tap Install Ollama."
# On this Deck there is no address to check: the button above the line repairs the AI, whatever is wrong with it.
COULD_NOT_START_ERROR = "bonsAI could not start the AI on this Deck."
DECK_WORDS = {
    REFUSED: "The AI on this Deck did not answer.",
    TIMED_OUT: "The AI on this Deck took too long to answer.",
    LOST: "The AI on this Deck closed the connection.",
    BAD_REPLY: "The AI on this Deck sent a reply that bonsAI cannot read.",
    AI_ERROR: "The AI on this Deck answers with an error.",
}
PC_WORDS = {
    REFUSED: "Could not reach Ollama. Check PC IP, firewall, and that Ollama is running on the host.",
    TIMED_OUT: "Your PC took too long to answer. Check PC IP and that Ollama is running on the host.",
    LOST: "Your PC closed the connection. Check that Ollama is running on the host.",
    BAD_REPLY: "Something answered at this address, but not Ollama. Check PC IP and the port.",
    AI_ERROR: "Ollama on your PC answers with an error.",
}


@dataclass(frozen=True)
class ConnectionTestOutcome:
    """What happened, plus the two tidied inputs the caller logs alongside it."""

    result: dict[str, Any]
    """Exactly what the RPC hands back to the screen. Not changed by the caller."""

    host: str
    """The address as typed, trimmed. For the log line only."""

    timeout_seconds: int
    """The timeout after clamping. For the log line only."""


def _this_decks_ollama_answers() -> bool:
    """The same first question the starter asks before it starts anything."""
    return probe_ollama_http_ok(DEFAULT_BASE, timeout_seconds=2.5)


@dataclass(frozen=True)
class ConnectionTestTools:
    """The five outside things this decision needs, so a test can hand it fakes.

    Defaults are the real ones, so main.py calls this with no tools argument at all.
    """

    probe: Callable[[str, float], dict] = probe_ollama_health
    is_loopback: Callable[[str], bool] = is_loopback_ollama_host
    installed_here: Callable[[], bool] = local_ollama_cli_home_ready
    start_it: Callable[[Callable[[str], None]], bool] = recover_loopback_ollama_listening
    normalize: Callable[[str], tuple[str, Any, str]] = normalize_ollama_base
    already_running: Callable[[], bool] = _this_decks_ollama_answers


def clamp_timeout_seconds(timeout_seconds: Any) -> int:
    """One definition of the timeout rule, so the log line and the wait agree."""
    return max(
        MIN_TIMEOUT_SECONDS,
        min(MAX_TIMEOUT_SECONDS, int(timeout_seconds or DEFAULT_TIMEOUT_SECONDS)),
    )


def summarize_for_log(result: dict[str, Any]) -> dict[str, Any]:
    """The short version of the outcome that goes in the app log."""
    reachable = bool(result.get("reachable"))
    fields: dict[str, Any] = {
        "reachable": reachable,
        "recovery_attempted": bool(result.get("recovery_attempted")),
    }
    if reachable:
        fields["version"] = str(result.get("version", "unknown"))
        fields["model_count"] = len(result.get("models") or [])
    else:
        fields["error"] = str(result.get("error") or "")[:160]
    return fields


def _not_installed(extra: Optional[dict[str, Any]] = None) -> dict[str, Any]:
    # `not_installed` lets the AI models box tell "no Ollama here" (offer to install) from "it did not answer".
    out: dict[str, Any] = {"reachable": False, "error": NOT_INSTALLED_ERROR, "not_installed": True}
    if extra:
        out.update(extra)
    return out


def _failed(error: BaseException, base: str, on_deck: bool, words: str = "", **more: Any) -> dict[str, Any]:
    """A check that failed: ``error`` the plain words, ``real_error`` the small line under them, ``failure`` how."""
    how = how_it_failed(error)
    small: Any = error
    if isinstance(error, urllib.error.HTTPError):
        small = http_error_words(error.code, read_error_body(error))
    plain = words or (DECK_WORDS if on_deck else PC_WORDS).get(how) or what_happened(OWN_ERROR, on_deck)
    small_line = real_error(small, "" if on_deck else address_of(base))
    return {"reachable": False, "error": plain, "real_error": small_line, "failure": how, **more}


async def run_ollama_connection_test(
    pc_ip: str = "",
    timeout_seconds: int = 10,
    tools: Optional[ConnectionTestTools] = None,
) -> ConnectionTestOutcome:
    """Ping Ollama's version and model list to see whether it answers.

    On this Deck only, a failed first ping is followed by one retry, after starting Ollama
    if it is not already running. Reaching a machine on the network is never retried --
    there is nothing here that could start it.
    """
    tools = tools or ConnectionTestTools()
    started_at = time.time()
    safe_timeout_seconds = clamp_timeout_seconds(timeout_seconds)
    raw = (pc_ip or "").strip()

    def outcome(result: dict[str, Any]) -> ConnectionTestOutcome:
        return ConnectionTestOutcome(
            result=result, host=raw, timeout_seconds=safe_timeout_seconds
        )

    if not raw:
        return outcome({"reachable": False, "error": NO_IP_ERROR})
    if is_https_ollama_address(raw):
        return outcome({"reachable": False, "error": HTTPS_NOT_SUPPORTED_MESSAGE})

    host, _port, base = tools.normalize(raw)
    loopback = tools.is_loopback(host)
    deadline = started_at + safe_timeout_seconds

    def probe_once() -> dict:
        return tools.probe(base, deadline)

    recovery_attempted = False
    recovery_succeeded_before_retry: Optional[bool] = None
    tested: Optional[dict[str, Any]] = None

    try:
        tested = await asyncio.wait_for(
            asyncio.to_thread(probe_once),
            timeout=float(safe_timeout_seconds) + PROBE_GRACE_SECONDS,
        )
    except Exception as first:
        if not loopback:
            logger.exception("test_ollama_connection failed (non-loopback)")
            return outcome(_failed(first, base, False))

        if not tools.installed_here():
            return outcome(_not_installed())

        # With Ollama already up on this Deck there is nothing to start, and the screen must not
        # say it was: it is this address (a wrong port, say) that does not answer.
        recovery_attempted = not await asyncio.to_thread(tools.already_running)

        def recover_log(line: str) -> None:
            try:
                logger.info(line)
            except Exception:
                pass

        if recovery_attempted:
            try:
                recovered = await asyncio.wait_for(
                    asyncio.to_thread(lambda: tools.start_it(recover_log)),
                    timeout=float(safe_timeout_seconds) + RECOVERY_GRACE_SECONDS,
                )
            except Exception:
                logger.exception("recover_loopback_ollama_listening raised")
                recovered = False

            recovery_succeeded_before_retry = bool(recovered)

            if not recovered:
                logger.warning("test_ollama_connection: the AI could not be started: %s: %s", type(first).__name__, first)
                return outcome(_failed(
                    first, base, True, "" if how_it_failed(first) == AI_ERROR else COULD_NOT_START_ERROR,
                    recovery_attempted=True, recovery_succeeded_before_retry=False,
                ))

        try:
            tested = await asyncio.wait_for(
                asyncio.to_thread(probe_once),
                timeout=float(safe_timeout_seconds) + PROBE_GRACE_SECONDS,
            )
        except Exception as second:
            logger.exception("test_ollama_connection failed on the second try (loopback)")
            started = {"recovery_attempted": True, "recovery_succeeded_before_retry": True} if recovery_attempted else {}
            return outcome(_failed(second, base, True, **started))

    version = str(tested.get("version", "unknown"))
    models = list(tested.get("models", []))
    model_sizes = dict(tested.get("model_sizes") or {})
    ps_loaded = list(tested.get("ps_loaded", []))

    if loopback and not tools.installed_here():
        return outcome(
            _not_installed(
                {
                    "recovery_attempted": recovery_attempted,
                    "recovery_succeeded_before_retry": recovery_succeeded_before_retry,
                }
            )
        )

    reachable: dict[str, Any] = {
        "reachable": True,
        "version": version,
        "models": models,
        "model_sizes": model_sizes,
        "ps_loaded": ps_loaded,
    }
    if recovery_attempted:
        reachable["recovery_attempted"] = True
        reachable["recovery_succeeded_before_retry"] = recovery_succeeded_before_retry
    return outcome(reachable)
