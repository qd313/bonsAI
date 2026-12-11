"""Title: Auto mode's choosing rules

Purpose: Reads one question's words and says which of the three answer styles it needs
(Speed, Strategy or Expert) and why, in one short plain sentence. `pick_ask_mode()` is the
only entry point; it is pure (no AI, no network, no files, no settings) and returns an
`AutoPick` of the mode, a reason key and the reason's words.
Used for: Auto mode (plan 110b). The one running the question reads the pick once, at the
start of a question, and hands the three-mode answer path an ordinary mode. Nothing past
that point ever sees "auto".
Solves: A player who does not want to choose a style per question still gets a short fact
answer for a quick question, a stepwise one for a boss or a puzzle, and the full treatment
for a crash, a log or a request for every detail.
Does not: Talk to the AI, read or write the saved mode, change any classifier it borrows,
or put any word of the question into the reason. The reasons are a fixed table
(`AUTO_REASONS`), so no question word reaches a log line, a status field or a saved field.
"""

from __future__ import annotations

import re
from dataclasses import dataclass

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
    "detail": "you asked for every detail.",
    "boss": "this reads like a boss question.",
    "stuck": "this reads like you are stuck.",
    "choice": "this reads like a choice between upgrades.",
    "place": "this reads like a level or puzzle question.",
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


# "crash into me" is a boss doing something, not the game falling over; "freeze enemies" is a
# power, not the Deck locking up; "oak logs" is an item. Only a game, a Deck or a screen that
# freezes, a game log being read, or a game that will not open or load counts as trouble.
_GAME_THING = r"(?:game|deck|screen|steam|system|plugin|app|controller|it|everything)"
_NEG = r"(?:won'?t|wont|will not|doesn'?t|doesnt|does not|don'?t|dont|can'?t|cant|cannot|fails? to|never)"
_TROUBLE_PATTERN = re.compile(
    r"\bcrash(?:es|ed|ing)?\b(?!\s+(?:in)?to\b)"
    # a freeze said plainly
    rf"|\b{_GAME_THING}\s+(?:keeps\s+|just\s+|suddenly\s+|randomly\s+|always\s+)*(?:froze|locks? up|locked up|is frozen|got frozen|gets frozen|was frozen|has frozen)\b"
    rf"|\b(?:game|deck|screen|steam|system|plugin|app|controller)\s+(?:keeps\s+|just\s+|randomly\s+|always\s+)*freez(?:es|ing)\b"
    r"|\bit freezes (?:up|at|on|when|during|after|every|randomly|again)\b"
    r"|\bfreezed\b|\bstarted freezing\b|\bfreezing (?:randomly|constantly|a lot|all the time|on me|again|mid)\b"
    r"|\b(?:game|deck|screen|steam|system|plugin|app|controller)\s+(?:is|was|has been|been|started|starts|keeps)\s+(?:\w+\s+)?freez(?:ing|ed)\b"
    r"|\bkeeps? freezing\b|\bfreez(?:es|ing) (?:my|the|up)\b|\bfroze up\b|\bfrozen (?:screen|game|up)\b"
    # a game log
    r"|\blog file|\b(?:error|crash|proton|steam|game|decky|system|plugin|journal|debug)\s+logs?\b"
    r"|\b(?:check|read|send|share|view|paste|attach|upload|show|see|look at)\s+(?:my |the |your |these |those |this )?logs?\b"
    r"|\blogs? (?:says?|shows?|reads?|output|lines?|entry|entries|messages?|has|have|is full)\b"
    r"|\b(?:in|into|from) the log\b(?!\s*(?:book|cabin|pile|house))"
    r"|\bollama\b|\blag(?:s|gy|ging)?\b|\bproton\b|\bblack screen\b|\bstutter(?:s|ing)?\b|\bknown issues\b"
    # a game that closes, will not open, or will not load
    rf"|\b{_NEG}\s+(?:launch|start|open|boot|load|loading|run)\b"
    r"|\b(?:keeps?|kept)\s+(?:closing|quitting|exiting|shutting down|restarting|rebooting)\b"
    r"|\b(?:game|app|deck|steam)\s+(?:keeps\s+)?(?:closes|closing|quits|exits|shuts down)\b"
    r"|\bcloses? (?:by |on )?(?:itself|its own)\b|\b(?:kicks?|boots?|throws?|dumps?) me (?:back )?(?:out|to)\b"
    # crash to desktop, said other ways ("CTD", "kicked back to the desktop")
    r"|\bctd\b|\b(?:kick(?:s|ed)?|boot(?:s|ed)?|throw(?:s|n)?|threw|dump(?:s|ed)?|sent)\b[^.?!]{0,20}\b(?:back )?(?:out )?to (?:the )?(?:desktop|game mode|home screen)\b"
    r"|\b(?:goes|went|going|falls|fell|bounces|bounced)\s+(?:back\s+)?(?:out\s+)?to\s+(?:the\s+)?(?:desktop|game mode|home screen)\b"
    # a game that does not appear: "says it's running but nothing shows up"
    r"|\b(?:says?|saying|shows?|showing)\s+(?:it'?s |it is |its |as )?(?:running|launched|started)\b"
    r"|\brunning\b[^.?!]{0,30}\b(?:nothing (?:shows?|happens|appears|comes up|loads)|no (?:window|picture|screen|image)|can'?t see)\b"
    r"|\bnothing (?:happens|appears|shows up|comes up|launches|opens) (?:when|after) i (?:launch|start|click play|press play|open|hit play)\b"
    r"|\b(?:game|app|window|screen)\s+(?:doesn'?t|doesnt|won'?t|wont|never|does not|will not)\s+(?:show up|appear|come up|display)\b"
    # a hung game: stuck on a loading or black screen is trouble, not a stuck player
    r"|\bstuck (?:on|at|in) (?:the |a |an |my )?(?:loading|load|boot|splash|startup|logo|black|blank|white)\b"
    r"|\bstuck loading\b|\b(?:infinite|endless) loading\b|\bloading (?:forever|never ends)\b"
    r"|\b(?:never|won'?t|wont|doesn'?t|doesnt)\s+(?:finish|stops?)\s+loading\b"
    r"|\b(?:frame ?rate|fps) drops?\b|\blow fps\b|\berror code\b"
)

# A common typo of a trouble word ("crashign", "crahses", "crsh", "lanuch") is read as the word.
# One letter off (a letter missing, added, wrong, or two next to each other swapped). Real words
# that sit one letter away are left alone.
# Proper names and items that hold a trouble word but say nothing about the game falling over.
# Only whole titles and items are listed: "Crash Bandicoot keeps crashing" still counts.
_NAME_MASK = re.compile(
    r"\bcrash (?:bandicoot|team racing|nitro kart|bash|of the titans|twinsanity|tag team racing)\b"
    r"|\bproton (?:pack|cannon|beam|gun|torpedoes?|grenades?|blaster|rifle|launcher)\b",
    re.IGNORECASE,
)

_TYPO_TARGETS = (
    "crash", "crashes", "crashed", "crashing", "freeze", "freezed", "freezes", "freezing", "froze",
    "frozen", "launch", "launches", "launched", "launching",
)
_TYPO_FIRST_LETTERS = frozenset(w[0] for w in _TYPO_TARGETS)
_TYPO_REAL_WORDS = frozenset({
    "cash", "clash", "crass", "crush", "crushes", "crushed", "crushing", "lunch", "lunches",
    "frees", "freed", "froze", "crashes", "crasher", "crater", "craves", "frozen",
})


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


def _repair_typos(text: str) -> str:
    out = []
    for word in text.split(" "):
        n = len(word)
        if 4 <= n <= 9 and word[0] in _TYPO_FIRST_LETTERS and word not in _TYPO_REAL_WORDS and word not in _TYPO_TARGETS:
            for target in _TYPO_TARGETS:
                if target[0] == word[0] and _within_one(word, target):
                    word = target
                    break
        out.append(word)
    return " ".join(out)


# "exact" is a request for numbers; "what exactly does the Scout do" is a plain question.
_DETAIL_PATTERN = re.compile(
    r"\bevery (?:step|upgrade|item|skill|detail|quest|weapon|stat)\b"
    r"|\bfull (?:[a-z]+ ){0,2}(?:build|guide|walkthrough|list)\b"
    r"|\bexact\b|\bexplain exactly\b|\bwith (?:the )?(?:numbers|examples?|formulas?|math)\b"
    r"|\bformulas?\b|\bwalk me through\b|\bcompare all\b"
    r"|\bin (?:full )?detail\b|\bin[- ]depth\b|\bwhole [a-z]+ tree\b|\bstep[- ]by[- ]step\b"
)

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

# "And what about the adds?" starts a follow-up the borrowed check only half knows.
_AND_FOLLOWUP = re.compile(r"^(?:and|also)\s+(?:what|how|the|its|his|her|their|for|then|does|is|do)\b")
_FOLLOWUP_MAX_WORDS = 10

# The borrowed checks, the slowest of which grows with the length of the question, read only the
# first words: a question that long names its trouble early, and our own rules read all of it.
_BORROWED_WORDS = 40

_PLAIN_WORDS = re.compile(r"[\u2019]")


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


def _is_short_followup(question: str, text: str) -> bool:
    if looks_like_followup(question):
        return True
    return len(text.split()) <= _FOLLOWUP_MAX_WORDS and _AND_FOLLOWUP.match(text) is not None


_MAX_CHARS = 2000


def pick_ask_mode(
    question: str, *, game_in_context: bool = True, last_mode: str | None = None
) -> AutoPick:
    """Which answer style does this question need, and why? First matching rule wins.

    1. A Strategy choice button's own line carries on a Strategy answer.
    2. A stock thank-you, greeting or other junk is a quick question (Speed).
    3. A crash, a freeze, a log, a game that will not open or load, Proton, a stutter or a
       slow-Ollama question is Expert (a common typo of those words counts).
    4. A request for every step, the exact numbers or a formula is Expert.
    5. A short cheer ("that worked", "got him", "perfect, thank you") is a quick question.
    6. A short "that did not work" / "same thing" / "why" / "then what", after an answer, carries
       on in that answer's mode.
    7. A boss, a stuck player, a choice between upgrades or a puzzle is Strategy.
    8. A short follow-up ("And its second phase?") stays in the last answer's mode.
    9. Anything else is a quick question: Speed.

    Only the first 2,000 characters are read. Anything that is not text, and any error inside,
    gives Speed with the "quick" reason: choosing an answer style must never stop a question.
    The cheer sits below 3 and 4 so "ok now it crashes on launch" is judged by what it asks.
    """
    try:
        if not isinstance(question, str):
            return _pick(MODE_SPEED, "quick")
        return _choose(question[:_MAX_CHARS], game_in_context, last_mode)
    except Exception:
        return _pick(MODE_SPEED, "quick")


def _choose(question: str, game_in_context: bool, last_mode: str | None) -> AutoPick:
    question = _NAME_MASK.sub(" ", question)
    text = _normal(question)
    if is_strategy_followup_question(question):
        return _pick(MODE_STRATEGY, "followup")
    if is_courtesy_or_junk_phrase(question):
        return _pick(MODE_SPEED, "quick")
    borrowed = " ".join(question.split()[:_BORROWED_WORDS])
    if (
        _TROUBLE_PATTERN.search(_repair_typos(text))
        or question_matches_troubleshooting_log_context(borrowed)
        or user_asks_ollama_bonsai_host_or_latency(borrowed)
        or question_targets_compat_corpus(borrowed, game_in_context=game_in_context)
    ):
        return _pick(MODE_EXPERT, "trouble")
    if _DETAIL_PATTERN.search(text):
        return _pick(MODE_EXPERT, "detail")
    if _is_sign_off(text):
        return _pick(MODE_SPEED, "quick")
    if last_mode in _THREE_MODES and _is_failure_followup(text):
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
pick_ask_mode("warm up: how do I beat the boss? the game crashes")
