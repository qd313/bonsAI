"""Title: One word, two spellings

Purpose: Say what the American spelling of a British word is ("armour" is "armor", "grey" is "gray").
Used for: the search, which looks for both (knowledge_base_game_match.py), and the "No close match" line,
which must count them as one word too (kb_not_in_notes_notice.py).
Solves: the two had their own idea of a word, so the line could stand over a note the search had found.
Does not: rewrite anything. It only names the other spelling; the word typed always stays.
"""

from __future__ import annotations

# Every card in the corpus is written in US English and FTS5's porter stemmer normalises word
# endings, not spelling variants, so `armour` matched nothing while `armor` found the card
# sitting right there (measured on corpus 2026.08.16).
#
# The query is **widened, never rewritten**: both spellings go in, and _fts_match_query ORs its
# tokens, so a British question reaches a US-spelled card and a card that ever gets written in
# British English still reaches its own question. Substituting one for the other would just move
# the blind spot.
#
# Suffix rules rather than a word list, because the failure is systematic. Word list only where
# a rule would misfire.
_SPELLING_SUFFIX_RULES = (
    ("our", "or"),      # armour, colour, behaviour, favourite, honour, rumour, neighbour
    ("ours", "ors"),
    ("oured", "ored"),
    ("ouring", "oring"),
    ("ise", "ize"),     # customise, optimise, organise, realise, recognise
    ("ised", "ized"),
    ("ising", "izing"),
    ("isation", "ization"),
    ("yse", "yze"),     # analyse, paralyse
    ("ysed", "yzed"),
    ("tre", "ter"),     # centre, metre, theatre, fibre
    ("tres", "ters"),
    ("ence", "ense"),   # defence, offence, licence
    ("ences", "enses"),
    ("logue", "log"),   # dialogue, catalogue
)

_SPELLING_WORDS = {
    "grey": "gray",
    "greyed": "grayed",
    "aluminium": "aluminum",
    "tyre": "tire",
    "tyres": "tires",
    "sulphur": "sulfur",
    "kerb": "curb",
    "plough": "plow",
    "draught": "draft",
    "mould": "mold",
    "moulded": "molded",
    "storey": "story",
    "aeroplane": "airplane",
    "programme": "program",
    "cheque": "check",
    "gaol": "jail",
    "manoeuvre": "maneuver",
    "manoeuvres": "maneuvers",
}

# Rules that would fire on ordinary words. "our" -> "or" must not turn *our* into *or*, and the
# -ence rule must not touch words whose US spelling is also -ence.
_SPELLING_EXEMPT = frozenset(
    {
        "our", "ours", "four", "fours", "hour", "hours", "flour", "flours", "pour", "pours",
        "tour", "tours", "sour", "your", "yours", "detour", "detours", "devour", "labour",
        "rise", "raise", "wise", "else", "sentence", "sentences", "science", "sciences",
        "silence", "silences", "presence", "essence", "absence", "evidence", "sequence",
        "sequences", "influence", "audience", "experience", "experiences", "difference",
        "differences", "reference", "references", "preference", "preferences", "confidence",
        "patience", "violence", "existence", "occurrence", "interference", "convenience",
        "centre",  # handled by the rule; listed nowhere else so the rule owns it
    }
) - {"centre"}


def us_spelling_variant(token: str) -> str:
    """The US spelling of one British token, or "" when there is nothing to add."""
    low = token.lower()
    if low in _SPELLING_EXEMPT:
        return ""
    mapped = _SPELLING_WORDS.get(low)
    if mapped:
        return mapped
    for british, american in _SPELLING_SUFFIX_RULES:
        if len(low) > len(british) + 1 and low.endswith(british):
            return low[: -len(british)] + american
    return ""
