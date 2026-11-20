"""Title: Removing the voice engine and the speech model on purpose (the first half of Reinstall)

Purpose: Reinstall voice engine, pressed on an engine that is already there, used to do nothing: the install
found the engine and the model in place and ended. Now Reinstall removes them first, so the install that follows
really downloads, builds and downloads again, as its notice says. This file does the removing: the engine's
programs and libraries, then everything that vouches for them (the "CPU safe" marker, the shared server's pid
file, the record and, last, the "was recorded" marker), then the speech model's file, then the build image that
podman keeps, so the image is fetched again too.

Used for: voice_rpc.install_voice_engine, when the screen asks for a reinstall.

Solves: A reinstall that was a no-op behind a notice that promised a download (plan 107, lane R1), and the
reviewers' rules for removing an engine (security reads of lanes V1 and V2, 2026-11-19 and 2026-11-20): one lock
for everything that changes the engine files, taken and let go on one thread; the record kept until every
engine file is gone, so a folder that could not be emptied reads "changed" and never "trusted once"; links
removed and never followed; the answer to "is it really gone?" checked, not assumed.

Does not: Download or build anything (voice_transcription_service.install_whisper_cli and
voice_model_download_service.download_voice_model do, right after this), or touch the other speech model.

Gotchas:
 - Order matters. The shared server is stopped first, then the engine files go, then the record, and the "was
   recorded" marker is the very last file to go. A file that will not go raises `VoiceEngineNotRemoved` before the
   record and the marker are touched, so what is left reads "changed": the cure (Install voice engine, a full
   build) moves everything left aside and replaces it.
 - A voice_bin or voice_models folder that is a link, not a folder, or owned by another user is refused before
   anything is removed (`_require_plain_folder`): the removal would otherwise work in what a link points to.
 - Nothing is removed unless podman is there to build again (`NO_PODMAN_LINE`): a Reinstall that could not
   rebuild would only leave the person with no engine.
 - A Cancel is heard while the lock or the speech model's guard is waited for, and between the engine and the
   speech model. A cut-off removal leaves a folder Install voice engine can recover from (nothing, or "changed").
 - The speech model's guard (voice_model_download_service.model_files_guard) is taken first and never waited for:
   a model download that is running (the starter set's, for one) means nothing is removed at all.
"""

from __future__ import annotations

import os
import shutil
import stat
import subprocess
from typing import Any, Callable, Optional

from backend.ollama.local_ollama_setup_service import _env_for_host_system_tools
from backend.voice.voice_engine_build_service import WHISPER_CPP_IMAGE
from backend.voice.voice_engine_record import (
    BUILD_TOOLS_NAME,
    RECORD_NAME,
    RECORDED_MARKER_NAME,
    _engine_file_names,
    check_voice_engine,
    engine_files_locked,
)
from backend.voice.voice_engine_swap import CPU_SAFE_MARKER, _owned_by_us, remove_engine_left_aside
from backend.voice.voice_model_download_service import model_files_guard, voice_model_path
from backend.voice.voice_stoppable_run import raise_if_cancelled, run_stoppable
from backend.voice.voice_whisper_daemon import WHISPER_SERVER_PID_FILE, _reap_stale_server_pid, force_whisper_engine_stop
from backend.voice.voice_whisper_runtime import _log, voice_bin_dir

# The stage the voice install reports while it removes the old engine. It starts with "binary" on purpose: a
# microphone press meanwhile is told the engine is being set up, not that it is missing.
REMOVE_STAGE = "binary_remove_start"

ENGINE_NOT_REMOVED_LINE = (
    "Some of the old voice engine's files could not be removed, so it will not be started. "
    "Open Settings, Voice input and tap Install voice engine to build it again."
)
MODEL_NOT_REMOVED_LINE = (
    "The old speech model file could not be removed. "
    "Open Settings, Voice input and tap Install voice engine to try again."
)
MODEL_BUSY_LINE = (
    "The speech model is being downloaded right now, so nothing was removed. "
    "Wait for it to finish, then tap Reinstall voice engine again."
)
ENGINE_FOLDER_NOT_PLAIN_LINE = (
    "Nothing was removed: the voice engine's folder (voice_bin) is a link, or belongs to another user, so bonsAI will "
    "not delete inside it. Remove that folder by hand, then tap Install voice engine."
)
MODEL_FOLDER_NOT_PLAIN_LINE = (
    "Nothing was removed: the speech models' folder (voice_models) is a link, or belongs to another user, so bonsAI "
    "will not delete inside it. Remove that folder by hand, then tap Install voice engine."
)
NO_PODMAN_LINE = (
    "The voice engine was not reinstalled, and nothing was removed, because podman was not found. "
    "The engine is built with podman: once it is on this Deck, tap Reinstall voice engine again."
)
# podman may take a moment to forget an image; this is a clean-up step, so it never holds the install for long.
IMAGE_REMOVE_TIMEOUT_S = 120

_RECORD_TEMP_PREFIX = "bonsai-engine-record-"


class VoiceEngineNotRemoved(RuntimeError):
    """A file the reinstall had to remove is still there. The message is the words the person reads."""


def _require_plain_folder(folder: str, words: str) -> None:
    """Raise `VoiceEngineNotRemoved(words)` when `folder` is there but is a link, is not a folder, or is not owned by
    this user: the removal would work in whatever a link points to. A folder that is not there is fine."""
    try:
        st = os.lstat(folder)
    except FileNotFoundError:
        return
    except OSError:
        raise VoiceEngineNotRemoved(words) from None
    if os.path.islink(folder) or not os.path.isdir(folder) or not _owned_by_us(st):
        raise VoiceEngineNotRemoved(words)


def _remove_one(path: str) -> bool:
    """Remove a file or a link (the link itself, never what it points at), or a real folder. True when it is gone."""
    try:
        mode = os.lstat(path).st_mode
    except FileNotFoundError:
        return True
    except OSError:
        return False
    try:
        if stat.S_ISDIR(mode):
            shutil.rmtree(path)
        else:
            os.remove(path)
    except OSError:
        pass
    return not os.path.lexists(path)


def _remove_all(bin_dir: str, names: list[str]) -> bool:
    """Try every name (one that will not go does not stop the others). True when all of them are gone."""
    gone = True
    for name in names:
        if not _remove_one(os.path.join(bin_dir, name)):
            gone = False
    return gone


def _folder_names(bin_dir: str) -> list[str]:
    try:
        return sorted(os.listdir(bin_dir))
    except OSError:
        return []


def remove_voice_engine(
    plugin_root: str,
    settings_dir: str,
    cancel_event: Any = None,
    stop_server: Callable[[], None] = force_whisper_engine_stop,
) -> None:
    """Remove the engine in `voice_bin`: files, then what vouches for them, the record, and last its marker.

    The whole removal runs inside the one engine-files lock, on the calling thread (the caller runs it in a worker
    thread; the lock is never taken on the screen's event loop, and a Cancel waiting for it is heard every 0.2 s).
    Raises `VoiceEngineNotRemoved` (the record and the marker kept, so the folder reads "changed") if a file will
    not go, and the Cancel error if the person stopped it.
    """
    bin_dir = voice_bin_dir(plugin_root, settings_dir)
    _require_plain_folder(bin_dir, ENGINE_FOLDER_NOT_PLAIN_LINE)
    with engine_files_locked(cancel_event):
        # An old engine a crash left aside is let go first, or the next build would put it back.
        remove_engine_left_aside(bin_dir, cancel_event)
        raise_if_cancelled(cancel_event)
        stop_server()
        raise_if_cancelled(cancel_event)  # a stop heard while the server was being stopped: no file is touched
        if not _remove_all(bin_dir, _engine_file_names(bin_dir)):
            raise VoiceEngineNotRemoved(ENGINE_NOT_REMOVED_LINE)
        # Every engine file is gone: what vouched for them goes too. The record, then its marker, last of all.
        try:
            _reap_stale_server_pid(plugin_root, settings_dir)  # a server of an earlier run may still hold the port
        except Exception:  # noqa: BLE001 -- the files are gone; a pid file that will not go is checked below
            pass
        loose = [BUILD_TOOLS_NAME, CPU_SAFE_MARKER, WHISPER_SERVER_PID_FILE]
        loose += [n for n in _folder_names(bin_dir) if n.startswith(_RECORD_TEMP_PREFIX) and n.endswith(".tmp")]
        _remove_all(bin_dir, loose)
        _remove_all(bin_dir, [RECORD_NAME])
        _remove_all(bin_dir, [RECORDED_MARKER_NAME])
        # Not assumed: look. Anything of the engine still in the folder means it was not removed.
        left = [n for n in _folder_names(bin_dir) if n in (RECORD_NAME, RECORDED_MARKER_NAME, CPU_SAFE_MARKER)]
        if left or check_voice_engine(bin_dir) != "none":
            _log().warning("voice engine: the old engine could not be removed completely")
            raise VoiceEngineNotRemoved(ENGINE_NOT_REMOVED_LINE)


def remove_voice_model(plugin_root: str, settings_dir: str, model_id: str) -> None:
    """Remove the chosen speech model's file and its half file. The caller holds the speech model's guard."""
    path = voice_model_path(plugin_root, settings_dir, model_id)
    _require_plain_folder(os.path.dirname(path), MODEL_FOLDER_NOT_PLAIN_LINE)
    if not _remove_all(os.path.dirname(path), [os.path.basename(path), os.path.basename(path) + ".part"]):
        raise VoiceEngineNotRemoved(MODEL_NOT_REMOVED_LINE)


def remove_build_image(podman: str, cancel_event: Any = None) -> None:
    """`podman rmi` of the one pinned build image, so the install that follows fetches it again.

    Only that exact image (by its digest) is named. A podman that says no (the image is not there, or a container
    still uses it) is not a problem: the install pulls whatever is missing. A Cancel is heard and raised."""
    try:
        done = run_stoppable(
            [podman, "rmi", WHISPER_CPP_IMAGE],
            env=_env_for_host_system_tools(),
            timeout=IMAGE_REMOVE_TIMEOUT_S,
            cancel_event=cancel_event,
        )
        if done.returncode != 0:
            _log().info("voice engine: podman did not remove the old build image (%s)", (done.stderr or "").strip()[:200])
    except (subprocess.SubprocessError, OSError):
        _log().info("voice engine: the old build image could not be removed; the install pulls what is missing")


def remove_before_reinstall(
    plugin_root: str,
    settings_dir: str,
    model_id: str,
    cancel_event: Any = None,
    on_stage: Optional[Callable[[str, dict[str, Any]], None]] = None,
    stop_server: Callable[[], None] = force_whisper_engine_stop,
) -> None:
    """Everything a Reinstall removes, in order: the engine (files, then the record), the speech model, the build image.

    Nothing is removed at all when podman is missing or a speech model download is running. The speech model is not
    covered by the engine's lock, so its own guard is held for the whole removal."""
    podman = shutil.which("podman")
    if not podman:
        raise VoiceEngineNotRemoved(NO_PODMAN_LINE)
    # Both folders are looked at before anything is removed, so a refusal for the second leaves the first untouched.
    _require_plain_folder(voice_bin_dir(plugin_root, settings_dir), ENGINE_FOLDER_NOT_PLAIN_LINE)
    _require_plain_folder(os.path.dirname(voice_model_path(plugin_root, settings_dir, model_id)), MODEL_FOLDER_NOT_PLAIN_LINE)
    raise_if_cancelled(cancel_event)
    if on_stage:
        on_stage(REMOVE_STAGE, {})
    with model_files_guard(cancel_event, wait=False) as free:
        if not free:
            raise VoiceEngineNotRemoved(MODEL_BUSY_LINE)
        remove_voice_engine(plugin_root, settings_dir, cancel_event, stop_server)
        raise_if_cancelled(cancel_event)
        remove_voice_model(plugin_root, settings_dir, model_id)
    raise_if_cancelled(cancel_event)
    remove_build_image(podman, cancel_event)
