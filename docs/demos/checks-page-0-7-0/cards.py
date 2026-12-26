"""The cards of the 0.7.0 look-through: every word on the page and which picture goes where.

Used for: build.py, which draws them and stops when a word here is not in the code any more.
Ids are what the marks and notes are saved under. Never rename one.
A new word is N(word), or N(word, old word). Both are checked: the new one against the code here, the old one against release 0.6.0.
A look is (id, title, sentences, pictures). A picture is (name, label, caption). Label "drawn" is a drawing they picked.
A picture whose file is missing is drawn as "the Deck is making this picture now": that is how a card waits.
"""


def N(new, old=None, note=None):
    return {"new": new, "old": old, "note": note}


LOOKS = [
    ("v070-look-menu", "Auto or Quick", "One menu beside the microphone sets how you are answered. You can choose Auto or Quick. Deep stands below them in gray, as you asked, because it is still being worked on.",
     [("v070-menu", "deck", "The menu, open.")]),
    ("v070-look-more", "“Tell me more” under a Quick answer", "A Quick answer is short. Press the button and bonsAI asks again for the longer one.",
     [("v070-more", "deck", "The button is lit. The small copy sign sits beside it.")]),
    ("v070-look-ask", "bonsAI asks in the chat", "When it needs a permission, it asks right there. Press Allow and your question goes on by itself.",
     [("v070-ask", "deck", "The whole card is in sight, above the suggestions.")]),
    ("v070-look-ask-more", "The same card in three other places", "It also comes at the microphone, at your screenshots and when you save an answer. There is no picture of the microphone’s card. It reads “May bonsAI use the microphone?”",
     [("v070-ask-list", "deck", "At your screenshots."), ("v070-ask-save", "deck", "When you save an answer. Tap it to see it bigger.")]),
    ("v070-look-missing", "“What am I still missing?”", "Press the game’s name in the question box. You get the achievements you still miss, starting with the ones most players have. Hidden ones stay covered until you press them.",
     [("v070-missing-name", "deck", "Here you press “Hollow Knight”."), ("v070-missing-list", "deck", "The list. The number is how many players have it."),
      ("v070-missing-hidden", "deck", "One hidden name was uncovered. The grey bar is mine, so this page spoils nothing."),
      ("v070-drawn-missing", "drawn", "The drawing also had “19 of 23” for the grubs. Steam does not tell us that for this game, so a percentage stands there.")]),
    ("v070-look-tabs", "Four tabs", "Search, bonsAI, AI and Settings. Permissions and About are now lines in Settings.",
     [("v070-tabs-settings", "deck", "Settings, all closed. The version number changes with the release."), ("v070-tabs-open", "deck", "Settings, opened."), ("v070-tabs-ai", "deck", "The AI tab. Game notes, and Waiting and memory, come below.")]),
    ("v070-look-chips", "Suggestions: Two, One or Off", "One row in Settings, under Chat. With Off, the space above the question box stays empty and nothing else moves.",
     [("v070-chips-row", "deck", "The row in Settings."), ("v070-chips-two", "deck", "Two."), ("v070-chips-one", "deck", "One."), ("v070-chips-off", "deck", "Off.")]),
    ("v070-look-wait", "What the wait is for", "One line says what bonsAI is doing. Once it knows your Deck, it also says how long is left.",
     [("v070-wait-time", "deck", "Most of the time."), ("v070-wait-first", "deck", "The first time, when it cannot know yet.")]),
    ("v070-look-caveman", "Caveman is a character now", "You pick him under Characters, with the others. His club stands beside the question box.",
     [("v070-caveman-pick", "deck", "He is in the group Other."), ("v070-caveman-answer", "deck", "One of his answers."), ("v070-caveman-box", "deck", "His club, on the left.")]),
    # The looks that wait for a picture. The Deck picture's name is already here: make the file and the card fills itself.
    ("v070-look-long", "A long answer starts short", "You see the start and a button “Show the rest”. One thing is not like the drawing. It folds one second after your next button press, not by itself, so the page never jumps while you read.",
     [("v070-long-folded", "deck", "Closed."), ("v070-long-open", "deck", "Opened, at its end."), ("v070-drawn-fold", "drawn", "The one you picked.")]),
    ("v070-look-worked", "“I beat …” and “Still stuck”", "After help with a boss, these two buttons take the place of the suggestions the next time you open bonsAI.",
     [("v070-worked-buttons", "deck", "The two buttons."), ("v070-drawn-pair", "drawn", "The drawing said “Still stuck on him”. It now says “Still stuck”.")]),
    ("v070-look-green", "The green line", "After “I beat …” the answer gets a green edge, and “✓ Worked for you” stands under it. “Well done.” is half hidden behind the suggestions. We know, and it gets fixed after 0.7.0.",
     [("v070-green-line", "deck", "The green line.")]),
    ("v070-look-step", "“Which step goes wrong?”", "This comes after “Still stuck”. A step you have not uncovered yet reads only “Step 3”, so the card spoils nothing.",
     [("v070-which-step", "deck", "The card."), ("v070-drawn-which", "drawn", "The drawing showed every step in full.")]),
    ("v070-look-cover", "A closed spoiler cover", "A spoiler in an answer stays covered until you press it.",
     [("v070-cover-shut", "deck", "The cover, closed.")]),
]

# Cards that had a mark before their picture came.
LOOK_AGAIN = {"v070-look-long", "v070-look-worked"}

WORDS = [
    ("v070-words-suggest", "Questions bonsAI suggests", "", [
        N("When is Quick better than Auto?", "When should I use Expert mode instead of Speed?"),
        N("How do I get steps for a boss?", "How do I use strategy mode?"),
        N("How do I make it think before it answers?", "How do I turn on Thinking mode?", "Thinking is now switched on the Developer tab only."),
        N("How do I get Caveman to answer me?", "What is Caveman reply style?"),
        N("Turn on the game notes for better game tips", "Enable local knowledge base for better game tips"),
        N("How do I use Find LAN to reach Ollama?", "How do I use Find LAN on the Ollama tab?"),
        N("What does my model policy allow?", "What do the model policy tiers mean?"),
        N("Play upside down to fix this crash", "Delete my compatdata folder to fix this crash", "A joke from rude Pyro."),
    ]),
    ("v070-words-answer", "Under an answer", "All new.", [
        N("bonsAI safety check: Each game has its own folder in steamapps/compatdata, named with the game's Steam number. The number is in the game's Properties, under Updates. For a game you added yourself, do not guess. Never delete all of compatdata. Saves can be inside the folder, so copy it somewhere else first.", None, "Comes when you ask about deleting a game’s Proton files, or an answer tells you to."),
        N("Well done. The checklist is closed.", None, "After “I beat …”, when there was a checklist."),
        N("Well done.", None, "After “I beat …”, without one."),
        N("Left out what you already tried.", None, "After “Still stuck”, when you had ticked a step."),
    ]),
    ("v070-words-permission", "When a permission is missing", "", [
        N("The microphone is still off, so nothing was recorded."),
        N("Screenshots and game logs are still off, so no pictures were loaded."),
        N("Saving to the Desktop is still off, so nothing was saved."),
        N("Game logs are still off, and your question was not sent. It is back in the box."),
        N("To attach screenshots, turn on Screenshots and game logs in Settings, under Permissions. Then try again.", "Screenshot attachments require media library access. Enable it in the Permissions tab, then try again."),
        N("Proton log not read: turn on Screenshots and game logs in Settings, under Permissions.", "Proton log excerpts skipped: enable Read game & screenshot context in Permissions."),
        N("Screenshot capture is off. Turn on Screenshots and game logs in Settings, under Permissions.", "Screenshot capture is disabled. Enable Read game & screenshot context in the Permissions tab."),
        N("Saving files is off. Turn on Save files to Desktop in Settings, under Permissions.", "Filesystem writes are disabled. Enable them in the Permissions tab."),
        N("To use the microphone, first turn on Microphone in Settings, under Permissions.", "Enable Voice input (microphone) in the Permissions tab first."),
    ]),
    ("v070-words-notes", "Game notes", "They were called “knowledge base” before.", [
        N("Game notes unavailable", "Knowledge base unavailable"),
        N("Answers get no game notes until you download them or turn off Use the game notes.", "Strategy cards are off until you download the corpus or turn off Use local knowledge base."),
        N("Game notes download failed", "Knowledge base download failed"),
        N("Could not start the game notes download.", "Could not start knowledge base download."),
        N("Downloading game notes", "Downloading knowledge base"),
        N("A small download, it should finish quickly.", "Offline strategy corpus — small download, should finish quickly."),
        N("Game notes removed", "Knowledge base removed"),
        N("Deleted from disk.", "Corpus deleted from disk."),
        N("Remove the game notes?", "Remove knowledge base?"),
        N("Deletes the game notes from disk. Answers won't use them until you download them again.", "Deletes the offline knowledge base from disk. Answers won't use its game notes until you download it again."),
        N("Game notes are off. Turn on Use the game notes on the AI tab.", "Local knowledge base is disabled in Settings."),
        N("The game notes are not installed.", "The knowledge library is not installed."),
        N("The game notes have nothing for that game.", "The knowledge library has no notes for that game."),
        N("The game notes could not be searched.", "The knowledge library could not be searched."),
        N("Pulling… (see AI and models)", "Pulling… (Ollama → Where AI runs)"),
        N("Watch progress under AI and models.", "Watch progress in Ollama → Where AI runs."),
    ]),
    ("v070-words-models", "The AI models", "", [
        N("Wait for the answer to finish before removing this one.", "Switch Ask mode first to remove this model."),
        N("Large", "Expert (large)", "The name of a group in the list."),
        N("Sept 2026 bake-off's top large pick — best facts of the five, but the largest download and the tightest fit in memory.", "Sept 2026 bake-off's top Expert pick — best facts of the five, but the largest download and tightest RAM fit."),
        N("Bake-off third place — no vision, but the safest fit in memory of the stronger large picks.", "Bake-off third place — no vision, but the safest RAM fit of the stronger Expert picks."),
        N("Small chat, screenshots, OCR, and game strategy in one pull.", "Small chat, screenshots, OCR, and Strategy mode in one pull."),
    ]),
    ("v070-words-help", "The help box", "", [
        N("Auto / Quick, beside the microphone, set how you are answered. Auto picks what fits your question, Quick gives a few sentences, with Tell me more under them.", "Speed / Strategy / Expert pick different model fallbacks; Strategy is tuned for gameplay coaching (spoilers-aware, checklist, branch choices)."),
        N("Screenshots: attach a Steam shot for vision asks. If attaching is blocked, turn on Screenshots and game logs. Set Picture quality in Settings.", "Screenshots: attach a Steam shot for vision asks; use Permissions if attach is blocked. Pick attachment quality under Settings."),
        N("Other tabs: AI (connection, models, game notes), Settings (voice, characters, permissions, about).", "Other tabs: Ollama (connection, models, timing), Settings (voice, character), Permissions (gates), About (links)."),
    ]),
    ("v070-words-other", "Two more lines", "", [
        N("Your ticks are saved until you ask a new question about a boss or a place, or use Clear cache or Clear all data in Settings.", "Your ticks are saved until you ask a new Strategy question, leave Strategy mode, or use Clear cache or Clear all data in Settings.", "Above a checklist."),
        N("Hidden until you reveal.", "Hidden until you reveal (Strategy Guide).", "On a closed spoiler cover."),
    ]),
    ("v070-words-kept", "Two names that stayed", "Your drawing had other words here. The screen kept the old ones.", [
        N("Reinstall voice engine", None, "The drawing said “Reinstall voice input”."),
        N("Character:", None, "The button names who you picked. The drawing said “Pick a character”."),
    ]),
]

SMALL = ("v070-small", "Small things I noticed", "None of them is urgent. Write a word on any you want changed.", [
    "“Open Permissions” is a bright white button even when it is not lit. It was so in 0.6.0 too.",
    "On the Developer tab, after “Show thinking”, the highlight stands on Auto and not on the level you chose.",
    "The chosen Speech model is blue-green. Every other chosen button is grey.",
    "On the AI tab, “Open source only (recommended)” does not fit and is cut off.",
    "With Large text, “ready 5 min” is missing from the line Waiting and memory.",
])
