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
# power, not the Deck locking up. Only a game, a Deck or a screen that freezes counts.
_FREEZE_SUBJECT = r"(?:game|deck|screen|steam|system|plugin|app|controller)"
_TROUBLE_PATTERN = re.compile(
    r"\bcrash(?:es|ed|ing)?\b(?!\s+(?:in)?to\b)"
    rf"|\b{_FREEZE_SUBJECT}\s+(?:keeps\s+|just\s+|randomly\s+|always\s+)*(?:freez(?:es|ing)|froze|locks? up)\b"
    r"|\bkeeps? freezing\b|\bfreez(?:es|ing) (?:my|the|up)\b|\bfrozen (?:screen|game|up)\b"
    r"|\blogs\b|\blog file|\b(?:check|read|send) (?:my |the )?log\b|\b(?:error|crash) log\b"
    r"|\bollama\b|\blag(?:s|gy|ging)?\b|\bproton\b|\bblack screen\b|\bstutter(?:s|ing)?\b|\bknown issues\b"
    r"|\b(?:won'?t|will not|doesn'?t|does not|can'?t|cannot|fails? to)\s+(?:launch|start|open|boot)\b"
    r"|\b(?:frame ?rate|fps) drops?\b|\blow fps\b|\berror code\b"
)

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
_COUNT_FACT = re.compile(r"^(?:how (?:long|many)|what is the (?:total|max))\b(?!.*\b(?:do i|should i|can i|must i)\b)")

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

# A short sign-off that is not a question ("thanks, that helped!"). The borrowed courtesy check
# only knows whole stock phrases, so a thank-you with a few more words would otherwise be carried
# on as a follow-up. A question mark, or more than six words, means the person is asking something.
_SIGN_OFF = re.compile(
    r"^(?:thanks|thank you|thx|ty|cheers|great|perfect|awesome|nice|cool|ok|okay|got it)\b"
)
_SIGN_OFF_MAX_WORDS = 6

# "And what about the adds?" starts a follow-up the borrowed check only half knows.
_AND_FOLLOWUP = re.compile(r"^(?:and|also)\s+(?:what|how|the|its|his|her|their|for|then|does|is|do)\b")
_FOLLOWUP_MAX_WORDS = 10

# The borrowed checks, the slowest of which grows with the length of the question, read only the
# first words: a question that long names its trouble early, and our own rules read all of it.
_BORROWED_WORDS = 40

_PLAIN_WORDS = re.compile(r"[\u2019]")


def _normal(question: str) -> str:
    return re.sub(r"\s+", " ", _PLAIN_WORDS.sub("'", str(question or "")).lower()).strip()


def _is_sign_off(text: str) -> bool:
    return (
        "?" not in text
        and len(text.split()) <= _SIGN_OFF_MAX_WORDS
        and _SIGN_OFF.match(text) is not None
    )


def _is_short_followup(question: str, text: str) -> bool:
    if looks_like_followup(question):
        return True
    return len(text.split()) <= _FOLLOWUP_MAX_WORDS and _AND_FOLLOWUP.match(text) is not None


def pick_ask_mode(
    question: str, *, game_in_context: bool = True, last_mode: str | None = None
) -> AutoPick:
    """Which answer style does this question need, and why? First matching rule wins.

    1. A Strategy choice button's own line carries on a Strategy answer.
    2. A stock thank-you, greeting or other junk is a quick question (Speed).
    3. A crash, a log, Proton, a stutter or a slow-Ollama question is Expert.
    4. A request for every step, the exact numbers or a formula is Expert.
    5. A boss, a stuck player, a choice between upgrades or a puzzle is Strategy.
    6. A short sign-off ("thanks, that helped!") is a quick question.
    7. A short follow-up ("And its second phase?") stays in the last answer's mode, when
       `last_mode` is one of the three.
    8. Anything else is a quick question: Speed.

    The sign-off sits just above the follow-up on purpose: "ok now it crashes on launch" starts
    like a thank-you and must still reach the crash rule. For the same reason the follow-up sits
    below 3 to 5, so a crash word or a boss word is never carried on.
    """
    text = _normal(question)
    if is_strategy_followup_question(question):
        return _pick(MODE_STRATEGY, "followup")
    if is_courtesy_or_junk_phrase(question):
        return _pick(MODE_SPEED, "quick")
    borrowed = " ".join(str(question or "").split()[:_BORROWED_WORDS])
    if (
        _TROUBLE_PATTERN.search(text)
        or question_matches_troubleshooting_log_context(borrowed)
        or user_asks_ollama_bonsai_host_or_latency(borrowed)
        or question_targets_compat_corpus(borrowed, game_in_context=game_in_context)
    ):
        return _pick(MODE_EXPERT, "trouble")
    if _DETAIL_PATTERN.search(text):
        return _pick(MODE_EXPERT, "detail")
    if not _COUNT_FACT.match(text):
        for key, pattern in _STRATEGY_KINDS:
            if pattern.search(text):
                return _pick(MODE_STRATEGY, key)
    if _is_sign_off(text):
        return _pick(MODE_SPEED, "quick")
    if last_mode in _THREE_MODES and _is_short_followup(borrowed, text):
        return _pick(last_mode, "carry")
    return _pick(MODE_SPEED, "quick")
