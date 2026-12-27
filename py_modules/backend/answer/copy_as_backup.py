"""Title: When "copy" in an answer means keep a backup

Purpose: An answer that says to delete or reset something is safe when it first says to keep a copy.
But "copy the command" or "copy the error message" keeps nothing safe. This finds the places where
"copy" means a backup: what is copied is saves, files, data or a folder, or "it" right after one of
those.
Used for: destructive_advice_guard, which adds a safety line when an answer has no backup step.
Solves: Any "copy the ..." or "copy it" counted, so an answer lost its warning because it said to
copy a command.
Does not: Judge whether the answer says not to bother ("no need to copy it"); the guard does that.

How it works: two readings. A plain noun ("copy your old save folder") must end in one of the
things, and not in a name, path or number of one ("copy the folder's path"). A pronoun ("copy it",
"copy them") or a copy of nothing named ("make a copy first") looks back a few words: the last
thing named there decides, and a command, message or line named last means it is not a backup.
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
_COPY_WORDS = rf"(?:{_COPY_VERB}|(?:mak(?:e|ing)|keep(?:ing)?)\s+(?:a|another)\s+(?:\w+\s+)?copy\s+of)"

# "copy your save folder", "make a copy of the whole prefix", "copy over your saves"
_COPY_OF_A_THING_RE = re.compile(
    rf"\b{_COPY_WORDS}\s+{_IN_FRONT}{_NOUN}"
    rf"(?!(?:[\s'’-]+(?:s\s+)?{_THING})*(?:['’]s)?[\s-]+{_PART_OF_IT}\b)",
    re.IGNORECASE,
)
# "copy it somewhere safe", "copy them first", "make a copy of this"
_COPY_OF_IT_RE = re.compile(
    rf"\b{_COPY_WORDS}\s+"
    r"(?:it|them|(?:this|that|these|those|everything)(?!\s+(?!(?:somewhere|to|off|elsewhere|first|before|over)\b)\w))\b",
    re.IGNORECASE,
)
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


def _means_a_thing(before: str) -> bool:
    """True when the last thing named in ``before`` is a save, a file, data or a folder."""
    named = list(_NAMED_RE.finditer(before[-_LOOK_BACK_CHARS:]))
    return bool(named) and named[-1].group("thing") is not None


def copy_backup_starts(text: str) -> list[int]:
    """Where each "copy" that means a backup begins in ``text``."""
    text = _EMPHASIS_RE.sub(" ", text)  # same length, so the places still match
    found = [m.start() for m in _COPY_OF_A_THING_RE.finditer(text)]
    found += [m.start() for m in _COPY_OF_IT_RE.finditer(text) if _means_a_thing(text[: m.start()])]
    found += [m.start() for m in _COPY_OF_NOTHING_NAMED_RE.finditer(text)]
    return found
