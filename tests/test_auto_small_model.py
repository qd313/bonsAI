"""Title: When memory is short, Auto may answer with the small model, alone, and only when it truly fits

Purpose: Plan 110b lane AB. Memory and Ollama's report are stood in at the Deck's own numbers (plan 108b and the
guard's own table). The measured small model (qwen3:1.7b) needs MORE than the starter (5,700 MB against 4,100), so
at the Deck's real numbers it never fits where the starter does not; one test pins that. The rule itself (the small
model answers alone, and only when it fits) is tested with a stand-in row that does fit, 5,500 MB free: the starter
needs 4,100 and is short, the small model is given a need of 2,000 and leaves 3,500.
Used for: the Deck check P110B-SMALL-01 (the swap), and lane AJ and lane AE, which read ``why_not``.
Does not: run the real Ask (lane AJ's tests do once it joins the path); download or change anything.
"""

from __future__ import annotations

import os
import unittest
from typing import Any, Optional
from unittest.mock import patch

from backend_module_stubs import install_fcntl_and_decky_stubs

install_fcntl_and_decky_stubs()

from backend.ollama import auto_small_model as swap  # noqa: E402
from backend.ollama import ollama_memory_guard as guard  # noqa: E402
from backend.ollama.graphics_memory import GraphicsReading  # noqa: E402

DECK = "http://127.0.0.1:11434"
PC = "http://192.168.1.20:11434"
STARTER = "gemma4:e2b-it-qat"
SMALL = swap.AUTO_SMALL_MODEL_TAG
MB = 1024 * 1024
DRG_SURVIVOR_FREE_MB = 6601  # MemAvailable with the game running and the AI let go (plan 108b)
TIGHT_FREE_MB = 5500  # too little for the starter (4,100 and 2,000 kept back), enough for a need of 2,000
STARTER_INSTALLED_MB = 4135
SMALL_INSTALLED_MB = 1296
SMALL_THAT_FITS = (SMALL_INSTALLED_MB, 2000)  # a stand-in row for a small model that really is small once loaded
BOTH_INSTALLED = [STARTER, SMALL]


class _Standins(unittest.IsolatedAsyncioTestCase):
    def setUp(self) -> None:
        guard.reset_for_tests()
        self.addCleanup(guard.reset_for_tests)
        os.environ.pop(guard.MEMORY_LIMIT_ENV, None)
        self.available_mb: Optional[int] = TIGHT_FREE_MB
        row = patch.dict(guard.NEED_BY_TAG, {SMALL: SMALL_THAT_FITS, "llama3.2:1b": (1300, 2000)})
        row.start()
        self.addCleanup(row.stop)
        self.probe_calls = 0
        self.sizes = {STARTER: STARTER_INSTALLED_MB * MB, SMALL: SMALL_INSTALLED_MB * MB}
        for target, value in (
            ("read_available_mb", lambda *a, **k: self.available_mb), ("probe_ollama_health", self._probe),
            ("read_graphics_memory", lambda *a, **k: GraphicsReading()),
        ):
            patcher = patch.object(guard, target, side_effect=value)
            patcher.start()
            self.addCleanup(patcher.stop)

    def _probe(self, *_a: Any, **_k: Any) -> dict[str, Any]:
        self.probe_calls += 1
        return {"version": "0", "models": list(self.sizes), "model_sizes": dict(self.sizes), "ps_loaded": []}

    async def _swap(self, *, tags: Any = None, settings: Optional[dict] = None, vision: bool = False, base: str = DECK):
        return await swap.small_model_instead(
            base, BOTH_INSTALLED if tags is None else tags, settings or {}, requires_vision=vision
        )


class TheSwapTests(_Standins):
    async def test_the_starter_is_short_and_the_small_model_fits_so_it_answers_alone(self) -> None:
        starter = guard.check_memory_for_model(DECK, STARTER)
        assert starter is not None
        self.assertTrue(starter.short)  # the premise: today this question gets the warning
        result = await self._swap()
        self.assertEqual(result.models_to_try, [swap.AUTO_SMALL_MODEL_TAG])
        self.assertEqual((result.model, result.why_not, result.installed), (SMALL, "", True))
        assert result.verdict is not None
        self.assertFalse(result.verdict.short)
        self.assertEqual(result.verdict.needed_mb, 2000)
        self.assertGreaterEqual(result.verdict.left_mb, guard.MEMORY_LIMIT_MB)  # free memory stays at 2,000 MB or more

    async def test_the_try_list_is_the_small_model_alone_never_followed_by_another(self) -> None:
        """A slow small answer must not fall back to the starter that had no room (the rule of plan 110b)."""
        result = await self._swap()
        self.assertEqual(len(result.models_to_try), 1)
        self.assertNotIn(STARTER, result.models_to_try)

    async def test_a_refusal_has_an_empty_try_list(self) -> None:
        result = await self._swap(vision=True)
        self.assertEqual(result.models_to_try, [])

    async def test_a_question_with_a_picture_is_never_swapped_and_nothing_is_asked_of_ollama(self) -> None:
        result = await self._swap(vision=True)
        self.assertEqual((result.model, result.why_not), (None, "picture"))
        self.assertEqual(self.probe_calls, 0)

    async def test_the_small_model_missing_says_not_installed_and_that_it_is_not(self) -> None:
        result = await self._swap(tags=[STARTER])
        self.assertEqual((result.model, result.why_not, result.installed), (None, "not_installed", False))
        self.assertEqual(self.probe_calls, 0)

    async def test_a_licence_rule_that_drops_it_says_licence(self) -> None:
        self.sizes["llama3.2:1b"] = 1300 * MB
        with patch.object(swap, "AUTO_SMALL_MODEL_TAG", "llama3.2:1b"):  # open-weight, not open-source
            result = await self._swap(tags=[STARTER, "llama3.2:1b"])
            self.assertEqual((result.model, result.why_not), (None, "licence"))
            self.assertEqual(self.probe_calls, 0)
            allowed = await self._swap(tags=[STARTER, "llama3.2:1b"], settings={"model_policy_tier": "open_weight"})
            self.assertEqual(allowed.models_to_try, ["llama3.2:1b"])

    async def test_a_model_that_is_missing_and_not_allowed_is_not_offered_for_download(self) -> None:
        with patch.object(swap, "AUTO_SMALL_MODEL_TAG", "llama3.2:1b"):
            result = await self._swap(tags=[STARTER])
            self.assertEqual(result.why_not, "licence")

    async def test_when_the_small_model_is_short_too_it_says_also_short(self) -> None:
        self.available_mb = 2800  # the small model would leave about 800 MB: under the 2,000 MB kept back
        result = await self._swap()
        self.assertEqual((result.model, result.why_not, result.installed), (None, "also_short", True))
        assert result.verdict is not None
        self.assertTrue(result.verdict.short)
        self.assertEqual(result.models_to_try, [])

    async def test_unreadable_memory_gives_no_swap(self) -> None:
        self.available_mb = None
        result = await self._swap()
        self.assertEqual((result.model, result.why_not, result.installed), (None, "cannot_read", True))

    async def test_an_ai_on_a_pc_gives_no_swap(self) -> None:
        result = await self._swap(base=PC)
        self.assertEqual((result.model, result.why_not), (None, "cannot_read"))

    async def test_at_the_decks_own_numbers_the_small_model_is_short_beside_the_light_game_where_the_starter_is_not(self) -> None:
        """qwen3:1.7b takes 5,700 MB at the plugin's window: 6,601 free leaves 901. The starter's 4,100 leaves 2,501."""
        self.available_mb = DRG_SURVIVOR_FREE_MB
        with patch.dict(guard.NEED_BY_TAG, {SMALL: (1296, 5700)}):
            result = await self._swap()
        self.assertEqual((result.model, result.why_not), (None, "also_short"))
        assert result.verdict is not None
        self.assertEqual(result.verdict.left_mb, 901)
        starter = guard.check_memory_for_model(DECK, STARTER)
        assert starter is not None
        self.assertFalse(starter.short)


class TheRealRowTests(unittest.TestCase):
    def test_the_small_models_row_is_the_decks_measurement(self) -> None:
        self.assertEqual(guard.NEED_BY_TAG[SMALL], (1296, 5700))


if __name__ == "__main__":
    unittest.main()
