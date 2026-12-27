"""Title: Reading a name the way a person sees it

Purpose: Find a protected name in a text as it looks on screen, however it was typed: with marks for bold, italics,
struck out, code or links in or around it, with any kind of apostrophe or space, over a line break inside a
paragraph, or with a hyphen or an underscore between its words.

Used for: protected_name_matching.py (the covers of the answer and the thinking) and strategy_spoiler_policy.py (the
choice buttons and the step list). The screen has the same reading in src/features/spoilers/readNamesAsSeen.ts, and
both run the cases in tests/contracts/protected-name-spellings.json.

Solves: A name was only covered when it stood in the answer letter for letter as in the notes. "The Soul **Master**"
reads as Soul Master and stood in plain view.

Does not: Change any text: it only says where a name stands. Does not decide which names are protected, or whether
the person typed one (strategy_spoiler_policy.name_appears_in_text, which stays letter for letter on purpose: reading
more spellings there would take names off the protected list).

How it works:
 1. ``_blocks()`` cuts the text where a person sees one thing end and the next begin: an empty line, a list line, a
    heading, a table row, a rule, the start of a quote. A plain line break runs on.
 2. ``_read()`` turns one block into small letters as they look on screen, and notes where each letter came from.
 3. The name is read the same way, cut into its words, and looked for as whole words.

Gotchas: in a web address, and in a file name inside code marks, a hyphen or underscore does not stand for a space.
Change this file and its twin on the screen together.
"""

from __future__ import annotations

import html
import re
from functools import lru_cache
from typing import Optional, Sequence

# Spelled out, not \s: the screen's \s takes a slightly different set.
_SPACE = r"\t\n\x0b\x0c\r\x1c-\x1f \x85\xa0\u1680\u2000-\u200a\u2028\u2029\u202f\u205f\u3000"
_UNSEEN = r"\xad\u034f\u180e\u200b-\u200f\u2060-\u2064\ufeff"
_APOSTROPHE = r"\u2018\u2019\u201b\u02bc\u02bb\u02b9\u2032\xb4\uff07"
_DASH = r"\u2010-\u2013\u2212\ufe63\uff0d"

# Everything in a block that is not read as it is written. The order counts where two could start at one place.
# What can stand in a link's brackets. With a plain space in the address it is no link, and a person reads the words.
_ADDRESS_PART = r"(?:[^(){space}]|\([^(){space}]*\))*"
_MARKUP = (
    r"(?P<tail>\]\([ \t]*(?:<[^<>\n]*>|" + _ADDRESS_PART + r")(?:[ \t]+(?:\"[^\"\n]*\"|'[^'\n]*')[ \t]*)?\)"
    r"|\]\[[^\]\n]*\]"  # where a link goes
    # The same, still being typed:
    r"|\]\([ \t]*(?:<[^<>\n]*|" + _ADDRESS_PART + r"(?:\([^(){space}]*)?)(?:[ \t]+(?:(?:\"[^\"\n]*\"?|'[^'\n]*'?)[ \t]*)?)?\Z"
    r"|\]\[[^\]\n]*\Z)"
    r"|(?P<address>(?:https?://|www\.)[^{space}<>()\[\]`*]+{site})"
    r"|(?P<code>(?<!`)`(?!`)[^`\n]+`(?!`))"
    r"|(?P<entity>&(?:nbsp|ensp|emsp|thinsp|apos|rsquo|lsquo|shy|zwnj|zwj|hyphen|dash|ndash|lowbar|amp"
    r"|#[0-9]{{1,7}}|#[xX][0-9a-fA-F]{{1,6}});)"
    r"|(?P<gone>&(?:#[xX]?[0-9A-Fa-f]{{0,7}}|[a-z]{{0,6}})\Z|\\(?=[!-/:-@\[-`{{-~\r\n]|\Z)|!(?=\[)|[*~`\[\]{unseen}]+)"
    r"|(?P<under>_+)"
    r"|(?P<apostrophe>[{apostrophe}])"
    r"|(?P<dash>[{dash}])"
    # One plain space between two words is read as written, so it is left to the stretches copied whole.
    r"|(?P<space>(?! (?![>{space}]))(?:(?:\A|(?<=\n))[ \t]{{0,3}}>|[{space}])+)"
)
_PARTS = {"unseen": _UNSEEN, "apostrophe": _APOSTROPHE, "dash": _DASH, "space": _SPACE}
# The letters any of those can start with: looked at first, the search is three times as quick.
_MARKUP_RE = re.compile(
    "(?=[\\]hw`&\\\\!*~\\[_>" + _SPACE + _UNSEEN + _APOSTROPHE + _DASH + "])(?:" + _MARKUP.format(site="", **_PARTS) + ")"
)
# A site written without "http" can start with any letter, so only a block that holds one pays for looking.
_SITE_END = r"\.(?:com|org|net|io|gg|dev|wiki)(?![A-Za-z0-9])"
_HAS_SITE_RE = re.compile(_SITE_END)
_MARKUP_WITH_SITES_RE = re.compile(
    _MARKUP.format(
        site=r"|(?<![A-Za-z0-9-])[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*" + _SITE_END + r"(?:/[^" + _SPACE + r"<>()\[\]`*]*)?",
        **_PARTS,
    )
)
_AS_SPACE_RE = re.compile("[" + _SPACE + "]")
_AS_UNSEEN_RE = re.compile("[" + _UNSEEN + "]")
_AS_APOSTROPHE_RE = re.compile("[" + _APOSTROPHE + "]")
_AS_DASH_RE = re.compile("[" + _DASH + "]")

_LINE_RE = re.compile(r"[^\n]*\n|[^\n]+\Z")
_QUOTE_RE = re.compile(r"[ \t]{0,3}(?:>[ \t]{0,3})+")
# A line that is a block by itself: a heading, a table row, a fence's own line, a rule or an underline.
_ALONE_RE = re.compile(
    r"[ \t]*(?:#{1,6}(?=[ \t\r\n]|\Z)|\||`{3,}(?![^\n]*`)|~{3}|(?:(?:[-*_][ \t]*){3,}|=+[ \t]*|-+[ \t]*)\r?\n)"
)
_ITEM_RE = re.compile(r"[ \t]*(?:[-+*]|[0-9]{1,9}[.)])[ \t]")

# What may stand between two words of a name: one space, or hyphens or underscores with at most one space after.
_BETWEEN = r"(?:[-_]+ ?| )"
_WORD_START_RE = re.compile(r"\b\w")
_MARKS_RE = re.compile(r"[*~`\[\]\\]*")


def _file_name(code: str) -> bool:
    """True when the words inside code marks are a file name or a path, not words with a mark around them."""
    if _AS_SPACE_RE.search(code):
        return False
    return bool(re.search(r"[/\\]|\.[A-Za-z0-9]{1,5}$", code)) or (code == code.lower() and bool(re.search("[-_]", code)))


@lru_cache(maxsize=64)  # small on purpose: one long paragraph, read again with every piece, would pile up
def _read(block: str) -> tuple[str, tuple[int, ...]]:
    """``block`` as it reads, in small letters, and for each of those letters its place in ``block``."""
    letters: list[str] = []
    places: list[int] = []

    def put(found: str, place: int) -> None:
        if not (found == " " and letters and letters[-1] == " "):
            letters.append(found)
            places.append(place)

    def plain(start: int, end: int) -> None:  # the only white space in here is single spaces between words
        if block[start : start + 1] == " " and start < end and letters and letters[-1] == " ":
            start += 1  # a mark was taken out between two spaces
        found = block[start:end]
        low = found.lower()
        if len(low) != len(found):  # a few letters grow when made small
            low = "".join(letter.lower()[:1] for letter in found)
        letters.extend(low)
        places.extend(range(start, end))

    def literal(start: int, end: int) -> None:
        for offset, letter in enumerate(block[start:end]):
            put("\x00" if letter in "-_" else letter.lower()[:1], start + offset)

    done = 0
    for found in (_MARKUP_WITH_SITES_RE if _HAS_SITE_RE.search(block) else _MARKUP_RE).finditer(block):
        start, end = found.span()
        plain(done, start)
        done = end
        kind = found.lastgroup
        if kind == "space":
            put(" ", start)
        elif kind == "apostrophe":
            put("'", start)
        elif kind == "dash":
            put("-", start)
        elif kind == "under":  # between two letters it is seen; at a word's edge it is a mark
            after = _MARKS_RE.match(block, end).end()
            if letters and letters[-1].isalnum() and block[after : after + 1].isalnum():
                put("_", start)
        elif kind == "address":
            literal(start, end)
        elif kind == "code":
            if _file_name(block[start + 1 : end - 1]):
                literal(start + 1, end - 1)
            else:
                inner, inner_places = _read(block[start + 1 : end - 1])
                for letter, place in zip(inner, inner_places):
                    put(letter, start + 1 + place)
        elif kind == "entity":
            letter = html.unescape(found.group())[:1]
            if _AS_SPACE_RE.match(letter):
                put(" ", start)
            elif letter and not _AS_UNSEEN_RE.match(letter):
                put("'" if _AS_APOSTROPHE_RE.match(letter) else "-" if _AS_DASH_RE.match(letter) else letter.lower()[:1], start)
    plain(done, len(block))
    return "".join(letters), tuple(places)


@lru_cache(maxsize=4)
def _blocks(text: str) -> tuple[tuple[int, int, bool], ...]:
    """``(start, end, ended)`` for each run of lines a person reads as one, in order. ``ended``: nothing typed
    after it can still belong to it."""
    found: list[list] = []  # start, end, ended, in a quote
    running = False
    start = 0
    for line in _LINE_RE.findall(text):
        end = start + len(line)
        quote = _QUOTE_RE.match(line)
        rest = line[quote.end() :] if quote else line
        whole = line.endswith("\n")
        if not rest.strip(" \t\r\n"):
            if whole and found:  # an empty line ends a paragraph; spaces still being typed do not
                found[-1][2] = True
                running = False
        elif _ALONE_RE.match(rest):
            found.append([start, end, whole, bool(quote)])
            running = False
        elif not running or _ITEM_RE.match(rest) or (quote and not found[-1][3]):
            found.append([start, end, False, bool(quote)])
            running = True
        else:
            found[-1][1] = end
        start = end
    return tuple((first, last, ended) for first, last, ended, _quoted in found)


@lru_cache(maxsize=512)
def _name_words(name: str) -> tuple[str, ...]:
    # The space after it: the rules for something still being typed at the end of a text are not for a name.
    return tuple(word for word in re.split("[-_ ]+", _read(name.strip() + " ")[0]) if word)


@lru_cache(maxsize=512)
def _name_pattern(name: str, lead: str, tail: str) -> "Optional[tuple[str, re.Pattern[str]]]":
    """The pattern for ``name``, with its first word: a text without that word need not be searched."""
    words = _name_words(name)
    if not words:
        return None
    body = _BETWEEN.join(map(re.escape, words))
    return words[0], re.compile(rf"(?<![a-z0-9]){lead}{body}s?{tail}(?![a-z0-9])")


@lru_cache(maxsize=512)  # a paragraph already written is asked about again with every piece that arrives
def _found_in(block: str, patterns: "tuple[tuple[str, re.Pattern[str]], ...]") -> tuple[tuple[int, int, str], ...]:
    read, places = _read(block)
    return tuple(
        (places[match.start()], places[match.end() - 1] + 1, (match.group(1) or "") if pattern.groups else "")
        for word, pattern in patterns
        if word in read
        for match in pattern.finditer(read)
    )


def forget_read_text() -> None:
    """Drop every stored reading of an answer's text."""
    _read.cache_clear()
    _blocks.cache_clear()
    _found_in.cache_clear()


def mentions_as_read(text: str, names: Sequence[str], lead: str = "", tail: str = "") -> list[tuple[int, int, str]]:
    """Where ``text`` names one of ``names`` to a person reading it: ``(start, end, lead word)``, in ``text``'s own
    places. ``lead`` and ``tail`` are pattern pieces around the name; the first group of ``lead`` is handed back."""
    patterns = tuple(pattern for pattern in (_name_pattern(name, lead, tail) for name in names) if pattern)
    if not patterns:
        return []
    return [
        (start + first, start + last, word)
        for start, end, _ended in _blocks(text)
        for first, last, word in _found_in(text[start:end], patterns)
    ]


def reads_as_name(text: str, name: str) -> bool:
    """True when a person reading ``text`` would read ``name`` in it."""
    return bool(mentions_as_read(text, [name]))


def growing_from(text: str, names: Sequence[str]) -> Optional[int]:
    """For a ``text`` still being written: the place from which its last words could turn into a protected name."""
    blocks = _blocks(text)
    wanted = [" ".join(words) for words in map(_name_words, names) if words]
    if not wanted or not blocks or blocks[-1][2]:
        return None
    start, end, _ended = blocks[-1]
    read, places = _read(text[start:end])
    read = read.rstrip(" ")
    # A longer tail than twice the longest name cannot be the start of one.
    for word in _WORD_START_RE.finditer(read, max(0, len(read) - 2 * max(map(len, wanted)))):
        tail = re.sub(_BETWEEN, " ", read[word.start() :])
        if any(len(tail) < len(name) and name.startswith(tail) for name in wanted):
            return start + places[word.start()]
    return None
