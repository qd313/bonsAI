"""Title: Start, watch and stop a question that runs in the background

Purpose: The screen never waits for an answer. It starts a question, gets "started" back at
once, then asks about once a second whether the answer is there yet, and can press Stop. Those
calls are methods of the plugin class in main.py, under the same names and arguments. Each
method there is now a one-line hand-off to the function of the same name here, and these
functions take the plugin object as `self`, so they read and write exactly the fields the
methods did. All of them share one record of the question in flight (`_background_state`), one
task running it (`_background_task`) and one lock that guards both (`_background_lock`).

Used for: get_background_game_ai_status.

Solves: Keeps the bodies of the background question's calls out of main.py, so that file stays
a front door. Nothing here decides which model answers or what the AI is told; that is the
request itself (`game_ai_request.py`).

Does not: Run the question (that is `Plugin._execute_game_ai_request`, which the task here
calls through the plugin object so that tests can swap it), or own the shape of the state record
(`background_request_state.py`).

Gotchas: A function here that is a method on the plugin must go on reading the lock and the
state through `self`. Copying either into a local variable, or into a second object, would let
a Stop and a finish both believe they won.
"""

import asyncio
import time

import decky

logger = decky.logger

# User-visible when a background asyncio task dies unexpectedly; never embed ``str(exc)`` (paths/internals).
_BACKGROUND_TASK_FAILED_USER_MESSAGE = (
    "Backend error: something went wrong while processing your request. Details were logged on the device."
)


async def get_background_game_ai_status(self):
    """Feature: Background Ask poll. Input: none. Output: pending/completed status for UI bridge."""
    async with self._background_lock:
        if self._background_task and self._background_task.done():
            try:
                self._background_task.result()
            except asyncio.CancelledError:
                pass
            except Exception as exc:
                logger.exception("get_background_game_ai_status: background task failed: %s", exc)
                self._background_state = {
                    **self._background_state,
                    "status": "failed",
                    "success": False,
                    "response": _BACKGROUND_TASK_FAILED_USER_MESSAGE,
                    "error": _BACKGROUND_TASK_FAILED_USER_MESSAGE,
                    "completed_at": time.time(),
                    "strategy_guide_branches": None,
                    "model_policy_disclosure": None,
                    "preset_carousel_inject": None,
                    "partial_response": None,
                    "streaming": False,
                }
        return self._merge_partial_into_background_status(dict(self._background_state))
