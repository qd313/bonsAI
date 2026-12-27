"""Title: When "copy" in an answer means keep a backup

Purpose: An answer that says to delete or reset something is safe when it first says to keep a copy.
But "copy the command" keeps nothing safe, and neither does "copy the mod files into the game folder".
This finds the places where "copy" means a backup.
Used for: destructive_advice_guard, which adds a safety line when an answer has no backup step.
Solves: Any "copy the ..." or "copy it" counted, so an answer lost its warning because it said to
copy a command.
Does not: Judge whether the answer says not to bother ("no need to copy it"); the guard does that.

How it works: what is copied must be saves, files, data or a folder. A plain noun ("copy your old
save folder") must end in one of those, and not in a name, path or number of one. A pronoun ("copy
it") or a copy of nothing named ("make a copy first") looks back a few words: the last thing named
there decides. "Make a copy" and "keep a copy" then count. A plain "copy" or "copying" is as often a
step that puts new files in, so it also needs "your" or "my", or a word in its sentence that says the
copy is kept out of the way (first, before, somewhere, Documents, SD card ...). It never counts when
it copies into the game's folder or the place being deleted. When unsure it does not count: a
warning too many costs little, a warning too few can cost a save.
"""
from __future__ import annotations

import re

_THING = r"(?:save[\s-]?games?|saves?|files?|data|folders?|director(?:y|ies)|compatdata|prefix(?:es)?|pfx)"
# Words that start something else to copy, so the noun in front of them is not the thing copied.
_NOT_IN_BETWEEN = (
    r"(?:command|commands|message|error|text|code|link|line|path|address|name|id|and|or|then|to|from|into|onto|of|in|"
    r"on|for|with|that|which|so|before|after|if|when|but|than)"
)
# What comes after the noun and turns it into something else: "the save file's name", "the folder path".
_PART_OF_IT = r"(?:paths?|names?|locations?|address(?:es)?|links?|commands?|lines?|strings?|ids?|numbers?|sizes?|lists?)"
_DETERMINER = r"(?:your|the|my|its|their|that|this|these|those|any|all|each|both|every|an?|whole|entire)"
_IN_FRONT = r"(?:(?:all\s+of|the\s+contents\s+of|contents\s+of|everything\s+(?:in|inside))\s+)?"
_WORD = rf"(?:(?!{_NOT_IN_BETWEEN}\b)[\w'’./~\\-]+\s+)"
# After a determiner the noun may sit a few words on; with none it must come at once ("copy save files").
_NOUN = rf"(?:(?:{_DETERMINER}\s+)+{_WORD}{{0,4}}?|{_WORD}?)(?:[^\s]*[/\\])?{_THING}\b"
# "copy", the verb. "The copy also holds one file" tells nobody to copy anything.
_COPY_VERB = r"(?<!\bthe )(?<!\ba )(?<!\bits )(?<!\bthis )(?<!\bthat )copy(?:ing)?(?:\s+(?:over|out))?"
_MAKE_A_COPY = r"(?:mak(?:e|ing)|keep(?:ing)?)\s+(?:a|another)\s+(?:\w+\s+)?copy\s+of"


def _of_a_thing(words: str) -> "re.Pattern[str]":
    """"copy your save folder", "make a copy of the whole prefix", "copy over your saves"."""
    return re.compile(
        rf"\b{words}\s+{_IN_FRONT}{_NOUN}"
        rf"(?!(?:[\s'’-]+(?:s\s+)?{_THING})*(?:['’]s)?[\s-]+{_PART_OF_IT}\b)",
        re.IGNORECASE,
    )


def _of_it(words: str) -> "re.Pattern[str]":
    """"copy it somewhere safe", "copy them first", "make a copy of this"."""
    return re.compile(
        rf"\b{words}\s+"
        r"(?:it|them|(?:this|that|these|those|everything)(?!\s+(?!(?:somewhere|to|off|elsewhere|first|before|over)\b)\w))\b",
        re.IGNORECASE,
    )


_MADE_THING_RE, _MADE_IT_RE = _of_a_thing(_MAKE_A_COPY), _of_it(_MAKE_A_COPY)
_PLAIN_THING_RE, _PLAIN_IT_RE = _of_a_thing(_COPY_VERB), _of_it(_COPY_VERB)
# "make a copy first": nothing named, so it is a copy of what the sentence is about.
_COPY_OF_NOTHING_NAMED_RE = re.compile(
    r"\b(?:mak(?:e|ing)|keep(?:ing)?)\s+(?:a|another)\s+(?:(?:safe|spare|backup|separate|second)\s+)?copy\b(?!\s+of\b)",
    re.IGNORECASE,
)
# The last one of these named in front of "it" is what "it" is.
_NAMED_RE = re.compile(
    rf"\b(?:(?P<thing>{_THING})|(?:command|message|error|text|code|link|line|path|address|log|name|id|number|key|"
    r"option|setting)s?)\b",
    re.IGNORECASE,
)
_LOOK_BACK_CHARS = 160
_EMPHASIS_RE = re.compile(r"[*`]")  # "the entire `compatdata` folder"

# What a plain "copy" needs before it counts.
_OWN_RE = re.compile(r"\b(?:your|my)\b", re.IGNORECASE)
_SENTENCE_END_RE = re.compile(r"(?<=[.!?])\s+|\n+")
_PLACE_WORDS = (
    r"(?:documents|(?:micro\s?)?sd(?:\s?card)?|desktop|usb|(?:external|another|other|separate|second)\s+\w+|"
    r"back-?up|computer|pc|cloud)"
)
# A place out of harm's way. "from your SD card" is where the copy comes from, and "safe to delete" is no place.
_OUT_OF_THE_WAY_RE = re.compile(
    r"\b(?:somewhere|elsewhere|safekeeping|to\s+be\s+safe|keep\s+(?:it|them)\s+safe|"
    r"safe\s+(?:place|folder|location|spot|keeping)|"
    r"another\s+(?:folder|drive|place|location|card|disk|device|computer|pc)|back-?up\s+(?:folder|drive)|"
    rf"(?:to|onto|into|on|in|as|for)\s+(?:(?:the|your|my|a|an)\s+)?(?:{_PLACE_WORDS}))\b",
    re.IGNORECASE,
)
_DELETES = r"(?:delet|remov|wip|eras|nuk|uninstall|reset|reformat|format|clear)\w*"
_DELETES_RE = re.compile(rf"\b(?:{_DELETES}|rid\s+of|rm\s+-rf)\b", re.IGNORECASE)
_THEN_RE = re.compile(r"\b(?:then|next|after\s+that|afterwards?|finally|finish\w*)\b", re.IGNORECASE)
_BEFORE_DELETING_RE = re.compile(rf"\bbefore\s+(?:you\s+)?(?:\w+ly\s+)?{_DELETES}\b", re.IGNORECASE)
_FIRST_RIGHT_IN_FRONT_RE = re.compile(r"\bfirst,?\s+(?:you\s+(?:should\s+)?)?\Z", re.IGNORECASE)
_FIRST_RE = re.compile(r"\bfirst\b", re.IGNORECASE)
# The game's own folder, or the place being deleted: what goes in there is not kept.
_INTO_THE_GAME_RE = re.compile(
    r"\b(?:into|onto|to)\s+(?:(?:the|your|that|this|its|a|an)\s+)?(?:(?:now[\s-]+empty|new|empty|same|old)\s+)?"
    r"(?:it\b|there\b|compatdata\b|(?:(?:proton|wine)\s+)?(?:prefix|pfx)\b|"
    r"(?:[\w'’]+\s+){0,2}?(?:game(?:['’]s)?|install(?:ation)?|mods?|data)\s+(?:folder|director(?:y|ies))\b)",
    re.IGNORECASE,
)
# Says the files are being put in, so "your" alone is not enough: "copy all your mod files across".
_PUTS_IN_RE = re.compile(
    r"\b(?:over|across|back|in)(?=\s*(?:[.,;!?)]|$))|"
    r"\bfrom\s+(?:the|your|that|a)\s+(?:\w+\s+)?(?:zip|archive|download\w*|usb)|"
    r"\bbefore\s+(?:you\s+)?(?:launch|start|play|run)\w*",
    re.IGNORECASE,
)
_SOMEWHERE_RE = re.compile(r"\b(?:into|onto|to)\s+(?:(?:the|your|that|this|its|a|an)\s+|it\b|there\b)", re.I)


def _means_a_thing(before: str) -> bool:
    """True when the last thing named in ``before`` is a save, a file, data or a folder."""
    named = list(_NAMED_RE.finditer(before[-_LOOK_BACK_CHARS:]))
    return bool(named) and named[-1].group("thing") is not None


def _sentence_around(text: str, at: int) -> tuple[str, int]:
    """The sentence that holds ``at``, and where in it ``at`` is."""
    start, end = 0, len(text)
    for gap in _SENTENCE_END_RE.finditer(text):
        if gap.end() <= at:
            start = gap.end()
        elif gap.start() >= at:
            end = gap.start()
            break
    return text[start:end], at - start


def _puts_it_in_place(sentence: str, at: int) -> bool:
    """True when the copy at ``at`` goes into the game's folder or the place being deleted."""
    after = _THEN_RE.split(sentence[at:])[0]
    if _INTO_THE_GAME_RE.search(after):
        return True
    if not re.search(r"\bfrom\b", sentence, re.IGNORECASE):
        return False
    # "from ... into" anywhere else counts only when it is clearly out of harm's way.
    return any(not _OUT_OF_THE_WAY_RE.search(after[m.start():]) for m in _SOMEWHERE_RE.finditer(after))


def _said_to_keep(sentence: str, at: int, their_own: bool) -> bool:
    """True when the sentence shows the copy at ``at`` is kept: "your" or "my" on what is copied, a place
    out of the way, or done in time. After "delete ... then" only the last two readings of place and
    "before you delete" count, because that copy is as often the new files going in."""
    before, after = sentence[:at], sentence[at:]
    if _OUT_OF_THE_WAY_RE.search(sentence) or _BEFORE_DELETING_RE.search(sentence):
        return True
    deletes = _DELETES_RE.search(before)
    if deletes and _THEN_RE.search(before, deletes.end()):
        return False
    if (their_own and not _PUTS_IN_RE.search(after)) or _FIRST_RIGHT_IN_FRONT_RE.search(before):
        return True
    first = _FIRST_RE.search(before)
    if first and not deletes and not _THEN_RE.search(before, first.end()):
        return True
    first = _FIRST_RE.search(after)  # "copy all the files first"
    between = after[: first.start()] if first else ""
    return bool(first) and not _THEN_RE.search(between) and not _DELETES_RE.search(between)


def copy_backup_starts(text: str) -> list[int]:
    """Where each "copy" that means a backup begins in ``text``."""
    text = _EMPHASIS_RE.sub(" ", text)  # same length, so the places still match
    found = [m.start() for m in _MADE_THING_RE.finditer(text)]
    found += [m.start() for m in _MADE_IT_RE.finditer(text) if _means_a_thing(text[: m.start()])]
    plain = [(m.start(), bool(_OWN_RE.search(m.group()))) for m in _PLAIN_THING_RE.finditer(text)]
    plain += [(m.start(), False) for m in _PLAIN_IT_RE.finditer(text) if _means_a_thing(text[: m.start()])]
    for start, their_own in plain:
        sentence, at = _sentence_around(text, start)
        if not _puts_it_in_place(sentence, at) and _said_to_keep(sentence, at, their_own):
            found.append(start)
    found += [m.start() for m in _COPY_OF_NOTHING_NAMED_RE.finditer(text)]
    return found
