"""Title: Does a follow-up name a topic of its own?

Purpose: Tell "what about weapons?" (a new topic, whose notes are worth having) from "what about the
second phase?" or "what about its weak spot?" (still about the thing asked before), from the words alone.
Used for: kb_followup_memory.held_back_carries_on only, on the question after "I have no notes on X",
behind that module's HELD_BACK_CARRY_ON switch (off).
Solves: Plan 109's rule held back the notes of every follow-up there that named no note by its title, so
"what about weapons?" after a made-up boss lost its good note 3 times of 3 (plan 111 lane KF2).
Does not: Decide whether a question is a follow-up at all (kb_followup_memory.looks_like_followup, which
Auto's choosing rules also use), look at the notes a search found, or change any search words.

When in doubt it says yes: a word it does not know counts as a topic, so the turn keeps its notes exactly
as with the switch off. A wrong yes costs nothing new; a wrong no would take a good note away.
"""

from __future__ import annotations

import re

from backend.knowledge.kb_not_in_notes_notice import _GENERIC_ADVICE_WORDS, _QUESTION_FILLER_WORDS

# Words that point back at the thing asked before. "that" and "this" do so only on their own: "that
# armor" names armor.
_POINTS_BACK = frozenset(
    "it its it's he him his she her hers they them their boss's".split()
)
_POINTS_BACK_ALONE = frozenset({"that", "this"})

# "weapons against it", "the best weapon to use on him": a topic word, but asked for the sake of the
# thing before. "potions, where do I find them" is the other way round: "them" is the potions.
_AIMED_AT = frozenset({"against", "on", "for", "versus", "vs", "with"})

# Beating something is about the one thing in the air: "how about beating the big guy", "any tips for the
# boss fight". A real boss or enemy named there is found by its note's name before this file is asked.
_ABOUT_THE_FOE = frozenset(
    """
    beat beating defeat defeating kill killing win winning fight fights fighting battle boss
    foe guy dude thing one
    """.split()
)

# Parts and moves of a fight, beside the general words _GENERIC_ADVICE_WORDS already holds (attack,
# health, second, spot and the like), and words that only ask for more help.
_PART_OF_A_FIGHT = frozenset(
    """
    phase phases stage form forms part parts half bit weak weakness weaknesses pattern patterns timing
    moveset hitbox hp bar minion minions add adds arena projectile projectiles enrage enraged rage
    avoid avoiding dodge dodging parry parrying block blocking stun stunning stagger drop drops loot reward rewards
    two three four
    tip tips advice info strategy strategies tactic tactics approach guide walkthrough video trick tricks
    more else then also again please ok okay need best better good any some
    use using work works take takes getting finding doing making
    """.split()
)

# The word before one of these describes it: "the slam attack", "the poison phase".
_TAKES_A_DESCRIBING_WORD = frozenset(
    "attack attacks move moves phase phases stage form forms pattern patterns".split()
)

_START_RE = re.compile(r"^(?:what about|how about|and)\b")


def names_its_own_topic(question: str) -> bool:
    """True when a follow-up names something to ask about that is not a part of the thing before it.

    A question that does not open with "what about", "how about" or "and" is a follow-up only because it
    holds a word like "it" (looks_like_followup), so there that word settles it.
    """
    text = str(question or "").lower().replace("’", "'").strip()
    opens_as_followup = _START_RE.match(text) is not None
    words = re.findall(r"[a-z0-9']+", _START_RE.sub("", text))

    def is_topic(i: int) -> bool:
        word = words[i]
        if len(word) < 2 or word.isdigit() or word in _POINTS_BACK:
            return False
        if word in _QUESTION_FILLER_WORDS or word in _GENERIC_ADVICE_WORDS or word in _PART_OF_A_FIGHT:
            return False
        return not (i + 1 < len(words) and words[i + 1] in _TAKES_A_DESCRIBING_WORD)

    if not _ABOUT_THE_FOE.isdisjoint(words):
        return False
    found = False
    for i, word in enumerate(words):
        alone = word in _POINTS_BACK_ALONE and not (i + 1 < len(words) and is_topic(i + 1))
        if word in _POINTS_BACK or alone:
            if not (found and opens_as_followup) or words[i - 1] in _AIMED_AT:
                return False
        found = found or is_topic(i)
    return found
