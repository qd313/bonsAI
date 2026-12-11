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


# "crash into me" is a boss doing something, not the game falling over.
_TROUBLE_PATTERN = re.compile(
    r"\bcrash(?:es|ed|ing)?\b(?!\s+(?:in)?to\b)"
    r"|\bfreez(?:e|es|ing)\b|\bfrozen\b"
    r"|\blogs\b|\blog file|\b(?:check|read|send) (?:my |the )?log\b|\b(?:error|crash) log\b"
    r"|\bollama\b|\blag(?:s|gy|ging)?\b|\bproton\b|\bblack screen\b|\bstutter(?:s|ing)?\b|\bknown issues\b"
    r"|\b(?:won'?t|will not|doesn'?t|does not|can'?t|cannot|fails? to)\s+(?:launch|start|open|boot)\b"
    r"|\b(?:frame ?rate|fps) drops?\b|\blow fps\b|\berror code\b"
)

_DETAIL_PATTERN = re.compile(
    r"\bevery (?:step|upgrade|item|skill|detail|quest|weapon|stat)\b"
    r"|\bfull (?:[a-z]+ ){0,2}(?:build|guide|walkthrough|list)\b"
    r"|\bexact(?:ly)?\b|\bwith (?:the )?(?:numbers|examples?|formulas?|math)\b"
    r"|\bformulas?\b|\bwalk me through\b|\bcompare all\b"
    r"|\bin (?:full )?detail\b|\bin[- ]depth\b|\bwhole [a-z]+ tree\b|\bstep[- ]by[- ]step\b"
)

# Strategy kinds, strongest first. The first kind whose words appear names the reason.
_STRATEGY_KINDS: tuple[tuple[str, re.Pattern[str]], ...] = (
    (
        "boss",
        re.compile(
            r"\bboss(?:es)?\b|\bbeat(?:ing)?\b|\bencounter\b|\bkeep dying\b|\bkeep dies\b"
            r"|\bwaves?\b|\bstages?\b|\bdreadnought\b|\bdying to\b"
        ),
    ),
    ("stuck", re.compile(r"\bstuck\b|\bget(?:ting)? past\b|\bwhat should i try\b")),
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

_PLAIN_WORDS = re.compile(r"[’]")


def _normal(question: str) -> str:
    return re.sub(r"\s+", " ", _PLAIN_WORDS.sub("'", str(question or "")).lower()).strip()


def _is_sign_off(text: str) -> bool:
    return (
        "?" not in text
        and len(text.split()) <= _SIGN_OFF_MAX_WORDS
        and _SIGN_OFF.match(text) is not None
    )


def pick_ask_mode(
    question: str, *, game_in_context: bool = True, last_mode: str | None = None
) -> AutoPick:
    """Which answer style does this question need, and why? First matching rule wins.

    1. A Strategy choice button's own line carries on a Strategy answer.
    2. A thank-you, a greeting or other junk is a quick question (Speed).
    3. A crash, a log, Proton, a stutter or a slow-Ollama question is Expert.
    4. A request for every step, the exact numbers or a formula is Expert.
    5. A boss, a stuck player, a choice between upgrades or a puzzle is Strategy.
    6. A short follow-up ("And its second phase?") stays in the last answer's mode, when
       `last_mode` is one of the three. It sits below rules 2 to 5 on purpose, so a thank-you,
       a crash word or a boss word is never carried on.
    7. Anything else is a quick question: Speed.
    """
    text = _normal(question)
    if is_strategy_followup_question(question):
        return _pick(MODE_STRATEGY, "followup")
    if is_courtesy_or_junk_phrase(question) or _is_sign_off(text):
        return _pick(MODE_SPEED, "quick")
    if (
        _TROUBLE_PATTERN.search(text)
        or question_matches_troubleshooting_log_context(question)
        or user_asks_ollama_bonsai_host_or_latency(question)
        or question_targets_compat_corpus(question, game_in_context=game_in_context)
    ):
        return _pick(MODE_EXPERT, "trouble")
    if _DETAIL_PATTERN.search(text):
        return _pick(MODE_EXPERT, "detail")
    for key, pattern in _STRATEGY_KINDS:
        if pattern.search(text):
            return _pick(MODE_STRATEGY, key)
    if last_mode in _THREE_MODES and looks_like_followup(question):
        return _pick(last_mode, "carry")
    return _pick(MODE_SPEED, "quick")
