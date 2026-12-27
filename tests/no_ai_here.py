"""Title: The side questions an Ask puts to the AI, answered as when no AI is there

Purpose: Beside the answer itself, an Ask asks the AI whether the model is already loaded and how much it can
hold, and a game being closed asks how it is. A test that stands in for the answer has to stand in for these too,
or they go to the PC's own AI (tests/no_real_network.py refuses that).

Used for: the whole-Ask set-ups (tests/whole_ask_support.py, test_auto_mode_join.py and the files that run an
Ask of their own).

Solves: the same three stand-ins being written out in every set-up.

Does not: stand in for the answer, the list of installed models or the memory reading. Each test does those
itself, because they are what it is testing.
"""

from __future__ import annotations

import unittest
from unittest.mock import patch


def stand_in_for_side_questions(case: unittest.TestCase) -> None:
    """For the length of `case`: each side question is answered "could not be asked"."""
    for target in (
        patch("backend.ask.ollama_loading_line.model_is_loaded", return_value=None),
        patch("backend.ollama.token_accounting_service._read_loaded_windows", return_value={}),
        patch("backend.ollama.token_accounting_service._read_model_limits", return_value={}),
        patch("backend.ollama.ollama_game_unload.probe_ollama_health", side_effect=OSError("no AI in this test")),
    ):
        target.start()
        case.addCleanup(target.stop)
