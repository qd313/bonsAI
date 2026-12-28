"""Title: List, save and remove your notes

Purpose: The three calls the screen makes to manage the notes bonsAI was asked to remember: see
them all, add or change one, and remove one. Each stays a method of the same name on the plugin
class in main.py; the method's body is a one-line hand-off to the function here. Every answer is
in the house shape: ``{"ok": true, ...}``, or ``{"ok": false, "error": "<plain words>", "code":
"<one word>"}`` for a refusal.

Used for: list_user_notes, save_user_note, delete_user_note.

Solves: Keeps these bodies -- taking the store lock, doing the file work off the event loop, and
turning a refusal into words a person can read -- out of main.py, which is at its size limit.

Does not: Own the file's shape or the rules for what a note may be -- that is
``user_notes_service.py``. It does not decide which notes an Ask reads either.
"""

import asyncio
from typing import Any

from backend.core.failure_words import file_error, real_error
from backend.notes.user_notes_service import (
    UserNoteError,
    UserNotesUnreadable,
    delete_note,
    load_notes,
    save_note,
)

import decky

logger = decky.logger

# The screen's own words for a save or a removal that did not take (searchApi.ts, useUserNotes.ts).
SAVE_FAILED = "That note could not be saved."
REMOVE_FAILED = "That note could not be removed."


def _why(cause: BaseException) -> str:
    """The real error for the screen. A disk error's own text holds the folder path, so only its words go."""
    return file_error(cause) if isinstance(cause, OSError) else real_error(cause)


def _refusal(exc: UserNoteError, failed: str = SAVE_FAILED) -> dict[str, Any]:
    """A refusal as the screen reads it. When the file was the reason, the plain words name what did not
    happen (``failed``) and ``real_error`` says why: the reader and the writer keep the error as the cause."""
    if exc.__cause__ is not None:
        return {"ok": False, "error": failed, "code": exc.code, "real_error": _why(exc.__cause__)}
    return {"ok": False, "error": str(exc), "code": exc.code}


async def list_user_notes(self):
    """Every note, newest first."""
    settings_dir = self._chat_slots_settings_dir()
    try:
        async with self._chat_slots_store_lock:
            notes = await asyncio.to_thread(load_notes, settings_dir, logger)
    except UserNotesUnreadable as exc:
        return {"ok": False, "error": str(exc), "code": exc.code, "real_error": _why(exc.__cause__)}
    return {"ok": True, "notes": notes}


async def save_user_note(self, payload: Any = None):
    """Add a note (empty ``id``) or change the keys sent for one that exists."""
    settings_dir = self._chat_slots_settings_dir()
    try:
        async with self._chat_slots_store_lock:
            note = await asyncio.to_thread(save_note, settings_dir, payload, logger)
    except UserNoteError as exc:
        return _refusal(exc)
    except (OSError, RuntimeError) as exc:
        logger.warning("save_user_note: failed: %s", exc)
        return {"ok": False, "error": SAVE_FAILED, "real_error": file_error(exc.__cause__ or exc)}
    return {"ok": True, "note": note}


async def delete_user_note(self, note_id: str = ""):
    """Remove one note by id."""
    settings_dir = self._chat_slots_settings_dir()
    try:
        async with self._chat_slots_store_lock:
            await asyncio.to_thread(delete_note, settings_dir, note_id, logger)
    except UserNoteError as exc:
        return _refusal(exc, REMOVE_FAILED)
    return {"ok": True}
