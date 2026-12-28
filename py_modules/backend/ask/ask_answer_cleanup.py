"""Title: What is done to the AI's answer before the person reads it

Purpose: The AI's reply is not shown as it came. This file holds the steps that turn it into what the
person reads. A power-setting suggestion the AI wrote as a small block of data is read out for the
"suggestion" chip and removed from the visible words, the Deck's power limits copied into an answer
that is not about power are cut out, and an answer to an ending question is put
inside one spoiler cover. The finished reply is then checked for advice that could cost the person
their saves, which adds a safety notice, and run past a quiet rule-based answer checker that only
writes to the log. Each step takes the reply so far and hands back the changed reply.

Used for: Called in order by ``run_game_ai_request`` in game_ai_request.py, once the AI has answered
and only when it answered successfully.

Solves: The reply's treatment was about 150 lines in the middle of a thousand-line function, each
stretch reading many values from the steps before it. Named steps say what each one needs and what
it hands back.

Does not: Ask the AI, decide which spoiler names are protected or write anything to the Deck. A power
suggestion is only ever read, never applied. The checker changes nothing the person sees.
"""

from __future__ import annotations

import asyncio
from typing import Any, Optional

from backend.answer.destructive_advice_guard import (
    append_destructive_advice_notice,
    check_destructive_advice,
    warns_of_more_than_a_proton_folder,
)
from backend.answer.no_words_answers import is_checklist_alone_answer, said_to_the_ai
from backend.answer.proton_data_advice import (
    answer_tells_to_clear_proton_data,
    append_proton_data_line,
    question_is_about_proton_data,
)
from backend.answer.response_verify import verify_ollama_response
from backend.power.copied_range import cut_copied_power_range, earlier_questions
from backend.power.tdp_intent import (
    parse_tdp_recommendation,
    question_is_about_power_or_performance,
    strip_tdp_recommendation_block,
    without_game_power,
)
from backend.power.tdp_service import GPU_CLK_MAX_MHZ, GPU_CLK_MIN_MHZ, TDP_MAX_W, TDP_MIN_W
from backend.prompts.ask_topic_instructions import _user_asks_sweet_spot_tuning
from backend.spoilers.ending_question_cover import cover_whole_answer, ending_cover_applies


async def take_out_power_suggestion_and_cover_ending(
    response_text: str,
    base_response_text: str,
    read_tdp: bool,
    pyro_asshole: bool,
    effective_display_question: str,
    ending_cover_consent: bool,
    strategy_title_profile: str,
    logger: Any,
    chat_turns: Any = None,
) -> tuple[str, Optional[dict], bool]:
    """``(response_text, applied, ending_covered)``: the reply with a power suggestion taken out of
    its words and an ending question's whole answer covered, the suggestion read from it for the
    "applied" field (None when there is none), and whether the cover went on.

    Needs a successful reply: the text as the AI wrote it (``base_response_text``, which the
    suggestion is read from) and as the person reads it so far (``response_text``). The suggestion
    is read first and removed second, never the other way round, and the cover goes on after both
    so a later notice or footer stays outside it.
    """
    applied = None
    loop = asyncio.get_running_loop()
    tmin, tmax, gmin, gmax = TDP_MIN_W, TDP_MAX_W, GPU_CLK_MIN_MHZ, GPU_CLK_MAX_MHZ
    # Asked about power, so a short reply need not say so itself ("Here is a good starting point.").
    asked_about_power = question_is_about_power_or_performance(
        without_game_power(effective_display_question)
    ) or _user_asks_sweet_spot_tuning(effective_display_question)

    def _parse_only() -> Optional[dict]:
        return parse_tdp_recommendation(
            base_response_text,
            tmin,
            tmax,
            gmin,
            gmax,
            asked_about_power,
        )

    rec = None if pyro_asshole else await loop.run_in_executor(None, _parse_only)

    if read_tdp:
        logger.info("ask_game_ai: read-TDP question; sysfs apply skipped")
    elif pyro_asshole:
        logger.info("ask_game_ai: pyro asshole easter egg; hardware apply suppressed")
    elif rec:
        # TDP/GPU suggestions are read-only — never write sysfs from Ask.
        logger.info("ask_game_ai: parsed TDP recommendation (suggestion-only): %s", rec)
        applied = {
            "tdp_watts": None,
            "gpu_clock_mhz": None,
            "errors": [],
            "suggestion": {
                "tdp_watts": rec.get("tdp_watts"),
                "gpu_clock_mhz": rec.get("gpu_clock_mhz"),
            },
        }
    else:
        logger.info("ask_game_ai: no TDP recommendation found in response")

    # The suggestion is read from the AI's own text first (the parse above). Only then is that
    # same raw JSON removed from the text a person reads, because parsing alone leaves it in the
    # reply, which would end in a raw {"tdp_watts": ...} line. A fenced code sample is left alone.
    response_text = strip_tdp_recommendation_block(response_text)
    # The instructions' own power limits, copied into an answer that is not about power.
    response_text = cut_copied_power_range(
        response_text, effective_display_question,
        before=earlier_questions(chat_turns), answer=base_response_text,
    )

    # An ending question's WHOLE answer goes inside one cover (the live half is in
    # ollama_ask_service.py, from the same inputs). The cover goes on before the safety notice
    # and the notes footer are added (check_the_finished_answer, and the caller), so they stay
    # outside it. See spoilers/ending_question_cover.py.
    if ending_covered := ending_cover_applies(
        effective_display_question, consent=ending_cover_consent, title_profile=strategy_title_profile
    ):
        response_text = cover_whole_answer(response_text, done=True)
    return response_text, applied, ending_covered


def check_the_finished_answer(
    response_text: str,
    base_response_text: str,
    app_id: str,
    app_name: str,
    tdp_grounding_requested: bool,
    logger: Any,
    *,
    question: str = "",
) -> tuple[str, dict[str, Any]]:
    """``(response_text, verify_result)``: the reply with a safety notice added when it describes
    deleting saves, or ``question`` names a wipe, without a backup step, and what the quiet answer
    checker found.

    Needs a successful reply, as the AI wrote it (``base_response_text``, which both checks read) and
    as the person reads it so far (``response_text``, which the notice is added to). The safety notice
    comes first, so a reply that also gets a notes footer later shows the warning first.

    When the question or the reply is about a game's Proton folder, the plugin's line about that folder
    goes under the reply and stands in for the general safety notice.
    """
    # Output-side safety check: run once the full reply is in hand (see
    # destructive_advice_guard.py for why this is finished-reply, not per-token). Runs on
    # the actual model text (base_response_text) so a prior append can't hide a second
    # flaggable sentence from itself, but the notice lands on response_text -- the copy
    # that reaches the user and transparency.
    destructive_advice_check = check_destructive_advice(base_response_text, question=question)
    # Logged whether or not it fires. If only the firing case were logged, a reply that reached
    # the user with no notice could not be told apart from a guard that never ran, because the
    # ask trace records the final text, not whether the matcher executed.
    logger.info(
        "run_game_ai_request: destructive advice guard ran flagged=%s signals=%d backup_mention=%s",
        bool(destructive_advice_check.get("flagged")),
        len(destructive_advice_check.get("signals") or []),
        bool(destructive_advice_check.get("has_backup_mention")),
    )
    about_folder = answer_tells_to_clear_proton_data(base_response_text) or (
        question_is_about_proton_data(question)
        and bool(said_to_the_ai(base_response_text))
        and not is_checklist_alone_answer(base_response_text)
    )
    if about_folder:
        response_text = append_proton_data_line(response_text)
        logger.info("run_game_ai_request: Proton folder line added")

    if destructive_advice_check.get("flagged") and not (
        about_folder and not warns_of_more_than_a_proton_folder(base_response_text, destructive_advice_check, question)
    ):
        logger.warning(
            "run_game_ai_request: destructive advice guard fired (%d signal(s))",
            len(destructive_advice_check.get("signals") or []),
        )
        response_text = append_destructive_advice_notice(
            response_text, destructive_advice_check
        )

    # The rule-based answer checker (response_verify.py) looks for a short list of patterns a
    # hallucinated reply tends to show (an invented AppID when no game was attached, a promised
    # power-tuning block that never showed up, an over-confident claim with no game context) and
    # returns which of them fired. Log only, on purpose: nothing here changes the reply or shows
    # on screen. It is a quiet trial run so the plugin log can say how often the rules would have
    # fired before anyone decides whether a screen-visible version is worth building.
    verify_result = verify_ollama_response(
        response_text=base_response_text,
        app_id=app_id,
        app_name=app_name,
        promised_json=tdp_grounding_requested,
    )
    logger.info(
        "run_game_ai_request: answer checker ran rules_fired=%d warnings=%s",
        len(verify_result.get("warnings") or []),
        verify_result.get("warnings") or [],
    )
    return response_text, verify_result
