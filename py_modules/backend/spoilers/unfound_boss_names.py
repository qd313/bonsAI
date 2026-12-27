"""Title: A boss name that no note of this question brought

Purpose: The game's other bosses are covered too, not only those of the notes found (knowledge/
boss_names_of_game.py). Covering by a name also tidies the AI's own cover marks, which a turn with no found boss
never did. This keeps the rule: a change may shut a cover too early, it never opens one.

Used for: spoilers/strategy_spoiler_policy.py marks such a name, and answer/response_verify.py
(cover_named_spoilers) hands an answer that has marked names to here, while it is written and when finished.

Solves: An answer with a cover closed in the middle of a line keeps everything after it hidden on a turn with no
names. Merely knowing the other bosses' names showed those words, also when no boss was written.

Does not: Decide which names are protected, or cover a sentence itself (response_verify.py does). Change
anything on a turn whose names all come from the found notes.

How it works: the answer is covered twice, without and with these names. When they cover nothing, the answer is
the one without them, letter for letter. When covering with them would let a word be read that was hidden
without them, the whole answer goes under one cover.
"""

from __future__ import annotations

import re
from collections import Counter
from typing import Callable, Iterable, Sequence

# A name no answer holds: covering by it alone shows what only counting names does to an answer.
_NOBODY = "\x00nobody\x00"
_WORD_RE = re.compile(r"[^\W_]+")
_MARK_WORDS = frozenset({"bonsai", "spoiler", "spoilers"})
# Every run of marks that opens or closes a block, a cover's name on it included.
_BLOCK_MARK_RE = re.compile(r"(?:`{3,}|~{3,})(?:[ \t]*bonsai[-_]spoiler[\w-]*:?)?", re.IGNORECASE)


class UnfoundBossName(str):
    """A protected name this turn has from the library's list of the game's bosses, and from no found note."""


def names_with_unfound(
    question: str,
    noted: Sequence[str],
    library: Iterable[str],
    protect: Callable[[str, Iterable[str]], list[str]],
) -> list[str]:
    """``protect`` of the found notes' titles, then, marked, what the library's titles add to it."""
    found = protect(question, noted)
    every = protect(question, [*noted, *library])
    return [*found, *(UnfoundBossName(name) for name in every if name not in found)]


def _readable_words(segments: Iterable[tuple[str, str]], is_cover: Callable[[str], bool]) -> Counter:
    """How often each word can be read: everything outside the covers, the mark's own name left out."""
    seen: Counter = Counter()
    for kind, chunk in segments:
        if kind != "fence" or not is_cover(chunk):
            seen.update(w for w in _WORD_RE.findall(chunk.lower()) if w not in _MARK_WORDS)
    return seen


def _one_cover(text: str, done: bool) -> str:
    """The whole answer under one cover, its own marks taken out so that none can end it early."""
    body = _BLOCK_MARK_RE.sub("", text).strip("\n")
    return f"```bonsai-spoiler\n{body.rstrip()}\n```" if done else f"```bonsai-spoiler\n{body}"


def cover_opening_nothing(
    text: str,
    names: Sequence[str],
    cover: Callable[[str, Sequence[str]], str],
    split: Callable[[str], list[tuple[str, str]]],
    is_cover: Callable[[str], bool],
    done: bool,
) -> str:
    """``cover(text, names)``, unless the unfound names among ``names`` did nothing there (then the answer as it
    is covered without them) or would let a hidden word be read (then the whole answer under one cover)."""
    found = [str(name) for name in names if not isinstance(name, UnfoundBossName)]
    with_all = cover(text, [str(name) for name in names])
    if with_all == cover(text, found or [_NOBODY]):
        return cover(text, found)
    if _readable_words(split(with_all), is_cover) - _readable_words(split(cover(text, found)), is_cover):
        return _one_cover(text, done)
    return with_all
