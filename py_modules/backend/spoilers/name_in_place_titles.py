"""Title: The name inside a note's title that also says where, "Hornet in Greenpath"

Purpose: A few boss notes are called by a name and a place. The person and the AI only ever write the name. This
file says which titles those are and what the name is, and where the place in a title begins.

Used for: strategy_spoiler_policy.py (was the note named, and which words are covered) and
strategy_entity_extraction.py (what the question names).

Solves: "how do I beat Hornet" did not count as naming the note "Hornet in Greenpath", an answer that wrote "Hornet"
was not covered, because only the whole title was looked for, and "where do I go in Greenpath?" counted as naming her.

Does not: Guess. Most titles with " in " are no name and place: "Dragons in Skyrim" must not cover every dragon. The
titles are written out one by one, and a new one is decided in tests/test_name_in_place_titles.py, which fails until
it is. A title nobody decided keeps to its whole wording, and its place still names nothing.
"""

_NAME_BY_TITLE = {
    "hornet in greenpath": "Hornet",
    "army dillo in donkey kong 64": "Army Dillo",
    "dogadon in donkey kong 64": "Dogadon",
    "baby bowser in yoshi's story": "Baby Bowser",
    "wizpig in diddy kong racing": "Wizpig",
}


def name_without_place(title: str) -> str:
    """``Hornet`` for ``Hornet in Greenpath``; empty for every title that is not a name and a place."""
    return _NAME_BY_TITLE.get(" ".join((title or "").replace("\u2019", "'").lower().split()), "")


def names_of_title(title: str) -> list[str]:
    """The title, and the name inside it when it is a name and a place."""
    short = name_without_place(title)
    return [title, short] if short else [title]


def place_begins_at(title_words: list[str]) -> int:
    """Which word of a title begins its place, the "in" itself; the number of words when it has none."""
    lowered = [word.lower() for word in title_words]
    return lowered.index("in") if "in" in lowered[1:] else len(lowered)
