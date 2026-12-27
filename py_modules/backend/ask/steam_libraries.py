"""Title: Where Steam's library folders are, and how one is shown

Purpose: The folders Steam keeps games in: the usual install folders, and every library Steam's own
list names (an SD card's too). Also how one game's folder in a library is written for a person, with
no user's name and no drive's long number.
Used for: proton_data_folder.py (which folder a game's Proton data is in),
proton_troubleshooting_logs.py (where a game's log may be read) and reply_language_service.py (Steam's
language).
Solves: The log reader looked in the main Steam folder only, though the folder card already knew
every library. One list for both, and neither file has to import the other for it.
Does not: Change anything, open a game's folder, or run a command. It reads Steam's list of libraries,
and SteamOS's own list of what is mounted where.

How it works: `steam_libraries()` starts from `steam_roots_for_home()`, reads each root's
libraryfolders.vdf and keeps every listed folder that has a steamapps folder, each real folder once.
`shown_folder()` writes ``~`` for the home folder, and does not show the path of a drive that would show
a name or a long number. Under /run/media, where SteamOS puts the card and external drives alike,
`drive_words()` tells them apart by the device: the card reader's are named mmcblk.
"""

from __future__ import annotations

import os
import re

QUOTED = r'"((?:[^"\\]|\\.)*)"'
_LIBRARY_PATH_RE = re.compile(rf'"path"\s+{QUOTED}')
# Which device each mounted folder is on. Any program may read it: no command and no permission.
MOUNTS_FILE = "/proc/self/mounts"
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


def _as_written(field: str) -> str:
    """A field of the mount list: a space in a name is written there as a backslash and a number."""
    return re.sub(r"\\([0-7]{3})", lambda m: chr(int(m.group(1), 8)), field)


def drive_words(path: str, mounts: str) -> str:
    """What the drive ``path`` is on is called, after a path that is not shown. ``mounts``: the mount list.
    The words name the card or another drive only when the device says which, and both when it does not."""
    device, longest = "", 0
    for line in mounts.splitlines():
        fields = line.split()
        if len(fields) < 2:
            continue
        point = _as_written(fields[1]).rstrip("/")
        if point and len(point) >= longest and (path == point or path.startswith(point + "/")):
            device, longest = _as_written(fields[0]), len(point)
    name = os.path.basename(os.path.realpath(device)) if device.startswith("/dev/") else ""
    if name.startswith("mmcblk"):
        return " on the SD card"
    if name.startswith(("sd", "nvme")):
        return " on another drive"
    return " on an SD card or another drive"


def shown_folder(library: str, app_id: str, home: str) -> tuple[str, str]:
    """``(path, words after it)``: ``~`` for the home folder, never the user's name, and no drive's long
    number. A drive mounted under /run/media that would show either is named by `drive_words()`."""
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
        if not any(parts[i : i + 2] == ["run", "media"] for i in range(len(parts))):
            return folder, " in another Steam library"
        return folder, drive_words(real.replace(os.sep, "/"), read_text(MOUNTS_FILE))
    return f"{library}/{folder}", ""
