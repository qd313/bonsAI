"""Title: The knowledge base's own download, update and remove buttons

Purpose: The offline knowledge base is a folder of notes downloaded once and kept on
disk. This file is the screen's calls for that: check its status, start the
download, cancel one in progress, check for and pull an update, remove it, install one
from a local folder for testing, pull the preset-chip suggestions it can offer for
the game you're playing, read that game's tap-to-define words, rank a note lower
(or take that back) after a thumbs-down, and list or clear every such mark. Each stays a method of the same name on the
plugin class in main.py; the method's body is a one-line hand-off to the function here.

Used for: get_rag_corpus_status, start_rag_corpus_download, cancel_rag_corpus_download,
update_rag_corpus, remove_rag_corpus, install_rag_corpus_local,
get_session_rag_chip_candidates, get_rag_corpus_glossary, demote_rag_corpus_note,
list_rag_corpus_demotes, clear_rag_corpus_demotes.

Solves: Keeps the knowledge-base panel's own RPC bodies -- the background-download
task, its cancel flag, and the chip-candidate lookup -- out of main.py.

Does not: Do the actual download, or read the notes themselves -- those are
`rag_corpus_download_service.py`, `rag_corpus_local_install.py` and
`knowledge_base_service.py`. This file only starts/stops/polls that work and shapes
what goes back to the screen.
"""

import asyncio
import os
import re
from typing import Any

from backend.chats.chat_slot_service import player_words_in_chat
from backend.core.async_background_job import new_asyncio_cancel_event
from backend.core.capabilities import capability_enabled, downloads_off_refusal
from backend.knowledge.knowledge_base_chips import forget_last_questions
from backend.knowledge.knowledge_base_schema import (
    default_corpus_dir_internal,
    resolve_corpus_db_path,
    sanitize_corpus_install_dir,
)
from backend.knowledge.kb_demote_store import clear_demotes, list_demotes, record_demote
from backend.knowledge.knowledge_base_cards import read_in_own_thread
from backend.knowledge.knowledge_base_glossary import (  # noqa: F401 -- main.py reaches it here
    get_rag_corpus_glossary,
)
from backend.knowledge.knowledge_base_notes_search import (  # noqa: F401 -- main.py reaches it here
    search_rag_corpus_notes,
)
from backend.knowledge.knowledge_base_service import (
    session_rag_chip_candidates_to_rpc,
    suggest_chip_candidates,
)
from backend.knowledge.rag_corpus_download_service import (
    fetch_remote_manifest,
    new_rag_corpus_download_state,
    remove_corpus_at_path,
    run_rag_corpus_download,
)
from backend.knowledge.rag_corpus_local_install import install_rag_corpus_from_local_dir
from backend.knowledge.rag_corpus_status import build_rag_corpus_status
from backend.notes.kb_tip_suggestion_service import suggest_tip_sync

import decky

logger = decky.logger


async def demote_rag_corpus_note(
    self, section_id: Any = 0, kind: Any = "", reason: Any = "", undo: Any = False
):
    """Rank one note or shared tip lower after a thumbs-down, or take the newest mark back.

    ``kind`` is "note" or "tip" (their numbers overlap, so both travel); ``reason`` is one of
    wrong_tip, outdated, wrong_edition. Answers ``{ok, downs, excluded}`` -- how many marks it
    holds now and whether that is enough to leave it out of answers. Never raises.
    """
    return await asyncio.to_thread(record_demote, section_id, kind, reason, undo is True)


_SUGGEST_TIP_REFUSAL = "Saving files is off. Turn on Save files to Desktop in Settings, under Permissions."


async def suggest_rag_corpus_tip(
    self, question: Any = "", answer: Any = "", app_id: Any = "", app_name: Any = "", kind: Any = ""
):
    """Save a good answer as a proposed library note under Desktop/bonsAI_logs/suggested-tips.

    The only guard between a caller and a file write, so it goes in this order: the "Save files to Desktop"
    permission first (before the home folder or any argument is read), then the home folder from the plugin's
    own setting, then the five named arguments turned into text. No folder, path or time ever comes from the
    caller; a sixth argument is a TypeError. Answers ``{ok, file, issue_url, error}`` with the file's bare name.
    """
    settings = await self.load_settings()
    if not capability_enabled(settings, "filesystem_write"):
        await self._maybe_app_log(
            "capability.denied",
            "filesystem_write denied for suggest_rag_corpus_tip",
            level="verbose",
        )
        return {"ok": False, "file": "", "issue_url": "", "error": _SUGGEST_TIP_REFUSAL}
    home = getattr(decky, "DECKY_USER_HOME", None) or decky.HOME
    text = ["" if v is None else str(v) for v in (question, answer, app_id, app_name, kind)]
    return await asyncio.to_thread(suggest_tip_sync, home, *text)


async def list_rag_corpus_demotes(self):
    """Every note and tip ranked lower by a thumbs-down, for the Knowledge base section's
    "Lowered notes: N" row. Answers ``{ok, count, notes}``; ``notes`` holds ``{kind, id, downs,
    reasons, updated}`` per entry, newest first. Never raises."""
    notes = await asyncio.to_thread(list_demotes)
    return {"ok": True, "count": len(notes), "notes": notes}


async def clear_rag_corpus_demotes(self):
    """Take back every thumbs-down mark at once (the row's Clear, after its confirm box), so
    every note ranks as if never marked. Answers ``{ok, cleared}`` with how many notes and tips
    held a mark, or ``{ok: False, error}`` when the file could not be written. Never raises."""
    return await asyncio.to_thread(clear_demotes)


async def get_rag_corpus_status(self, data: Any = None):
    """Return knowledge-base download state and whether a corpus is installed."""
    settings = await self.load_settings()
    return build_rag_corpus_status(
        settings, data, dict(self._rag_corpus_download_state)
    )


async def start_rag_corpus_download(self, data: Any = None):
    """Download and install the knowledge base corpus (user-initiated; Model A consent)."""
    if not capability_enabled(await self.load_settings(), "internet_downloads"):
        return downloads_off_refusal()
    install_dir = default_corpus_dir_internal()
    storage = "internal"
    if isinstance(data, dict):
        custom = str(data.get("install_path") or data.get("path") or "").strip()
        if custom:
            install_dir = custom
        storage = str(data.get("storage") or storage).strip().lower()
    install_dir = os.path.expanduser(install_dir)
    try:
        install_dir = sanitize_corpus_install_dir(install_dir)
    except ValueError as exc:
        return {"accepted": False, "reason": str(exc)}

    try:
        os.makedirs(os.path.dirname(os.path.expanduser(install_dir)) or ".", exist_ok=True)
    except OSError as exc:
        return {"accepted": False, "reason": f"Could not create install folder: {exc}"}

    async with self._rag_corpus_download_lock:
        existing = self._rag_corpus_download_task
        if existing is not None and not existing.done():
            return {"accepted": False, "reason": "The knowledge base is already downloading."}
        # The switch may have gone off while the lock was waited on: check again right before starting.
        if not capability_enabled(await self.load_settings(), "internet_downloads"):
            return downloads_off_refusal()

        self._rag_corpus_cancel_event = new_asyncio_cancel_event()
        self._rag_corpus_download_state = new_rag_corpus_download_state()
        self._rag_corpus_download_state.update(
            {
                "phase": "running",
                "done": False,
                "accepted": True,
                "install_path": install_dir,
                "stage": "queued",
            }
        )

        async def save_installed_corpus(root: str, version: str) -> None:
            await self.save_settings(
                {
                    "rag_corpus_path": str(root or install_dir),
                    "rag_corpus_version": str(version or ""),
                    "use_local_knowledge_base": True,
                }
            )

        async def runner() -> None:
            assert self._rag_corpus_cancel_event is not None
            await run_rag_corpus_download(
                install_dir=install_dir,
                state=self._rag_corpus_download_state,
                logger=logger,
                cancel_event=self._rag_corpus_cancel_event,
                on_installed=save_installed_corpus,
            )

        self._rag_corpus_download_task = asyncio.create_task(runner())

    await self._maybe_app_log(
        "rag_corpus.start",
        "knowledge base download accepted",
        fields={"install_path": install_dir, "storage": storage},
    )
    return {"accepted": True, "install_path": install_dir}


async def cancel_rag_corpus_download(self):
    ce = getattr(self, "_rag_corpus_cancel_event", None)
    if isinstance(ce, asyncio.Event):
        ce.set()
    # Mutate the existing dict in place rather than rebinding the attribute — the running
    # download task was handed this exact object by reference (start_rag_corpus_download's
    # runner()) and keeps writing progress/phase to it. Reassigning self._rag_corpus_download_state
    # to a new dict here would silently orphan the task's reference: every write after cancel
    # (phase -> "cancelled", done -> True, error) would land on a dict nothing else can see,
    # and status polls would show "running" forever.
    self._rag_corpus_download_state["cancel_requested"] = True
    return {"cancel_requested": True}


def _version_date(version: str) -> tuple[int, int, int] | None:
    """Read a YYYY.MM.DD library version; None when it is not exactly that shape."""
    m = re.fullmatch(r"(\d{4})\.(\d{1,2})\.(\d{1,2})", version.strip())
    return (int(m[1]), int(m[2]), int(m[3])) if m else None


def _published_is_older(remote_ver: str, local_ver: str) -> bool:
    remote, local = _version_date(remote_ver), _version_date(local_ver)
    return remote is not None and local is not None and remote < local


async def update_rag_corpus(self):
    """Check remote manifest and re-download when version differs.

    Every call ends in one of five ``outcome`` values the screen shows in the row's
    status line -- up_to_date, installed_newer, download_started, download_not_started,
    check_failed --
    and writes exactly one plugin-log line saying which. An Update that
    finds nothing new must still leave a trace in the log: without the line, nothing on the
    Deck would say the check ran.
    """
    settings = await self.load_settings()
    local_ver = str(settings.get("rag_corpus_version") or "")

    def log_update(outcome: str, newest: str, detail: str = "") -> None:
        log = logger.warning if outcome in ("check_failed", "download_not_started") else logger.info
        log(
            "update_rag_corpus: checked; installed=%s newest=%s outcome=%s%s",
            local_ver or "none",
            newest or "unknown",
            outcome,
            f" ({detail})" if detail else "",
        )

    if not capability_enabled(settings, "internet_downloads"):
        # Checking for a newer library already reaches huggingface.co / github.com.
        log_update("download_not_started", "", "downloads_off")
        return {**downloads_off_refusal(), "outcome": "download_not_started"}
    try:
        manifest = await asyncio.to_thread(fetch_remote_manifest)
    except Exception as exc:
        log_update("check_failed", "", str(exc))
        return {"ok": False, "outcome": "check_failed", "error": str(exc)}
    remote_ver = str(manifest.get("version") or "")
    if remote_ver and remote_ver == local_ver and resolve_corpus_db_path(settings):
        log_update("up_to_date", remote_ver)
        return {"ok": True, "updated": False, "outcome": "up_to_date", "version": local_ver}
    if _published_is_older(remote_ver, local_ver) and resolve_corpus_db_path(settings):
        # Both read as dates and the published one is older: replacing would go backwards.
        log_update("installed_newer", remote_ver)
        return {
            "ok": True,
            "updated": False,
            "outcome": "installed_newer",
            "version": local_ver,
            "remote_version": remote_ver,
        }
    out = await self.start_rag_corpus_download(
        {"install_path": settings.get("rag_corpus_path") or default_corpus_dir_internal()}
    )
    accepted = bool(out.get("accepted"))
    reason = str(out.get("reason") or "")
    outcome = "download_started" if accepted else "download_not_started"
    log_update(outcome, remote_ver, reason)
    result = {"ok": accepted, "updated": True, "outcome": outcome, "version": remote_ver, **out}
    if not accepted:
        result["error"] = reason or "The download did not start."
    return result


async def remove_rag_corpus(self):
    """Remove installed corpus files and clear path settings."""
    settings = await self.load_settings()
    path = str(settings.get("rag_corpus_path") or "").strip()
    removed = False
    if path:
        removed = await asyncio.to_thread(remove_corpus_at_path, path, logger)
    await self.save_settings(
        {
            "rag_corpus_path": "",
            "rag_corpus_version": "",
            "use_local_knowledge_base": False,
        }
    )
    return {"ok": True, "removed": removed}


async def install_rag_corpus_local(self, data: Any = None):
    """Dev/QA: install corpus from a local manifest directory (no network)."""
    settings = await self.load_settings()
    outcome = await install_rag_corpus_from_local_dir(settings, data)
    if outcome.settings_to_save:
        await self.save_settings(outcome.settings_to_save)
    return outcome.result


async def get_session_rag_chip_candidates(
    self,
    app_id: str = "",
    app_name: str = "",
    shortcut_name: str = "",
    chat_slot_id: Any = None,
):
    """Preset-chip prompts drawn from the offline KB for the running game.

    What the player said in the open chat goes along: a boss, an enemy or a place gets its button in a
    story game only once the player has named it there. ``chat_slot_id`` is the open chat as the screen
    names it, "" when none is open; None means the chat last asked in. The last question, and the order
    it gives the buttons, count only while the chat it was asked in is the open one.
    """
    settings = await self.load_settings()
    try:
        asked = getattr(self, "_background_state", None) or {}
        asked_chat = str(asked.get("chat_slot_id") or "").strip()
        open_chat = asked_chat if chat_slot_id is None else str(chat_slot_id).strip()
        asked_last = str(asked.get("question") or "")
        if open_chat != asked_chat:
            asked_last = ""
            forget_last_questions()
        player_words = await asyncio.to_thread(
            player_words_in_chat, self._chat_slots_settings_dir(), open_chat, asked_last
        )
        result = await asyncio.to_thread(
            read_in_own_thread,
            suggest_chip_candidates,
            settings,
            app_id=str(app_id or "").strip(),
            app_name=str(app_name or "").strip(),
            shortcut_name=str(shortcut_name or "").strip(),
            player_words=player_words,
        )
    except Exception:
        logger.exception("get_session_rag_chip_candidates failed")
        return {"ok": False, "reason": "chip_candidates_failed", "candidates": []}

    payload = session_rag_chip_candidates_to_rpc(result)
    # An unreadable corpus is a real fault, not "this game has no tips", and the
    # carousel retries after every Ask -- so record it once per distinct fault
    # instead of on every call. Cleared on success so a later break logs again.
    reason = str(payload.get("reason") or "")
    fault = reason if reason.startswith("corpus_error") else ""
    if fault and fault != getattr(self, "_last_chip_candidates_fault", ""):
        logger.warning("get_session_rag_chip_candidates: knowledge base unreadable (%s)", fault)
    self._last_chip_candidates_fault = fault
    return payload
