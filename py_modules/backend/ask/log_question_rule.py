"""Title: Which questions want the running game's log

Purpose: Says yes or no to one thing: would the game's own log help answer this question? A crash, a
freeze, a stutter, a black screen, a game that will not open and a game that closes by itself say yes.
A boss that crashes into you, a door that will not open, a power question and a slow AI say no.
Used for: ask_game_logs.py, which reads the log for a question that says yes, and tells the screen
whether to ask for the permission first.
Solves: Auto mode already knows nearly every way of saying "it crashed", but it leans broad on
purpose, because a long answer to a simple question costs little. Reading a log and asking a person
for a permission cost more, so this rule borrows Auto's words and is stricter about what broke.
Does not: Choose an answer style (auto_mode_rules.py), check a permission or a running game
(ask_game_logs.py), or replace the older phrase check in ask_topic_instructions.py, which the notes
search and the spoiler check still use. It reads no file, asks no AI and changes no word.

How it works: `question_wants_game_log()` tidies the words the way Auto does (typos of crash, launch and
freeze repaired, game names such as Crash Bandicoot taken out) and leaves at once when the trouble is
the AI's own. Then whole phrases are tried ("black screen", "back to desktop"), and after them, sentence
by sentence, each word that Auto calls trouble is looked at once more by `_the_game_broke()`, which asks
what the word is about: the game, or a thing inside it. "The elevator won't start" has a thing in front
of the verb, "Hades won't start" has a name.
"""

from __future__ import annotations

import re

from backend.ask.auto_mode_freeze_names import freezes_the_game
from backend.ask.game_title_words import without_titles
from backend.ask.auto_mode_rules import (
    _BROKEN_WORDS,
    _CLOSE_VERBS,
    _CRASH_WORDS,
    _DIED,
    _ERROR_WORDS,
    _FAIL_WORDS,
    _FREEZE_FINITE,
    _FREEZE_PARTICIPLE,
    _HANG_VERBS,
    _KICK_VERBS,
    _MAX_CHARS,
    _NAME_MASK,
    _NEG_VERBS,
    _REFUSE_WORDS,
    _WORK_WORDS,
    _is_negation,
    _normal,
    _repair_typos,
    _token_is_trouble,
)
from backend.strategy.strategy_guide_parse import is_strategy_followup_question

# Whole phrases that say the game itself went wrong, wherever they stand.
_PHRASES = re.compile(
    r"\b(?:black|white|blank) screen\b|\b(?:screen|display|picture) (?:just )?(?:goes|went|turns|turned|stays|is) (?:all |completely )?(?:black|white|blank)\b"
    r"|\bstutter(?:s|y|ing|ed)?\b|\blag(?:s|gy|ging|ged)?\b|\bchoppy\b|\bhitch(?:es|ing)\b|\blow fps\b"
    r"|\b(?:frames?|frame ?rate|fps) (?:just |suddenly |always |keeps? )?(?:drop|tank|dip|plummet|fall)(?:s|ped|ping|ing|ed)?\b"
    r"|\b(?:goes|went|going|falls|fell|bounces|bounced|drops|dropped|dumps|dumped|sends|sent|boots|booted|kicks|kicked|throws|thrown)\s+(?:me\s+)?(?:back\s+|straight\s+|right\s+|out\s+)*to\s+(?:the\s+)?(?:desktop|game mode|home screen)\b"
    r"|\b(?:game|it) (?:just |always )?(?:dies|died) (?:at|on|during|before) (?:the )?(?:logo|splash|loading|title|launch|startup|intro)\b"
    r"|\b(?:game|app|window|it) (?:just |suddenly )?(?:disappear(?:s|ed)|vanish(?:es|ed))\b"
    r"|\b(?:says?|saying|shows?|showing)\s+(?:it'?s |it is |its |as )?(?:running|launched|started)\b[^.?!]{0,20}\b(?:but|yet|though|however)\b"
    r"|\bnothing (?:happens|appears|shows up|comes up|launches|opens) (?:when|after) i (?:launch|start|click play|press play|hit play)\b"
    r"|\b(?:launch|start|open)\w* (?:the game|the app|it|this game|my game)\b[^.?!]{0,20}\bnothing (?:happens|appears|shows up|comes up)\b"
    r"|\bgame (?:just )?keeps? quit?ting\b"
    r"|\b(?:game|app|window)\s+(?:doesn'?t|doesnt|won'?t|wont|never|does not|will not)\s+(?:show up|appear|come up|display|wake|resume)\b"
    r"|\bstuck (?:on|at|in) (?:the |a |an |my )?(?:loading|load|boot|splash|startup|logo|black|blank|white)\b"
    r"|\b(?:won'?t|wont|can'?t|cant|cannot|doesn'?t|doesnt|never|not) (?:get|gets|go|goes|make it) past (?:the )?(?:loading|load|title|logo|splash|launch|start(?:up)?|main menu)\b"
    r"|\b(?:game|screen|picture|image) (?:is|gets|got|just) stuck\b|\bgame (?:just |always |randomly )?(?:dies|died)\b"
    r"|\b(?:constant|random) (?:freez|crash)\w*|\bkeeps? locking up\b|\b(?:game|it|this|everything) (?:just )?(?:locks|locked) up\b"
    r"|\bstuck loading\b|\b(?:infinite|endless) loading\b|\bloading (?:forever|never ends)\b"
    r"|\b(?:never|won'?t|wont|doesn'?t|doesnt)\s+(?:finish|stops?)\s+loading\b"
    r"|\bproton (?:issues?|problems?|errors?|broke|broken|fails?|failed)\b|\btroubleshoot\w*\b.*\bproton\b"
)

# The AI being slow or failing. The game's log says nothing about that.
_THE_AI = re.compile(
    r"\bollama\b|\bbonsai\b|\bplugin\b|\bdecky\b|\b(?:the|this|your|an?) ai\b|\bai model\b|\bchat ?bot\b"
    r"|\b(?:your|the|last|first|this) (?:answers?|repl(?:y|ies)|responses?)\b|\b(?:do|did|are|were) you\b"
)
# "The door in this game won't open" is about the door.
_WHERE_IT_IS = re.compile(r"\bin (?:this|the|my) game\b")
# "My game crashed. The boss was almost dead!": what comes after the full stop is not what crashed.
_SENTENCE_ENDS = re.compile(r"[.?!;,]+(?=\s|$)|\n")
_GAME_WORDS = frozenset({"game", "games", "game's"})
# What a person calls the game, or the screen it runs on, when that is what broke.
_THE_GAME = _GAME_WORDS | {
    "it", "deck", "screen", "picture", "image", "window", "app", "launcher", "everything", "system",
    "display", "mod", "mods", "cutscene", "cutscenes", "proton", "steam", "shader", "shaders", "video",
}
# What the game loads. "My save won't load" is the game's trouble, "the cannon won't load" is not.
_LOADED_BY_THE_GAME = _THE_GAME | {
    "save", "saves", "file", "map", "maps", "level", "levels", "area", "world", "texture", "textures",
    "chapter", "menu", "page", "dlc",
}
_POINTERS = frozenset({"the", "a", "an", "this", "that", "these", "those", "my", "his", "her", "its", "their", "any"})
# Small words between a name and what it did: "the game just closed", "the game suddenly froze".
_IN_BETWEEN = frozenset({
    "just", "suddenly", "randomly", "always", "sometimes", "constantly", "completely", "still",
    "also", "even", "then", "again", "keeps", "kept", "has", "is", "was", "often", "usually",
})
_HELPING_VERBS = frozenset({
    "will", "would", "does", "do", "did", "can", "could", "is", "are", "was", "has", "have", "had", "should",
})
_SOMEBODY = frozenset({
    "i", "you", "we", "he", "she", "they", "him", "them", "character", "player", "boss", "bosses",
    "enemy", "enemies", "guard", "guards", "npc", "npcs", "monster", "monsters", "king", "queen",
    "knight", "dragon", "lake", "river", "water", "sea", "ice", "door", "doors", "gate", "gates",
})
_VEHICLES = frozenset({
    "ship", "ships", "car", "cars", "plane", "planes", "helicopter", "train", "truck", "bike", "kart",
    "boat", "airship", "meteor", "satellite", "wave", "waves", "drone", "glider", "party", "wedding",
})
_AFTER_A_STORY_CRASH = frozenset({"site", "landing", "landed", "course", "test", "pad", "helmet"})
_FIRED_OR_FLOWN = _VEHICLES | {"rocket", "rockets", "missile", "torpedo", "ball", "cannon", "gun", "crossbow", "arrow"}
_MACHINE_VERBS = frozenset({"launch", "launches", "launched", "launching", "boot", "boots", "booted", "booting"})
_LOAD_VERBS = frozenset({"load", "loads", "loaded", "loading"})
_FRAME_WORDS = frozenset({"fps", "frames", "hz", "watts", "watt", "resolution"})
_HAND_OF_THE_PLAYER = frozenset({"i", "you", "we", "to", "can", "should", "which", "who"})
_JUST_STOPPED = frozenset({"stopped", "longer", "never", "not"})
_OPENED_BY_HAND = frozenset({"door", "doors", "gate", "gates", "chest", "chests", "lock", "safe", "box", "hatch", "lid"})
# "That attack froze me": somebody in the game did it to the player.
_PLAYERS = frozenset({"me", "us", "him", "her", "them"})
# "Every lap I crash" is the player's own car. With the desktop or the game said, it is the program.
_ON_THE_ROAD = frozenset({"corner", "corners", "lap", "laps", "ramp", "ramps", "bend", "bends", "race", "races", "racing", "drifting"})
_NOT_ON_THE_ROAD = _GAME_WORDS | {"desktop", "steam", "deck"}
_PUZZLES = frozenset({"puzzle", "riddle", "trial", "clue", "quest", "human", "margin"})
_STARTING_UP = frozenset({"launch", "launching", "startup", "boot", "booting", "load", "loading", "start",
    "logo", "splash",
})
_ABOUT_A_GAME_LOG = frozenset({
    "proton", "crash", "crashes", "error", "errors", "steam", "game", "game's", "launch", "check",
    "my", "file", "files", "debug", "system",
})
_LOG_IN_THE_STORY = frozenset({
    "audio", "quest", "data", "combat", "voice", "video", "mission", "text", "journal", "captain",
    "captain's", "ship's", "wood", "wooden", "more", "many",
})


def _is_a_thing_in_the_game(words: list[str], known: frozenset[str] | set[str]) -> bool:
    """True for "the elevator" or "my horse": a pointing word and a name that is not in `known`.

    A bare name ("hades") and a name ending in a number ("the witcher 3") are taken for a game's title.
    """
    words = [w for w in words if w not in _IN_BETWEEN]
    if not words or words[-1] in known or words[-1].isdigit():
        return False
    return words[-1] in _SOMEBODY or any(w in _POINTERS for w in words[-3:-1])


def _will_not_start(tokens: list[str], i: int, all_words: list[str]) -> bool:
    """"game won't launch", "why won't it start", "I can't open the game": the game, not a door."""
    verb = tokens[i]
    no = next(j for j in range(i - 1, max(-1, i - 4), -1) if _is_negation(tokens[j]))
    between = [w for w in tokens[no + 1:i] if w not in ("to", "even", "up", "get", "properly")]
    # "My game will not start": the helping verb is not the subject.
    subject = between or [w for w in tokens[max(0, no - 5):no] if w not in _HELPING_VERBS]
    after = tokens[i + 1:i + 5]
    if between and between[-1] in ("the", "a", "an", "my"):
        return False  # "I failed the run": a noun here, not something the game would not do.
    if verb.startswith("run") and any(w in _FRAME_WORDS for w in after):
        return False
    # "How do I open the gate, it won't open": the thing was named before the "it".
    if subject[-1:] == ["it"] and verb.startswith("open") and any(w in _OPENED_BY_HAND for w in all_words):
        return False
    known = _LOADED_BY_THE_GAME if verb in _LOAD_VERBS else _THE_GAME
    if subject and subject[-1] in ("i", "you", "we"):
        if not after or any(w in known for w in after[:3]):
            return True
        # "I can't launch Hades": a name straight after a verb that only a program takes.
        return (
            verb in _MACHINE_VERBS | {"start"}
            and after[0] not in _POINTERS
            and not any(w in _FIRED_OR_FLOWN for w in after)
        )
    if verb in _MACHINE_VERBS | _LOAD_VERBS and any(w in _FIRED_OR_FLOWN for w in subject):
        return False
    return not _is_a_thing_in_the_game(subject, known)


def _froze(tokens: list[str], i: int) -> bool:
    before = tokens[max(0, i - 3):i]
    if freezes_the_game(tokens, i):
        return True
    if tokens[i + 1:i + 2] and tokens[i + 1] in _PLAYERS:
        return False
    if tokens[i + 1:i + 3] == ["in", "place"] and not any(w in _THE_GAME for w in tokens[:i]):
        return False  # "got hit and froze in place"
    if any(w in _THE_GAME for w in before):
        return True
    if i and tokens[i - 1] in _HAND_OF_THE_PLAYER:
        return False
    if tokens[i] in _FREEZE_PARTICIPLE:
        # "keeps freezing" is the game. "The lake is frozen" and "it's freezing in here" are places.
        return any(w in ("keeps", "randomly", "constantly") for w in before) and not _is_a_thing_in_the_game(before, _THE_GAME)
    return not _is_a_thing_in_the_game(before, _THE_GAME)


def _crashed(tokens: list[str], i: int) -> bool:
    before = tokens[max(0, i - 4):i]
    after = tokens[i + 1:i + 5]
    who = [w for w in before if w not in _IN_BETWEEN and w != "keep"]
    if who[-1:] in (["i"], ["we"]) and _ON_THE_ROAD.intersection(tokens) and not _NOT_ON_THE_ROAD.intersection(tokens):
        return False
    if after and after[0] in _AFTER_A_STORY_CRASH:
        return False
    if before and (before[-1] in _JUST_STOPPED or before[-1].endswith("n't")):
        return False
    if any(w in _VEHICLES for w in before + after):
        return any(w in _GAME_WORDS for w in before)
    if after and after[0] in _POINTERS:
        return any(w in _THE_GAME for w in after[1:3]) or after[1:2] == ["time"]
    return True


def _the_game_broke(tokens: list[str], i: int, all_words: list[str]) -> bool:
    """Word `i` of a sentence is one Auto calls trouble. True when it is the game that has the trouble."""
    t = tokens[i]
    before = tokens[max(0, i - 4):i]
    after = tokens[i + 1:i + 5]
    if t in _CRASH_WORDS:
        return _crashed(tokens, i)
    if t in _FREEZE_FINITE or t in _FREEZE_PARTICIPLE:
        return _froze(tokens, i)
    if t in _HANG_VERBS:
        return any(w in _THE_GAME for w in before[-3:]) or (
            bool(after) and after[0] in ("on", "at", "when", "during") and any(w in _STARTING_UP for w in after)
        )
    if t in _NEG_VERBS and any(_is_negation(w) for w in before[-3:]):
        return _will_not_start(tokens, i, all_words)
    if t in _REFUSE_WORDS or t in _FAIL_WORDS:
        if after[:1] == ["to"]:
            return not _is_a_thing_in_the_game(before, _THE_GAME)
        if before[-1:] in (["i"], ["we"]):
            return False
        return any(w in _STARTING_UP for w in before[-2:] + after[:3]) and not _is_a_thing_in_the_game(before, _THE_GAME)
    if t in _CLOSE_VERBS or t in _KICK_VERBS:
        return not _is_a_thing_in_the_game(before, _THE_GAME)
    if t in _ERROR_WORDS:
        if t.startswith("exception") and after[:1] == ["to"]:
            return False
        return not any(w in _PUZZLES for w in tokens[max(0, i - 6):i])
    if t == "fatal":
        return False
    if t in _BROKEN_WORDS:
        return any(w in _GAME_WORDS for w in before[-2:])
    if t in _WORK_WORDS:
        return any(w in ("game", "app", "launcher") for w in before)
    if t in _DIED:
        return any(w in _GAME_WORDS for w in before) and any(w in _STARTING_UP for w in after)
    if t in ("log", "logs"):
        around = set(before[-3:] + after[:3])
        return bool(around & _ABOUT_A_GAME_LOG) and not around & _LOG_IN_THE_STORY
    return True


def question_wants_game_log(question: object, titles: tuple[str, ...] = ()) -> bool:
    """True when the running game's own log would help answer this question.

    Reads the first 2,000 characters. ``titles``: game names the caller knows, as for
    ``pick_ask_mode()``. Anything that is not text gives False, and so does an error inside: whether
    to read a log must never stop a question.
    """
    if not isinstance(question, str):
        return False
    try:
        return _wants_log(question[:_MAX_CHARS], titles)
    except Exception:
        return False


def _wants_log(question: str, titles: tuple[str, ...]) -> bool:
    if is_strategy_followup_question(question):
        return False
    sentences = [
        _repair_typos(_WHERE_IT_IS.sub(" ", _normal(part))).split()
        for part in _SENTENCE_ENDS.split(without_titles(_NAME_MASK.sub(" ", question), titles))
    ]
    all_words = [word for sentence in sentences for word in sentence]
    text = " ".join(all_words)
    # "bonsAI, why did my game crash?" is about the game. "Why is bonsAI slow?" is not.
    if _THE_AI.search(text) and not any(w in _GAME_WORDS for w in all_words):
        return False
    if _PHRASES.search(text):
        return True
    return any(
        _token_is_trouble(sentence, i) and _the_game_broke(sentence, i, all_words)
        for sentence in sentences
        for i in range(len(sentence))
    )
