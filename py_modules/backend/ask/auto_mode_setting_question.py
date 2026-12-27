"""Title: Is this a how-to about a setting, with nothing wrong?

Purpose: Tells a plain "How do I turn the gyro on?" from a question about something broken.
Both can reach the troubleshooting tips, and Show details used to call both a crash or log question.
Used for: auto_mode_rules._choose, only when the tips alone made a question count as trouble. It
changes the reason's words and nothing else: the way of answering stays the same.
Solves: "Auto · crash or log" was said of "How do I remap a button in Steam Input?".
Does not: Pick a mode, search the tips, or judge a question that any trouble rule already caught.

How it works: `is_setting_question()` wants two things of the lower-cased question. It opens as a
how-to ("how do I", "where can I", "can I") followed by a word for changing or finding a setting, and
it holds no word for something gone wrong anywhere. Any doubt gives False, so the question keeps
being called a crash or log question.
"""

from __future__ import annotations

import re

_HOW_TO = re.compile(
    r"^(?:(?:ok|okay|so|and|hey|hi|also|please)[,!]? )*"
    r"(?:(?:how (?:do|can|should|would) (?:i|you|we)|how to|where (?:do|can|should) (?:i|you)|can (?:i|you)"
    r"|is there a way to|what(?:'s| is) the (?:easiest|best) way to)"
    r" (?:just )?(?:turn|switch|toggle|enable|disable|remap|rebind|bind|map|change|set|configure|adjust|customi[sz]e"
    r"|use|add|assign|pair|connect|install|move|copy|transfer|back ?up|wipe|reset|delete|remove|find|open|check"
    r"|see|show|limit|cap|lower|raise|update|create)\b"
    r"|where (?:is|are) (?:the|my) )"
)

# One of these anywhere and the person is telling us something is wrong.
_GONE_WRONG = re.compile(
    r"n't\b|\b(?:cant|cannot|wont|dont|doesnt|didnt|isnt|not|no|never|nothing|fix\w*|repair\w*|broke\w*|stop\w*"
    r"|fail\w*|crash\w*|freez\w*|frozen|stuck|problem\w*|issue\w*|error\w*|wrong|missing|lost|gone|disappear\w*"
    r"|corrupt\w*|anymore|again|instead|keeps?|but|why|after|since|work(?:s|ed|ing)?|black|blank|white|blurry|blur"
    r"|tear\w*|torn|smear\w*|glitch\w*|messed|slow\w*|lag\w*|hitch\w*|stutter\w*|drop\w*|drain\w*|drift\w*"
    r"|disconnect\w*|kick\w*|block\w*|ban(?:ned)?|loud|noisy|hot|warm|overheat\w*|ignor\w*|unresponsive|dead|rid)\b"
)


def is_setting_question(text: str) -> bool:
    """True for a how-to about a setting that says nothing is wrong. `text` is lower-cased, one-spaced."""
    return _HOW_TO.match(text) is not None and _GONE_WRONG.search(text) is None
