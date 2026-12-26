"""Title: The plain on/off settings (written by a script, do not edit)

Purpose: A script writes this file from the list in scripts/settings_list.json. Do not edit it by
hand: change the list and run `python scripts/settings_list.py write`. It holds the saved name of every
plain on/off setting and whether that setting is on for a fresh install.

Used for: settings_service.py builds one row of its field table for each name here. A setting that
starts off stays off unless it was saved as exactly True. A setting that starts on stays on unless
it was saved as exactly False. Both rules are in settings_service.py, not here.

Solves: A plain on/off setting is named once, in the list, instead of by hand on both sides. The
screen reads the same list through plainSwitches.ts.

Does not: Hold a rule or import anything. It has names and True or False only, because
settings_service.py imports this file, and an import the other way round would make the two files
import each other and the back end fail to load.
"""

PLAIN_SWITCHES: dict[str, bool] = {
    # When on, each question and answer is added to a daily chat file in the Desktop log folder.
    # It needs the file-writing permission.
    "desktop_debug_note_auto_save": False,
    # When on, the full details of each Ask and its AI request are written to trace files on the
    # Desktop. It needs the file-writing permission.
    "desktop_ask_verbose_logging": False,
    # When on, a see-through debug panel for incoming test data is drawn over the screen. It is
    # a Developer tab option.
    "show_onscreen_debug_hud": False,
    # For testing only. Fills every suggestion chip slot that can hold a knowledge-base chip
    # with one.
    "dev_force_session_rag_chips": False,
    # A developer option. Loads the default Ask model into memory when the plugin starts,
    # instead of on the first question in Speed mode.
    "dev_preload_ask_model": False,
    # Shows one suggestion chip instead of two. Two is the default.
    "preset_single_chip": False,
    # A developer option. In a folded tab, sections open and close as the D-pad walks through
    # them. Only the screen uses it; the back end just keeps the saved value.
    "sections_open_as_you_walk": False,
    # Shows a notice after a Steam screenshot. The back end's screenshot watch reads it. Off
    # unless saved as exactly true: the word "true" or a number does not turn it on.
    "screenshot_notice_enabled": False,
    # When on, the clean-up of what you type before it is sent is switched off. It is set with a
    # magic phrase from the troubleshooting guide, not on the Settings screen.
    "input_sanitizer_user_disabled": False,
    # When on, the saved warning and timeout times are used. When off, the defaults are used.
    "latency_timeouts_custom_enabled": False,
    # Starts the local AI engine when the Deck starts. Off unless the person turns it on,
    # because it changes how the Deck starts.
    "ollama_local_autostart": False,
    # Adds large models to the fall-back lists. They may need more than 16 GB of video memory.
    "model_allow_high_vram_fallbacks": False,
    # Spoiler blocks start open after the person agreed to see them on that Ask. They can still
    # be closed.
    "strategy_spoiler_auto_reveal_after_consent": False,
    # Adds the offline strategy and compatibility cards to Strategy and troubleshooting
    # questions.
    "use_local_knowledge_base": False,
    # Sends AI requests to the AI engine on this device only, and ignores the PC address. Only
    # an exact false turns it off, so a missing value stays on.
    "ollama_local_on_deck": True,
    # Hides spoilers in Strategy answers until they are tapped. Only an exact false shows them
    # as plain text.
    "strategy_spoiler_masking_enabled": True,
    # The off switch for the meaning-based half of knowledge search. Turning it off leaves
    # keyword search fully working. Only an exact false turns it off.
    "rag_hybrid_retrieval_enabled": True,
}
