"""Title: Words for Auto that ask for help with the game without naming a boss or a puzzle

Purpose: Holds the extra shapes a player uses when they need help playing. "Watcher knights are
destroying me" is a boss question. "How do I get from Greenpath to Fungal Wastes?" is a place question.
Used for: auto_mode_rules.py, which adds each shape to the Strategy kind it belongs to.
Solves: Such a question was read as a quick one, so the answer was short and offered no choices.
Does not: Pick the answer style, or judge trouble. Trouble words are read first in
auto_mode_rules.py, so "the lag is killing me" and "from game mode to desktop mode" never reach these.

Each shape is a piece of a pattern, matched against the question in small letters with its spaces
tidied. Each starts with its own guard: a question that names the machine (frames, battery, fan) or a
thing on the Deck (a menu, a folder) is left alone.
"""

from __future__ import annotations

_THE_MACHINE = r"fps|frames?|frame ?rate|battery|fan|controls?|noise|heat|temps?|temperature|latency|delay|lag|load(?:ing)? (?:times?|screens?)|ping|wi-?fi"
_NOT_A_PLACE = r"fps|frame ?rate|levels? \d+|mode|menu|settings?|options?|desktop|steam|store|files?|folder|sd card|usb|windows|linux|proton|pc|computer|phone|tv"

BOSS_ON_ME = rf"^(?!.*\b(?:{_THE_MACHINE})\b).*\b(?:destroying|killing|wrecking|crushing) me\b"

# "How do I get from X to Y", "how do I get to Y from X", "how do I reach Y from X" and "the way from
# X to Y". A number right after "from" or "to" is not a place ("from 40 to 60").
_HOW_DO_I = r"\bhow (?:(?:do|can|should) (?:i|we)|to)"
_HOW_DO_I_GO = _HOW_DO_I + r" (?:get|go|walk|travel)(?: back)?"
PLACE_TO_PLACE = (
    rf"^(?!.*\b(?:{_NOT_A_PLACE})\b).*(?:"
    rf"{_HOW_DO_I_GO} (?:from (?!\d)[^?.!]+? to (?!\d)|to (?!\d)[^?.!]+? from )"
    rf"|{_HOW_DO_I} reach (?!\d)[^?.!]+? from "
    r"|\b(?:way|route|path) from (?!\d)[^?.!]+? to (?!\d))"
)
