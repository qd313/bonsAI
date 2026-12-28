"""What is kept between the pieces of an answer (to find names quickly) is given back when the answer is over."""

import asyncio
import unittest
from unittest.mock import patch

from backend_module_stubs import install_fcntl_and_decky_stubs

install_fcntl_and_decky_stubs()

from main import Plugin  # noqa: E402
from no_ai_here import stand_in_for_side_questions  # noqa: E402

from backend.answer.response_verify import cover_named_spoilers  # noqa: E402
from backend.spoilers import name_reading, protected_name_matching  # noqa: E402

STORES = (name_reading._read, name_reading._blocks, name_reading._found_in, protected_name_matching._mentions)


def cover_a_piece():
    cover_named_spoilers(
        "Go left.\n\nThe Soul **Master** waits.", ["Soul Master"], hold_back_incomplete_trailing=True, answer_is_whole=False
    )


class TheStoresAreEmptyAfterwards(unittest.IsolatedAsyncioTestCase):
    async def asyncSetUp(self) -> None:
        stand_in_for_side_questions(self)
        self.plugin = Plugin()
        self.plugin._background_request_seq = 1
        self.plugin._background_state = {"status": "pending", "request_id": 1, "question": "q", "app_id": ""}
        self.started = asyncio.Event()

    async def run_one(self, ending):
        async def execute(*_args, **_kwargs):
            cover_a_piece()
            self.assertTrue(all(store.cache_info().currsize for store in STORES), "the piece filled nothing")
            self.started.set()
            return await ending()

        with patch.object(Plugin, "_execute_game_ai_request", side_effect=execute):
            task = asyncio.create_task(self.plugin._run_background_request(1, "q", "127.0.0.1:11434", "", ""))
            self.plugin._background_task = task
            await asyncio.wait_for(self.started.wait(), timeout=20)
            return task

    def assert_empty(self):
        for store in STORES:
            self.assertEqual(store.cache_info().currsize, 0, store.__name__)

    async def test_a_finished_answer(self):
        async def ending():
            return {"success": True, "response": "done"}

        await (await self.run_one(ending))
        self.assert_empty()

    async def test_a_stopped_answer(self):
        async def ending():
            await asyncio.sleep(30)

        task = await self.run_one(ending)
        await self.plugin.abort_background_game_ai()
        await asyncio.wait([task], timeout=20)
        self.assertEqual(self.plugin._background_state.get("status"), "cancelled")
        self.assert_empty()

    async def test_a_failed_answer(self):
        async def ending():
            return {"success": False, "response": "The AI did not answer."}

        await (await self.run_one(ending))
        self.assert_empty()

    async def test_an_answer_that_broke_with_an_error(self):
        async def ending():
            raise RuntimeError("boom")

        with self.assertRaises(RuntimeError):
            await (await self.run_one(ending))
        self.assert_empty()


if __name__ == "__main__":
    unittest.main()
