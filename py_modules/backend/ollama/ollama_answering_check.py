"""Title: Asking twice whether the person's AI is answering, before believing "no"

Purpose: A setup run decides from one question what to hand back after a Stop: "is the AI answering?" One
question with a 1.5 second wait can get "no" from an AI that is only busy (loading a model, answering someone), and
the run then believes the person had no AI and leaves them without one after a Stop. This asks a "no" again a
second later and believes it only when both say no. A "yes" is believed at once, with no wait.

Used for: run_local_setup (the question before the run touches anything) and _leave_ai_running (the question
before a Stop starts Ollama again), both in local_ollama_setup_service.py. The probe itself
(probe_ollama_http_ok) is handed in, so a test or a later change to it is not bypassed.

Solves: A single probe deciding the hand-back: one "no" from a busy Ollama would leave the person without an AI after a Stop.

Does not: Probe anything itself, start or stop Ollama, or try more than twice (a third wait would only make a
real Stop slower).
"""

from __future__ import annotations

import asyncio
import time
from typing import Callable

PROBE_SECONDS = 1.5  # how long each question waits for an answer
GAP_SECONDS = 1.0  # between a "no" and the second question


def answers_twice(probe: Callable[..., bool], base_http: str) -> bool:
    """True when the AI answers either of two questions a second apart; blocks up to the gap (a thread's job)."""
    if probe(base_http, timeout_seconds=PROBE_SECONDS):
        return True
    time.sleep(GAP_SECONDS)
    return bool(probe(base_http, timeout_seconds=PROBE_SECONDS))


async def answered_before_the_run(probe: Callable[..., bool], base_http: str, cancel_event: asyncio.Event) -> bool:
    """The same two questions without holding the event loop; a Stop pressed during the gap ends the wait at once."""
    if await asyncio.to_thread(probe, base_http, timeout_seconds=PROBE_SECONDS):
        return True
    try:
        await asyncio.wait_for(cancel_event.wait(), GAP_SECONDS)
    except asyncio.TimeoutError:
        pass
    return bool(await asyncio.to_thread(probe, base_http, timeout_seconds=PROBE_SECONDS))
