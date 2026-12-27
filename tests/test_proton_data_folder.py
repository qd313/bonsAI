"""Where Steam keeps a game's Proton data: tests for backend/ask/proton_data_folder.py on a pretend Deck."""

import os
import sys
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

from backend.ask import steam_libraries as libraries
from backend.ask.proton_data_folder import folder_of, installed_games, steam_libraries


def manifest(library: Path, appid: str, name: str) -> None:
    apps = library / "steamapps"
    apps.mkdir(parents=True, exist_ok=True)
    (apps / f"appmanifest_{appid}.acf").write_text(
        f'"AppState"\n{{\n\t"appid"\t\t"{appid}"\n\t"name"\t\t"{name}"\n}}\n', encoding="utf-8"
    )


# The files that show Proton set a folder up.
LOCK, VERSION, REG = "pfx.lock", "version", "pfx/user.reg"
OLD, NEW, NEWEST = 1_600_000_000, 1_700_000_000, 1_750_000_000


def compat(library: Path, appid: str) -> Path:
    return library / "steamapps" / "compatdata" / appid


def prefix(library: Path, appid: str, signs: dict[str, int] | None = None) -> None:
    """A folder with a prefix in it: ``{file: when it was last written}``."""
    for sign, when in (signs or {LOCK: NEW}).items():
        file = compat(library, appid) / sign
        file.parent.mkdir(parents=True, exist_ok=True)
        file.write_text("x", encoding="utf-8")
        os.utime(file, (when, when))


def leftover(library: Path, appid: str) -> None:
    """A folder with the game's number and no prefix in it, as found on a real SD card."""
    (compat(library, appid) / "pfx" / "drive_c").mkdir(parents=True, exist_ok=True)


def same_folder(link: Path, target: Path) -> None:
    link.parent.mkdir(parents=True, exist_ok=True)
    if sys.platform == "win32":
        import _winapi

        _winapi.CreateJunction(str(target), str(link))
    else:
        os.symlink(target, link, target_is_directory=True)


def library_list(steam: Path, *libraries: Path) -> None:
    rows = "".join(
        '\t"%d"\n\t{\n\t\t"path"\t\t"%s"\n\t}\n' % (i, lib.as_posix()) for i, lib in enumerate(libraries)
    )
    (steam / "steamapps" / "libraryfolders.vdf").write_text(f'"libraryfolders"\n{{\n{rows}}}\n', encoding="utf-8")


def mounted(test: unittest.TestCase, root: Path, *drives: tuple[str, Path]) -> None:
    """A made-up mount list for this test: ``(device, folder it is mounted on)``, written as Linux writes it."""
    rows = ["/dev/nvme0n1p5 / btrfs ro 0 0", "tmpfs /run tmpfs rw 0 0"]
    rows += [f"{device} {os.path.realpath(at).replace(os.sep, '/').replace(' ', chr(92) + '040')} ext4 rw 0 0" for device, at in drives]
    table = root / "mounts"
    table.write_text("\n".join(rows) + "\n", encoding="utf-8")
    patcher = patch.object(libraries, "MOUNTS_FILE", str(table))
    patcher.start()
    test.addCleanup(patcher.stop)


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
                root = self.home.parent.parent
                mounted(self, root, ("/dev/mmcblk0p1", root.joinpath(*parts[:4] if parts[2] == "deck" else parts[:3])))
                got = self.portal_in(*parts)[1]
                self.assertEqual((got.path, got.where), ("steamapps/compatdata/620", " on the SD card"))

    def test_an_external_drive_with_a_long_name_is_not_called_the_card(self):
        root = self.home.parent.parent
        drive = root / "run" / "media" / "deck" / "Sams Very Long Backup Drive Of 2024"
        for device, words in (
            ("/dev/sda1", " on another drive"),
            ("/dev/nvme1n1p1", " on another drive"),
            ("/dev/mmcblk1p1", " on the SD card"),
            ("/dev/mapper/locked", " on an SD card or another drive"),
            ("//nas/games", " on an SD card or another drive"),
        ):
            with self.subTest(device=device):
                mounted(self, root, ("/dev/mmcblk0p1", drive.parent / "card"), (device, drive))
                got = self.portal_in("run", "media", "deck", drive.name)[1]
                self.assertEqual((got.path, got.where), ("steamapps/compatdata/620", words))

    def test_with_no_mount_list_the_words_are_true_for_a_card_and_a_drive(self):
        with patch.object(libraries, "MOUNTS_FILE", str(self.home / "no-such-file")):
            got = self.portal_in("run", "media", "deck", "Games")[1]
        self.assertEqual(got.where, " on an SD card or another drive")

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


class WhichFolderTests(SteamOnDisk):
    """A game with a folder in two libraries. God of War is installed on the card."""

    ON_DECK = "~/.local/share/Steam/steamapps/compatdata/1593500"

    def setUp(self) -> None:
        super().setUp()
        os.utime(compat(self.card, "1593500") / LOCK, (OLD, OLD))

    def on_card(self) -> str:
        return f"{self.card.as_posix()}/steamapps/compatdata/1593500"

    def clear_card(self) -> None:
        (compat(self.card, "1593500") / LOCK).unlink()

    def assert_named(self, path: str, older: bool) -> None:
        got = self.folder("1593500")
        self.assertEqual((got.path, got.older, got.unsure, got.leftover), (path, older, False, False))

    def test_an_empty_leftover_on_the_card_is_not_the_folder(self):
        # The Deck's real shape: the game is on the card, its folder in use is on the Deck's own drive.
        self.clear_card()
        leftover(self.card, "1593500")
        prefix(self.steam, "1593500", {LOCK: NEW, VERSION: NEW, REG: NEW})
        self.assertEqual(self.folder("1593500").path, self.ON_DECK)
        self.assert_named(self.ON_DECK, older=False)

    def test_each_of_the_three_files_alone_makes_a_folder_count(self):
        self.clear_card()
        leftover(self.card, "1593500")
        for sign in (LOCK, VERSION, REG):
            with self.subTest(sign):
                prefix(self.steam, "1593500", {sign: NEW})
                self.assert_named(self.ON_DECK, older=False)
                (compat(self.steam, "1593500") / sign).unlink()

    def test_of_two_real_folders_the_one_used_last_is_named(self):
        prefix(self.steam, "1593500", {LOCK: NEW})
        self.assert_named(self.ON_DECK, older=True)
        prefix(self.card, "1593500", {LOCK: NEWEST})
        self.assert_named(self.on_card(), older=True)

    def test_the_lock_files_time_counts_before_the_other_two(self):
        prefix(self.card, "1593500", {LOCK: OLD, VERSION: NEWEST, REG: NEWEST})
        prefix(self.steam, "1593500", {LOCK: NEW})
        self.assert_named(self.ON_DECK, older=True)

    def test_without_a_lock_file_the_version_files_time_counts_then_the_registrys(self):
        self.clear_card()
        prefix(self.card, "1593500", {VERSION: OLD, REG: NEWEST})
        prefix(self.steam, "1593500", {VERSION: NEW})
        self.assert_named(self.ON_DECK, older=True)
        (compat(self.card, "1593500") / VERSION).unlink()
        self.assert_named(self.on_card(), older=True)

    def test_the_same_newest_time_names_no_folder(self):
        prefix(self.steam, "1593500", {LOCK: OLD})
        got = self.folder("1593500")
        self.assertEqual((got.path, got.unsure), ("", True))

    def test_a_time_that_cannot_be_read_names_no_folder(self):
        prefix(self.steam, "1593500", {LOCK: NEW})
        real_stat = os.stat
        closed = os.path.join("compatdata", "1593500", LOCK)

        def stat(path, *args, **kwargs):
            if str(path).endswith(closed) and str(self.card) in str(path):
                raise PermissionError(13, "closed")
            return real_stat(path, *args, **kwargs)

        with patch("os.stat", stat):
            got = self.folder("1593500")
        self.assertEqual((got.path, got.unsure), ("", True))

    def test_only_leftovers_names_no_folder_and_says_a_folder_is_there(self):
        self.clear_card()
        leftover(self.card, "1593500")
        leftover(self.steam, "1593500")
        got = self.folder("1593500")
        self.assertEqual((got.path, got.leftover, got.unsure), ("", True, False))

    def test_no_folder_at_all_is_not_a_leftover(self):
        got = self.folder("413150")
        self.assertEqual((got.path, got.leftover, got.unsure), ("", False, False))

    def test_one_folder_reached_from_two_libraries_is_one_folder(self):
        same_folder(compat(self.steam, "1593500"), compat(self.card, "1593500"))
        self.assert_named(self.ON_DECK, older=False)


if __name__ == "__main__":
    unittest.main()
