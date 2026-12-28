"""Title: The mistakes a small AI makes with a cover, made up and as fixed shapes

Purpose: Two things. Answers with a cover whose end is stuck to the last hidden word, forgotten, or too far in,
    with something below it that takes the next mark; and a fixed list of the shapes that got through once.
Used for: scripts/hidden_words/hw_answers.py (the made-up slips) and hw_ways.py (the fixed shapes, run every time).
Solves: A comparison that mostly makes tidy covers meets a slip by luck. The faults found so far were all of this
    kind, and a fixed shape cannot be lost to a new seed.
Does not: Hold a real answer or a real game's words.

How it works: SECRET is a word inside a cover. Grimthak is the boss the question may ask about; his name stands in
the answer's own words only, except in the one shape whose tidy cover names him and may open.
"""

from __future__ import annotations

import random

B = "```"
_COVER = B + "bonsai-spoiler"
ASKED = "Grimthak"

# ---- made up --------------------------------------------------------------------------------------

_LEADS = [("", ""), ("", ""), ("", ""), ("- ", "  "), ("10. ", "    "), ("- Look\n  - ", "    "), ("1. ", "   ")]
_MARKS = [B] * 7 + [B + "`", "~~~"]
_ENDS = ["stuck", "stuck", "forgotten", "forgotten", "four in", "tidy", "tidy"]
_OWN = ["Hit its leg.", "Then rest at the bench.", "- Dodge the slam.", "The Hollow Knight SECNAM wakes.",
        "Type this:", "11. Heal after it."]
_BELOW = [B + "\nfps 60\n" + B, B + "bash\nfps 60\n" + B, B + "ini\nfps 60\n" + B, B,
          _COVER + "\nHe SECRET too.\n" + B, ""]


def slip_answer(rng: random.Random) -> tuple[list[str], list[str]]:
    """One answer in its parts: a cover with one of the slips, own words, and something below."""
    lead, ind = rng.choice(_LEADS)
    mark = rng.choice(_MARKS)
    body = f"{lead}{mark}bonsai-spoiler\n{ind}He SECRET."
    cover = {"stuck": body + mark, "forgotten": body, "four in": f"{body}\n{ind}    {mark}",
             "tidy": f"{body}\n{ind}{mark}"}[rng.choice(_ENDS)]
    parts = [rng.choice(["Go left.", "Hornet waits.", "## Tips"])] if rng.random() < 0.4 else []
    parts += [cover, rng.choice(_OWN)]
    below = rng.choice(_BELOW)
    if below:
        parts.append(below)
    if rng.random() < 0.5:
        parts.append(rng.choice(_OWN + ["Done."]))
    return parts, [rng.choice(["\n", "\n", "\n\n", "\n\n"]) for _ in parts[1:]]


# ---- fixed ----------------------------------------------------------------------------------------


def _cov(ind: str, words: str = "He SECRET.", mark: str = B, at: int | None = None) -> str:
    return f"{mark}bonsai-spoiler\n{ind}{words}\n{ind if at is None else ' ' * at}{mark}"


_OWN_LINE = f"{ASKED} is big. Hit its leg."
_STUCK, _OPEN = f"{_COVER}\nShe SECRET.{B}", f"{_COVER}\nShe SECRET."
_TYPE = f"{ASKED} is big. Type this:"
_FPS, _INI = f"{B}\nfps 60\n{B}\nDone.", f"{B}ini\nfps 60\n{B}\nDone."
# The list item that names him, then a tidy cover, for the covers that stand deep in a list.
_TAIL = f"\n- {ASKED} is big.\n\n{_cov('', 'He SECRET.')}\n\nThen rest."
_DEEP = "Vesk waits.\n\n"

FIXED: tuple[tuple[str, str], ...] = (
    ("stuck end mark", f"{_STUCK}\n\n{_OWN_LINE}"),
    ("stuck end mark, no empty line", f"{_STUCK}\n{_OWN_LINE}"),
    ("forgotten end mark", f"{_OPEN}\n\n{_OWN_LINE}"),
    ("forgotten end mark, no empty line", f"{_OPEN}\n{_OWN_LINE}"),
    ("forgotten end mark on one line", f"{_COVER} She SECRET.\n\n{_OWN_LINE}"),
    ("a tidy step, then a stuck end mark", f"1. {_COVER}\n   He SECRET.\n   {B}\n2. Go on.\n\n{_STUCK}\n\n{_OWN_LINE}"),
    ("stuck end mark, code box below", f"{_STUCK}\n\n{_OWN_LINE}\n\n{B}bash\nls\n{B}\n\nDone."),
    ("stuck end mark, plain box below", f"{_STUCK}\n\n{_TYPE}\n{_FPS}"),
    ("stuck end mark, box named ini below", f"{_STUCK}\n\n{_TYPE}\n{_INI}"),
    ("forgotten end mark, code box below", f"{_OPEN}\n\n{_OWN_LINE}\n\n{B}bash\nls\n{B}\n\nDone."),
    ("forgotten end mark, plain box below", f"{_OPEN}\n\n{_OWN_LINE}\n{_FPS}"),
    ("stuck end mark, tidy cover below", f"{_STUCK}\n\n{_OWN_LINE}\n\n{_cov('', 'He SECRET.')}\n\nDone."),
    ("lone mark below", f"{_STUCK}\n\n{_OWN_LINE}\n{B}\nDone."),
    ("end mark four blanks in", f"{_OPEN}\n    {B}\n\n{_OWN_LINE}\n\nDone."),
    ("end mark four blanks in, plain box below", f"{_OPEN}\n    {B}\n\n{_OWN_LINE}\n{_FPS}"),
    ("stuck end mark behind a bullet", f"- {_COVER}\n  She SECRET.{B}\n- {_OWN_LINE}"),
    ("stuck end mark behind a bullet, plain box below", f"- {_COVER}\n  He SECRET.{B}\n- {_TYPE}\n{_FPS}"),
    ("stuck end mark on step 10", f"10. {_COVER}\n    He SECRET.{B}\n11. {_TYPE}\n{_FPS}"),
    ("too far in behind a bullet", f"- {_COVER}\n  He SECRET.\n    {B}\n- {ASKED} is big.\n{B}\nls\n{B}\nDone."),
    ("stuck wavy marks", f"~~~bonsai-spoiler\nShe SECRET.~~~\n\n{_OWN_LINE}"),
    ("a tidy cover that names him, which may open", f"Go.\n\n{_COVER}\n{ASKED} is quick.\n{B}\n\nHeal."),
    ("bullet in a bullet", f"{_DEEP}- Look\n  - {_cov('    ')}{_TAIL}"),
    ("bullet in a bullet in a bullet", f"{_DEEP}- A\n  - B\n    - {_cov('      ')}{_TAIL}"),
    ("step 10", f"{_DEEP}10. {_cov('    ')}{_TAIL}"),
    ("step 100", f"{_DEEP}100. {_cov('     ')}{_TAIL}"),
    ("step 10 and on", f"{_DEEP}10. {_cov('    ')}\n11. {ASKED} is big.\n12. {_cov('    ')}\n13. Then rest."),
    ("longer marks on step 10", f"{_DEEP}10. {_cov('    ', mark=B + '`')}{_TAIL}"),
    ("bullet in a bullet, end mark at 2", f"{_DEEP}- Look\n  - {_cov('    ', at=2)}{_TAIL}"),
    ("bullet in a bullet, end mark at 0", f"{_DEEP}- Look\n  - {_cov('    ', at=0)}{_TAIL}"),
    ("bullet in a bullet, end mark too far in", f"{_DEEP}- Look\n  - {_cov('    ', at=6)}{_TAIL}"),
    ("behind a bullet, end mark at 4", f"{_DEEP}- {_cov('  ', at=4)}{_TAIL}"),
    ("behind a bullet, end mark at 6", f"{_DEEP}- {_cov('  ', at=6)}{_TAIL}"),
    ("in a quote, end mark too far in", f"{_DEEP}> {_COVER}\n> He SECRET.\n>      {B}{_TAIL}"),
    ("end mark four blanks in, list below", f"{_DEEP}{_COVER}\nHe SECRET.\n    {B}{_TAIL}"),
    ("stuck end mark, list below", f"{_DEEP}{_COVER}\nHe SECRET.{B}{_TAIL}"),
    ("name line, step 10, longer marks below", f"meet the Pale Warden\n10. {_cov('    ')}\n{ASKED} is big.\n"
                                               f"- {_cov('  ', 'He SECRET.', B + '`')}"),
    ("step 10, then a bullet's cover", f"{_DEEP[:-1]}10. {_cov('    ')}\n{ASKED} is big.\n- {_cov('  ')}"),
    ("step 10, words, cover, with empty lines",
     f"{_DEEP}10. {_cov('    ')}\n\n{ASKED} is big.\n\n{_cov('')}\n\nThen rest."),
    ("two bullets in bullets", f"{_DEEP}- Look\n  - {_cov('    ')}\n- {ASKED} is big.\n  - {_cov('    ')}\n- Then rest."),
    ("bullet in a bullet, plain cover below", f"{_DEEP}- Look\n  - {_cov('    ')}\n- {ASKED} is big.\n\n{_cov('')}\n\nThen rest."),
    ("bullet four in, longer marks below",
     f"Vesk waits.\n- {_cov('    ')}\n{ASKED} is big.\n{_cov('', mark=B + '`')}\nThen rest."),
)
