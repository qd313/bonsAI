"""Title: Where Steam keeps one game's Proton data

Purpose: Proton keeps each game's Windows-side files in its own numbered folder,
steamapps/compatdata/<the game's Steam number>, in a Steam library: often not the one the game is
installed in. Saves are often inside it. This file reads Steam's own list of installed games and finds
the folder the game really uses.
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

from backend.ask.proton_troubleshooting_logs import steam_roots_for_home

_QUOTED = r'"((?:[^"\\]|\\.)*)"'
_LIBRARY_PATH_RE = re.compile(rf'"path"\s+{_QUOTED}')
_NAME_RE = re.compile(rf'"name"\s+{_QUOTED}')
_NOT_GAMES = ("proton ", "steam linux runtime", "steamworks ")
# A game added by hand gets a number with the top bit set. Steam's own numbers are far below it.
_FIRST_ADDED_ID = 2**31
# The files that show Proton set a folder up, the best one for "when was it used" first. A folder with
# none of them is a leftover, however it got there.
_PREFIX_SIGNS = ("pfx.lock", "version", os.path.join("pfx", "user.reg"))
# The names SteamOS gives a drive that has none: a UUID, or the short or long serial of a FAT or NTFS one.
_LONG_NUMBER = re.compile(r"[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}|[0-9a-f]{4}-[0-9a-f]{4}|[0-9a-f]{16}", re.I)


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


def _shown(library: str, app_id: str, home: str) -> tuple[str, str]:
    """``(path, words after it)``: ``~`` for the home folder, never the user's name, and no drive's long
    number. A drive mounted under /run/media that would show either is called the SD card."""
    folder = f"steamapps/compatdata/{app_id}"
    real_home = os.path.realpath(home)
    real = os.path.realpath(library)
    if real == real_home or real.startswith(real_home + os.sep):
        inside = os.path.relpath(real, real_home).replace(os.sep, "/")
        return f"~/{inside}/{folder}", ""
    library = library.replace(os.sep, "/").rstrip("/")
    parts = library.split("/")
    user = os.path.basename(real_home)
    if (user and user in parts) or any(_LONG_NUMBER.fullmatch(part) for part in parts):
        under_run_media = any(parts[i : i + 2] == ["run", "media"] for i in range(len(parts)))
        return folder, " on the SD card" if under_run_media else " in another Steam library"
    return f"{library}/{folder}", ""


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
    return ProtonFolder(name, aid, *_shown(last[0], aid, home), older=len(used) > 1)
