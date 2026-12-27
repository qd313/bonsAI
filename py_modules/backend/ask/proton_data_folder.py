"""Title: Where Steam keeps one game's Proton data

Purpose: Proton keeps each game's Windows-side files in its own numbered folder,
steamapps/compatdata/<the game's Steam number>, in the Steam library that holds the game. Saves are
often inside it. This file reads Steam's own list of installed games and finds that folder.
Used for: proton_folder_card.py, which asks the person first and only then names a folder.
Solves: The AI named folders in the game's install directory, made up others, and told people to
delete compatdata itself, which holds every game's saves.
Does not: Delete, change or open anything inside a game's folder. It reads Steam's list of libraries
and the small "appmanifest" files that name each installed game. A game the player added to Steam
themself is not in that list, so it never gets a folder, though Steam makes one for it too. It never
makes a path up: a game with no folder on disk comes back with an empty path. Deciding which game a
question means is proton_data_which_game.py.
"""

from __future__ import annotations

import glob
import os
import re
from typing import NamedTuple

from backend.ask.proton_troubleshooting_logs import steam_roots_for_home

_QUOTED = r'"((?:[^"\\]|\\.)*)"'
_LIBRARY_PATH_RE = re.compile(rf'"path"\s+{_QUOTED}')
_NAME_RE = re.compile(rf'"name"\s+{_QUOTED}')
_NOT_GAMES = ("proton ", "steam linux runtime", "steamworks ")
# A game added by hand gets a number with the top bit set. Steam's own numbers are far below it.
_FIRST_ADDED_ID = 2**31


class ProtonFolder(NamedTuple):
    """A game of Steam's list and its folder as a person may be shown it. ``path`` is empty when no
    folder was found. ``where`` is words after the path, for a path that needs them."""

    name: str
    app_id: str
    path: str
    where: str = ""


def is_added_game(app_id: str) -> bool:
    """Is this the number of a game the player added to Steam themself?"""
    aid = str(app_id or "").strip()
    return aid.isdigit() and int(aid) >= _FIRST_ADDED_ID


def _read(path: str) -> str:
    try:
        with open(path, "r", encoding="utf-8", errors="ignore") as fp:
            return fp.read()
    except OSError:
        return ""


def _unquoted(value: str) -> str:
    return re.sub(r"\\(.)", r"\1", value)


def steam_libraries(home: str) -> list[str]:
    """Every Steam library on this machine: the main one first, then the others Steam lists (an SD card)."""
    found: list[str] = []
    seen: set[str] = set()

    def add(path: str) -> None:
        real = os.path.realpath(path)
        if real not in seen and os.path.isdir(os.path.join(path, "steamapps")):
            seen.add(real)
            found.append(os.path.abspath(path))

    roots = steam_roots_for_home(home)
    for root in roots:
        add(root)
    for root in roots:
        for listed in _LIBRARY_PATH_RE.findall(_read(os.path.join(root, "steamapps", "libraryfolders.vdf"))):
            add(_unquoted(listed))
    return found


def installed_games(libraries: list[str]) -> dict[str, str]:
    """``{Steam number: name}`` of every installed game. Proton and Steam's own helpers are left out."""
    games: dict[str, str] = {}
    for library in libraries:
        for manifest in glob.glob(os.path.join(glob.escape(library), "steamapps", "appmanifest_*.acf")):
            app_id = os.path.basename(manifest)[len("appmanifest_") : -len(".acf")]
            match = _NAME_RE.search(_read(manifest))
            name = _unquoted(match.group(1)).strip() if match else ""
            if not name or not app_id.isdigit() or is_added_game(app_id):
                continue
            if not f"{name.lower()} ".startswith(_NOT_GAMES):
                games[app_id] = name
    return games


def _drive_name(library: str, user: str) -> str:
    """The drive's own name, the folder under /run/media (or /run/media/<user>) where SteamOS mounts it.
    "" for a library anywhere else: its last folder is not the drive."""
    parts = library.split("/")
    for i in range(len(parts) - 1):
        if parts[i : i + 2] == ["run", "media"]:
            under = parts[i + 2 :]
            under = under[1:] if under[:1] == [user] else under
            return under[0] if under else ""
    return ""


def _shown(library: str, app_id: str, home: str) -> tuple[str, str]:
    """``(path, words after it)``: ``~`` for the home folder, and never the user's name."""
    folder = f"steamapps/compatdata/{app_id}"
    real_home = os.path.realpath(home)
    real = os.path.realpath(library)
    if real == real_home or real.startswith(real_home + os.sep):
        inside = os.path.relpath(real, real_home).replace(os.sep, "/")
        return f"~/{inside}/{folder}", ""
    library = library.replace(os.sep, "/").rstrip("/")
    user = os.path.basename(real_home)
    if user and user in library.split("/"):
        drive = _drive_name(library, user)
        return folder, f" in the Steam library on the drive {drive}" if drive else " in another Steam library"
    return f"{library}/{folder}", ""


def folder_of(app_id: str, *, home: str) -> ProtonFolder | None:
    """The folder of one installed game, or None when the number is not in Steam's list."""
    libraries = steam_libraries(home)
    aid = str(app_id or "").strip()
    name = installed_games(libraries).get(aid)
    if name is None:
        return None
    holding = [lib for lib in libraries if os.path.isdir(os.path.join(lib, "steamapps", "compatdata", aid))]
    # The library the game is installed in wins over one that still holds an old folder.
    holding.sort(key=lambda lib: not os.path.isfile(os.path.join(lib, "steamapps", f"appmanifest_{aid}.acf")))
    return ProtonFolder(name, aid, *_shown(holding[0], aid, home)) if holding else ProtonFolder(name, aid, "")
