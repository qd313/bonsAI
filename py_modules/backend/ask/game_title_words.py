"""Title: Taking a game's own name out of a question before its words are read

Purpose: "Baldur's Gate keeps freezing" says nothing about a gate. This takes every title it knows
out of a question, so the trouble rules never read a title's words as things inside a game.
Used for: auto_mode_rules.py and log_question_rule.py call `without_titles()`. The names beside the
well-known ones reach them from their callers, gathered by game_titles_around.py.
Solves: The "Gate" of a title counted as a door, and a broken game was answered as a quick question.
Does not: Read a file, or keep its own list of games. The well-known names are the ones the knowledge
base notice and the spoiler rules already hold. Nothing here changes what is sent to the AI.

How it works: each title is also known in part (without "The", its number or edition words, one
side of a colon, or its first two words). A match becomes the word "game". "In <title>" is dropped
whole, since it only says where, and so is a title said right before "freeze". A title of one word
is left alone after "the" or "my", where it is more likely an ordinary word ("the portal").
"""

from __future__ import annotations

import re
from functools import lru_cache
from typing import Iterable

from backend.knowledge.kb_other_game_named import well_known_titles
from backend.spoilers.spoiler_title_profiles import titles_known_by_name

_WORD = re.compile(r"\w+(?:['’]\w+)*")
_PART_BREAK = re.compile(r":| [-–—] ")
_WHERE = frozenset({"in", "from", "for", "of"})
_POINTING = frozenset({"the", "a", "an", "this", "that", "these", "those", "my", "your", "his", "her", "their", "our"})
# A first pair of words ending or starting in one of these is not a way anybody names a game.
_SMALL = frozenset({"the", "of", "a", "an", "and", "to", "in", "on", "by", "for", "with", "from", "at"})
_EDITION = frozenset({"the", "definitive", "complete", "special", "edition", "enhanced", "legacy", "remastered", "goty"})
_ROMAN = frozenset({"ii", "iii", "iv", "v", "vi", "vii", "viii", "ix", "x", "xi", "xii", "xiv", "xv", "xvi"})


def _plain(word: str) -> str:
    return word.lower().replace("'", "").replace("’", "")


def _is_number(word: str) -> bool:
    return word.isdigit() or word in _ROMAN


@lru_cache(maxsize=1024)  # the library's titles are read again for every new running game
def _spellings(title: str) -> frozenset[tuple[str, ...]]:
    """The ways ``title`` may be typed, as words. One word only when the whole title is one word."""
    whole = [_plain(w) for w in _WORD.findall(title)]
    found: set[tuple[str, ...]] = {tuple(whole)} if whole else set()
    for part in (title, *_PART_BREAK.split(title)):
        words = [_plain(w) for w in _WORD.findall(part)]
        while words and words[-1] in _EDITION:
            words.pop()
        forms = [words, words[1:]] if words[:1] == ["the"] else [words]
        for form in forms:
            if len(form) > 2 and _is_number(form[-1]):
                forms.append(form[:-1])  # the loop reaches it too
            if len(form) > 2 and form[0] not in _SMALL and form[1] not in _SMALL and not _is_number(form[1]):
                forms.append(form[:2])
            if len(form) > 1:
                found.add(tuple(form))
    return frozenset(found)


@lru_cache(maxsize=16)
def _by_first_word(titles: tuple[str, ...]) -> dict[str, list[tuple[str, ...]]]:
    """Every spelling of ``titles`` and of the well-known games, under its first word, longest first."""
    index: dict[str, list[tuple[str, ...]]] = {}
    for spelling in set().union(*map(_spellings, (*titles, *well_known_titles(), *titles_known_by_name()))):
        index.setdefault(spelling[0], []).append(spelling)
    for spellings in index.values():
        spellings.sort(key=len, reverse=True)
    return index


def _match_at(words: list[str], bare: list[str], i: int, index: dict[str, list[tuple[str, ...]]]) -> int:
    """How many words from ``i`` are a title, 0 for none. ``bare``: each word without a "'s", which
    the last word of a title may carry ("Hollow Knight's")."""
    for spelling in index.get(words[i], ()):
        last = i + len(spelling) - 1
        if last < len(words) and tuple(words[i:last]) == spelling[:-1] and spelling[-1] in (words[last], bare[last]):
            if len(spelling) > 1 or not (i and words[i - 1] in _POINTING):
                return len(spelling)
    return 0


def without_titles(question: str, titles: Iterable[str] = ()) -> str:
    """``question`` with every game title it holds taken out. ``titles``: names beside the well-known ones."""
    found = list(_WORD.finditer(question))
    words = [_plain(m.group()) for m in found]
    bare = [_plain(re.sub(r"['’]s$", "", m.group())) for m in found]
    index = _by_first_word(tuple(t for t in titles if t))
    kept, at, i = [], 0, 0
    while i < len(words):
        size = _match_at(words, bare, i, index)
        if not size:
            i += 1
            continue
        start, end = found[i].start(), found[i + size - 1].end()
        where = i and words[i - 1] in _WHERE
        if where:
            start = found[i - 1].start()
        kept += [question[at:start], "" if where or words[i + size : i + size + 1] == ["freeze"] else "game"]
        at, i = end, i + size
    return "".join(kept) + question[at:]
