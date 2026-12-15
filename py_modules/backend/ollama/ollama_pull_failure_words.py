"""Title: One plain sentence for why a model download failed

Purpose: When the download of the models a person picked fails, `ollama pull` leaves a long raw line (see
ollama_pull_failure_text.py). The screen says "Could not download <name>" and needs one sentence a person can act on under
it: no connection, no room left on the Deck, a name that is not in the library, key files missing, or (when nothing more
is known) that the download did not finish. This reads the failure text the run wrote and picks that sentence.

Used for: run_local_setup (local_ollama_setup_service.py), which stores the sentence in the run's status as `error_plain`
for a plain pull; the screen reads it in src/features/ai-connection/pullRunWords.ts.

Solves: A failed download used to show the raw command line and its last output, and a lost connection read like any other
failure. The raw text stays in the status's `error` and in the plugin's log.

Does not: Run anything or read any file. Errors from before the download starts (Ollama not found, its server not running,
a Cancel) are not download failures: they get no sentence here and keep their own words.
"""

from __future__ import annotations

NO_CONNECTION = "No connection to the download site. Try again."
NO_ROOM = "There is not enough room on the Deck for this model. Free some space and try again."
NOT_IN_LIBRARY = "That name is not in the Ollama library. Check the spelling and try again."
KEYS_MISSING = "Ollama's key files are missing. Press Install Ollama on the Ollama tab, then try again."
DID_NOT_FINISH = "The download did not finish. Try again."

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
    "max retries exceeded",
    "context deadline exceeded",
    "unexpected eof",
)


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
    if any(w in tail for w in _NO_CONNECTION_WORDS):
        return NO_CONNECTION
    return DID_NOT_FINISH
