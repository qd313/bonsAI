"""Title: The two model switches cannot be changed while the Kids lock is on, on the back end too

Purpose: "Open source only" and "Use models bonsAI does not know" are greyed on screen while Steam's parental controls
are on. A save that would change what they stand for is refused by the back end as well; the rest of it is kept.
Used for: main.py (save_settings, set_kids_lock_state), settings_service.py.
Solves: The lock on these two was held by the screen only (found 2026-12-26, plan 118).
Does not: Draw the switches, or ask Steam whether the lock is on (the screen does, and tells the back end).
"""

import unittest

from plugin_settings_file_harness import PluginSettingsFileMixin

from backend.core import capabilities

_OPEN_ONLY = {"model_policy_tier": "open_source_only", "model_policy_non_foss_unlocked": False}
_ANY_MODEL = {"model_policy_tier": "non_foss", "model_policy_non_foss_unlocked": True}


class KidsLockKeepsTheModelSwitches(PluginSettingsFileMixin, unittest.IsolatedAsyncioTestCase):
    async def asyncSetUp(self):
        self.start_plugin_with_settings_file()
        self.addCleanup(capabilities.set_kids_lock_active, False)

    async def _save_locked(self, before: dict, change: dict) -> dict:
        self._write_settings(before)
        await self.plugin.set_kids_lock_state(True)
        saved = await self.plugin.save_settings({**change, "reply_language": "german"})
        self.assertEqual(saved["reply_language"], "german")  # the rest of the save goes through
        self.assertEqual(self._read_settings()["model_policy_tier"], saved["model_policy_tier"])
        return saved

    async def test_the_switches_stay_as_they_were_left(self):
        for before, change in ((_OPEN_ONLY, _ANY_MODEL), (_OPEN_ONLY, {"model_policy_tier": "open_weight"}),
                               (_ANY_MODEL, _OPEN_ONLY)):
            with self.subTest(change=change["model_policy_tier"]):
                saved = await self._save_locked(before, change)
                self.assertEqual({key: saved[key] for key in before}, before)

    async def test_they_change_again_once_the_lock_is_off(self):
        await self._save_locked(_OPEN_ONLY, _ANY_MODEL)
        await self.plugin.set_kids_lock_state(False)
        saved = await self.plugin.save_settings(_ANY_MODEL)
        self.assertEqual({key: saved[key] for key in _ANY_MODEL}, _ANY_MODEL)


if __name__ == "__main__":
    unittest.main()
