"""Title: Finding a protected name in the answer's words

Purpose: Say whether a sentence names a protected thing (a boss or a story person the question did not name), and
whether the words still being typed could be turning into such a name.

Used for: response_verify.py, for the covers of the live and the finished answer and for the model's thinking.

Solves: One place for the question "does this name stand here", so the cover, the hold-back and the thinking agree.

Does not: Decide which names are protected (strategy_spoiler_policy.py), or cut the answer into sentences and put the
covers in (response_verify.py).

How it works: a name is found as a whole word or phrase, with or without one more "s". The growing test tries every
word-started tail of the sentence against the start of each name.
"""

import re
from typing import Sequence

_PROTECTED_NAME_RE_CACHE: dict[str, "re.Pattern[str]"] = {}


def _protected_name_pattern(name: str) -> "re.Pattern[str]":
    pat = _PROTECTED_NAME_RE_CACHE.get(name)
    if pat is None:
        pat = re.compile(rf"(?<![a-z0-9]){re.escape(name.lower())}s?(?![a-z0-9])")
        _PROTECTED_NAME_RE_CACHE[name] = pat
    return pat


def unit_mentions_protected_name(unit: str, names: Sequence[str]) -> bool:
    low = unit.lower()
    return any(_protected_name_pattern(n).search(low) for n in names)


_WORD_START_RE = re.compile(r"\b\w")


def could_be_growing_into_a_protected_name(unit: str, names: Sequence[str]) -> bool:
    """True when the still-being-typed tail of ``unit`` could still turn into a protected name
    once more characters arrive -- "Soul Ma" does not yet match ``unit_mentions_protected_name``
    against "Soul Master", so without this check it would show on screen, uncovered, for exactly
    as long as it takes the rest of the word to arrive.

    Tries every word-boundary-starting suffix of ``unit`` (not just its last single word, so a
    name's *second* word forming -- "Soul Ma" against "Soul Master" -- is caught too) against
    being a prefix of a protected name; a suffix already as long as the full name is skipped,
    since a real match there would already have been caught above.
    """
    low = re.sub(r"\s+", " ", unit.strip().lower())
    if not low:
        return False
    for name in names:
        name_low = re.sub(r"\s+", " ", (name or "").strip().lower())
        if not name_low:
            continue
        for wm in _WORD_START_RE.finditer(low):
            suffix = low[wm.start() :]
            if len(suffix) >= len(name_low):
                continue
            if name_low.startswith(suffix):
                return True
    return False
