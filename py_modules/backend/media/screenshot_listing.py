"""Title: Finding the screenshots that already exist

Purpose: This finds the screenshots Steam already saved or the plugin took earlier, and works out what to
show about each one: its game number, the game's name, the caption Steam stored with it, and a small preview
picture for the screenshot browser. It also works out which of Steam's folders a new screenshot should be
saved into.

Used for: The screenshot picker on the Ask screen (media_desktop_rpc lists the screenshots with
`resolve_recent_screenshot_paths()`, `resolve_plugin_capture_paths()` and `merge_recent_screenshot_paths()`,
and draws each preview with `build_screenshot_preview_data_uri()`), game_ai_request (it reads the caption of an
attached screenshot) and main.py (it hands the game-name and caption lookups on). screenshot_capture asks it
where to save a new screenshot.

Solves: Steam keeps screenshots in a folder per user and per game, and the plugin keeps its own in another
folder. A person should see one newest-first list with no duplicates, each with a game name and caption.

Does not: Take a screenshot (see screenshot_capture), shrink a picture for the AI (see screenshot_media), or
draw the screenshot browser on screen -- see MainTabScreenshotBrowser. This file only finds the files and
describes them.

How it works:

Finding existing screenshots:
 1. `resolve_recent_screenshot_paths()` looks in Steam's own per-game
    screenshot folders; `resolve_plugin_capture_paths()` looks in the
    plugin's own capture folder for screenshots taken through the plugin
    itself rather than through Steam.
 2. `merge_recent_screenshot_paths()` combines the two lists, newest first,
    and drops a plugin capture that is really just a copy of one Steam
    already has (matched by its timestamp), so the same screenshot does not
    show up twice.
 3. `lookup_steam_app_name()` and `lookup_screenshot_vdf_metadata()` read
    Steam's own bookkeeping files to attach a game name and caption to a
    screenshot for display.

Where a new one is saved:
 4. `resolve_steam_screenshot_output_dir()` gives the running game's folder. With no
    game running it gives folder 7, where Steam files its own pictures then, under
    the account whose game folder changed last.
"""

from __future__ import annotations

import base64
import glob
import io
import mimetypes
import os
import re
from typing import Optional

from backend.media.screenshot_media import SUPPORTED_IMAGE_EXTENSIONS

# The number Steam files a picture under when no game is running: Steam itself (read on the Deck).
STEAM_NO_GAME_APP_ID = "7"


def resolve_recent_screenshot_paths(app_id: str = "", limit: int = 5) -> list:
    """Resolve recent screenshot paths across common Steam userdata roots."""
    app_filter = str(app_id or "").strip()
    safe_limit = max(1, min(48, int(limit)))
    home = os.path.expanduser("~")
    roots = [
        os.path.join(home, ".local", "share", "Steam", "userdata"),
        os.path.join(home, ".steam", "steam", "userdata"),
    ]
    app_patterns: list = []
    global_patterns: list = []
    for root in roots:
        if app_filter:
            app_patterns.extend(
                [
                    os.path.join(root, "*", "760", "remote", app_filter, "screenshots", "*.png"),
                    os.path.join(root, "*", "760", "remote", app_filter, "screenshots", "*.jpg"),
                    os.path.join(root, "*", "760", "remote", app_filter, "screenshots", "*.jpeg"),
                    os.path.join(root, "*", "760", "remote", app_filter, "screenshots", "*.webp"),
                ]
            )
        global_patterns.extend(
            [
                os.path.join(root, "*", "760", "remote", "*", "screenshots", "*.png"),
                os.path.join(root, "*", "760", "remote", "*", "screenshots", "*.jpg"),
                os.path.join(root, "*", "760", "remote", "*", "screenshots", "*.jpeg"),
                os.path.join(root, "*", "760", "remote", "*", "screenshots", "*.webp"),
            ]
        )

    app_files: list = []
    for pattern in app_patterns:
        app_files.extend(glob.glob(pattern))
    app_files = [path for path in set(app_files) if os.path.isfile(path)]
    app_files.sort(key=lambda p: os.path.getmtime(p), reverse=True)

    global_files: list = []
    for pattern in global_patterns:
        global_files.extend(glob.glob(pattern))
    global_files = [path for path in set(global_files) if os.path.isfile(path)]
    global_files.sort(key=lambda p: os.path.getmtime(p), reverse=True)

    ordered: list = []
    seen: set = set()
    for path in app_files + global_files:
        canonical = os.path.realpath(path)
        dedupe_key = canonical
        try:
            st = os.stat(canonical)
            dedupe_key = f"{st.st_dev}:{st.st_ino}"
        except OSError:
            dedupe_key = canonical
        if dedupe_key in seen:
            continue
        seen.add(dedupe_key)
        ordered.append(path)
        if len(ordered) >= safe_limit:
            break
    return ordered


def resolve_plugin_capture_paths(runtime_dir: str, limit: int = 12) -> list:
    """Recent in-plugin captures written under ``<runtime>/captures``."""
    safe_limit = max(1, min(48, int(limit)))
    captures_dir = os.path.join(str(runtime_dir or "").strip(), "captures")
    if not captures_dir or not os.path.isdir(captures_dir):
        return []
    files: list = []
    for pattern in ("*.png", "*.jpg", "*.jpeg", "*.webp"):
        files.extend(glob.glob(os.path.join(captures_dir, pattern)))
    files = [path for path in set(files) if os.path.isfile(path)]
    files.sort(key=lambda path: os.path.getmtime(path), reverse=True)
    return files[:safe_limit]


def _list_steam_userdata_dirs() -> list[str]:
    """Return Steam userdata account directories (numeric folder names)."""
    home = os.path.expanduser("~")
    roots = [
        os.path.join(home, ".local", "share", "Steam", "userdata"),
        os.path.join(home, ".steam", "steam", "userdata"),
    ]
    user_dirs: list[str] = []
    seen: set[str] = set()
    for root in roots:
        if not os.path.isdir(root):
            continue
        for entry in glob.glob(os.path.join(root, "*")):
            if not os.path.isdir(entry):
                continue
            name = os.path.basename(entry)
            if not name.isdigit():
                continue
            canonical = os.path.realpath(entry)
            if canonical in seen:
                continue
            seen.add(canonical)
            user_dirs.append(entry)
    return user_dirs


def resolve_steam_screenshot_output_dir(app_id: str = "") -> Optional[str]:
    """Resolve (and create) the per-app Steam screenshots directory for new captures."""
    candidate = str(app_id or "").strip()
    if not candidate.isdigit():
        candidate = ""
    user_dirs = _list_steam_userdata_dirs()
    if not user_dirs:
        return None

    def shots_dir(uid_root: str, app: str) -> str:
        return os.path.join(uid_root, "760", "remote", app, "screenshots")

    if candidate:
        for uid_root in user_dirs:
            remote_root = os.path.join(uid_root, "760", "remote")
            if not os.path.isdir(remote_root):
                continue
            path = shots_dir(uid_root, candidate)
            try:
                os.makedirs(path, exist_ok=True)
                return path
            except OSError:
                continue

    best_app = ""
    best_uid = ""
    best_mtime = 0.0
    for uid_root in user_dirs:
        remote_root = os.path.join(uid_root, "760", "remote")
        if not os.path.isdir(remote_root):
            continue
        for app_entry in glob.glob(os.path.join(remote_root, "*")):
            if not os.path.isdir(app_entry):
                continue
            app_num = os.path.basename(app_entry)
            if not app_num.isdigit():
                continue
            try:
                mtime = os.path.getmtime(app_entry)
            except OSError:
                mtime = 0.0
            if mtime > best_mtime:
                best_mtime = mtime
                best_app = app_num
                best_uid = uid_root

    if candidate and best_app:
        for uid_root in user_dirs:
            remote_app = os.path.join(uid_root, "760", "remote", best_app)
            if os.path.isdir(remote_app):
                path = shots_dir(uid_root, best_app)
                os.makedirs(path, exist_ok=True)
                return path

    # No game running: never the last game's folder. The newest game folder only says whose account is in use.
    fallback_app = candidate or STEAM_NO_GAME_APP_ID
    for uid_root in sorted(user_dirs, key=lambda uid: uid != best_uid):
        path = shots_dir(uid_root, fallback_app)
        try:
            os.makedirs(path, exist_ok=True)
            return path
        except OSError:
            continue
    return None


def _capture_timestamp_key(path: str) -> str:
    match = re.search(r"(\d{8}-\d{6})", os.path.basename(path))
    return match.group(1) if match else ""


def merge_recent_screenshot_paths(
    steam_paths: list,
    plugin_paths: list,
    limit: int = 24,
) -> list:
    """Merge Steam and plugin capture paths, newest first."""
    safe_limit = max(1, min(48, int(limit)))
    combined: list[str] = []
    seen: set[str] = set()
    for path in list(steam_paths) + list(plugin_paths):
        try:
            canonical = os.path.realpath(path)
        except OSError:
            canonical = path
        if canonical in seen:
            continue
        seen.add(canonical)
        combined.append(path)

    def _mtime(p: str) -> float:
        try:
            return os.path.getmtime(p)
        except OSError:
            return 0.0

    combined.sort(key=_mtime, reverse=True)
    steam_timestamps: set[str] = set()
    for path in combined:
        normalized = path.replace("\\", "/")
        if "/760/remote/" in normalized and "/screenshots/" in normalized:
            ts = _capture_timestamp_key(path)
            if ts:
                steam_timestamps.add(ts)
    filtered: list[str] = []
    seen: set[str] = set()
    for path in combined:
        normalized = path.replace("\\", "/")
        ts = _capture_timestamp_key(path)
        if ts and "/captures/" in normalized and ts in steam_timestamps:
            continue
        if ts and os.path.basename(path).startswith("bonsai-game-") and ts in steam_timestamps:
            continue
        try:
            canonical = os.path.realpath(path)
        except OSError:
            canonical = path
        if canonical in seen:
            continue
        seen.add(canonical)
        filtered.append(path)
        if len(filtered) >= safe_limit:
            break
    return filtered


def lookup_steam_app_name(app_id: str) -> str:
    """Resolve app names from local Steam appmanifest metadata."""
    candidate = str(app_id or "").strip()
    if not candidate.isdigit():
        return ""
    home = os.path.expanduser("~")
    manifest_paths = [
        os.path.join(home, ".local", "share", "Steam", "steamapps", f"appmanifest_{candidate}.acf"),
        os.path.join(home, ".steam", "steam", "steamapps", f"appmanifest_{candidate}.acf"),
    ]
    for manifest in manifest_paths:
        if not os.path.isfile(manifest):
            continue
        try:
            with open(manifest, "r", encoding="utf-8", errors="ignore") as fp:
                raw = fp.read()
            match = re.search(r'"name"\s+"([^"]+)"', raw)
            if match:
                return match.group(1).strip()
        except OSError:
            continue
    return ""


def lookup_screenshot_vdf_metadata(screenshot_path: str) -> dict:
    """Extract caption and shortcut hints from screenshots.vdf near a screenshot filename."""
    marker = f"{os.sep}760{os.sep}remote{os.sep}"
    if marker not in screenshot_path:
        return {"caption": "", "shortcut_name": ""}
    base = screenshot_path.split(marker, 1)[0]
    vdf_path = os.path.join(base, "760", "screenshots.vdf")
    filename = os.path.basename(screenshot_path)
    if not os.path.isfile(vdf_path) or not filename:
        return {"caption": "", "shortcut_name": ""}
    try:
        with open(vdf_path, "r", encoding="utf-8", errors="ignore") as fp:
            raw = fp.read()
        idx = raw.find(filename)
        if idx < 0:
            return {"caption": "", "shortcut_name": ""}
        window = raw[max(0, idx - 2200) : idx + 2200]
        caption_match = re.search(r'"caption"\s+"([^"]*)"', window, flags=re.IGNORECASE)
        shortcut_match = re.search(r'"shortcutname"\s+"([^"]*)"', window, flags=re.IGNORECASE)
        return {
            "caption": (caption_match.group(1).strip() if caption_match else ""),
            "shortcut_name": (shortcut_match.group(1).strip() if shortcut_match else ""),
        }
    except OSError:
        return {"caption": "", "shortcut_name": ""}


def extract_app_id_from_screenshot_path(path: str) -> str:
    """Extract the app id segment from Steam screenshot path patterns."""
    marker = f"{os.sep}760{os.sep}remote{os.sep}"
    if marker not in path:
        return ""
    tail = path.split(marker, 1)[1]
    return tail.split(os.sep, 1)[0].strip()


def build_screenshot_preview_data_uri(path: str, max_dimension: int = 220) -> Optional[str]:
    """Generate a compact preview data URI from screenshot files for UI thumbnails."""
    ext = os.path.splitext(path)[1].lower()
    if ext not in SUPPORTED_IMAGE_EXTENSIONS:
        return None
    try:
        from PIL import Image  # type: ignore

        with Image.open(path) as image:
            image.load()
            width, height = image.size
            longest_edge = max(width, height)
            if longest_edge > max_dimension:
                ratio = max_dimension / float(longest_edge)
                image = image.resize(
                    (max(1, int(width * ratio)), max(1, int(height * ratio))),
                    Image.LANCZOS,
                )
            if image.mode not in ("RGB", "L"):
                image = image.convert("RGB")
            elif image.mode == "L":
                image = image.convert("RGB")
            output = io.BytesIO()
            image.save(output, format="JPEG", quality=62, optimize=True)
            encoded = base64.b64encode(output.getvalue()).decode("ascii")
            return f"data:image/jpeg;base64,{encoded}"
    except Exception:
        try:
            file_size = os.path.getsize(path)
            with open(path, "rb") as f:
                raw = f.read()
            if file_size > 8_000_000:
                return None
            mime_type = mimetypes.guess_type(path)[0] or "image/png"
            encoded = base64.b64encode(raw).decode("ascii")
            return f"data:{mime_type};base64,{encoded}"
        except OSError:
            return None
