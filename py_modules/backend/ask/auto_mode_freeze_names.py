"""Title: A freeze that belongs to an item, an attack or the player

Purpose: Says whether a "freeze" in a question is something inside the game rather than the game
stopping.
Used for: auto_mode_rules.py, whose word-by-word trouble reading both Auto and the log card use.
Solves: "Which demons is it worth saving my freeze grenade for" was read as a crash question.
Does not: Keep a list of grenades, spells or attacks. It reads where the word stands.

How it works: `freeze_is_in_the_game()` knows three shapes. Somebody has it done to them ("the yeti
keeps freezing me"). It names a thing: a word like "my", "does" or "use" stands before it and the name
follows ("does freeze damage stack"). Or the player does it to something ("can I freeze lava"). The
game itself, said right beside the freeze, wins over all three. `freezes_the_game()` is the other way
round: "the freeze ray freezes my game" names the game after the verb.
"""

from __future__ import annotations

_SOMEBODY = frozenset({"me", "us", "him", "her", "them", "you"})
# Words that point at a thing. One of them may stand two back: "a good freeze build".
_POINTING = frozenset({"my", "your", "his", "her", "their", "our", "the", "a", "an", "this", "that", "which", "what"})
# Words that stand right before a thing's name, never before the game stopping.
_BEFORE_A_NAME = _POINTING | frozenset({
    "these", "those", "each", "some", "any", "no", "more", "best", "good", "better", "new", "max", "full",
    "does", "do", "is", "are", "with", "of", "for", "or", "vs", "than",
    "use", "using", "save", "saving", "get", "buy", "throw", "equip", "upgrade", "unlock", "craft", "cast",
})
# What follows the game's own freeze: where and when, how often, what is said of it, and the parts of a
# computer that stop. Anything else after the word is taken for the name of a thing.
_NOT_A_NAME = frozenset("""
    up on in at after before during when whenever while and but then or for from with to of upon as if since mid
    about over around through until till without like bad lots
    again sometimes always often still too so now today once twice alot lot lol pls please btw here there
    a an the my your his their this that every each all i me we you he she they
    is are was does do did has have will would can could should keeps kept happens happen happened occurs occur
    started starts start stops stop common normal known
    issue issues bug bugs problem problems fix fixes glitch glitches crash crashes error errors help patch update
    workaround solution what how why where who which
    frame frames picture image video cutscene cutscenes launcher boot startup launch load logo splash title
    save saves file cursor mouse controls input audio sound
""".split())


# What stops when the game is said after the verb.
_THE_MACHINE = frozenset({"game", "deck", "screen", "system", "steam"})


def freezes_the_game(tokens: list[str], i: int) -> bool:
    """"The mod freezes my game": the game said after the verb, as the thing that stops. Only "freezes"
    and "froze", so "how do I freeze the screen" is not read this way."""
    if tokens[i] not in ("freezes", "froze") or tokens[i + 1 : i + 2] not in (["my"], ["the"], ["this"], ["your"]):
        return False
    after = [w for w in tokens[i + 2 : i + 4] if w not in ("whole", "entire")]
    return bool(after) and after[0] in _THE_MACHINE


def _is_a_name(word: str, gamething: frozenset[str]) -> bool:
    if not word or word in _NOT_A_NAME or word in gamething or word[0].isdigit():
        return False
    return not word.endswith(("ing", "ly", "n't")) and word.replace("'", "") not in ("cant", "wont", "doesnt")


def freeze_is_in_the_game(tokens: list[str], i: int, gamething: frozenset[str]) -> bool:
    """Is word `i` of the question, a freeze word, about something in the game? `gamething` is what the
    caller calls the game itself."""
    word = tokens[i]
    before = tokens[i - 1] if i else ""
    two_back = tokens[i - 2] if i > 1 else ""
    nxt = tokens[i + 1] if i + 1 < len(tokens) else ""
    if nxt in _SOMEBODY:
        # "It froze me solid" may well be the game.
        return not gamething.intersection(tokens[max(0, i - 3):i])
    # Only the bare "freeze" can stand in front of a name. "is frozen" says something of what came before.
    if word != "freeze" or not _is_a_name(nxt, gamething):
        return False
    if gamething.intersection((before, two_back)):
        return False
    if before in ("", "i", "you", "we") or (two_back, before) == ("how", "to"):
        return True
    possessive = before.endswith("'s") and before[:-2] not in gamething
    return possessive or before in _BEFORE_A_NAME or two_back in _POINTING
