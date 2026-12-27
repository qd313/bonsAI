"""Title: Spotting "what's my power limit right now" questions

Purpose: The Ask box gets power-related questions in several shapes: "what's my
TDP right now", "set my TDP to 12 watts", "what TDP should I use for this
game". This file spots the first kind -- a plain question about the current
power cap -- so the plugin can answer it directly from the Deck's own numbers
instead of waiting on the AI model to reply. It also reads a proposed new power
cap and clock speed back out of the model's own reply, and can remove that
proposal from the words a person actually sees. A proposal is only read when the
words around it are about power too: a boss answer that carries a copy of the
prompt's example block gives no suggestion. Last, it holds the word rules that say
whether a question or an answer is about the Deck's power and performance at all.
Used for: deciding, before a question reaches the model, whether it is a
"what is it right now" question the plugin can answer itself; reading a
proposed new power cap out of the model's reply and keeping it inside the
Deck's real limits; and cleaning that same proposal out of a reply's visible
text once it has been used, so a person is not shown raw computer-readable
text in the middle of a sentence.
Solves: a plain "what's my TDP" question would otherwise wait on a full model reply
just to report a number the plugin already had. And without the last part, the
model's raw suggestion -- a line that looks like `{"tdp_watts": 12, ...}` --
could show up in the middle of a reply meant for a person to read.
The word rules exist because one word is not enough: "thermal", "battery", "watts" and
"performance" are all things inside games too. Such a word counts only beside a second power
word, or when the Deck is named.
Does not: change the power cap itself or talk to the hardware -- see
tdp_service for that. Recognizing a "what is it now" question is done by
matching the wording, not by asking the model, so an unusually worded question
may fall through to the model instead of being answered directly.
"""

import json
import re
from typing import Optional

from backend.power.tdp_block import take_out_power_block


def is_current_tdp_read_intent(question: str) -> bool:
    """True when the user wants to *read* the current TDP cap, not change or recommend one."""
    t = (question or "").strip().lower()
    if not t:
        return False
    if "tdp" not in t and "thermal design power" not in t:
        return False
    excl = (
        "recommend",
        "suggest",
        "set tdp",
        "set my tdp",
        "change ",
        "increase",
        "decrease",
        "lower my",
        "raise my",
        "cap at",
        "best tdp",
        "optimal tdp",
        "should i",
        "should i use",
        "optimize for",
    )
    if any(s in t for s in excl):
        return False
    if re.search(
        r"\b(what|how much)\b.{0,40}\b(tdp|watts?)\b",
        t,
    ) and "current" in t:
        return True
    if re.search(r"\b(what|how much)\b.{0,20}\b(current|the)\b.{0,20}\b(tdp|watts?)\b", t):
        return True
    if re.search(
        r"\b(current|read|right now|present|actual)\b.{0,30}\b(tdp|watts?)\b",
        t,
    ):
        return True
    if re.search(
        r"\b(tdp|watts?)\b.{0,20}\b(is|are|am i|we at|we running)\b",
        t,
    ):
        return True
    if re.search(r"\bwhat tdp (is|am|are|right now)\b", t) or re.search(r"\bhow much tdp\b", t):
        return True
    return "what's" in t and "tdp" in t


# Things in games that are spelled like power words. They are cut out before any rule below looks:
# a "stutter step" is a fighting move, an "fps game" is a shooter, a flashlight has its own battery.
_GAME_SENSES_RE = re.compile(
    r"\bstutter[\s-]*step\w*|"
    r"(?<!\d\s)\bfps\s+(?:games?|genre|shooters?|titles?|campaigns?)\b|"
    r"\b(?:flashlight|torch|camera|camcorder|lantern|car|suit|power\s+cell)(?:'?s)?\s+batter(?:y|ies)\b|"
    r"\bperformance\s+(?:rank\w*|rating|review|score|grade|bonus|evaluation|report)\b|"
    r"\bperformance of (?:the|a|an|this|that) (?:play|show|band|opera|song|concert|actor|singer|dancer)s?\b",
    re.IGNORECASE,
)


def without_game_senses(text: str) -> str:
    """``text`` with the game things that only look like power words taken out."""
    return _GAME_SENSES_RE.sub(" ", str(text or ""))


# "Save power" can be a game's own power: a meter or a move saved for the boss, a wire cut to a laser
# grid, or anything said about Five Nights at Freddy's, whose nights run on a power meter. Only the
# words up to the thing in the game are cut, so "... so my battery lasts" further on still counts, and
# "save power for a long flight", "lower power to the GPU" and "on my Deck" stay Deck talk.
_SAVE_POWER = r"\b(?:save|saving|reduce|lower|cut)\s+(?:some\s+)?power\b"
_GAME_POWER_RE = re.compile(
    _SAVE_POWER + r"\s+(?:(?:for|until|till|before|against)\s+(?:[\w']+\s+){0,3}?"
    r"(?:boss(?:es)?|fight|battle|finale|phase|wave|round|enem(?:y|ies)|raid|duel|ultimate|attack|combo)\b"
    r"|to\s+(?:the|a|an|that|this)\s+(?!(?:steam\s*)?deck\b|[cgd]pu\b|apu\b|chip\b|screen\b|display\b|fans?\b)\w+)",
    re.IGNORECASE,
)
_POWER_METER_GAME_RE = re.compile(r"\b(?:fnaf|five\s+nights\s+at\s+freddy['’]?s?)\b", re.IGNORECASE)


def without_game_power(question: str, game: str = "") -> str:
    """``question`` without the words that save or cut a game's own power. ``game`` is the one running."""
    q = _GAME_POWER_RE.sub(" ", str(question or ""))
    if _POWER_METER_GAME_RE.search(f"{q} {game}") and not re.search(r"\bdeck\b", q, re.IGNORECASE):
        q = re.sub(_SAVE_POWER, " ", q, flags=re.IGNORECASE)
    return q


# "the deck of the ship" and a bare "deck" (cards) are not the Steam Deck. Its own menu names it too.
_DECK_NAMED_RE = re.compile(
    r"\bsteam\s*deck\b|\bsteamos\b|\bqam\b|\bquick\s+access\b|\b(?:my|the|this|on)\s+deck\b(?!\s+of\b)",
    re.IGNORECASE,
)

# One of these alone is enough: none of them means anything else in a game.
_POWER_ALONE = (
    r"\b(?:tdp|wattage|gpu|fps|frame\s*rate|frame\s*limit|frametime|frame\s*pacing|"
    r"battery\s+(?:life|drain|saving|saver)|power\s*(?:limit|cap|saving|profile|draw))\b"
)

# Ways to say something runs badly. In order beside the word, not anywhere in the sentence: "slow the
# performance of the play" and "the boss fight is slow" are not complaints about the Deck.
_COMPLAINT = (
    r"(?:awful|horrible|horrendous|terrible|atrocious|slow|slower|sluggish|laggy|choppy|janky|jittery|unstable|"
    r"unplayable|garbage|trash|crap|drop(?:s|ped|ping)?|dips?|tank(?:s|ed|ing)|suck(?:s|ed)?|suffers?)"
)
_PERFORMANCE_COMPLAINT = (
    rf"\bperformance[\s,]+(?:[\w']+[\s,]+){{0,6}}{_COMPLAINT}\b|\b{_COMPLAINT}\s+performance\b|"
    r"\bfix(?:es|ing)?\s+(?:[\w']+\s+){0,2}performance\b|\b(?:laggy|choppy)\b"
)
_BATTERY_COMPLAINT = (
    r"\b(?:kill|eat|drain|burn|chew|destroy|murder|hog|suck|wreck|ruin)(?:s|es|ed|ing)?\s+(?:through\s+|up\s+|down\s+)?(?:all\s+)?(?:of\s+)?(?:my\s+)?battery\b|"
    r"\bbattery\s+(?:[\w']+\s+){0,2}(?:runs?|running|ran|go|goes|going|went)\s+(?:out|down|flat)\s+"
    r"(?:(?:so|too|very|really|super)\s+)?(?:fast|faster|quick|quickly|early|soon)\b|"
    r"\bmy\s+battery\s+(?:[\w']+\s+){0,2}runs?\s+out\b|"
    r"\bbattery\s+(?:is|gets|seems)\s+(?:[\w']+\s+)?(?:awful|horrible|terrible|bad|poor|garbage|trash)\b|\bbattery\s+sucks\b"
)

_WATTS_PAIR = (
    r"\bwatts?\b",
    r"\b(?:limit|cap|set|draw|lower|battery|performance)\b|\b\d+\s*watts?\b|"
    r"\bhow\s+many\s+watts\s+(?:should|can|does\s+(?:this|the|my)\s+game)\b",
)
_THERMAL_PAIR = (
    r"\bthermals?\b",
    r"\b(?:throttl\w*|limits?|paste|temperatures?|overheat\w*|battery|performance|cpu|deck)\b",
)

# (word, second words). The word counts only when a second word is there too, or the Deck is named.
_QUESTION_PAIRS = (
    _WATTS_PAIR,
    _THERMAL_PAIR,
    (
        r"\bbatter(?:y|ies)\b",
        r"\bbatter(?:y|ies)\s+(?:\w+\s+)?(?:lasts?|lasting|drain\w*|dies|dying|usage|use|percent\w*|optimi\w*|limit|tips)\b|\bhow\s+much\s+battery\b|"
        r"\b(?:sav(?:e|ing)|extend|preserve|conserve|stretch|improve|optimi[sz]e)\s+(?:\w+\s+){0,2}battery\b|"
        r"\bon\s+battery\b|\b(?:hours?|performance|efficiency)\b|" + _BATTERY_COMPLAINT,
    ),
    (
        r"\bperformance\b",
        r"\b(?:improve|better|best|boost|increase|maximi[sz]e|optimi\w*|balance|bad|poor|terrible|low|worse|"
        r"settings?|tweaks?|tips|mode|issues?|problems?|graphics|overlay|battery|efficiency|sweet\s*spot|runs?|running)\b|"
        + _PERFORMANCE_COMPLAINT,
    ),
    (r"\befficiency\b", r"\b(?:sweet\s*spot|battery|performance|cpu)\b"),
    (r"\bsweet\s*spot\b", r"\b(?:efficiency|battery|performance|graphics|settings?)\b"),
    (r"\bboost\s*mode\b", r"\b(?:battery|performance|cpu)\b"),
    (r"\b(?:over|under)clock\b", r"\b(?:cpu|apu|mhz|ram)\b"),
    (r"\bapu\b", r"\b(?:clocks?|cpu|mhz|temperatures?|usage)\b"),
    (r"\bmhz\b", r"\b(?:clocks?|cpu|apu|ram)\b"),
)


def _has_power_words(text: str, alone: str, pairs: tuple[tuple[str, str], ...]) -> bool:
    """True for one word that is enough alone, or a weaker one with company (a second word, the Deck)."""
    if re.search(alone, text, re.IGNORECASE):
        return True
    deck_named = _DECK_NAMED_RE.search(text) is not None
    return any(
        re.search(word, text, re.IGNORECASE) and (deck_named or re.search(second, text, re.IGNORECASE))
        for word, second in pairs
    )


# "stutter" is a performance complaint and nothing else once "stutter step" is cut out. The answer
# reader below does not take it: advice about stutter alone is no reason to show a power button.
_QUESTION_ALONE = _POWER_ALONE + r"|\bstutter(?:s|ed|ing|y)?\b"


def question_is_about_power_or_performance(question: str) -> bool:
    """True when the question is about the Deck's own power or performance, not a thing in a game."""
    return _has_power_words(without_game_senses(question), _QUESTION_ALONE, _QUESTION_PAIRS)


def question_asks_about_watts(question: str) -> bool:
    """True for "wattage", or "watts" with company. Watts alone can be money (Pokemon Sword)."""
    return _has_power_words(str(question or ""), r"\bwattage\b", (_WATTS_PAIR,))


def question_asks_power_sweet_spot(question: str) -> bool:
    """True for the best balance of battery and speed. A "sweet spot" alone can be on a boss."""
    q = str(question or "")
    return re.search(r"\bsweet\s*spot\b", q, re.IGNORECASE) is not None and question_is_about_power_or_performance(q)


# The prompt for Speed and Expert teaches the model the power block's shape on every question, and
# a small model sometimes copies it onto the end of an answer that has nothing to do with power
# (seen on a Hollow Knight boss answer). A block only counts when the words around it
# are about power too. A real power answer names the Deck or uses two of these words; an answer
# about a thermal beam, a giant fan or a battery puzzle has one, and gets no power button.
_ANSWER_ALONE = (
    _POWER_ALONE + r"|\bpower\s*(?:saver|usage|consumption|budget)\b|\bclock\s*speeds?\b|\b\d+\s*w\b"
)
_ANSWER_PAIRS = _QUESTION_PAIRS + (
    (r"\bfans?\b", r"\b(?:nois[ey]|loud\w*|quiet\w*|curve|throttl\w*|cpu)\b"),
    (r"\btemperatures?\b", r"\b(?:throttl\w*|cpu|apu|chip)\b"),
    (r"\boverheat\w*\b", r"\b(?:throttl\w*|cpu|apu|chip|vents?)\b"),
    (r"\bthrottl\w*\b", r"\b(?:cpu|apu|chip|thermals?)\b"),
)

# A line or two of lead-in ("Sure thing.", "Here you go:") says nothing either way, so a block
# after it is trusted. Short is not enough by itself: "Hit the mask, then heal." is a whole game
# answer. So a short reply counts only when it just hands the block over (nothing, up to three
# words, or ending in ":") or names a setting.
_LEAD_IN_CHARS = 120
_LEAD_IN_WORDS = 3
_SHORT_ANSWER_ALONE = (
    _ANSWER_ALONE + r"|\b(?:settings?|performance|watts?|cooler|quieter)\b|\bsav(?:e|es|ing)\s+(?:\w+\s+)?battery\b"
)


def _is_about_power(prose: str, asked_about_power: bool = False) -> bool:
    """False when ``prose`` is advice, long or short, that never mentions power. A short reply to
    somebody who asked about power is never judged by its words."""
    stripped = " ".join(str(prose or "").split())
    alone = _ANSWER_ALONE
    if len(stripped) <= _LEAD_IN_CHARS:
        bare = stripped.rstrip("*_` ")
        if asked_about_power or bare.endswith(":") or len(bare.split()) <= _LEAD_IN_WORDS:
            return True
        alone = _SHORT_ANSWER_ALONE
    return _has_power_words(without_game_senses(stripped), alone, _ANSWER_PAIRS)


def parse_tdp_recommendation(
    text: str,
    tdp_min: int,
    tdp_max: int,
    gpu_min_mhz: int,
    gpu_max_mhz: int,
    asked_about_power: bool = False,
) -> Optional[dict]:
    """Parse and clamp TDP recommendations from JSON blocks or natural-language fallbacks."""
    rec = None

    fenced = re.search(r"```(?:json)?\s*(\{.*?\})\s*```", text, re.DOTALL)
    if not fenced:
        fenced = re.search(r'(\{\s*"tdp_watts"\s*:\s*\d+[^}]*\})', text, re.DOTALL)
    if fenced:
        try:
            rec = json.loads(fenced.group(1))
        except json.JSONDecodeError:
            rec = None
        if isinstance(rec, dict) and "tdp_watts" in rec:
            around = text[: fenced.start()] + " " + text[fenced.end() :]
            if not _is_about_power(around, asked_about_power):
                return None

    if rec is None:
        natural = re.search(r"(?:tdp|TDP)\s*(?:to|of|at|:)?\s*(\d+)\s*(?:w|W|watts?)", text)
        if natural:
            rec = {"tdp_watts": int(natural.group(1))}

    if rec is None:
        return None

    tdp = rec.get("tdp_watts")
    gpu = rec.get("gpu_clock_mhz")
    if not isinstance(tdp, (int, float)):
        return None

    result: dict = {"tdp_watts": max(tdp_min, min(tdp_max, int(tdp)))}
    if isinstance(gpu, (int, float)):
        result["gpu_clock_mhz"] = max(gpu_min_mhz, min(gpu_max_mhz, int(gpu)))
    else:
        result["gpu_clock_mhz"] = None
    return result


def strip_tdp_recommendation_block(text: str) -> str:
    """Remove a ``{"tdp_watts": ...}`` block from reply text before it reaches a person.

    ``parse_tdp_recommendation`` reads this block (it is how the power suggestion feature
    works) but never removes it, so on some replies the model's raw JSON ends up sitting in
    the words a person reads. Which blocks go, and why one may stay, is in tdp_block.py.
    """
    return take_out_power_block(text)
