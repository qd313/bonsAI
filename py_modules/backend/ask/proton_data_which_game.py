"""Title: Which game a question about a Proton folder means

Purpose: Before the screen asks "Look up the folder of <game>?", pick the one installed game it may
ask about, or none. It is strict on purpose: every word of the question must be an everyday word about
mending a game, or part of that one game's name.
Used for: proton_folder_card.py.
Solves: "How do I reset the Proton prefix for Battle.net?", asked beside Elden Ring, offered Elden
Ring's folder, because nothing recognised "Battle.net" as something else. A wrong folder deletes
somebody's saves, so any word it does not know means no card, and the answer keeps its general line.
Does not: Read any file (proton_data_folder.py does), or name a folder. A nickname that is not part of
the game's name in Steam gets no card.
"""

from __future__ import annotations

import re

from backend.ask.proton_data_folder import is_added_game

# None of these can point at another game or program: no "other", "that", "all", "games", "launcher".
EVERYDAY_WORDS = frozenset(
    """
    a about after again am an and any anymore anything are arent as at audio back backup backups bad be because been
    before being best bit black boot broke broken bug bugs but by cache can cant card clear cleared clearing clears
    close closes closing compat compatdata compatibility completely controller copy copying correctly corrupt
    corrupted corruption could couldnt crash crashed crashes crashing cutscene cutscenes data deck delete deleted
    deletes deleting desktop did didnt directory do does doesnt doing done dont down drive during entire entirely
    erase erased erasing error errors even exit exits external file files find finding fix fixed fixes fixing folder
    folders for found freeze freezes freezing fresh from froze frozen fullscreen game gaming get gets getting go
    goes going good got graphics had hang hanging hangs happen happened happening happens has hasnt have havent here
    hey hi how i if im in inside install installation installed internal into is isnt issue it its ive just keep
    keeping kept keyboard lag lagging launch launched launches launching let load loaded loading loads located
    location lose losing lost make makes making manually may me menu might mod modded mode mods more mouse move
    moving must my need needs never no not nothing now of off ok okay on one only open opening opens option options
    or out over path pfx please prefix prefixes problem properly proton quit quits quitting rebuild rebuilding
    rebuilt recreate recreated recreating reinstall reinstalled reinstalling remove removed removes removing reset
    resets resetting resolution restore rid right run running runs safe safely save saved savegame savegames saves
    saving scratch screen sd see setting settings shader shaders should shouldnt show since so solution solve some
    something sound start started starting starts startup steam steamdeck still stop stopped stops stuck stutter
    stuttering stutters tell thank thanks the then there this time to tried trouble troubleshoot troubleshooting try
    trying unsafe until up update updated updates updating use used using verify version want wants was wasnt way we
    were werent what when where which white who whole why will windows wine wipe wiped wiping with without wont work
    worked working works would wouldnt wrong yes yet you your
    """.split()
)
# "Portal" must not be read out of "Portal 2", nor "Diablo" out of "Diablo IV".
_A_LATER_PART = re.compile(r"\d+|ii|iii|iv|v|vi|vii|viii|ix|x")


def words_of(text: str) -> list[str]:
    """The words of ``text``, lower case. "the game's prefix" and "won't" become "game" and "wont"."""
    plain = re.sub(r"['’]s\b", "", str(text or "").lower())
    return re.findall(r"[^\W_]+", re.sub(r"['’]", "", plain))


def _found_at(part: list[str], whole: list[str]) -> list[int]:
    """Where ``part`` stands in ``whole`` as a run of words, not as the first part of a numbered sequel."""
    n = len(part)
    return [
        i
        for i in range(len(whole) - n + 1)
        if whole[i : i + n] == part and not (i + n < len(whole) and _A_LATER_PART.fullmatch(whole[i + n]))
    ]


def _without_name(words: list[str], name: list[str]) -> list[str]:
    """``words`` with every run of the name's words taken out, the longest run first."""
    left: list[str] = []
    i = 0
    while i < len(words):
        end = next((j for j in range(len(words), i, -1) if _found_at(words[i:j], name)), 0)
        if end:
            i = end
        else:
            left.append(words[i])
            i += 1
    return left


def _only_everyday(words: list[str]) -> bool:
    return all(word in EVERYDAY_WORDS for word in words)


def game_asked_about(question: str, app_id: str, app_name: str, games: dict[str, str]) -> str:
    """The Steam number of the one game the card may ask about, or "" for none.

    ``app_id`` and ``app_name`` are the game the question was asked beside, ``games`` Steam's list.
    A game the question names wins over that one.
    """
    words = words_of(question)
    running = str(app_id or "").strip()
    named = {
        aid: name
        for aid, name in ((aid, words_of(title)) for aid, title in games.items())
        if len(" ".join(name)) > 3 and _found_at(name, words)
    }
    # A name inside a longer named one is that longer game ("Portal" in "Portal Knights").
    named = {
        aid: name
        for aid, name in named.items()
        if not any(len(longer) > len(name) and _found_at(name, longer) for longer in named.values())
    }
    if len(named) > 1:
        return ""
    if named:
        aid, name = next(iter(named.items()))
        # "Only Up" or "Inside" may just be the words of the question.
        if aid != running and _only_everyday(name):
            return ""
        # Added by the player, or an emulator with no number: Steam's game of the same name is another one.
        if (is_added_game(running) or not running) and _found_at(name, words_of(app_name)):
            return ""
        return aid if _only_everyday(_without_name(words, name)) else ""
    if running not in games:
        return ""
    return running if words and _only_everyday(_without_name(words, words_of(games[running]))) else ""
