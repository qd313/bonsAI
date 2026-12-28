"""Title: The "not in my notes" footers on a finished reply

Purpose: After the model has answered, decide whether the reply gets one of the three short
footers about the notes -- "not in my notes" (the search found nothing for a game whose notes are
covered), "no close match" (a note came back, but it was a stretch) or "no notes for this game"
(the library holds nothing on the game) -- and append it. On an ending question, whose
whole answer sits inside one cover, the line goes above the cover instead.

Used for: Called by game_ai_request.py's run_game_ai_request, once per successful reply, right
after the safety notice and before the spoiler cover step.

Solves: The decision reads many facts about the turn and was the biggest self-contained piece of
game_ai_request.py, which had reached its size limit. The wording of the footers and the rules
for each one stay in kb_not_in_notes_notice.py; this only asks it and appends the answer.

Does not: Write the footers' wording, search the notes, or touch a reply the model did not
finish. There is no tip-sheet footer ("No tip for this" is not shown any more).
"""

from __future__ import annotations

from typing import Any

import decky

from backend.answer.no_words_answers import is_checklist_alone_answer
from backend.knowledge.kb_not_in_notes_notice import (
    append_no_close_match_notice,
    append_no_notes_for_game_notice,
    append_not_in_notes_notice,
    kb_attach_log_line,
    put_notes_line_above_cover,
    should_show_no_close_match_notice_for_turn,
    should_show_no_notes_for_game_notice,
    should_show_not_in_notes_notice,
    tip_sheet_turn_came_back_empty,
)

logger = decky.logger


def append_kb_notes_footers(
    response_text: str,
    *,
    ask_mode: str,
    kb_transparency: dict,
    kb_coverage_transparency: dict,
    text_resolved_title: str,
    question_for_kb_search: str,
    kb_attached_notes: list[dict[str, Any]],
    courtesy_turn: bool = False,
    notes_held_back: bool = False,
    carried_hold_back: bool = False,
    whole_answer_covered: bool = False,
    asks_from_steam: bool = False,
) -> str:
    """``response_text`` with whichever of the three notes footers this turn earns appended.

    "Not in my notes" stays off a turn this specific: an Expert or Strategy ask about a game
    whose notes are covered, where this particular question read as troubleshooting and got
    routed to the tip sheet instead (kb_domain == "compat"), and nothing there matched either.
    The line would be true but misleading -- the search never looked in the notes this turn. Nor
    on a turn whose note or tip was found but cut for room (kb_notes): the notes
    did not come up empty there. Nor on a thank-you or an off-topic turn (``courtesy_turn``): the notes were never searched, so "not in my notes" would be a claim about a search
    nobody ran, and the reply is returned exactly as the model wrote it.

    ``notes_held_back`` says the notes were found but kept from the AI. The lines are
    still decided from what the search found, so "No close match" still shows; only the log line changes.

    ``carried_hold_back``: a bare follow-up treated like the held-back turn before it.
    Its own search may have found a close-looking note, but the AI was told the notes do not cover it
    (kb_notes_turn_flags.prompt_turn_flags), so a turn that found notes ends "No close match" all the same.

    ``whole_answer_covered``: the caller has just put the whole answer inside an ending question's
    cover. The line then stands above the cover and nothing is added under it. An answer that came back empty
    was not covered, so the text must also open with the cover. A cover the model wrote itself is not this one.

    ``asks_from_steam``: an achievement question whose ask Steam's own words told. "Not in my notes" then
    says so (board 25, tab 6).

    A checklist alone gets no line: no answer bubble is drawn to put it in.
    """
    if courtesy_turn:
        return response_text
    tip_sheet_came_back_empty = tip_sheet_turn_came_back_empty(
        kb_attached=bool(kb_transparency.get("kb_attached")),
        kb_domain=str(kb_transparency.get("kb_domain") or ""),
        kb_unavailable_reason=str(kb_transparency.get("kb_unavailable_reason") or ""),
        kb_notes=str(kb_transparency.get("kb_notes") or ""),
    )
    show_not_in_notes = should_show_not_in_notes_notice(
        ask_mode=ask_mode,
        kb_attached=bool(kb_transparency.get("kb_attached")),
        kb_coverage_status=str(kb_coverage_transparency.get("kb_coverage_status") or ""),
        kb_notes=str(kb_transparency.get("kb_notes") or ""),
    ) and not tip_sheet_came_back_empty
    # The second line. It fires on the case the first cannot reach: a note DID come back,
    # and it was a stretch. No tie-break is needed or written -- "Not in my notes" requires
    # nothing to have attached and this requires something to have, so the two are mutually
    # exclusive by construction.
    #
    # `kb_attached_notes` carries each note's own card text alongside
    # its title, so a question that describes a note instead of naming it still counts as a real
    # match -- see should_show_no_close_match_notice_for_turn's own doc for the rest of this.
    show_no_close_match = should_show_no_close_match_notice_for_turn(
        ask_mode=ask_mode,
        kb_transparency=kb_transparency,
        kb_coverage_transparency=kb_coverage_transparency,
        text_resolved_title=text_resolved_title,
        question_for_kb_search=question_for_kb_search,
        kb_attached_notes=kb_attached_notes,
    ) or (carried_hold_back and bool(kb_transparency.get("kb_attached")) and not show_not_in_notes)
    # The third line: the library holds nothing for the game. It needs a game
    # the library does not hold and the two above need one it does, so it never stacks with
    # them; the `not` terms say so in the code as well.
    show_no_notes_for_game = (
        not show_not_in_notes
        and not show_no_close_match
        and should_show_no_notes_for_game_notice(
            kb_coverage_status=str(kb_coverage_transparency.get("kb_coverage_status") or ""),
            kb_transparency=kb_transparency,
            kb_attached_notes=kb_attached_notes,
            question=question_for_kb_search,
        )
    )
    logger.info(kb_attach_log_line(
        kb_transparency, kb_attached_notes,
        not_in_notes_shown=show_not_in_notes, no_close_match_shown=show_no_close_match,
        no_notes_for_game_shown=show_no_notes_for_game, notes_held_back=notes_held_back))
    if is_checklist_alone_answer(response_text):
        return response_text
    if whole_answer_covered and response_text.startswith("```bonsai-spoiler\n"):
        return put_notes_line_above_cover(
            response_text, not_in_notes=show_not_in_notes, no_close_match=show_no_close_match,
            no_notes_for_game=show_no_notes_for_game, asks_from_steam=asks_from_steam)
    response_text = append_not_in_notes_notice(response_text, show_not_in_notes, asks_from_steam=asks_from_steam)
    response_text = append_no_close_match_notice(response_text, show_no_close_match)
    return append_no_notes_for_game_notice(response_text, show_no_notes_for_game)
