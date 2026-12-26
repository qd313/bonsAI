"""Title: Words for Auto that ask for help with the game without naming a boss or a puzzle

Purpose: Holds the extra shapes a player uses when they need help playing. "Watcher knights are
destroying me" is a boss question.
Used for: auto_mode_rules.py, which adds each shape to the Strategy kind it belongs to.
Solves: Such a question was read as a quick one, so the answer was short and offered no choices.
Does not: Pick the answer style, or judge trouble. Trouble words are read first in
auto_mode_rules.py, so "the lag is killing me" never reaches these.

Each shape is a piece of a pattern, matched against the question in small letters with its spaces
tidied. It starts with its own guard: a question that names the machine (frames, battery, fan, controls) is
left alone.
"""

from __future__ import annotations

_THE_MACHINE = r"fps|frames?|frame ?rate|battery|fan|controls?|noise|heat|temps?|temperature|latency|delay|lag|load(?:ing)? (?:times?|screens?)|ping|wi-?fi"

BOSS_ON_ME = rf"^(?!.*\b(?:{_THE_MACHINE})\b).*\b(?:destroying|killing|wrecking|crushing) me\b"
