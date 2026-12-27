"""Title: One plain sentence for why a model download failed

Purpose: When the download of the models a person picked fails, `ollama pull` leaves a long raw line (see
ollama_pull_failure_text.py). The screen says "Could not download <name>" and needs one sentence a person can act on under
it: no connection, no room left on the Deck, a name that is not in the library, key files missing, or (when nothing more
is known) that the download did not finish. This reads the failure text the run wrote and picks that sentence.

Used for: run_local_setup (local_ollama_setup_service.py), which stores the sentence in the run's status as `error_plain`
for a plain pull; the screen reads it in src/features/ai-connection/pullRunWords.ts.

Solves: A failed download would show the raw command line and its last output, and a lost connection would read like any other
failure. The raw text stays in the status's `error` and in the plugin's log.

Also says which of a cancelled run's names are installed after all (`still_installed`): a model that was there before, or
that finished just as Cancel landed, must not be reported as "not kept".

Does not: Run anything or read any file itself (the readers are handed in). Errors from before the download starts (Ollama not found, its server not running,
a Cancel) are not download failures: they get no sentence here and keep their own words. Those that bonsAI finds
itself (the AI did not install, is not there, did not start, its keys were not made, it installed but cannot be found) are
written here.
"""

from __future__ import annotations

import asyncio
import re
from typing import Any, Callable, Optional

from backend.core.constants import DEFAULT_OLLAMA_PORT
from backend.core.failure_words import pair, real_error

NO_CONNECTION = "No connection to the download site. Try again."
NO_ROOM = "There is not enough room on the Deck for this model. Free some space and try again."
NOT_IN_LIBRARY = "That name is not in the Ollama library. Check the spelling and try again."
# No button named: with the program there, the AI tab's button reads "Update the AI" or "Repair the AI".
KEYS_MISSING = "The AI on this Deck could not finish setting up. Restart the Deck and try again."
DID_NOT_FINISH = "The download did not finish. Try again."

# The two ends of a run before any download: plain words, then the real error (the screen draws them apart).
AI_DID_NOT_START = pair(
    "The AI on this Deck did not start. Restart the Deck and try again.",
    "ollama serve did not answer, and ollama pull needs it.",
)
KEYS_NOT_MADE = pair(KEYS_MISSING, "Its key file id_ed25519 was not made.")
INSTALLED_NOT_FOUND = pair(
    "The AI was installed but could not be found. Restart the Deck and try again.",
    "The installer finished, but the ollama program was not found on PATH.",
)

# Two more ends before a download: the install itself failed, or a download was asked for with no AI on the Deck.
INSTALL_FAILED = "The AI could not be installed on this Deck. Check the internet connection, then try again."
NOT_INSTALLED = pair(
    "The AI is not installed on this Deck. Press Install Ollama on the AI tab, then try again.",
    "The ollama program was not found.",
)


def install_failed(said: str) -> str:
    """In: all the installer wrote, or why it stopped. Out: the plain words and its last line, with no home folder."""
    lines = [line for line in str(said or "").splitlines() if line.strip()]
    last = re.sub(r"/home/[^/\s'\":]+", "~", lines[-1]) if lines else "The installer gave no reason."
    return pair(INSTALL_FAILED, real_error(last))


_MARK = "Last output:"
_NO_ROOM_WORDS = ("no space left on device", "not enough space", "disk quota exceeded")
_NO_CONNECTION_WORDS = (
    "no route to host",
    "no such host",
    "connection refused",
    "connection reset",
    "network is unreachable",
    "i/o timeout",
    "tls handshake timeout",
    "dial tcp",
    "context deadline exceeded",
)
_OWN_HOSTS = ("127.0.0.1", "localhost", "[::1]")


def _own_server_words() -> tuple[str, ...]:
    """The Deck's own AI program by address and port ("127.0.0.1:11434"): a stop of it mid download is not the network.
    The bare address is not enough: a name-lookup time-out prints "127.0.0.1" too, and that is a lost connection."""
    return tuple(f"{h}:{DEFAULT_OLLAMA_PORT}" for h in _OWN_HOSTS)


def plain_pull_failure(message: str) -> str:
    """In: the error a failed run wrote. Out: the plain sentence, or "" when this is not a failed download."""
    text = message or ""
    if "ollama pull " not in text or " failed with exit code " not in text:
        return ""
    low = text.casefold()
    tail = low.split(_MARK.casefold(), 1)[1] if _MARK.casefold() in low else ""
    if any(w in tail for w in _NO_ROOM_WORDS):
        return NO_ROOM
    if "is not on the ollama library" in low or ("manifest" in low and "not exist" in low):
        return NOT_IN_LIBRARY
    if "missing keys" in low or ("id_ed25519" in low and "no such file" in low):
        return KEYS_MISSING
    if any(w in tail for w in _own_server_words()):
        return DID_NOT_FINISH
    if "max retries exceeded" in tail or any(w in tail for w in _NO_CONNECTION_WORDS):
        return NO_CONNECTION
    return DID_NOT_FINISH


def _base(tag: str) -> str:
    """"nomic-embed-text:latest" and "nomic-embed-text" are the same model."""
    return tag[: -len(":latest")] if tag.endswith(":latest") else tag


def still_installed(tags: list[str], read_installed: Callable[[], list[str]], read_failed: Callable[[], bool]) -> Optional[list[str]]:
    """In: the names a run was asked for, a reader of the installed names and a check whether that read got no
    answer. Out: the asked names that are installed now, or None when Ollama gave no answer (then nothing is claimed).
    Call it on one thread: the "no answer" note is kept per thread (ollama_tags_read_state.py)."""
    have = {_base(t) for t in read_installed()}
    if read_failed():
        return None
    return [t for t in tags if _base(t) in have]


async def note_plain_pull_end(
    state: dict[str, Any], message: str, cancelled: bool, read_installed: Callable[[], list[str]], read_failed: Callable[[], bool]
) -> None:
    """Write a plain pull's end into the run's status before it says "failed" or "cancelled": `error_plain` for a failure
    (the raw text stays in "error"), `still_installed` for a Cancel (left out when Ollama gave no answer)."""
    if not cancelled:
        if plain := plain_pull_failure(message):
            state["error_plain"] = plain
        return
    kept = await asyncio.to_thread(still_installed, list(state.get("pull_tags") or []), read_installed, read_failed)
    if kept is not None:
        state["still_installed"] = kept
