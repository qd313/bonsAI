"""Title: The "Auto · Strategy" chip in Show details

Purpose: Builds the one extra Show details chip for an answer to a question sent as Auto: the chip
reads "Auto · Strategy" (or Speed, or Expert), and its box says "Auto picked Strategy" with the
reason Auto gave ("This reads like a boss question."). It also finds the pick for the question that
is running, so the record built at the end of the answer can carry it.
Used for: `transparency_service.py` (`build_context_chips_manifest` puts the chip first in the row;
`build_ollama_route_snapshot` carries the pick) and `game_ai_request.py` (hands the running
question's pick to the record). Plan 110b, lane AF1, the drawing picked as b3-A on board 9.
Solves: Auto answers in a mode the person did not pick, and nothing on the answer said which one or
why. The chip is part of the saved chat's chip list, so a chat reopened later shows it too.
Does not: Make the pick (that is `ask/auto_mode_join.py`), draw anything (the screen already draws
every chip it is given), or carry any word of the question: the mode and the reason come only from
Auto's fixed table, read again through `saved_auto_pick` so a changed file or record gives no chip.

How it works: `auto_mode_chips()` takes the pick, checks it with `saved_auto_pick`, and gives back a
list of one chip, or an empty list. The chip's rank is 0, so it sorts ahead of every other chip
(they start at 1). Its label is the same words as the box's title, so the box does not repeat the
label in grey under the title; the short name on the chip itself is "Auto · <Mode>".
`auto_pick_for_request()` reads the pick Auto made for the background question with this request
number from the plugin's running state, and gives None for any other request or no state.
"""

from __future__ import annotations

from typing import Any, Optional

from backend.ask.auto_pick_saved import saved_auto_pick

AUTO_CHIP_ID = "auto"
# Every other chip starts at rank 1 and the screen sorts by rank, so 0 puts this one first (as drawn).
AUTO_CHIP_RANK = 0


def auto_mode_chips(raw_pick: Any) -> list[dict[str, Any]]:
    """The chip for Auto's pick as a list of one, or an empty list when there is no valid pick."""
    pick = saved_auto_pick(raw_pick)
    if pick is None:
        return []
    mode = pick["mode"].capitalize()
    reason = pick["reason"]
    title = f"Auto picked {mode}"
    return [
        {
            "id": AUTO_CHIP_ID,
            "rank": AUTO_CHIP_RANK,
            "label": title,
            "short_label": f"Auto · {mode}",
            "attached": True,
            "tier_class": "",
            "body": {"title": title, "paths": [], "bullets": [reason[:1].upper() + reason[1:]]},
        }
    ]


def auto_pick_for_request(plugin: Any, request_id: Optional[int]) -> Optional[dict[str, Any]]:
    """Auto's pick for the background question numbered `request_id`, or None."""
    state = getattr(plugin, "_background_state", None)
    if request_id is None or not isinstance(state, dict) or state.get("request_id") != request_id:
        return None
    pick = state.get("auto_pick")
    return pick if isinstance(pick, dict) else None
