"""Title: Taking a screenshot of the running game

Purpose: This is what takes a new screenshot of whatever game is running when you press the screenshot
button. The picture is saved into Steam's own screenshots folder for that game, so it shows up next to the
ones Steam took itself.

Used for: The in-plugin "take a screenshot" button (`take_steam_game_screenshot()`, called from
media_desktop_rpc).

Solves: SteamOS hides a running game's screenshots behind Steam's own capture flow, which a background
plugin process cannot simply call. This file finds another way in -- several fallbacks tried in order,
because which one works varies by SteamOS version and how the game is running.

Does not: Find the screenshots that already exist (see screenshot_listing), shrink a picture for the AI (see
screenshot_media), or draw the screenshot browser on screen -- see MainTabScreenshotBrowser. This file only
takes the picture and tidies the file it wrote.

How it works:

Taking a new screenshot, through `take_steam_game_screenshot()`:
 1. `try_qam_closed_compositor_capture()` is tried first: a handful of
    command names and flag spellings (`build_capture_command_candidates()`)
    covering different SteamOS versions, retried a few times while the Quick
    Access Menu is still closing, since a capture taken too early can catch
    the menu itself in the shot.
 2. If none of those commands exist, `try_gamescope_atom_screenshot()` asks
    the game's own display compositor for a screenshot a different way: it
    sets a marker on the display that gamescope watches for, then waits for
    gamescope to write the image out on its own.
    `_discover_x11_sessions()` first finds which display and login session
    to send that marker to, since the plugin runs outside the normal desktop
    session and cannot simply assume one.
 3. Once a capture file exists, `_finalize_steam_capture_file()` shrinks it
    to a compact JPEG when it is unusually large or carries transparency
    Steam's own listing does not expect
    (`_compress_capture_to_jpeg()`).

Gotchas:
 - Screenshot capture never uses kmsgrab -- the code comment on
   `try_qam_closed_compositor_capture()` explains it produces huge raw dumps
   that break the plugin's own previews, so it is deliberately left out of
   every fallback tried here.
 - The X11 marker fallback always writes to the same fixed file,
   /tmp/gamescope.png, since that is where gamescope itself writes it; this
   file then copies that to wherever the caller actually wants the
   screenshot saved.
"""

from __future__ import annotations

import os
import shutil
import subprocess
import time
from typing import Optional

from backend.media.screenshot_media import _remove_capture_file
from backend.media.screenshot_listing import (
    extract_app_id_from_screenshot_path,
    resolve_steam_screenshot_output_dir,
)

try:
    import pwd  # Unix only; absent on a Windows stand-in Deck
except ImportError:  # pragma: no cover
    pwd = None


def _compress_capture_to_jpeg(path: str, clean_env: Optional[dict] = None) -> str:
    """Convert a capture file to compact RGB JPEG (gamescope atom PNGs are often 2MB+ RGBA)."""
    src = str(path or "").strip()
    if not src or not os.path.isfile(src):
        return src
    if os.path.splitext(src)[1].lower() == ".jpg":
        return src
    jpg_path = f"{os.path.splitext(src)[0]}.jpg"
    ffmpeg = shutil.which("ffmpeg")
    env = dict(clean_env or os.environ)
    if ffmpeg:
        try:
            result = subprocess.run(
                [ffmpeg, "-loglevel", "error", "-y", "-i", src, "-frames:v", "1", "-q:v", "3", jpg_path],
                stdout=subprocess.PIPE,
                stderr=subprocess.PIPE,
                env=env,
                timeout=30,
            )
            if result.returncode == 0 and os.path.isfile(jpg_path) and os.path.getsize(jpg_path) > 0:
                _remove_capture_file(src)
                return jpg_path
        except Exception:
            pass
    try:
        from PIL import Image  # type: ignore

        with Image.open(src) as image:
            image.load()
            rgb = image.convert("RGB")
        rgb.save(jpg_path, format="JPEG", quality=88, optimize=True)
        _remove_capture_file(src)
        return jpg_path
    except Exception:
        return src


def _finalize_steam_capture_file(path: str, clean_env: Optional[dict] = None) -> str:
    """Normalize gamescope compositor captures for Steam library listing and UI previews."""
    src = str(path or "").strip()
    if not src or not os.path.isfile(src):
        return src
    try:
        size_before = os.path.getsize(src)
    except OSError:
        return src
    needs_jpeg = size_before > 500_000
    if not needs_jpeg:
        try:
            from PIL import Image  # type: ignore

            with Image.open(src) as image:
                image.load()
                needs_jpeg = image.mode in ("RGBA", "LA", "P")
        except Exception:
            needs_jpeg = True
    if needs_jpeg:
        return _compress_capture_to_jpeg(src, clean_env)
    return src


def try_qam_closed_compositor_capture(
    output_path: str,
    clean_env: dict,
    max_attempts: int = 3,
) -> dict:
    """
    Capture via gamescope compositor after QAM closes. Never uses kmsgrab (DRM dumps are huge and
    break in-plugin previews). Retries atom capture when the compositor is still settling.
    """
    errors: list[str] = []
    for attempt in range(max(1, max_attempts)):
        if attempt > 0:
            time.sleep(0.45)
        _remove_capture_file(output_path)

        for command in build_capture_command_candidates(output_path, True):
            executable = command[0]
            if executable.startswith("/") and not os.path.isfile(executable):
                continue
            if not executable.startswith("/") and shutil.which(executable) is None:
                continue
            try:
                result = subprocess.run(
                    command,
                    stdout=subprocess.PIPE,
                    stderr=subprocess.PIPE,
                    env=clean_env,
                    timeout=8,
                )
                if result.returncode == 0 and os.path.isfile(output_path) and os.path.getsize(output_path) > 0:
                    return _capture_success_item(output_path, "gamescope-screenshot")
                stderr = result.stderr.decode("utf-8", errors="replace").strip()
                errors.append(f"{' '.join(command)} -> {stderr or f'rc={result.returncode}'}")
            except Exception as exc:  # noqa: BLE001
                errors.append(f"{' '.join(command)} -> {exc}")

        atom_modes = (False, True) if attempt == 0 else (True,)
        for include_overlay in atom_modes:
            _remove_capture_file(output_path)
            atom_result = try_gamescope_atom_screenshot(output_path, include_overlay, clean_env)
            if atom_result.get("success") and isinstance(atom_result.get("item"), dict):
                item = dict(atom_result["item"])
                item["capture_method"] = "gamescope-atom-base" if not include_overlay else "gamescope-atom"
                return {"success": True, "item": item}
            atom_error = str(atom_result.get("error", "")).strip()
            if atom_error:
                errors.append(atom_error)

    _remove_capture_file(output_path)
    error_text = "Compositor screenshot did not produce an image."
    if errors:
        error_text = f"{error_text} Attempts: {' | '.join(errors[:4])}"
    return {"success": False, "error": error_text}


def take_steam_game_screenshot(
    app_id: str,
    clean_env: dict,
    qam_settle_seconds: float = 1.0,
) -> dict:
    """
    Capture the running game into Steam's per-app screenshots folder.
    Caller should close QAM after starting this RPC; ``qam_settle_seconds`` allows the compositor to settle.
    """
    if qam_settle_seconds > 0:
        time.sleep(qam_settle_seconds)
    shots_dir = resolve_steam_screenshot_output_dir(app_id)
    if not shots_dir:
        return {
            "success": False,
            "error": (
                "Could not find a Steam screenshots folder. Start a game first, "
                "or use Steam's screenshot button."
            ),
        }
    resolved_app_id = extract_app_id_from_screenshot_path(os.path.join(shots_dir, "x.png"))
    timestamp = time.strftime("%Y%m%d-%H%M%S")
    output_path = os.path.join(shots_dir, f"{timestamp}.png")

    gs_result = try_qam_closed_compositor_capture(output_path, clean_env)
    if gs_result.get("success") and isinstance(gs_result.get("item"), dict):
        item = dict(gs_result["item"])
        raw_path = str(item.get("path", output_path))
        final_path = _finalize_steam_capture_file(raw_path, clean_env=clean_env)
        if not os.path.isfile(final_path):
            _remove_capture_file(raw_path)
            return {"success": False, "error": "Capture file could not be finalized."}
        item["path"] = final_path
        item["name"] = os.path.basename(final_path)
        item["source"] = "steam_recent"
        item["app_id"] = resolved_app_id
        try:
            item["size_bytes"] = os.path.getsize(final_path)
        except OSError:
            item["size_bytes"] = 0
        return {"success": True, "item": item}

    gs_error = str(gs_result.get("error", "")).strip()
    error_text = "Could not capture a game screenshot."
    if gs_error:
        error_text = f"{error_text} {gs_error}"
    return {"success": False, "error": error_text[:500]}


def build_capture_command_candidates(output_path: str, include_overlay: bool) -> list:
    """Build candidate screenshot commands to maximize compatibility across SteamOS variants."""
    candidates = [
        ["gamescope-screenshot", "--file", output_path],
        ["gamescope-screenshot", "-o", output_path],
        ["gamescope-screenshot", output_path],
        ["/usr/bin/gamescope-screenshot", "--file", output_path],
        ["/usr/bin/gamescope-screenshot", "-o", output_path],
        ["/usr/bin/gamescope-screenshot", output_path],
    ]
    if not include_overlay:
        # Prefer focused/base capture only — do not fall back to full-frame commands that include QAM.
        return [cmd + ["--focused"] for cmd in candidates]
    return candidates


def gamescope_atom_screenshot_value(include_overlay: bool) -> str:
    """
    Gamescope X11 atom payload for GAMESCOPECTRL_REQUEST_SCREENSHOT.
    Protocol enum (gamescope-control.xml): 1=base_plane_only, 2=all_real_layers,
    3=full_composition, 4=screen_buffer.
    """
    return "3" if include_overlay else "1"


def _capture_success_item(output_path: str, method: str = "capture") -> dict:
    return {
        "success": True,
        "item": {
            "path": output_path,
            "name": os.path.basename(output_path),
            "mtime": os.path.getmtime(output_path),
            "source": "capture",
            "app_id": "",
            "capture_method": method,
        },
    }


def _discover_x11_sessions(target_user: str = "deck") -> list[tuple[str, str]]:
    """Return (DISPLAY, XAUTHORITY) pairs from running Deck/gamescope processes."""
    sessions: list[tuple[str, str]] = []
    seen: set[str] = set()
    try:
        uid = pwd.getpwnam(target_user).pw_uid if pwd is not None else 1000
    except KeyError:
        uid = 1000

    pids: set[int] = set()
    for proc_name in ("gamescope", "gamescope-wl", "steam", "steamwebhelper"):
        try:
            result = subprocess.run(
                ["pgrep", "-x", proc_name],
                stdout=subprocess.PIPE,
                stderr=subprocess.PIPE,
                timeout=2,
            )
            for token in result.stdout.decode("utf-8", errors="replace").split():
                if token.isdigit():
                    pids.add(int(token))
        except Exception:
            continue
    try:
        result = subprocess.run(
            ["pgrep", "-u", str(uid)],
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            timeout=2,
        )
        for token in result.stdout.decode("utf-8", errors="replace").split()[:50]:
            if token.isdigit():
                pids.add(int(token))
    except Exception:
        pass

    for pid in pids:
        environ_path = f"/proc/{pid}/environ"
        try:
            with open(environ_path, "rb") as fp:
                chunks = fp.read().split(b"\0")
        except OSError:
            continue
        env: dict[str, str] = {}
        for chunk in chunks:
            if b"=" not in chunk:
                continue
            key, value = chunk.split(b"=", 1)
            env[key.decode("utf-8", errors="replace")] = value.decode("utf-8", errors="replace")
        display = env.get("DISPLAY", "").strip()
        if not display:
            continue
        xauthority = env.get("XAUTHORITY", "").strip()
        dedupe = f"{display}|{xauthority}"
        if dedupe in seen:
            continue
        seen.add(dedupe)
        sessions.append((display, xauthority))

    for display in (":0", ":1", ":2"):
        dedupe = f"{display}|"
        if dedupe in seen:
            continue
        seen.add(dedupe)
        sessions.append((display, ""))
    return sessions


def try_gamescope_atom_screenshot(output_path: str, include_overlay: bool, clean_env: dict) -> dict:
    """
    Trigger Gamescope's composited screenshot via X11 atom when ``gamescope-screenshot`` is absent.
    Output lands in ``/tmp/gamescope.png``; copy to ``output_path`` on success.
    """
    if shutil.which("xprop") is None:
        return {"success": False, "error": "xprop unavailable for gamescope atom capture."}

    gs_out = "/tmp/gamescope.png"
    atom_value = gamescope_atom_screenshot_value(include_overlay)
    errors: list[str] = []
    request_epoch = int(time.time())
    min_png_bytes = 50_000

    for display, xauthority in _discover_x11_sessions():
        try:
            if os.path.isfile(gs_out):
                os.remove(gs_out)
        except OSError:
            pass

        cmd = [
            "xprop",
            "-root",
            "-f",
            "GAMESCOPECTRL_REQUEST_SCREENSHOT",
            "32c",
            "-set",
            "GAMESCOPECTRL_REQUEST_SCREENSHOT",
            atom_value,
        ]
        env = dict(clean_env)
        env["DISPLAY"] = display
        if xauthority:
            env["XAUTHORITY"] = xauthority
        try:
            result = subprocess.run(
                cmd,
                stdout=subprocess.PIPE,
                stderr=subprocess.PIPE,
                env=env,
                timeout=6,
            )
            if result.returncode != 0:
                stderr = result.stderr.decode("utf-8", errors="replace").strip()
                errors.append(f"xprop {display} -> {stderr or f'rc={result.returncode}'}")
                continue
        except Exception as exc:  # noqa: BLE001
            errors.append(f"xprop {display} -> {exc}")
            continue

        for _ in range(20):
            if os.path.isfile(gs_out) and os.path.getsize(gs_out) >= min_png_bytes:
                try:
                    mtime = int(os.path.getmtime(gs_out))
                except OSError:
                    mtime = 0
                if mtime >= request_epoch:
                    shutil.copy2(gs_out, output_path)
                    return _capture_success_item(output_path, "gamescope-atom")
            time.sleep(0.25)
        errors.append(f"xprop {display} -> /tmp/gamescope.png not produced or stale")

    error_text = "Gamescope atom screenshot did not produce an image."
    if errors:
        error_text = f"{error_text} Attempts: {' | '.join(errors[:3])}"
    return {"success": False, "error": error_text}
