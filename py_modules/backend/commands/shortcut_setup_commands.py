"""Title: Shortcut setup commands

Purpose: Deterministic Ask keywords that return Guide-chord setup guidance for Deck/Stadia layouts.
Used for: Local Ask path when users paste bonsai:shortcut-setup-deck or -stadia phrases.
Solves: Classify shortcut commands and give the steps in the answer itself, without Steam Input writes.
Does not: Modify Steam Input VDF files or configure global chords — guidance text only.
"""

from __future__ import annotations

from typing import Literal, Optional

from backend.commands.ask_command_text import normalize_ask_command_input

# Match sanitizer: trim + casefold, plus one optional leading / (e.g. paste from chat)
COMMAND_SHORTCUT_DECK = "bonsai:shortcut-setup-deck"
COMMAND_SHORTCUT_STADIA = "bonsai:shortcut-setup-stadia"


def normalize_command_input_with_slash(text: str) -> str:
    """Trim, casefold, and strip a single leading slash for paste-friendly matching."""
    return normalize_ask_command_input(text, allow_leading_slash=True)


def classify_shortcut_setup_command(text: str) -> Optional[Literal["deck", "stadia"]]:
    """Return deck/stadia if ``text`` is a shortcut-setup keyword, else ``None``."""
    key = normalize_command_input_with_slash(text)
    if key == COMMAND_SHORTCUT_DECK.casefold():
        return "deck"
    if key == COMMAND_SHORTCUT_STADIA.casefold():
        return "stadia"
    return None


def response_message_for_shortcut(variant: Literal["deck", "stadia"]) -> str:
    """
    User-visible guidance only. bonsAI does not write Steam Input / VDF files; users build the
    chord in Steam. The answer names no file: a player has none of the repo's docs. The longer recipe is in
    docs/troubleshooting.md, section 5.
    """
    common = (
        f"**bonsAI cannot create Steam Input macros automatically** (no supported API, your controller "
        f"stays under your control).\n\n"
        f"**Steps:**\n"
        f"1. Open Steam's **Settings**, then **Controller**.\n"
        f"2. **Guide Button Chord Layout** — **Edit** — pick a trigger.\n"
        f"3. Add commands: **System → Quick Access Menu**, then *D-pad* moves to **Decky**, **A** to open Decky, "
        f"then *D-pad* to **bonsAI**, **A** to open. Use **Add Extra Command**.\n"
        f"4. Give each command a **Fire Start Delay**, so the screen can keep up. Start at 100 to 150 ms after the "
        f"menu opens and add about 50 ms for each step after that.\n\n"
    )
    if variant == "deck":
        return common + (
            "**Steam Deck (example chord):** Hold **Steam (Guide)** + **R4** (or a back grip) as the trigger, "
            "then the macro chain above. *D-pad* counts and delays depend on your QAM and Decky list order—"
            "they are not universal. Tune in the chord settings."
        )
    return common + (
        "**Stadia (or non-Deck) controller:** There is no **R4**. Choose a **spare** that does not match in-game "
        "actions (e.g. a back paddle, **Capture**, or a face button you remap in Steam’s controller screen). "
        "The macro shape is the same: **Guide chord** (hold Stadia/Guide + that button), then *System* → *QAM* → "
        "navigate to **Decky** → **bonsAI** with the same delays."
    )
