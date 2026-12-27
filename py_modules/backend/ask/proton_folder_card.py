"""Title: "Look up the folder of <game>?", the back end's two steps

Purpose: An answer about a game's Proton data carries the plugin's general line, which names no folder.
Step one says which game the screen may ask about, after the answer. Step two, only after the person
pressed "Look it up", gives the line with that game's folder, or the line that says why there is none.
Used for: check_proton_folder_card() and look_up_proton_folder() in main.py, which the screen's card
calls (src/features/proton-folder/).
Solves: An answer must never name a folder nobody confirmed: a wrong one deletes somebody's saves.
Does not: Change the answer, tell the AI any folder, save anything, or delete anything.
"""

from __future__ import annotations

from backend.answer.proton_data_advice import (
    proton_data_found_line,
    proton_data_gone_line,
    proton_data_line,
    proton_data_none_line,
)
from backend.ask.proton_data_folder import folder_of, installed_games, is_added_game, steam_libraries
from backend.ask.proton_data_which_game import game_asked_about


def card_for_answer(question: str, app_id: str, app_name: str, answer: str, *, home: str) -> dict:
    """``{"app_id", "name", "line_now"}`` for the card, or ``{}`` for none.

    ``line_now`` is the general line as it stands in ``answer``, for the screen to swap out later. No
    card for an answer without it, or when which folder the game uses cannot be told.
    """
    general = proton_data_line()
    if general not in str(answer or ""):
        return {}
    games = installed_games(steam_libraries(home))
    asked = game_asked_about(question, app_id, app_name, games)
    folder = folder_of(asked, home=home) if asked else None
    if folder is None or folder.unsure:
        return {}
    return {"app_id": asked, "name": folder.name, "line_now": general}


def looked_up_line(app_id: str, name: str, *, home: str) -> dict:
    """``{"line": ...}`` with the game's folder or why none is named. ``{"line": ""}``, so the general
    line stays, for no game of Steam's and when which folder it uses cannot be told.

    ``name`` is the one the card showed. A game that has left Steam's list since (SD card pulled, game
    removed) is said to have left it. A folder a removed game left behind is not looked for.
    """
    folder = folder_of(app_id, home=home)
    if folder is None:
        aid = str(app_id or "").strip()
        gone = bool(name) and aid.isdigit() and not is_added_game(aid)
        return {"line": proton_data_gone_line(name) if gone else ""}
    if folder.unsure:
        return {"line": ""}
    if not folder.path:
        return {"line": proton_data_none_line(folder.name, folder.leftover)}
    return {"line": proton_data_found_line(folder.name, folder.path, folder.where, folder.older)}
