"""Title: A cheap look at a typed line before the AI is asked whether it is a wish

Purpose: Says whether a line could be about one of bonsAI's settings at all. Most questions about a game use none of
these words, so the Deck does not run its AI an extra time before answering them.
Used for: settings_wish_look.py, before anything is sent.
Solves: Asking the AI before every question would cost the Deck's AI one more run each time, for nothing nearly always.
Does not: Say that a line is a wish. A line that passes only goes to the AI.
How it works: A wish is short (the longest measured one has 92 letters and signs), and it names the thing: the
letters, the suggestions, spoilers, the voice, screenshots, a language, quick answers, the notes, and so on. The
words are the ones in the settings' own names and descriptions and the ones the measured requests used.
Gotchas: A new setting that may be named needs its words here. A wish in words that are not here gets no offer.
"""
from __future__ import annotations

import re

MAX_WISH_CHARS = 160

_WORDS = re.compile(
    r"\b(?:"
    # the letters
    r"writ(?:e|es|ing|ten)|wrote|fonts?|letters?|texts?|words?|size[ds]?|small\w*|little|littlest|bigger|biggest|huge|massive|tiny"
    # the suggestions and the typing box
    r"|suggestions?|chips?|buttons?|questions?|typ(?:e|ed|ing)|messages?|unsent|remember\w*"
    # spoilers
    r"|blur\w*|black\w*|hid(?:e|es|den|ing)|cover\w*|spoil\w*|reveal\w*|secrets?|plot|story|tap\w*"
    # the character and its voice
    r"|voices?|character|role-?play\w*|accent|drawl|twang|slang|intensity|personality|speak|talk\w*|pretend\w*"
    # screenshots
    r"|screenshots?|pics?|pictures?|captures?|grabs?|snap|crisp|sharp\w*|quality|pop[ -]?ups?"
    # the language, how long an answer takes, the notes
    r"|language|english|german|french|japanese|spanish|repl(?:y|ies)|answer\w*"
    r"|quick\w*|fast\w*|slow\w*|snappy|rush\w*|ponder|think\w*|auto|automatic\w*"
    r"|librar(?:y|ies)|info|stored|notes|guides|knowledge|settings?"
    r")\b",
    re.IGNORECASE,
)


def may_be_a_wish(question: str) -> bool:
    """True when the line is short enough for a wish and names something a setting is about."""
    text = str(question or "").strip()
    return bool(text) and len(text) <= MAX_WISH_CHARS and _WORDS.search(text) is not None
