"""Title: A step list without the names the person was not told

Purpose: Put "this boss" in place of a protected name in the title and the steps of the answer's step list.

Used for: game_ai_request.py, on the finished answer's list, beside the same swap on the choice buttons.

Solves: The name was covered in the answer and gone from the buttons, and stood in the step list below them.

Does not: Decide which names are protected (strategy_spoiler_policy.py), or cover later steps of a route (the screen).

How it works: a changed step also carries its own words as ``before``. The screen keeps a tick only on a step with the
same words, and the name may be taken out in one answer and left in the next, once the person typed it. ``before`` is
compared (strategyChecklist.ts) and saved with the list, never drawn and never sent to the AI.
"""

from typing import Any, Optional, Sequence

from backend.spoilers.strategy_spoiler_policy import words_without_protected_names


def step_list_without_protected_names(
    checklist: Optional[dict[str, Any]], protected_names: Sequence[str]
) -> Optional[dict[str, Any]]:
    """The list with every protected name swapped; the same object when there is nothing to swap."""
    if not checklist or not protected_names:
        return checklist

    def _step(item: Any) -> Any:
        if not isinstance(item, dict) or not isinstance(item.get("label"), str):
            return item
        label = words_without_protected_names(item["label"], protected_names)
        return item if label == item["label"] else {**item, "label": label, "before": item["label"]}

    title = checklist.get("title")
    items = checklist.get("items")
    return {
        **checklist,
        "title": words_without_protected_names(title, protected_names) if isinstance(title, str) else title,
        "items": [_step(item) for item in items] if isinstance(items, list) else items,
    }
