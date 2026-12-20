"""Title: What is done to the AI's answer before the person reads it

Purpose: The AI's reply is not shown as it came. This file holds the steps that turn it into what the
person reads. First, a power-setting suggestion the AI wrote as a small block of data is read out for
the "suggestion" chip and removed from the visible words, and an answer to an ending question is put
inside one spoiler cover. Each step takes the reply so far and hands back the changed reply.

Used for: Called in order by ``run_game_ai_request`` in game_ai_request.py, once the AI has answered
and only when it answered successfully.

Solves: The reply's treatment was about 150 lines in the middle of a thousand-line function, each
stretch reading many values from the steps before it. Named steps say what each one needs and what
it hands back.

Does not: Ask the AI, decide which spoiler names are protected or write anything to the Deck. A power
suggestion is only ever read, never applied.
"""

from __future__ import annotations

import asyncio
from typing import Any, Optional

from backend.power.tdp_intent import parse_tdp_recommendation, strip_tdp_recommendation_block
from backend.power.tdp_service import GPU_CLK_MAX_MHZ, GPU_CLK_MIN_MHZ, TDP_MAX_W, TDP_MIN_W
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

    def _parse_only() -> Optional[dict]:
        return parse_tdp_recommendation(
            base_response_text,
            tmin,
            tmax,
            gmin,
            gmax,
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

    # The block above is how the power suggestion is read out of the reply -- it must
    # run first. This removes that same raw JSON from the text a person actually reads,
    # since parsing it never removed it (the traced cause of a reply ending in a raw
    # {"tdp_watts": ...} line). A fenced code sample is left alone.
    response_text = strip_tdp_recommendation_block(response_text)

    # Plan 106 H2: an ending question's WHOLE answer goes inside one cover (the live half is in
    # ollama_ask_service.py, from the same inputs). Before the notices and footers below, so
    # they stay outside it. See spoilers/ending_question_cover.py.
    if ending_covered := ending_cover_applies(
        effective_display_question, consent=ending_cover_consent, title_profile=strategy_title_profile
    ):
        response_text = cover_whole_answer(response_text, done=True)
    return response_text, applied, ending_covered
