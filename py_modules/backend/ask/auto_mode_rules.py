"""Title: Auto mode's choosing rules

Purpose: Reads one question's words and says which of the three answer styles it needs
(Speed, Strategy or Expert) and why, in one short plain sentence. `pick_ask_mode()` is the
only entry point; it is pure (no AI, no network, no files, no settings) and returns an
`AutoPick` of the mode, a reason key and the reason's words.
Used for: Auto mode. The one running the question reads the pick once, at the
start of a question, and hands the three-mode answer path an ordinary mode. Nothing past
that point ever sees "auto".
Solves: A player who does not want to choose a style per question still gets a short fact
answer for a quick question, a stepwise one for a boss or a puzzle, and the full treatment
for a crash, a log or a request for every detail.
Does not: Talk to the AI, read or write the saved mode, change any classifier it borrows,
or put any word of the question into the reason. The reasons are a fixed table
(`AUTO_REASONS`), so no question word reaches a log line, a status field or a saved field.

How it works: `pick_ask_mode()` reads at most the first 2,000 characters and hands them to
`_choose()`, which tries the rules in order and the first match wins: a Strategy choice button's
own line, a stock thank-you, trouble, a request for every detail (or "step by step" with nothing about
playing in it), a step-by-step plan, tips or boss request, a short cheer, a short "that did not work" or
"tell me more" carried on in the last mode, the Strategy kinds (boss, stuck, choice, place), a short
follow-up carried on in the last mode (not a new fact about the game that holds "it"), and
otherwise Speed. Trouble is read word by word:
`_repair_typos()` takes punctuation off the edges and fixes a one-letter slip in crash, launch or
freeze, then `_has_trouble_words()` checks each word's family (crash, freeze, hang, "will not
launch", quit or kick, error, game log) against what owns the verb (a freeze that is an item's or an
attack's is told apart in auto_mode_freeze_names.py). It leans broad, because a
broken game answered short costs more than a quick fact answered at length. Anything that is not
text, or any error inside, gives Speed.
"""

from __future__ import annotations

import re
from dataclasses import dataclass

from backend.ask.auto_mode_freeze_names import freeze_is_in_the_game, freezes_the_game
from backend.ask.auto_mode_play_shapes import BOSS_ON_ME, PLACE_TO_PLACE
from backend.ask.auto_mode_setting_question import is_setting_question
from backend.ask.game_title_words import without_titles
from backend.knowledge.compat_topic_router import question_targets_compat_corpus
from backend.knowledge.kb_followup_memory import is_courtesy_or_junk_phrase, looks_like_followup
from backend.prompts.ask_topic_instructions import (
    question_matches_troubleshooting_log_context,
    user_asks_ollama_bonsai_host_or_latency,
)
from backend.strategy.strategy_guide_parse import is_strategy_followup_question

MODE_SPEED = "speed"
MODE_STRATEGY = "strategy"
MODE_EXPERT = "expert"
_THREE_MODES = (MODE_SPEED, MODE_STRATEGY, MODE_EXPERT)

# The whole set of reasons Auto can ever give. Each is under 12 words and ends with a full stop,
# and none is built from the question, so no question word can leak into a log or a saved field.
AUTO_REASONS: dict[str, str] = {
    "followup": "this carries on a Strategy answer.",
    "quick": "this reads like a quick question.",
    "trouble": "this reads like a crash or log question.",
    "tip": "this reads like a question about a Deck or Steam setting.",
    "detail": "you asked for every detail.",
    "boss": "this reads like a boss question.",
    "stuck": "this reads like you are stuck.",
    "choice": "this reads like a choice between upgrades.",
    "place": "this reads like a level or puzzle question.",
    "plan": "this reads like you want a plan or tips.",
    "carry": "this carries on the last answer.",
}


@dataclass(frozen=True)
class AutoPick:
    """One pick: the mode, the key of its reason, and the reason's words (from `AUTO_REASONS`)."""

    mode: str
    reason_key: str
    reason: str


def _pick(mode: str, reason_key: str) -> AutoPick:
    return AutoPick(mode=mode, reason_key=reason_key, reason=AUTO_REASONS[reason_key])


# Trouble words that are not verb families, plus the odd phrase. The families that carry most of the
# weight (crash, freeze, hang, "will not launch", quit/close/kick, game logs) are read word by word
# in `_has_trouble_words()` (in this file), because a phrase list kept missing the next way of saying it.
_TROUBLE_PATTERN = re.compile(
    r"\bollama\b|\blag(?:s|gy|ging)?\b|\bproton\b|\b(?:black|white) screen\b|\bstutter(?:s|ing)?\b|\bknown issues\b"
    # compatibility questions: the tool, the Proton version, Deck Verified
    r"|\bcompat(?:ibility)? (?:tool|layer|mode|settings?)\b|\bforce (?:a |the )?(?:proton|compat)|\b(?:use|try|install) (?:proton[- ])?ge\b"
    r"|\b(?:steam )?deck (?:verified|compatib\w*)\b|\bverified (?:on|for) (?:the )?(?:steam )?deck\b"
    r"|\blog file|\b(?:frame ?rate|fps) drops?\b|\blow fps\b|\berror code\b"
    # went back to the desktop on its own
    r"|\b(?:goes|went|going|falls|fell|bounces|bounced)\s+(?:back\s+)?(?:out\s+)?to\s+(?:the\s+)?(?:desktop|game mode|home screen)\b"
    # a game that does not appear: "says it's running but nothing shows up"
    r"|\b(?:says?|saying|shows?|showing)\s+(?:it'?s |it is |its |as )?(?:running|launched|started)\b[^.?!]{0,20}\b(?:but|yet|though|however)\b"
    r"|\brunning\b[^.?!]{0,30}\b(?:nothing (?:shows?|happens|appears|comes up|loads)|no (?:window|picture|screen|image)|can'?t see)\b"
    r"|\bnothing (?:happens|appears|shows up|comes up|launches|opens) (?:when|after) i (?:launch|start|click play|press play|open|hit play)\b"
    r"|\b(?:game|app|window|screen)\s+(?:doesn'?t|doesnt|won'?t|wont|never|does not|will not)\s+(?:show up|appear|come up|display)\b"
    # a hung game: stuck on a loading or black screen is trouble, not a stuck player
    r"|\bstuck (?:on|at|in) (?:the |a |an |my )?(?:loading|load|boot|splash|startup|logo|black|blank|white)\b"
    r"|\bstuck loading\b|\b(?:infinite|endless) loading\b|\bloading (?:forever|never ends)\b"
    r"|\b(?:never|won'?t|wont|doesn'?t|doesnt)\s+(?:finish|stops?)\s+loading\b"
    r"|\bnot responding\b|\bunresponsive\b"
)

# ---- Reading trouble word by word -------------------------------------------------------------
# A broken game answered short is the costly mistake; a quick fact answered at length is mild. So
# this leans broad: a family of words counts in every verb form unless a clear in-game subject
# (a boss, an enemy, a door) owns the verb, and "the door won't open" going to Expert is accepted.

_EDGE = ".,;:!?\"'()[]{}<>*_`~|/\\-\u2026\u2014\u2013"

# Who an in-game verb belongs to: "the boss crashes into me", "the door closes behind me".
_INGAME = frozenset({
    "boss", "bosses", "enemy", "enemies", "monster", "monsters", "dragon", "dragons", "he", "she",
    "mob", "mobs", "guard", "guards", "creature", "creatures", "npc", "npcs", "door", "doors",
    "gate", "gates", "trap", "traps", "they",
})
# What the game, the Deck or the screen is called when it is the one doing the verb. "it's" is left
# out on purpose: "it's freezing in the ice cave" is a place, "it froze" is the game.
_GAMETHING = frozenset({
    "game", "games", "deck", "screen", "steam", "it", "thing", "everything", "system", "plugin",
    "app", "controller", "ui", "menu", "display", "whole", "program", "bonsai", "decky", "client",
    "window",
})
_HAPPENING = frozenset({
    "random", "randomly", "constant", "constantly", "keeps", "kept", "up", "again", "always",
    "sometimes", "started", "starts", "suddenly", "unexpectedly", "immediately", "just", "itself",
    "own",
})
_NEGATIONS = frozenset({
    "not", "never", "cannot", "unable", "failed", "fails", "fail", "failing", "longer",
})
_NEG_STEMS = frozenset({"cant", "wont", "wouldnt", "didnt", "doesnt", "dont", "isnt", "arent", "wasnt", "werent", "couldnt", "hasnt", "havent", "shouldnt"})
_NEG_VERBS = frozenset({
    "launch", "launches", "launched", "launching", "start", "starts", "started", "starting", "load",
    "loads", "loaded", "loading", "open", "opens", "opened", "opening", "run", "runs", "running",
    "boot", "boots", "booted", "booting",
})
_CLOSE_VERBS = frozenset({
    "quit", "quits", "quitting", "closes", "closed", "closing", "exits", "exited", "exiting",
})
_KICK_VERBS = frozenset({"kick", "kicks", "kicked", "kicking"})
_THROW_VERBS = frozenset({
    "throw", "throws", "threw", "thrown", "throwing", "boot", "boots", "booted", "booting",
    "dump", "dumps", "dumped", "dumping", "send", "sends", "sent", "sending", "drop", "drops",
    "dropped", "dropping",
})
_HANG_VERBS = frozenset({"hang", "hangs", "hung", "hanging"})
_HERE_TARGETS = frozenset({"desktop", "home", "steam", "menu", "library"})
_INTO = frozenset({"into", "onto", "through", "against"})
# A log that is wood, or a login: left to Speed.
_LOG_NOT_A_GAME_LOG = frozenset({"in", "out", "book", "books", "cabin", "cabins", "house", "pile", "piles", "roll", "flume", "jam"})
_LOG_ITEM_WORDS = frozenset({
    "oak", "birch", "pine", "spruce", "wood", "wooden", "campfire", "campfires", "fire", "firewood",
    "craft", "crafting", "chop", "chopping", "axe", "tree", "trees", "lumber", "plank", "planks",
    "burn", "burning", "forest", "harvest", "sawmill", "timber", "bonfire",
})


def _strip_edges(token: str) -> str:
    return token.strip(_EDGE)


_SPLIT = re.compile("[\\s,;:!?()\\[\\]{}\"<>*|/\\\\\u2026\u2014\u2013]+")


def _tokens(text: str) -> list[str]:
    """Lower-case words with punctuation taken off their edges ("crashign?" -> "crashign",
    "game crashes,what" -> "game", "crashes", "what")."""
    return [t for t in (_strip_edges(w) for w in _SPLIT.split(text)) if t]


def _is_negation(token: str) -> bool:
    plain = token.replace("'", "")
    return token in _NEGATIONS or plain in _NEG_STEMS or token.endswith("n't")


def _any_before(tokens: list[str], i: int, words: frozenset[str], span: int = 3) -> bool:
    return any(t in words for t in tokens[max(0, i - span):i])


def _near(tokens: list[str], i: int, words: frozenset[str], span: int = 3) -> bool:
    return any(t in words for t in tokens[max(0, i - span):i + span + 1])


_CRASH_WORDS = frozenset({"crash", "crashes", "crashed", "crashing", "crashs"})
_FREEZE_FINITE = frozenset({"freeze", "freezes", "freezed", "froze"})
_FREEZE_PARTICIPLE = frozenset({"freezing", "frozen"})
# What follows a freeze verb when the player is freezing something: "freeze enemies", "freezes the
# boss", "freeze the lake". Not the game freezing.
_OBJECT_START = frozenset({
    "the", "a", "an", "all", "every", "enemies", "enemy", "monsters", "boss", "bosses", "them",
    "him", "her", "your", "his", "their", "mobs", "foes", "water", "lake", "targets", "opponents",
    "time", "my",
})
# "freezes every time", "freezes whenever I open the map": said right after the verb, this is the
# game freezing, not the player freezing something.
_REPEAT_WORDS = frozenset({"when", "whenever", "randomly", "sometimes", "always", "again"})
_REPEAT_NOUNS = frozenset({"time", "run", "boot", "launch", "start", "session"})
_LOCK_WORDS = frozenset({"lock", "locks", "locked", "locking"})
_BOOT_VERBS = frozenset({"boot", "boots", "booted", "booting"})
_SHUT_WORDS = frozenset({"shut", "shuts", "shutting", "shutdown"})
_REFUSE_WORDS = frozenset({"refuse", "refuses", "refused", "refusing"})
_FAIL_WORDS = frozenset({"fail", "fails", "failed", "failing"})
_START_NOUNS = frozenset({
    "launch", "launching", "launches", "launched", "start", "startup", "starting", "starts",
    "boot", "booting", "load", "loading", "open", "opening", "run", "running",
})
_ERROR_WORDS = frozenset({
    "error", "errors", "errored", "erroring", "segfault", "segfaults", "segfaulted", "segfaulting",
    "exception", "exceptions", "traceback", "bsod",
})
_BROKEN_WORDS = frozenset({"broken", "broke", "bricked", "borked", "busted"})
_WORK_WORDS = frozenset({"work", "works", "working", "worked"})
_STOPPED = frozenset({"stopped", "stops", "stop", "quit", "quits"})
_DIED = frozenset({"died", "dies", "dead"})
_CHEERY_NOT_A_GAME_LOG = frozenset({"quest", "captain", "captains", "captain's", "ship's", "ships"})


def _repeats(tokens: list[str], i: int) -> bool:
    nxt = tokens[i + 1] if i + 1 < len(tokens) else ""
    after = tokens[i + 2] if i + 2 < len(tokens) else ""
    return nxt in _REPEAT_WORDS or (nxt in ("every", "each") and after in _REPEAT_NOUNS)


def _token_is_trouble(tokens: list[str], i: int) -> bool:
    """True when word `i` starts a trouble family, read against the few words around it.

    Each family says what owns the verb: a boss, an enemy or a door owns it (not trouble), the
    game, the Deck, the screen or "it" owns it (trouble), and a freeze verb with an object
    ("freeze the boss") is the player doing it. Leans broad on purpose; see the section comment.
    """
    n = len(tokens)
    t = tokens[i]
    nxt = tokens[i + 1] if i + 1 < n else ""
    owned = _any_before(tokens, i, _INGAME)
    gamething = _any_before(tokens, i, _GAMETHING)
    happening = _near(tokens, i, _HAPPENING, 2)
    rest = tokens[i + 1:i + 6]

    if t.startswith(("freez", "froz")) and freeze_is_in_the_game(tokens, i, _GAMETHING):
        return False
    if t in _CRASH_WORDS:
        # "the boss crashes into me" is a boss moving; "crashes into the desktop" and
        # "crashes to desktop" are the game falling over.
        if owned:
            return False
        if nxt in _INTO:
            return any(x in _HERE_TARGETS for x in tokens[i + 2:i + 5]) or "game mode" in " ".join(tokens[i + 2:i + 5])
        return True
    if t == "ctd":
        return True
    if t in _FREEZE_FINITE or t.startswith("freez") and t not in _FREEZE_PARTICIPLE | _NAMES_NOT_SLIPS and not t.startswith("freezer"):
        if owned:
            return False
        if gamething or happening or _repeats(tokens, i) or freezes_the_game(tokens, i):
            return True
        return nxt not in _OBJECT_START
    if t in _FREEZE_PARTICIPLE:
        if owned:
            return False
        if gamething or happening or nxt in ("up", "") or _repeats(tokens, i):
            return True
        return False
    if t in _HANG_VERBS:
        if owned:
            return False
        if gamething or happening or _repeats(tokens, i):
            return True
        if t == "hang" and nxt in ("on", "out", "around", "with", "in"):
            return False
        return nxt not in _OBJECT_START
    if t.startswith(("softlock", "hardlock", "lockup")):
        return True
    if t in _LOCK_WORDS and not owned:
        prev = tokens[i - 1] if i else ""
        if prev in ("hard", "soft"):
            return True
        if nxt == "up" and gamething:
            return True
    if t == "responding":
        return _any_before(tokens, i, _NEGATIONS | frozenset({"stopped", "stops", "isnt", "isn't"}), 2)
    if t in _NEG_VERBS and any(_is_negation(b) for b in tokens[max(0, i - 3):i]):
        return True
    if t in ("launch", "boot", "startup") and (tokens[i - 1] if i else "") == "no":
        return True
    if t in _CLOSE_VERBS:
        if not owned and (gamething or _near(tokens, i, _HAPPENING, 3)):
            return True
    if t in _SHUT_WORDS and not owned and (gamething or _near(tokens, i, _HAPPENING, 3)):
        return True
    if t in _KICK_VERBS:
        if (
            not owned
            and ("me" in rest[:2] or "back" in rest[:2] or "out" in rest[:2])
            and ("out" in rest or any(x in _HERE_TARGETS for x in rest) or "game mode" in " ".join(rest))
        ):
            return True
    if t in _BOOT_VERBS and not owned and "me" in rest[:2] and "out" in rest[:4]:
        return True
    if t in _THROW_VERBS:
        if (
            not owned
            and ("me" in rest[:2] or "out" in rest[:2] or "back" in rest[:2])
            and (any(x in _HERE_TARGETS for x in rest) or "game mode" in " ".join(rest))
        ):
            return True
    if t in _ERROR_WORDS or t == "fatal":
        return True
    if t in _BROKEN_WORDS and gamething:
        return True
    if t in _WORK_WORDS:
        window = tokens[max(0, i - 4):i]
        wide = tokens[max(0, i - 7):i]
        if (any(_is_negation(b) for b in window) or any(b in _STOPPED for b in window)) and any(
            b in _GAMETHING for b in wide
        ):
            return True
    if t in _DIED and gamething and any(x in _START_NOUNS for x in tokens[i + 1:i + 5]):
        return True
    if t in _REFUSE_WORDS and not owned and nxt == "to" and (tokens[i + 2] if i + 2 < n else "") in _START_NOUNS:
        return True
    if t in _FAIL_WORDS and not owned:
        if any(x in _START_NOUNS for x in tokens[max(0, i - 2):i] + tokens[i + 1:i + 4]):
            return True
    if t in ("log", "logs"):
        before = tokens[i - 1] if i else ""
        if (
            nxt not in _LOG_NOT_A_GAME_LOG
            and before not in _CHEERY_NOT_A_GAME_LOG
            and not any(x in _LOG_ITEM_WORDS for x in tokens)
        ):
            return True
    return False


def _has_trouble_words(tokens: list[str]) -> bool:
    """True when the words say the game, the Deck or a screen is the thing that broke."""
    return any(_token_is_trouble(tokens, i) for i in range(len(tokens)))


# Proper names and items that hold a trouble word but say nothing about the game falling over.
# Only whole titles and items are listed: "Crash Bandicoot keeps crashing" still counts.
_NAME_MASK = re.compile(
    r"\bcrash (?:bandicoot|team racing|nitro kart|bash|of the titans|twinsanity|tag team racing)\b"
    r"|\bproton (?:pack|cannon|beam|gun|torpedoes?|grenades?|blaster|rifle|launcher)\b",
    re.IGNORECASE,
)

# A question that only asks how to change between game mode and desktop mode. The compatibility tips hold a note on
# that, so the notes search still finds it there, but nothing broke: it is no crash or log question.
_MODE_SWITCH_ONLY = re.compile(
    r"^(?:how (?:(?:do|can|should) (?:i|you)|to) )?(?:(?:get|go|switch|change|swap|move|return)(?: back)? )?"
    r"(?:(?:from )?(?:game|gaming|desktop) mode )?(?:back )?(?:to|into) (?:the )?(?:game|gaming|desktop) mode\W*$"
)

# A common typo of a trouble word ("crashign", "crahses", "crsh", "lanuch") is read as the word:
# one letter off, and only against crash, launch, freeze and froze. Real words that sit one letter
# away (clash, cash, crush, lunch, free, freezer, launcher) are never read as typos.
_TYPO_TARGETS = (
    "crash", "crashes", "crashed", "crashing", "launch", "launches", "launched", "launching",
    "freeze", "freezed", "freezes", "freezing", "froze", "frozen",
)
_TYPO_FIRST_LETTERS = frozenset(w[0] for w in _TYPO_TARGETS)
_TYPO_NEVER = ("clash", "cash", "crush", "lunch", "freeing", "freer", "freed", "frees", "freezer", "frieze", "crasher", "crashers", "launcher")
# A villain, an item and a tool: never a slip, and no freeze word either, though two of them start like one.
# Whole words only, since "froen" and "froez" are slips of frozen and froze.
_NAMES_NOT_SLIPS = frozenset({"freeza", "freezie", "freezies", "froe", "froes"})


def _within_one(a: str, b: str) -> bool:
    """True when the words differ by one letter added, dropped or changed, or two swapped."""
    if a == b:
        return True
    la, lb = len(a), len(b)
    if abs(la - lb) > 1:
        return False
    if la == lb:
        diffs = [i for i in range(la) if a[i] != b[i]]
        if len(diffs) == 1:
            return True
        return len(diffs) == 2 and diffs[1] == diffs[0] + 1 and a[diffs[0]] == b[diffs[1]] and a[diffs[1]] == b[diffs[0]]
    short, long_ = (a, b) if la < lb else (b, a)
    i = 0
    while i < len(short) and short[i] == long_[i]:
        i += 1
    return short[i:] == long_[i + 1:]


def _repair_word(word: str) -> str:
    n = len(word)
    if (
        4 <= n <= 9
        and word[0] in _TYPO_FIRST_LETTERS
        and word not in _TYPO_TARGETS
        and not word.startswith(_TYPO_NEVER)
        and word not in _NAMES_NOT_SLIPS
    ):
        for target in _TYPO_TARGETS:
            if target[0] == word[0] and _within_one(word, target):
                return target
    return word


def _repair_typos(text: str) -> str:
    """The question's words, punctuation off their edges, one-letter typos of trouble words fixed."""
    return " ".join(_repair_word(w) for w in _tokens(text))


# "exact" is a request for numbers; "what exactly does the Scout do" is a plain question.
_DETAIL_PATTERN = re.compile(
    r"\bevery (?:step|upgrade|item|skill|detail|quest|weapon|stat)\b"
    r"|\bfull (?:[a-z]+ ){0,2}(?:step[- ]by[- ]step )?(?:build|guide|walkthrough|list)\b"
    r"|\bexact\b|\bexplain exactly\b|\bwith (?:the )?(?:numbers|examples?|formulas?|math)\b"
    r"|\bformulas?\b|\bwalk me through\b|\bcompare all\b"
    r"|\bin (?:full )?detail\b|\bin[- ]depth\b|\bwhole [a-z]+ tree\b"
)

# "Step by step" asks for steps. With a plan, tips, a guide or a strategy, or with a boss, stuck,
# choice or puzzle word ("How do I beat Margit step by step?"), it is a request for help playing
# (Strategy); on its own ("explain it step by step") it still asks for the full treatment.
# It is read after the detail rule, so "step by step tips with every detail" stays Expert.
_STEP_BY_STEP = re.compile(r"\bstep[- ]by[- ]step\b")
_PLAY_HELP = re.compile(r"\b(?:plans?|tips?|guide|strategy|strategies|tactics|advice|walkthrough|route)\b")

# "How long is it?" and "How many stages are there?" ask for a fact about the game, not for help
# getting through it. Not when the person asks what they themselves should do.
_COUNT_FACT = re.compile(r"^(?:how (?:long|many)|what is the (?:total|max)|who (?:is|are|was|were|made|voices|plays))\b(?!.*\b(?:do i|should i|can i|must i)\b)")

# Strategy kinds, strongest first. The first kind whose words appear names the reason.
_STRATEGY_KINDS: tuple[tuple[str, re.Pattern[str]], ...] = (
    (
        "boss",
        re.compile(
            r"\bboss(?:es)?\b|\bbeat(?:ing)?\b|\bencounter\b|\bkeep dying\b|\bdying to\b"
            r"|\bwaves?\b|\bstages?\b|\b(?:defeat|defeating|slay|slaying)\b"
            r"|\b(?:kill|killing|take down|taking down)\s+(?:the|a|an|this|that|him|her|it|them)\b"
            r"|" + BOSS_ON_ME
        ),
    ),
    (
        "stuck",
        re.compile(
            r"\bstuck\b|\bget(?:ting)? past\b|\bwhat should i try\b"
            # What a player asks when they cannot see the way on, by the shape of the question
            # (the player's own trouble, "I" or "my"), not by one game's words.
            r"|\bwhat am i (?:missing|doing wrong|not seeing|supposed to do)\b"
            r"|\bwhat (?:do|should) i do (?:next|now|here|about (?:this|that|it|them))\b"
            r"|\bwhat(?:'s| is) (?:next|the next step)\b|\bwhat now\b"
            r"|\b(?:how (?:do|should|can) i|(?:good|best|right) way to) "
            r"(?:deal with|handle|counter|approach|tackle|survive|fight|cope with)\b"
            r"|\b(?:good|best|right) way to (?:get past|beat|stop|avoid|deal|handle)\b"
        ),
    ),
    (
        "choice",
        re.compile(
            r"\bwhich (?:upgrade|skill|perk|weapon|talent)s?\b|\bskill points?\b"
            r"|\bwhat should i (?:take|pick|upgrade|spend)\b|\bshould i (?:take|pick|upgrade)\b"
        ),
    ),
    (
        "place",
        re.compile(
            r"\bpuzzles?\b|\bwhere do i go\b|\bwhat'?s ahead\b|\bwhat is ahead\b"
            r"|\bahead\b.*\bspoilers?\b|\btips? for\b"
            r"|\bwhere (?:should|do|can|to) (?:i )?(?:go|head|look)(?: next)?\b|\bwhere next\b"
            r"|" + PLACE_TO_PLACE
        ),
    ),
)

# A short sign-off ("thanks, that helped!", "that worked", "got him", "nice one", "perfect, thank
# you"). The borrowed courtesy check only knows whole stock phrases. Here every word must be a
# cheer word, so anything that goes on to complain or to ask ("ok but it still crashes", "ok how
# do i beat him") is not a sign-off and is judged by what it says. It never carries on.
_CHEER_ANCHORS = frozenset({
    "thanks", "thank", "thx", "ty", "cheers", "great", "perfect", "awesome", "nice", "cool", "ok",
    "okay", "worked", "works", "fixed", "helped", "solved", "done", "finally", "good", "brilliant",
    "sweet", "amazing", "excellent", "lovely", "wow", "yay", "yes", "yep", "got", "beat", "killed",
    "won", "did",
})
_CHEER_FILLER = frozenset({
    "you", "that", "it", "him", "her", "them", "one", "i", "me", "so", "much", "very", "lot",
    "a", "all", "now", "the", "my", "man", "mate", "dude", "bro", "for", "help", "was", "is",
    "just", "really", "thankyou",
})
_SIGN_OFF_MAX_WORDS = 6

# What a person types straight after an answer that did not do the job, or to ask for more of it:
# "didn't work", "still not working", "same thing", "why", "then what". Only ever carried on, and
# only the whole short question, so a real new question is never swallowed.
_FAILURE_FOLLOWUP = re.compile(
    r"^(?:(?:ok|okay|so|well|but|hmm|nope|no|and|yeah|yes) )*"
    r"(?:(?:that|it|this|those|these|the same|same thing) )?(?:still |also )?"
    r"(?:(?:did ?n[o']?t|didnt|did not|does ?n[o']?t|doesnt|does not|is ?n[o']?t|isnt|are ?n[o']?t|arent|not|never|won'?t|wont) "
    r"(?:work|working|worked|help|helped|fix|fixed|change|changed|do anything|solve|solved)(?: (?:either|again|at all|for me|still))?"
    r"|same (?:thing|problem|error|issue|result|result again)(?: (?:happens|happened|again|still))?"
    r"|still (?:the same|broken|happening|there|nothing|no luck)"
    r"|no luck|no change|nothing happened|nothing changed|nothing"
    r"|why(?: not| is that| does that happen| though)?"
    r"|(?:then |and then )?what(?: now| next| else|'?s next)?|what happens (?:now|next)|now what|then what"
    r"|what else|anything else|and then|still)$"
)
_FAILURE_MAX_WORDS = 8

# "Tell me more", "go on", "continue": a request for more of the last answer, whatever its mode.
# Only the whole short question, so "tell me more about the boss" is read for what it names.
_CONTINUE_REQUEST = re.compile(
    r"^(?:(?:ok|okay|so|and|yes|yeah|please|just|can you|could you|can u|go ahead and) )*"
    r"(?:tell me more|go on|continue|keep going|carry on|more|say more|explain more|elaborate|"
    r"expand(?: on (?:that|it|this))?|go ahead|proceed)(?: (?:please|pls|then|again))?"
    r"(?: (?:about|on) (?:it|that|this|them))?$"
)

# "Tell me more about the second phase", "ok thanks, tell me more", "more details please": a request
# for more, with or without a topic the rules do not know. Read after the Strategy kinds, so "tell me
# more about the boss" is still a boss question.
_MORE_ABOUT = re.compile(
    r"^(?:(?:ok|okay|so|and|yes|yeah|please|thanks|thank you|cool|nice|great) )*(?:can you |could you )?"
    r"(?:tell me more|say more|explain more|more details?|more info|more)(?: please)?(?: (?:about|on) .+)?$"
)

# A short question that leans on "it" alone and asks a fact about the game as a product (co-op,
# price, offline, how long it is) is a new quick question, not a follow-up on the last answer.
# Anything that also leans on "that", "its", "him", "her" or "them", or that asks about the thing
# just answered ("How many phases does it have?", "Does it cost stamina?", "Could a mod cause
# that?"), carries on. So the shop words are counted only in shop wording: "cost", "worth" and "free"
# at the end of the question, "mod" with have/support, "how many" only of hours, players and the like.
_HAS_IT = re.compile(r"\bit\b")
_LEANS_ELSEWHERE = re.compile(r"\b(?:that|its|him|her|them)\b")
_PRODUCT_FACT = re.compile(
    r"\b(?:co-?op|multiplayer|single[- ]?player|offline|online|cross[- ]?play|price|genre|hours|"
    r"released?|dlc|achievements?|split[- ]?screen|early access|rated|languages?|platforms?|on sale|"
    r"discount|out yet|controller support|playable)\b"
    r"|\bfree(?: to play)?[?.! ]*$|\bfor free\b"
    r"|\bcosts?(?: (?:money|anything|much))?[?.! ]*$"
    r"|\bworth (?:it|buying|getting|playing|the money|the price|full price)[?.! ]*$"
    r"|\b(?:have|has|support|supports|any|with|use) mods?\b|\bmod (?:support|it)\b|\bmodd(?:ing|able)\b"
    # the same facts said another way: price, release date, a subscription, players, size
    r"|^how much (?:is|does) it\b|\bc[oa]me out\b|\brelease date\b|\bgame pass\b|\bps plus\b"
    r"|\b(?:\d|two|three|four)[- ]?players?\b|\bopen[- ]world\b"
    r"|^how (?:big|large) is it\b|\b(?:file|download|install) size\b"
)
_LENGTH_FACT = re.compile(
    r"^how long (?:is (?:it|the game|the story|the campaign)|to (?:beat|finish|complete)"
    r"|does it take to (?:beat|finish|complete))\b"
    r"|^how many (?:hours|players|people|chapters|levels|missions|acts|endings|worlds|gb)\b"
    r"|^who (?:made|makes|developed|published|voices|plays)\b"
)
_FOLLOWUP_OPENINGS = ("what about", "how about", "and the", "and its")

# "And what about the adds?" starts a follow-up the borrowed check only half knows.
_AND_FOLLOWUP = re.compile(r"^(?:and|also)\s+(?:what|how|the|its|his|her|their|for|then|does|is|do)\b")
_FOLLOWUP_MAX_WORDS = 10

# The borrowed checks, the slowest of which grows with the length of the question, read only the
# first words: a question that long names its trouble early, and our own rules read all of it.
_BORROWED_WORDS = 40

_PLAIN_WORDS = re.compile("[\u2019\u2018\u00b4`]")


def _normal(question: str) -> str:
    return re.sub(r"\s+", " ", _PLAIN_WORDS.sub("'", str(question or "")).lower()).strip()


_WORD = re.compile(r"[a-z0-9]+")


def _is_sign_off(text: str) -> bool:
    if "?" in text:
        return False
    words = _WORD.findall(text.replace("'", ""))
    if not words or len(words) > _SIGN_OFF_MAX_WORDS:
        return False
    if not all(w in _CHEER_ANCHORS or w in _CHEER_FILLER for w in words):
        return False
    return any(w in _CHEER_ANCHORS for w in words)


def _is_failure_followup(text: str) -> bool:
    plain = " ".join(_WORD.findall(text.replace("'", "")))
    return len(plain.split()) <= _FAILURE_MAX_WORDS and _FAILURE_FOLLOWUP.match(plain) is not None


def _is_continue_request(text: str) -> bool:
    plain = " ".join(_WORD.findall(text.replace("'", "")))
    return len(plain.split()) <= _FAILURE_MAX_WORDS and _CONTINUE_REQUEST.match(plain) is not None


def _is_short_followup(question: str, text: str) -> bool:
    if len(text.split()) <= _FOLLOWUP_MAX_WORDS and _AND_FOLLOWUP.match(text) is not None:
        return True
    plain = " ".join(_WORD.findall(text.replace("'", "")))
    if len(plain.split()) <= _FOLLOWUP_MAX_WORDS and _MORE_ABOUT.match(plain) is not None:
        return True
    if not looks_like_followup(question):
        return False
    if text.startswith(_FOLLOWUP_OPENINGS):
        return True
    # "Is it co-op?" leans on "it" alone and asks a new fact about the game, not about the last answer.
    new_fact = _HAS_IT.search(text) is not None and _LEANS_ELSEWHERE.search(text) is None
    return not (new_fact and (_LENGTH_FACT.match(text) or _PRODUCT_FACT.search(text)))


_MAX_CHARS = 2000


def pick_ask_mode(
    question: str, *, game_in_context: bool = True, last_mode: str | None = None, titles: tuple[str, ...] = ()
) -> AutoPick:
    """Which answer style does this question need, and why? First matching rule wins.

    1. A Strategy choice button's own line carries on a Strategy answer.
    2. A stock thank-you, greeting or other junk is a quick question (Speed).
    3. A crash, a freeze, a log, a game that will not open or load, Proton, a stutter or a
       slow-Ollama question is Expert (a common typo of those words counts). A how-to about a
       setting that only a tip matched is Expert too, but is not called a crash question.
    4. A request for every step, the exact numbers or a formula is Expert. "Step by step" with a
       plan, tips, a guide or a strategy, or with a boss, stuck, choice or puzzle word, is Strategy;
       "step by step" alone is Expert.
    5. A short cheer ("that worked", "got him", "perfect, thank you") is a quick question.
    6. A short "that did not work" / "same thing" / "why" / "then what" or "tell me more" / "go on"
       / "continue", after an answer, carries on in that answer's mode.
    7. A boss, a stuck player, a choice between upgrades or a puzzle is Strategy.
    8. A short follow-up ("And its second phase?") stays in the last answer's mode, unless it is a
       new fact about the game that happens to hold "it" ("Is it co-op?").
    9. Anything else is a quick question: Speed.

    ``titles`` are game names the caller knows (the running game, the chat's, the knowledge base's): like the
    well-known ones, their words are never read as things inside a game.

    Only the first 2,000 characters are read. Anything that is not text, and any error inside,
    gives Speed with the "quick" reason: choosing an answer style must never stop a question.
    The cheer sits below 3 and 4 so "ok now it crashes on launch" is judged by what it asks.
    """
    try:
        if not isinstance(question, str):
            return _pick(MODE_SPEED, "quick")
        return _choose(question[:_MAX_CHARS], game_in_context, last_mode, titles)
    except Exception:
        return _pick(MODE_SPEED, "quick")


def _choose(question: str, game_in_context: bool, last_mode: str | None, titles: tuple[str, ...]) -> AutoPick:
    question = _NAME_MASK.sub(" ", question)
    text = _normal(question)
    if is_strategy_followup_question(question):
        return _pick(MODE_STRATEGY, "followup")
    if is_courtesy_or_junk_phrase(question):
        return _pick(MODE_SPEED, "quick")
    borrowed = " ".join(question.split()[:_BORROWED_WORDS])
    repaired = _repair_typos(without_titles(text, titles))
    if (
        _TROUBLE_PATTERN.search(repaired)
        or _has_trouble_words(repaired.split())
        or question_matches_troubleshooting_log_context(borrowed)
        or user_asks_ollama_bonsai_host_or_latency(borrowed)
    ):
        return _pick(MODE_EXPERT, "trouble")
    if question_targets_compat_corpus(borrowed, game_in_context=game_in_context) and not _MODE_SWITCH_ONLY.search(text):
        # A tip alone says nothing broke: a how-to about a setting is answered the same way, under its own words.
        return _pick(MODE_EXPERT, "tip" if is_setting_question(text) else "trouble")
    if _DETAIL_PATTERN.search(text):
        return _pick(MODE_EXPERT, "detail")
    if _STEP_BY_STEP.search(text):
        if _PLAY_HELP.search(text):
            return _pick(MODE_STRATEGY, "plan")
        # "How do I beat Margit step by step?" asks for the same help without the word plan.
        if not _COUNT_FACT.match(text):
            for key, pattern in _STRATEGY_KINDS:
                if pattern.search(text):
                    return _pick(MODE_STRATEGY, key)
        return _pick(MODE_EXPERT, "detail")
    if _is_sign_off(text):
        return _pick(MODE_SPEED, "quick")
    if last_mode in _THREE_MODES and (_is_failure_followup(text) or _is_continue_request(text)):
        return _pick(last_mode, "carry")
    if not _COUNT_FACT.match(text):
        for key, pattern in _STRATEGY_KINDS:
            if pattern.search(text):
                return _pick(MODE_STRATEGY, key)
    if last_mode in _THREE_MODES and _is_short_followup(borrowed, text):
        return _pick(last_mode, "carry")
    return _pick(MODE_SPEED, "quick")


# The first pick after a load took 6 to 7 ms (the router and the patterns warm up); one throwaway
# pick here keeps the first real one under the Deck's 5 ms line.
pick_ask_mode("warm up: what does the Scout class do best in this game?")
