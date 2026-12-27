"""Where Steam keeps a game's Proton data: tests for backend/ask/proton_data_folder.py on a pretend Deck."""

import os
import tempfile
import unittest
from pathlib import Path

from backend.ask.proton_data_folder import folder_of, installed_games, steam_libraries


def manifest(library: Path, appid: str, name: str) -> None:
    apps = library / "steamapps"
    apps.mkdir(parents=True, exist_ok=True)
    (apps / f"appmanifest_{appid}.acf").write_text(
        f'"AppState"\n{{\n\t"appid"\t\t"{appid}"\n\t"name"\t\t"{name}"\n}}\n', encoding="utf-8"
    )


def prefix(library: Path, appid: str) -> None:
    (library / "steamapps" / "compatdata" / appid / "pfx").mkdir(parents=True, exist_ok=True)


def library_list(steam: Path, *libraries: Path) -> None:
    rows = "".join(
        '\t"%d"\n\t{\n\t\t"path"\t\t"%s"\n\t}\n' % (i, lib.as_posix()) for i, lib in enumerate(libraries)
    )
    (steam / "steamapps" / "libraryfolders.vdf").write_text(f'"libraryfolders"\n{{\n{rows}}}\n', encoding="utf-8")


class SteamOnDisk(unittest.TestCase):
    """A pretend Deck: the main library and an SD card, with a game added by hand."""

    def setUp(self) -> None:
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        root = Path(tmp.name)
        self.home = root / "home" / "deck"
        self.steam = self.home / ".local" / "share" / "Steam"
        self.card = root / "mnt" / "mmcblk0p1"
        manifest(self.steam, "367520", "Hollow Knight")
        prefix(self.steam, "367520")
        manifest(self.steam, "413150", "Stardew Valley")
        manifest(self.steam, "1628350", "Steam Linux Runtime 3.0 (sniper)")
        manifest(self.steam, "2805730", "Proton 9.0")
        manifest(self.card, "1593500", "God of War")
        prefix(self.card, "1593500")
        prefix(self.steam, "3217054920")  # a game added by hand: no manifest, Steam still makes it a folder
        library_list(self.steam, self.steam, self.card)

    def folder(self, app_id: str):
        return folder_of(app_id, home=str(self.home))


class FolderTests(SteamOnDisk):
    def test_steams_list_holds_the_games_of_every_library_and_no_tools(self):
        games = installed_games(steam_libraries(str(self.home)))
        self.assertEqual(games, {"367520": "Hollow Knight", "413150": "Stardew Valley", "1593500": "God of War"})

    def test_a_folder_is_shown_from_the_home_folder(self):
        got = self.folder("367520")
        self.assertEqual(got.path, "~/.local/share/Steam/steamapps/compatdata/367520")
        self.assertEqual((got.name, got.where), ("Hollow Knight", ""))

    def test_a_game_on_the_card_gets_the_cards_folder(self):
        self.assertEqual(self.folder("1593500").path, f"{self.card.as_posix()}/steamapps/compatdata/1593500")

    def test_a_game_with_no_folder_gets_no_made_up_path(self):
        self.assertEqual(self.folder("413150").path, "")

    def test_a_game_the_player_added_gets_none_though_it_has_a_folder(self):
        self.assertIsNone(self.folder("3217054920"))

    def test_a_number_not_in_steams_list_gets_none(self):
        self.assertIsNone(self.folder("620"))
        self.assertIsNone(self.folder("../367520"))
        self.assertIsNone(self.folder(""))

    def portal_in(self, *parts: str):
        library = self.home.parent.parent.joinpath(*parts)
        manifest(library, "620", "Portal 2")
        prefix(library, "620")
        library_list(self.steam, library)
        return library, self.folder("620")

    def test_a_card_whose_path_holds_the_users_name_or_a_long_number_is_the_sd_card(self):
        for parts in (
            ("run", "media", "deck", "SDCARD"),
            ("run", "media", "deck", "My_Card", "SteamLibrary"),
            ("run", "media", "deck", "0a1b2c3d-1111-2222-3333-444455556666"),
            ("run", "media", "0a1b2c3d-5555-6666-7777-888899990000"),
            ("run", "media", "1A2B-3C4D", "SteamLibrary"),
        ):
            with self.subTest(parts=parts):
                got = self.portal_in(*parts)[1]
                self.assertEqual((got.path, got.where), ("steamapps/compatdata/620", " on the SD card"))

    def test_a_card_with_a_short_plain_path_keeps_it(self):
        card, got = self.portal_in("run", "media", "mmcblk0p1")
        self.assertEqual((got.path, got.where), (f"{card.as_posix()}/steamapps/compatdata/620", ""))

    def test_a_drive_that_is_not_under_run_media_is_not_called_a_card(self):
        for parts in (("srv", "deck", "games"), ("mnt", "0a1b2c3d-1111-2222-3333-444455556666")):
            with self.subTest(parts=parts):
                got = self.portal_in(*parts)[1]
                self.assertEqual((got.path, got.where), ("steamapps/compatdata/620", " in another Steam library"))

    def test_a_home_with_no_steam_in_it_gets_none(self):
        self.assertIsNone(folder_of("367520", home=os.path.join(str(self.home), "nowhere")))


if __name__ == "__main__":
    unittest.main()
