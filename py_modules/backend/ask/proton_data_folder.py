"""Title: Where Steam keeps one game's Proton data

Purpose: Proton keeps each game's Windows-side files in its own numbered folder,
steamapps/compatdata/<the game's Steam number>, in a Steam library: often not the one the game is
installed in. Saves are often inside it. This file reads Steam's own list of installed games and finds
the folder the game really uses. The libraries and the way a folder is shown are steam_libraries.py's.
Used for: proton_folder_card.py, which asks the person first and only then names a folder.
Solves: The AI named folders in the game's install directory, made up others, and told people to
delete compatdata itself, which holds every game's saves.
Does not: Delete, change or open anything inside a game's folder. It reads Steam's list of libraries
and the small "appmanifest" files that name each installed game. A game the player added to Steam
themself is not in that list, so it never gets a folder, though Steam makes one for it too. It never
makes a path up: a game with no folder on disk comes back with an empty path. Two libraries can both
hold a folder with the game's number. A folder counts only when Proton set it up, and of those the one
used last is named. When that cannot be told, none is named. Deciding which game a question means is
proton_data_which_game.py.
"""

from __future__ import annotations

import glob
import os
import re
from typing import NamedTuple

from backend.ask.steam_libraries import QUOTED, read_text, shown_folder, steam_libraries, unquoted

_NAME_RE = re.compile(rf'"name"\s+{QUOTED}')
_NOT_GAMES = ("proton ", "steam linux runtime", "steamworks ")
# A game added by hand gets a number with the top bit set. Steam's own numbers are far below it.
_FIRST_ADDED_ID = 2**31
# The files that show Proton set a folder up, the best one for "when was it used" first. A folder with
# none of them is a leftover, however it got there.
_PREFIX_SIGNS = ("pfx.lock", "version", os.path.join("pfx", "user.reg"))


class ProtonFolder(NamedTuple):
    """A game of Steam's list and its folder as a person may be shown it. ``path`` is empty when no
    folder was found. ``where`` is words after the path, for a path that needs them. ``older``: another
    library holds a folder of this game too, used before this one. ``leftover``: nothing to name, though
    a folder with the game's number is there. ``unsure``: which one the game uses cannot be told."""

    name: str
    app_id: str
    path: str
    where: str = ""
    older: bool = False
    leftover: bool = False
    unsure: bool = False


def is_added_game(app_id: str) -> bool:
    """Is this the number of a game the player added to Steam themself?"""
    aid = str(app_id or "").strip()
    return aid.isdigit() and int(aid) >= _FIRST_ADDED_ID


def installed_games(libraries: list[str]) -> dict[str, str]:
    """``{Steam number: name}`` of every installed game. Proton and Steam's own helpers are left out."""
    games: dict[str, str] = {}
    for library in libraries:
        for manifest in glob.glob(os.path.join(glob.escape(library), "steamapps", "appmanifest_*.acf")):
            app_id = os.path.basename(manifest)[len("appmanifest_") : -len(".acf")]
            match = _NAME_RE.search(read_text(manifest))
            name = unquoted(match.group(1)).strip() if match else ""
            if not name or not app_id.isdigit() or is_added_game(app_id):
                continue
            if not f"{name.lower()} ".startswith(_NOT_GAMES):
                games[app_id] = name
    return games


def _used_at(folder: str) -> int | None:
    """When the prefix in ``folder`` was last used: the time of the first of its signs that is there.
    None when it holds none. Raises OSError when that cannot be read."""
    for sign in _PREFIX_SIGNS:
        try:
            return os.stat(os.path.join(folder, sign)).st_mtime_ns
        except (FileNotFoundError, NotADirectoryError):
            continue
    return None


def folder_of(app_id: str, *, home: str) -> ProtonFolder | None:
    """The folder of one installed game, or None when the number is not in Steam's list."""
    libraries = steam_libraries(home)
    aid = str(app_id or "").strip()
    name = installed_games(libraries).get(aid)
    if name is None:
        return None
    used: list[tuple[int, str]] = []
    seen: set[str] = set()
    leftover = False
    for library in libraries:
        folder = os.path.join(library, "steamapps", "compatdata", aid)
        real = os.path.realpath(folder)
        if real in seen:  # a link: two libraries, one folder
            continue
        seen.add(real)
        try:
            at = _used_at(folder)
        except OSError:
            return ProtonFolder(name, aid, "", unsure=True)
        if at is not None:
            used.append((at, library))
        elif os.path.isdir(folder):
            leftover = True
    if not used:
        return ProtonFolder(name, aid, "", leftover=leftover)
    newest = max(at for at, _ in used)
    last = [library for at, library in used if at == newest]
    if len(last) > 1:
        return ProtonFolder(name, aid, "", unsure=True)
    return ProtonFolder(name, aid, *shown_folder(last[0], aid, home), older=len(used) > 1)
