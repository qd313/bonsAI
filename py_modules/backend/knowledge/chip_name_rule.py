"""Title: Which notes may put their name on a suggestion button

Purpose: The answers keep a boss the player has not named under a cover, and a suggestion button shows its
words before anything is asked. This file decides, for one request, whether a note's name may stand on a
button: a boss, an enemy or a place only once the player has said it, everything else always. A few notes are
stored as an ordinary rule or item but give the story away by their name alone (something that opens after the
ending, say). The library marks those, and they wait the same way. It also decides which words the button of a boss
or an enemy takes: "How do I beat X?" only once the player has asked how to beat X, else "What should I know about X?".

Used for: knowledge_base_chips.py, when it picks the running game's own buttons and when it moves the notes
closest to the last question to the front.

Solves: In Hades, just started, the buttons named a late boss and a late area while the answer above them hid
the same things. And after "Who is Wheatley?" a button asked how to beat him, which gives away that you fight
him. Whether names are held back at all, and what counts as "said", are asked of the answers' own
rules (spoiler_cover_required, name_appears_in_text), so a button and an answer cannot disagree.

Does not: Read the chat, decide which notes carry the mark (that is "comes_late" in data/kb), choose the order of the buttons, or write a button's words. It
covers nothing in an answer.
"""

from __future__ import annotations

import re
import sqlite3
from dataclasses import dataclass

from backend.spoilers.spoiler_title_profiles import apply_spoiler_tier, resolve_title_spoiler_profile
from backend.spoilers.strategy_spoiler_policy import name_appears_in_text, spoiler_cover_required

# Kinds the spoiler rules hold back: the Ask fences boss and enemy names the player did not say
# (strategy_spoiler_policy._BOSS_LIKE_KINDS) and calls the rest of these high-risk
# (spoiler_risk_service._HIGH_SPOILER_SECTION_TYPES). A test keeps this list equal to those two.
HELD_BACK_KINDS = frozenset(
    {"boss", "enemy", "dungeon", "quest", "area", "ending", "story", "puzzle", "secret"}
)

# A question that asks how to win a fight. Narrow on purpose: missing one leaves the plain words on the button,
# while taking a story question for one ("does X die", "how does X kill them") would give the fight away.
_ASKS_HOW_TO_WIN = re.compile(
    r"\bhow (?:(?:do|can|should|would|could) (?:i|we|you)|to)\b[^.?!]*\b(?:beat|defeat|kill|fight|get past)\b"
    r"|\b(?:way|trick|tips?|advice|strategy|tactics?) (?:to|for) (?:beat|defeat|kill|fight)(?:ing)?\b"
    r"|\bhelp(?: me)? (?:to )?(?:beat|defeat)\b"
    r"|\b(?:can['’]?t|cannot) (?:beat|defeat|kill|get past)\b"
    r"|\bstuck (?:on|at|against)\b"
    r"|\bkeeps? (?:killing|beating) me\b",
    re.IGNORECASE,
)


def _names_are_covered(settings: dict, *, app_id: str, app_name: str, game_title: str) -> bool:
    """True when this game's buttons must not name what the player has not named.

    False with spoiler covers off, under Hide less, and for a game without a story unless Hide more is on.
    ``game_title`` is the library's own title: it is asked when the running game's name says nothing, as for
    an emulator shortcut called "SM64".
    """
    if settings.get("strategy_spoiler_masking_enabled") is False:
        return False
    profile = resolve_title_spoiler_profile(app_id, app_name)
    if profile == "unknown":
        profile = resolve_title_spoiler_profile("", game_title)
    return spoiler_cover_required(
        False,
        strategy_domain=True,
        title_profile=apply_spoiler_tier(profile, settings.get("spoiler_tier")),
    )


@dataclass(frozen=True)
class ChipNameRule:
    """One request's rule. ``covered``: ``_names_are_covered`` for this game. ``player_words``: everything the
    player said in this chat, one question a line. ``late``: the (kind, name) of this game's marked notes."""

    covered: bool = False
    player_words: str = ""
    late: frozenset[tuple[str, str]] = frozenset()

    def may_show(self, kind: str, name: str) -> bool:
        """Whether a button may carry this note's name."""
        if not self.covered or (kind.lower() not in HELD_BACK_KINDS and (kind, name) not in self.late):
            return True
        return name_appears_in_text(self.player_words, name)

    def worded_as(self, kind: str, name: str) -> str:
        """The kind whose words this note's button takes. "How do I beat X?" and "How do I deal with X?" say
        that X is fought, so where names are covered a boss or an enemy keeps those words only once one question both
        names it and asks how to win. Otherwise it takes the plain words ("What should I know about X?")."""
        if kind.lower() not in ("boss", "enemy") or not self.covered:
            return kind
        asked = any(
            _ASKS_HOW_TO_WIN.search(line) and name_appears_in_text(line, name)
            for line in self.player_words.splitlines()
        )
        return kind if asked else ""

    def may_come_forward(self, kind: str, name: str, *, offered: bool, question: str) -> bool:
        """Whether a note close to the last question may move to the front. ``offered``: it is among the
        game's everyday buttons anyway. Where names are not covered, a boss, an enemy or a place outside
        those still waits until the question itself names it."""
        if self.covered:
            return self.may_show(kind, name)
        return offered or kind.lower() not in HELD_BACK_KINDS or name_appears_in_text(question, name)


def _late_names(conn: sqlite3.Connection, game_id: int) -> frozenset[tuple[str, str]]:
    """The (kind, name) of the game's notes marked "comes late"; none in a library built before the mark."""
    try:
        rows = conn.execute(
            "SELECT s.section_type, s.name FROM sections s JOIN late_names l ON l.section_id = s.section_id "
            "WHERE s.game_id = ?",
            (game_id,),
        ).fetchall()
    except sqlite3.OperationalError:
        return frozenset()
    return frozenset((str(kind), str(name)) for kind, name in rows)


def chip_name_rule_for(
    settings: dict, conn: sqlite3.Connection, game_id: int, game: tuple[str, str, str], *, player_words: str
) -> ChipNameRule:
    """The rule for one request. ``game``: the running game's app id and name, and the library's title for it."""
    app_id, app_name, game_title = game
    return ChipNameRule(
        covered=_names_are_covered(settings, app_id=app_id, app_name=app_name, game_title=game_title),
        player_words=player_words,
        late=_late_names(conn, game_id),
    )
