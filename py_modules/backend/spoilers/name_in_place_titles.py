"""Title: The names inside a note's title, "Doopliss (Chapter 4 boss)", "Hornet in Greenpath"

Purpose: Many boss notes are called by more than a name: a bracket, a place, two or three bosses at once. The
person and the AI only ever write the name. This file says which titles those are and what the names are.

Used for: strategy_spoiler_policy.py (was the note named, and which words are covered) and kb_attached_notes.py
(what the screen keeps shut). strategy_entity_extraction.py (what the question asks about) takes a short list
of them only.

Solves: "Doopliss is fought in the steeple" stayed in plain view, because only the whole title with its bracket
was looked for, and "how do I beat Doopliss?" did not count as naming him.

Does not: Guess. Most such titles hold no name: "Dragons in Skyrim" must not cover every dragon, nor "Traffic
(Toad's Turnpike)" every word "traffic". Titles are written out one by one, and a new one is decided in
tests/test_name_in_place_titles.py, which fails until it is. A title nobody decided keeps to its whole wording.

How it works: each title holds one or more groups. The names of one group are one boss, the way his game writes him
and the ways people type him: any of them names him. Separate groups are separate bosses, two who fight together too:
naming one leaves the others covered, and the note counts as named only when every group was.
"""

_GROUPS_BY_TITLE: dict[str, tuple[tuple[str, ...], ...]] = {
    # A name and a place or a note about where it is.
    "hornet in greenpath": (("Hornet",),),
    "army dillo in donkey kong 64": (("Army Dillo",),),
    "dogadon in donkey kong 64": (("Dogadon",),),
    "baby bowser in yoshi's story": (("Baby Bowser",),),
    "wizpig in diddy kong racing": (("Wizpig",),),
    "king k. rool's final battle in donkey kong 64": (
        ("King K. Rool", "King K.Rool", "King K Rool", "King Krool", "K. Rool", "K.Rool", "K Rool", "Krool"),
    ),
    "the waterwraith and the submerged castle": (("Waterwraith",),),  # the castle is the place, never the boss
    # A name and a bracket.
    "hunter-chopper (helicopter)": (("Hunter-Chopper", "Hunter Chopper", "HunterChopper"),),
    "bluey (snowflake mountain's boss race)": (("Bluey",),),
    "bubbler (sherbet island's boss race)": (("Bubbler",),),
    "smokey (dragon forest's boss race)": (("Smokey",),),
    "taj's three vehicle races (car, hovercraft, plane)": (("Taj",),),
    "t.t.'s ghosts (time trial)": (("T.T.", "T. T.", "TT"),),
    "bellanoir (raid boss)": (("Bellanoir",),),
    "magnus von grapple (chapter 2 boss)": (("Magnus von Grapple",),),
    "doopliss (chapter 4 boss)": (("Doopliss",),),
    "cortez (chapter 5 boss)": (("Cortez",),),
    "lord crump (third fight)": (("Lord Crump", "Crump"),),
    "smorg (chapter 6 boss)": (("Smorg",),),
    # The rematch is its own surprise: the first Magnus typed by name does not show that there is a second.
    "magnus von grapple 2.0 (chapter 7 boss)": (("Magnus von Grapple 2.0",), ("Magnus von Grapple",)),
    "gloomtail (palace of shadow boss)": (("Gloomtail",),),
    "grodus (palace of shadow boss)": (("Grodus",),),
    "bonetail (pit of 100 trials boss)": (("Bonetail",),),
    # Two who fight together. The one typed by name shows, the other is still a surprise.
    "theseus and asterius": (("Theseus",), ("Asterius",)),
    "zoe and grizzbolt (tower boss)": (("Grizzbolt",), ("Zoe",)),
    "lily and lyleen (tower boss)": (("Lyleen",), ("Lily",)),
    "axel and orserk (tower boss)": (("Orserk",), ("Axel",)),
    "marcus and faleris (tower boss)": (("Faleris",), ("Marcus",)),
    "victor and shadowbeak (tower boss)": (("Shadowbeak",), ("Victor",)),
    # Several bosses in one note: naming one names that one only.
    "king bob-omb and the whomp king": (("King Bob-omb", "King Bob omb", "King Bobomb"), ("Whomp King",)),
    "eyerok, the big bully and the wiggler": (("Eyerok",), ("Big Bully",), ("Wiggler",)),
    "rawk hawk, magnus von grapple and cortez": (("Rawk Hawk",), ("Magnus von Grapple",), ("Cortez",)),
    "empress bulblax and the snagrets": (("Empress Bulblax",), ("Burrowing Snagret", "Snagrets", "Snagret")),
    "beady long legs, man-at-legs and raging long legs": (("Raging Long Legs",), ("Beady Long Legs",), ("Man-at-Legs", "Man at Legs")),
    "bowser: the three fights": (("Bowser",),),
    "game guy and the game guy space": (("Game Guy",),),
    # The ten games of 2026-12-31.
    "margit, the fell omen": (("Margit",),),
    "rennala, queen of the full moon": (("Rennala",),),
    "divine beast dancing lion (shadow of the erdtree)": (("Divine Beast Dancing Lion", "Dancing Lion"),),
    "ceremonial beast (act 1 boss)": (("Ceremonial Beast",),),
    "the kin (act 1 boss)": (("The Kin",),),
    "vantom (act 1 boss)": (("Vantom",),),
    "waterfall giant (act 1 boss)": (("Waterfall Giant",),),
    "soul fysh (act 1 boss)": (("Soul Fysh",),),
    "lagavulin matriarch (act 1 boss)": (("Lagavulin Matriarch", "Lagavulin"),),
    "bygone effigy and byrdonis (overgrowth elites)": (("Bygone Effigy",), ("Byrdonis",)),
    "phrog parasite (act 1 elite)": (("Phrog Parasite",),),
    "skulking colony (act 1 elite)": (("Skulking Colony",),),
    "phantasmal gardener (act 1 elite)": (("Phantasmal Gardener",),),
    "terror eel (act 1 elite)": (("Terror Eel",),),
    "royal griffin (white orchard)": (("Royal Griffin",),),
    "noonwraith (devil by the well)": (("Noonwraith",),),
    "leshen (forest monster)": (("Leshen",),),
    "fiend (third eye monster)": (("Fiend",),),
    "nesufritto and hag": (("Nesufritto",), ("Hag",)),
}


def _key(title: str) -> str:
    return " ".join((title or "").replace("\u2019", "'").lower().split())


def name_groups(title: str) -> tuple[tuple[str, ...], ...]:
    """The groups of names inside ``title``; empty for a title with no name of its own, or one not decided."""
    return _GROUPS_BY_TITLE.get(_key(title), ())


def names_inside(title: str) -> list[str]:
    """Every name inside ``title``, group by group."""
    return [name for group in name_groups(title) for name in group]


# The titles whose name also counts when working out what a question asks about. Only these: that answer is kept
# for the chat's next follow-up question, so one more title here changes what a follow-up searches the notes for.
_ASKED_BY_THEIR_NAME = frozenset(
    {
        "hornet in greenpath",
        "army dillo in donkey kong 64",
        "dogadon in donkey kong 64",
        "baby bowser in yoshi's story",
        "wizpig in diddy kong racing",
    }
)


def names_of_title(title: str) -> list[str]:
    """What a question may name the note by: the title, and the name inside one of the titles above."""
    return [title, *(names_inside(title) if _key(title) in _ASKED_BY_THEIR_NAME else ())]


def place_begins_at(title_words: list[str]) -> int:
    """Which word of a title begins its place, the "in" itself; the number of words when it has none."""
    lowered = [word.lower() for word in title_words]
    return lowered.index("in") if "in" in lowered[1:] else len(lowered)
