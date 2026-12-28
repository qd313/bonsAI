"""Which of Steam's folders a picture taken by the plugin is saved into (plan 118, package 23).

With no game running, Steam files its own pictures under number 7 ("Steam itself"), read on the Deck.
The plugin used to take the folder changed last instead, so a Home screen picture showed up under the
last game played.
"""

import os
import tempfile
import unittest
from unittest.mock import patch

from backend.media.screenshot_listing import resolve_steam_screenshot_output_dir

GAME = "1593500"


class OutputFolderTests(unittest.TestCase):
    def setUp(self) -> None:
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.userdata = os.path.join(tmp.name, ".local", "share", "Steam", "userdata")
        home = patch.dict(os.environ, {"HOME": tmp.name, "USERPROFILE": tmp.name})
        home.start()
        self.addCleanup(home.stop)

    def _account(self, user: str) -> str:
        remote = os.path.join(self.userdata, user, "760", "remote")
        os.makedirs(remote, exist_ok=True)
        return remote

    def _game_folder(self, user: str, app: str, changed: int) -> None:
        path = os.path.join(self._account(user), app)
        os.makedirs(os.path.join(path, "screenshots"), exist_ok=True)
        os.utime(path, (changed, changed))

    def _expected(self, user: str, app: str) -> str:
        return os.path.join(self.userdata, user, "760", "remote", app, "screenshots")

    def _got(self, app_id: str = "") -> str:
        out = resolve_steam_screenshot_output_dir(app_id)
        self.assertIsNotNone(out)
        return os.path.normpath(out)

    def test_with_no_game_the_picture_goes_where_steam_puts_its_own(self) -> None:
        self._game_folder("111", GAME, changed=2_000_000)
        self.assertEqual(self._got(""), os.path.normpath(self._expected("111", "7")))
        self.assertTrue(os.path.isdir(self._expected("111", "7")))

    def test_with_no_game_the_account_that_played_last_is_used(self) -> None:
        self._game_folder("111", "620", changed=1_000_000)
        self._game_folder("222", GAME, changed=2_000_000)
        self.assertEqual(self._got(""), os.path.normpath(self._expected("222", "7")))

    def test_with_no_game_and_no_pictures_yet_the_folder_is_still_steams_own(self) -> None:
        self._account("111")
        self.assertEqual(self._got(""), os.path.normpath(self._expected("111", "7")))

    def test_with_a_game_running_the_picture_goes_in_that_games_folder(self) -> None:
        self._game_folder("111", "620", changed=2_000_000)
        self.assertEqual(self._got(GAME), os.path.normpath(self._expected("111", GAME)))


if __name__ == "__main__":
    unittest.main()
