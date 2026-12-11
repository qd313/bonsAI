"""Title: Which small AI answers when the usual one would not fit in memory

Purpose: Auto mode (plan 110b) answers a question with one small model, instead of warning the person, when
a game leaves too little memory for the usual first model. This file names that small model (one constant,
``AUTO_SMALL_MODEL_TAG``) and decides, for one question, whether it may be used: ``small_model_instead()`` hands
back the model to use ALONE, or says in one word why not.
Used for: lane AJ's call at the memory check in ollama_ask_service (not wired yet); lane AE reads ``why_not``
and ``installed`` to offer the download; ``ollama_memory_guard.check_memory_for_model`` reads
``LOAD_FACTOR_BY_TAG`` (handed over when this file is imported) for the need of a tag listed there. The screen's copy of the tag and the download label
is src/features/ask/auto/autoSmallModel.ts; tests/test_auto_small_model_parity.py fails if the two differ.
Solves: Swapping the small model later (the Deck test confirms the leading candidate) is a one-line change on
each side, and the rule "the small model answers alone" lives in one tested place: a slow small answer must
never fall back to a bigger model, because the bigger one is what had no room.
How it works: ``small_model_instead()`` asks, in this order: is a picture attached (``picture``: the small model
never reads pictures, and nothing is asked of Ollama); does the person's licence rule allow the tag (``licence``);
is it installed (``not_installed``; then AE may offer the download); does the memory check, which also reads the
Deck's free memory and Ollama's report, say it fits (``cannot_read`` when the check cannot tell, such as an AI on a
PC; ``also_short`` when even the small model would leave under the limit). Allowed means ``models_to_try`` is
exactly ``[AUTO_SMALL_MODEL_TAG]``.
Does not: download anything, change any setting, write a log line, or put any word of a question anywhere: it never
sees the question. It does not decide whether the first model is short (the memory warning does) or whether the
request came in as Auto (lane AJ does).
"""
from __future__ import annotations

import asyncio
from dataclasses import dataclass
from typing import Any, Collection, Optional

from backend.ollama import ollama_memory_guard as guard
from backend.ollama.model_policy import filter_model_list

# The leading candidate (qwen3:1.7b, Apache 2.0). The Deck test (plan 110b step 0) confirms it or changes this
# one line; src/features/ask/auto/autoSmallModel.ts holds the same tag and tests/test_auto_small_model_parity.py
# keeps them equal.
AUTO_SMALL_MODEL_TAG = "qwen3:1.7b"
# What the download is, in the words the offer box shows (kept equal to the screen's copy).
AUTO_SMALL_MODEL_DOWNLOAD_LABEL = "1.4 GB"
# Loaded size over installed size for a tag whose Deck reading is bigger than ``LOAD_SIZE_FACTOR``. Empty until
# step 0 measures one; the memory check looks the model up here first.
LOAD_FACTOR_BY_TAG: dict[str, float] = {}
# Handed to the memory check once, here, so ollama_memory_guard never imports this file (that would be a cycle).
guard.use_load_factors(LOAD_FACTOR_BY_TAG)

WHY_NOT_PICTURE = "picture"
WHY_NOT_NOT_INSTALLED = "not_installed"
WHY_NOT_LICENCE = "licence"
WHY_NOT_ALSO_SHORT = "also_short"
WHY_NOT_CANNOT_READ = "cannot_read"


@dataclass(frozen=True)
class SwapResult:
    """What ``small_model_instead`` found. ``model`` is the tag to use, or None with ``why_not`` naming the reason.

    ``installed`` says whether the small model is on this Ollama (cheap to read, so it is true or false even when
    the answer is no for another reason). ``verdict`` is the memory check's finding for the small model, when one
    was made."""

    model: Optional[str]
    why_not: str
    installed: bool
    verdict: Optional[guard.MemoryVerdict] = None

    @property
    def models_to_try(self) -> list[str]:
        """The whole try list for the question: the small model ALONE, or empty. Never anything after it."""
        return [self.model] if self.model else []


async def small_model_instead(
    ollama_base: str,
    installed_tags: Collection[str],
    settings: dict[str, Any],
    *,
    requires_vision: bool,
) -> SwapResult:
    """May the small model answer this question in place of the first model? Reads memory; changes nothing.

    ``installed_tags`` is what Ollama reports; ``settings`` is the saved settings (the licence rule is read
    from it); ``requires_vision`` is true when a picture is attached. ``ollama_base`` is the server the Ask talks to."""
    tag = AUTO_SMALL_MODEL_TAG
    installed = tag in installed_tags
    if requires_vision:
        return SwapResult(None, WHY_NOT_PICTURE, installed)
    tier = str(settings.get("model_policy_tier") or "open_source_only")
    if not filter_model_list([tag], tier, settings.get("model_policy_non_foss_unlocked") is True):
        return SwapResult(None, WHY_NOT_LICENCE, installed)
    if not installed:
        return SwapResult(None, WHY_NOT_NOT_INSTALLED, False)
    verdict = await asyncio.to_thread(guard.check_memory_for_model, ollama_base, tag)
    if verdict is None:
        return SwapResult(None, WHY_NOT_CANNOT_READ, True)
    if verdict.short:
        return SwapResult(None, WHY_NOT_ALSO_SHORT, True, verdict)
    return SwapResult(tag, "", True, verdict)
