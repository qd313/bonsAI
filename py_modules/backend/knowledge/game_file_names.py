"""Title: Reading a game's name when it came from the game's file

Purpose: A game added to Steam from a file is often named after the file, tags and all
("Doom 64 (Europe) (v1.1)") and sorted by its first real word ("Legend of Zelda, The - ...").
This file takes the tags off and moves the article back, so the name can be compared with a
title as a person would write it.
Used for: knowledge_base_game_match.py (which game is running) and strategy_entity_extraction.py
(the game's own name is not the name of a boss).
Solves: One list of what counts as a tag, so every place that reads a running game's name agrees.
Does not: Decide which name is tried first; every caller tries the name as it stands before this.
"""

from __future__ import annotations

import re

# What a game's file is often tagged with, and Steam then shows as the game's name: region,
# language, revision, version, disc, Virtual Console and the dump marks "[!]", "[a1]", "[b1]",
# "[f1]", "[o1]". Only kinds that never mean a different game. A year, "Remake", "Demo" or
# "Hack" can, so anything not listed here stays in the name and the game goes unmatched: no
# notes is better than another game's notes.
_REGION_OR_LANGUAGE = (
    r"(?:usa|us|u|europe|eu|e|japan|jp|j|world|w|ue|ju|jue|uk|australia|asia|brazil|canada|china"
    r"|france|germany|italy|korea|netherlands|spain|sweden|ntsc-u|ntsc-j|ntsc|pal"
    r"|en|fr|de|es|it|ja|nl|sv|pt|da|no|fi|ko|zh|pl|ru|m\d)"
)
_TAG = (
    rf"{_REGION_OR_LANGUAGE}(?:\s*[,+]\s*{_REGION_OR_LANGUAGE})*"
    r"|rev\s*(?:[a-z]|\d[\d.]*)|(?:v|ver\.?|version)\s*\d[\d.]*|prg\d"
    r"|dis[ck]\s*[\da-d](?:\s*of\s*\d)?|(?:wii )?virtual console"
)
_TRAILING_FILE_TAG = re.compile(rf"\s*(?:\((?:{_TAG})\)|\[(?:{_TAG}|!|[abfo]\d*)\])\s*$", re.IGNORECASE)


# Three plain names that another game shares, and only the region tells the two apart: the US
# "Final Fantasy III" and "II" are later games renumbered, and the Japanese "Super Mario Bros. 2" is not
# the one sold elsewhere. These keep their tag, so a note kept under the plain name never reaches them.
_TAG_MEANS_ANOTHER_GAME = {
    "final fantasy iii": frozenset({"usa", "us", "u"}),
    "final fantasy ii": frozenset({"usa", "us", "u"}),
    "super mario bros. 2": frozenset({"japan", "jp", "j"}),
    "super mario bros 2": frozenset({"japan", "jp", "j"}),
}


def without_file_tags(name: str) -> str:
    """``name`` with the file tags at its end removed, one after another. The three names whose tag
    says which game it is come back as they were given."""
    bare = name
    while True:
        cut = _TRAILING_FILE_TAG.sub("", bare)
        if cut == bare:
            break
        bare = cut
    telling = _TAG_MEANS_ANOTHER_GAME.get(bare.strip().lower())
    if telling and telling.intersection(re.split(r"[^a-z0-9]+", name[len(bare):].lower())):
        return name
    return bare


# "Legend of Zelda, The - Ocarina of Time": the article sits after the first part of the name,
# which ends the name or is followed by the subtitle.
_ARTICLE_AFTER = re.compile(r"^(.+?),\s*(the|an|a)(?=\s*(?:[-:~(\[]|$))", re.IGNORECASE)


def with_article_first(name: str) -> str:
    """``name`` with a moved article back at the front: "Sims 4, The" reads "The Sims 4"."""
    return _ARTICLE_AFTER.sub(r"\2 \1", name)
