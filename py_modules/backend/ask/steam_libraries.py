"""Title: Where Steam's library folders are, and how one is shown

Purpose: The folders Steam keeps games in: the usual install folders, and every library Steam's own
list names (an SD card's too). Also how one game's folder in a library is written for a person, with
no user's name and no drive's long number.
Used for: proton_data_folder.py (which folder a game's Proton data is in),
proton_troubleshooting_logs.py (where a game's log may be read) and reply_language_service.py (Steam's
language).
Solves: The log reader looked in the main Steam folder only, though the folder card already knew
every library. One list for both, and neither file has to import the other for it.
Does not: Change anything, or open a game's folder. It reads Steam's list of libraries and nothing else.

How it works: `steam_libraries()` starts from `steam_roots_for_home()`, reads each root's
libraryfolders.vdf and keeps every listed folder that has a steamapps folder, each real folder once.
`shown_folder()` writes ``~`` for the home folder, and calls a drive whose path would show a name or a
long number the SD card or another Steam library.
"""

from __future__ import annotations

import os
import re

QUOTED = r'"((?:[^"\\]|\\.)*)"'
_LIBRARY_PATH_RE = re.compile(rf'"path"\s+{QUOTED}')
# The names SteamOS gives a drive that has none: a UUID, or the short or long serial of a FAT or NTFS one.
_LONG_NUMBER = re.compile(r"[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}|[0-9a-f]{4}-[0-9a-f]{4}|[0-9a-f]{16}", re.I)


def steam_roots_for_home(home: str) -> list[str]:
    """Common Steam installation roots for Linux (Deck layout)."""
    return [
        os.path.join(home, ".local", "share", "Steam"),
        os.path.join(home, ".steam", "steam"),
    ]


def read_text(path: str) -> str:
    try:
        with open(path, "r", encoding="utf-8", errors="ignore") as fp:
            return fp.read()
    except OSError:
        return ""


def unquoted(value: str) -> str:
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
        for listed in _LIBRARY_PATH_RE.findall(read_text(os.path.join(root, "steamapps", "libraryfolders.vdf"))):
            add(unquoted(listed))
    return found


def shown_folder(library: str, app_id: str, home: str) -> tuple[str, str]:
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
