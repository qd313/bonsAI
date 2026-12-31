"""Title: No protected name on a button or a step

Purpose: The choice buttons and the step list are drawn as they are, never read for covers. This puts "this boss" or
"the boss" where one of them holds a protected name, however the name is written.
Used for: game_ai_request.py (the choice menu) and step_list_names.py (the step list).
Solves: A boss named in plain view on a button, on a question that never named him.
Does not: Decide which names are protected (strategy_spoiler_policy.py), or cover anything: a cover's marks would
show as text on a button. A boss whose name is an ordinary word is swapped only where it has a capital, so "use bear
spray" keeps its bear (ordinary_word_names.py).
"""

from __future__ import annotations

import re
from typing import Any, Optional, Sequence

from backend.spoilers.beside_a_hidden_name import carrying
from backend.spoilers.ordinary_word_names import OrdinaryWordName, kept
from backend.spoilers.protected_name_matching import swap_names_as_read

# A third way a name leaks: the branch
# menu's question and option labels are buttons the screen draws from `strategy_guide_branches`
# directly, never markdown-rendered and never looked at by cover_named_spoilers (fencing one
# would break the button). Measured on the Deck: "Are you currently struggling with the Soul
# Master's movement or damage output?" in plain view, on a question that never named him.
# Case-insensitive, unlike the yes/no patterns in strategy_spoiler_policy.py, which run against
# already-lowercased text for a yes/no check, not to substitute inside real-case button text.
_NEUTRALIZING_NAME_RE_CACHE: dict[str, "re.Pattern[str]"] = {}
_NEUTRAL_BOSS_PHRASE = "this boss"


def _neutralizing_pattern(name: str) -> "re.Pattern[str]":
    """Matches a protected name, plus a leading "the"/"a"/"an" when the name has one, so the
    replacement can keep exactly one article -- without this, "the Soul Master's" became "the
    this boss's": the name's own replacement phrase already
    carries "this", so a leading "the" has to be absorbed into the match, not left in place.
    A following "boss" is absorbed for the same reason: the replacement already says "boss", so
    "facing the Soul Master boss?" read "facing the boss boss?" on the Deck.
    """
    pat = _NEUTRALIZING_NAME_RE_CACHE.get(name)
    if pat is None:
        pat = re.compile(
            rf"(?<![a-z0-9])(?:(the|an?)\s+)?{re.escape(name.lower())}s?(?:\s+boss)?(?![a-z0-9])",
            re.IGNORECASE,
        )
        _NEUTRALIZING_NAME_RE_CACHE[name] = pat
    return pat


def words_without_protected_names(text: str, protected_names: Sequence[str]) -> str:
    """``text`` with each protected name replaced by a neutral phrase ("this boss"/"the boss"), however it is
    written. A line that names a boss typed earlier and one still hidden loses both (beside_a_hidden_name.py)."""
    beside = getattr(protected_names, "beside_always", None)
    if beside and beside.both([text]):
        protected_names = [*protected_names, *beside.opened]

    def _replace(m: "re.Match[str]") -> str:
        article = (m.group(1) or "").lower()
        return "the boss" if article == "the" else _NEUTRAL_BOSS_PHRASE

    def _replace_capital(m: "re.Match[str]") -> str:  # "use bear spray" keeps its bear
        return _replace(m) if m.group(0)[len(m.group(1) or "") :].lstrip()[:1].isupper() else m.group(0)

    # The longest first: "this boss 2.0" would show that there is a rematch.
    names = sorted((kept(name) for name in protected_names if name.strip()), key=len, reverse=True)
    for name in names:
        replace = _replace_capital if isinstance(name, OrdinaryWordName) else _replace
        text = _neutralizing_pattern(name).sub(replace, text)
    plain = [name for name in names if not isinstance(name, OrdinaryWordName)]
    return swap_names_as_read(text, plain, "the boss", _NEUTRAL_BOSS_PHRASE)


def neutralize_protected_names_in_branch_menu(
    branches: Optional[dict[str, Any]], protected_names: Sequence[str]
) -> Optional[dict[str, Any]]:
    """Replace a protected name inside the branch menu's question or an option's label with a
    neutral phrase ("this boss"/"the boss") -- never a spoiler fence, which the screen draws as
    a button and would render as literal backtick text, not a cover.
    """
    if not branches or not protected_names:
        return branches
    names = [kept(n) for n in protected_names if (n or "").strip()]
    names = carrying(names, "", None, getattr(protected_names, "beside_always", None))
    if not names:
        return branches

    changed = False
    question = branches.get("question")
    new_question = question
    if isinstance(question, str):
        new_question = words_without_protected_names(question, names)
        changed = changed or new_question != question

    options = branches.get("options")
    new_options = options
    if isinstance(options, list):
        rebuilt = []
        for opt in options:
            if isinstance(opt, dict) and isinstance(opt.get("label"), str):
                new_label = words_without_protected_names(opt["label"], names)
                if new_label != opt["label"]:
                    opt = {**opt, "label": new_label}
                    changed = True
            rebuilt.append(opt)
        new_options = rebuilt

    if not changed:
        return branches
    return {**branches, "question": new_question, "options": new_options}
