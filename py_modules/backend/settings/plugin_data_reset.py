"""Title: Clearing all of the plugin's own data

Purpose: When someone presses "Clear all data" in Settings, this is what
actually does the work. It wipes every saved setting, the local search-
knowledge folder if one was installed, the plugin's own temporary and log
files, and a leftover file from an old removed feature, then writes a fresh
set of default settings back in their place -- the same state a brand-new
install would be in.
Used for: the "Clear all data" action, and any other recovery path that needs
to put the plugin back to its just-installed state.
Solves: without one place that does the whole job, a "clear data" action could
wipe the settings file but leave the search-knowledge folder or old log files
behind, and a person would believe their data was fully cleared when it was
not.
Does not: remove the plugin itself from Decky, or touch anything outside the
plugin's own folders -- none of the user's other Steam data is touched.
Gotchas: one of the things this removes -- a leftover journal file -- is from
a feature (Proton experiment tracking) that was removed from the plugin back
in 2026-07. A Deck that never ran that old version has nothing there to
remove, which is expected, not a sign anything is wrong.
"""

from __future__ import annotations

import logging
import os
import shutil
import sys
from pathlib import Path
from typing import Any, Callable

LoadSettingsFn = Callable[[str, Any, Any], dict]
SaveSettingsFn = Callable[..., dict]
SanitizeFn = Callable[[Any], dict]


def _path_within_home(path: Path, home: Path) -> bool:
    try:
        path.resolve().relative_to(home.resolve())
        return True
    except ValueError:
        return False


def wipe_settings_dir_contents(settings_dir: str, logger: Any) -> int:
    """Remove every file and subdirectory under settings_dir; recreate empty dir."""
    removed = 0
    if os.path.isdir(settings_dir):
        for name in os.listdir(settings_dir):
            fp = os.path.join(settings_dir, name)
            try:
                if os.path.isdir(fp):
                    shutil.rmtree(fp)
                else:
                    os.remove(fp)
                removed += 1
            except OSError:
                logger.warning("wipe_settings_dir: could not remove %s", fp)
    os.makedirs(settings_dir, exist_ok=True)
    return removed


def wipe_bonsai_cache_dir(logger: Any) -> bool:
    """Remove ~/.bonsai/cache when it lives under the user home directory."""
    if sys.platform.startswith("win"):
        return False
    try:
        home = Path.home()
        cache_dir = home / ".bonsai" / "cache"
        if cache_dir.exists() and _path_within_home(cache_dir, home):
            shutil.rmtree(cache_dir, ignore_errors=True)
            return True
    except OSError as exc:
        logger.warning("wipe_bonsai_cache_dir: %s", exc)
    return False


PROTON_JOURNAL_FILENAME = "proton_experiment_journal.json"


def wipe_proton_experiment_journal(logger: Any, home: str | None = None) -> bool:
    """Remove ~/.bonsai/proton_experiment_journal.json when under user home.

    The Proton experiment journal feature was removed in 2026-07. This stays so
    Clear all data still cleans up the file on Decks that used it, and is the
    only part of the old journal service that outlived the feature.
    """
    if sys.platform.startswith("win"):
        return False
    path = Path(os.path.expanduser(home or "~")) / ".bonsai" / PROTON_JOURNAL_FILENAME
    try:
        home_rp = Path.home().resolve()
        file_rp = path.resolve()
        if not str(file_rp).startswith(str(home_rp) + os.sep) and file_rp != home_rp:
            return False
        if file_rp.exists():
            file_rp.unlink()
        return True
    except OSError as exc:
        logger.warning("wipe_proton_experiment_journal: %s", exc)
        return False


def wipe_rag_corpus_dir(corpus_path: str, logger: Any) -> bool:
    """Remove installed knowledge base directory when under user home."""
    from backend.knowledge.rag_corpus_download_service import remove_corpus_at_path

    path = str(corpus_path or "").strip()
    if not path:
        return False
    return remove_corpus_at_path(path, logger)


def _open_file_handlers(logger: Any, log_dir: str) -> list[logging.FileHandler]:
    """The file handlers on `logger`, its parents and the root logger that write inside log_dir."""
    folder = os.path.normcase(os.path.realpath(log_dir))
    found: list[logging.FileHandler] = []
    candidates: list[Any] = []
    node = logger
    while node is not None:
        candidates.append(node)
        node = getattr(node, "parent", None) if getattr(node, "propagate", True) else None
    candidates.append(logging.getLogger())
    for node in candidates:
        for handler in getattr(node, "handlers", None) or []:
            if not isinstance(handler, logging.FileHandler) or handler in found:
                continue
            where = os.path.normcase(os.path.realpath(os.path.dirname(handler.baseFilename)))
            if where == folder:
                found.append(handler)
    return found


def _wipe_log_dir_keeping_logger_alive(log_dir: str, logger: Any) -> None:
    """Delete every log file, then give the running log handler a fresh file of its own.

    Decky's plugin logger keeps its file open for the whole run. Deleting that file leaves the
    handler writing into a deleted file, so the folder stayed empty after Clear all data until
    the plugin started again (seen on the Deck, 16 December 2026). Truncating in place would
    not do: a handler opened for writing keeps its old position and leaves a hole of zero bytes.
    So each handler's stream is closed, everything is deleted (this also works on a system that
    refuses to delete an open file), and the stream is opened again with the handler's own mode.
    The handler lock is held throughout, so no line is lost between the steps, and nothing is
    logged until the new streams are open (a log call on a closed handler would reopen the file
    in the middle of the wipe).
    """
    if not os.path.isdir(log_dir):
        return
    handlers = _open_file_handlers(logger, log_dir)
    failed: list[str] = []
    for handler in handlers:
        handler.acquire()
    try:
        for handler in handlers:
            old = handler.stream
            handler.stream = None
            if old is not None:
                try:
                    old.close()
                except OSError:
                    pass
        for name in os.listdir(log_dir):
            fp = os.path.join(log_dir, name)
            try:
                if os.path.isfile(fp) or os.path.islink(fp):
                    os.remove(fp)
            except OSError:
                failed.append(fp)
        for handler in handlers:
            try:
                handler.stream = open(
                    handler.baseFilename, handler.mode, encoding=handler.encoding, errors=handler.errors
                )
            except OSError:
                handler.stream = None
    finally:
        for handler in handlers:
            handler.release()
    for fp in failed:
        logger.warning("reset_plugin_disk: could not remove %s", fp)


def reset_plugin_disk_and_defaults(
    *,
    settings_path: str,
    settings_dir: str,
    runtime_dir: str,
    log_dir: str,
    sanitize_func: SanitizeFn,
    load_settings: LoadSettingsFn,
    save_settings: SaveSettingsFn,
    logger: Any,
    rag_corpus_path: str = "",
) -> tuple[dict, int]:
    """Wipe settings/runtime/log dirs and write fresh defaults.

    Does not touch Desktop notes or other paths outside Decky's plugin dirs. RPC callers should reload
    sanitized settings into memory after this returns so UI and backend state match disk.

    Returns (defaults, settings_dir_removed_count).
    """
    if rag_corpus_path:
        wipe_rag_corpus_dir(rag_corpus_path, logger)

    settings_removed = wipe_settings_dir_contents(settings_dir, logger)

    if os.path.isdir(runtime_dir):
        shutil.rmtree(runtime_dir)
    os.makedirs(runtime_dir, exist_ok=True)

    _wipe_log_dir_keeping_logger_alive(log_dir, logger)

    defaults = load_settings(settings_path, sanitize_func, logger)
    saved = save_settings(
        path=settings_path,
        settings_dir=settings_dir,
        incoming={},
        current=defaults,
        sanitize_func=sanitize_func,
        logger=logger,
    )
    return saved, settings_removed
