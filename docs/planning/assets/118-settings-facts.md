# Plan 118: settings by asking, what the code says today

Written 2026-12-25 for [plan 118](../118-bugs-first-and-settings-by-asking.md) by a read-only helper (Sonnet 5.6, extra-high) at `4db30ed26`. Checked again before a builder gets it.

**Change bonsAI's own settings by asking, step one: what the code says today**

All paths below start at ``. "Ran" means I ran the plugin's own functions. Everything else is by reading. Nothing was tried on the Deck.

**Short answer**
- It can be built. It is a large job, not a small one.
- Typing these sentences today changes nothing. They all go to the AI.
- The "remember" card gives a good shape to copy, but not a finished card. It has no Undo, is lost at a restart, and starts the highlight on the button that changes something.

**The old long notes, checked again**
- Still true: the "remember" card exists, the Search tab has an index, bad values cannot be saved, and no list of allowed values exists.
- Out of date: "reply style" and "thinking" are no longer settings a player sees. There is now one choice, Auto or Quick, beside the microphone, not on any settings tab. Caveman is now a character.
- Also true now: plan 115's renames are in, so the reason to wait is gone.
- Not checked: the claim about making the AI answer in a fixed shape. That belongs to step two.

---

### 1. The settings that exist today

Every change on screen goes through one owner and is saved about 0.4 seconds later (`src/features/settings/usePluginSettings.ts:279-286`, `:606-632`). The value lists are in `src/features/settings/bonsaiSettingsSchema.ts:269-309`.

Short forms: `set/` = `src/features/settings/`, `be/` = `py_modules/backend/`.

| Name on screen | Saved as | Values as shown (saved) | Read at | Changed by | Card may offer it? |
|---|---|---|---|---|---|
| Text size | chat_text_size | Tiny, Small, Normal, Large | src/index.tsx:607, :622 | set/SettingsTabChatTextSizeRow.tsx:51-59, setChatTextSize | Yes |
| Suggestion chips | suggestion_chips | Two, One, Off | src/features/plugin-shell/tabs/useMainTabPayload.tsx:288 | set/SettingsTabSuggestionChipsRow.tsx:44-52, setSuggestionChips | Yes |
| Remember what I typed | unified_input_persistence_mode | On (persist_all), Off (no_persist) | src/index.tsx:893 | set/SettingsTab.tsx:209-216 | Yes, little use |
| Hide spoilers until I tap | strategy_spoiler_masking_enabled | On, Off | src/features/answer/transcript/MainTabChatTranscript.tsx:413, :945 | set/SettingsTab.tsx:225-232 | Yes. Turning it off needs care |
| How much to hide | spoiler_tier | Hide more (strict), Default, Hide less (open) | be/ask/ask_spoiler_rules.py:133 | set/SettingsTabSpoilerTierRow.tsx:65-73 | Yes |
| Answer as a character | ai_character_enabled | On, Off | be/ask/game_ai_request.py:501; be/ask/ollama_ask_service.py:188 | src/features/characters/SettingsTabCharacterSection.tsx:146-149 | Yes |
| Character | ai_character_preset_id, _random, _custom_text | Picked in a popup | be/characters/ai_character_service.py:505 | same file :158-164, opens the popup | Take me there only |
| Accent intensity | ai_character_accent_intensity | Light (subtle), Default (balanced), Strong (heavy), Wild (unleashed) | the back end's instructions to the AI (line not traced) | same file :188, :255 | Yes, only while a character is on |
| Picture quality | screenshot_attachment_preset | Save memory (low), Balanced (mid), Best detail (max) | be/ask/ollama_ask_service.py:199 | set/SettingsTab.tsx:257-268 | Yes |
| Offer to ask about new screenshots | screenshot_notice_enabled | On, Off | be/media/screenshot_watch.py:111 | set/SettingsTabScreenshotNoticeRow.tsx:40-61 | Only with its permission on and no Kids lock |
| Speech model | voice_stt_model | Faster (tiny.en), More accurate (base.en) | be/voice/voice_rpc.py:74 | src/features/voice/VoiceInputSettingsSection.tsx:359-377 | Care: a model not on the Deck needs a download |
| Answer language | reply_language | Same as Steam, Always English, 30 languages | be/ask/ollama_ask_service.py:193 | src/features/about/ReplyLanguagePicker.tsx:49; src/shared/i18n/replyLanguage.ts:139-143 | Yes |
| Auto / Quick (beside the microphone) | answer_control | Auto, Quick | src/features/ask/bar/answerControlLook.ts:18-19; be/ask/background_ask_rpc.py:488-492 | useMainTabPayload.tsx:268, setAnswerControl | Yes. A Developer tuning row overrides it (:271) |
| Use the game notes (AI tab) | use_local_knowledge_base | On, Off | be/ask/game_ai_request.py:248, :465 | src/features/knowledge-library/KnowledgeBaseSection.tsx:853-857 | Yes. Not checked with no notes installed |
| Keep the AI ready (AI tab) | ollama_keep_alive | 0, 15s up to 240m | be/ask/ollama_ask_service.py:191 | src/features/ai-connection/OllamaTab.tsx:291-295 | Lean: take me there |
| Set my own wait limits, Timeouts (AI tab) | latency_timeouts_custom_enabled and two numbers | On, Off, two sliders | be/ask/game_ai_request.py:376 | OllamaTab.tsx:255-285 | Lean: take me there |

The Search tab has no settings of its own. It only has the on/off switch on each of your notes, which should stay out.

**Never offered** (the card may only take you there):
- The four permissions: Screenshots and game logs, Save files to Desktop, Microphone, Internet downloads (`src/features/permissions/permissionDeepLink.ts:57-62`).
- The Kids lock. It is Steam's, not a bonsAI setting.
- Clear cache..., Clear all data... and Show Developer tab (`set/SettingsTabDataSection.tsx:86, :148, :191`), and every switch on the Developer tab.
- Run the AI on this Deck, Start the AI with the Deck, the PC address and saved hosts, Test connection, Find on network, Install or Update (`src/features/ai-connection/OllamaWhereAiRunsSection.tsx:633-682`).
- The AI models box: downloads, try order, "Open source only", "Use models bonsAI does not know", "Allow high-VRAM models in routing" (`src/features/models/ModelRoutingAdvancedPanel.tsx:38, :44`).
- Input clean-up. It has no row. Note that a typed phrase already changes it with no card (`be/commands/ask_local_command_handlers.py:49-67`).
- Old saved values with no control on screen: ask mode, reply style, thinking. Also Deep, which is gray.

### 2. How the "remember" card works

1. You press Ask. The screen lets this kind of line through even with no PC address (`src/features/ask/flow/localOnlyAskCommands.ts:70-91`; check at `useBonsaiAskOrchestration.ts:705`).
2. The back end catches the words before the AI (`be/ask/background_ask_rpc.py:357-358, :474-483`; `be/commands/ask_local_commands.py:35-41`; `be/notes/user_note_commands.py:24-41`).
3. It replies "Keep this as a note?" with the offer: the text and the game (`ask_local_command_handlers.py:89-120`; `be/notes/user_note_offer.py:152-161`).
4. The reply is saved in the chat and marked finished (`main.py:1271-1362`; `be/ask/background_request_state.py:146-186`).
5. The screen keeps the offer in memory (`src/features/ask/flow/applyBackgroundStatus.ts:475`; `src/features/user-notes/userNotesStore.ts:205-229`).
6. The card is drawn under the newest answer only (`src/features/answer/reply-actions/buildReplyActionsElement.tsx:799-801`; `src/features/user-notes/NoteOfferCard.tsx:158-328`).
7. Keep saves to the notes file, then one line says it was kept (`NoteOfferCard.tsx:208-236`). There is no Undo.
8. After a popup or closing the panel, the card is still there. After a plugin reload it can come back from the back end's last status (`useAskMountRestore.ts`). After a restart it is gone.
9. The saved chat holds only the two lines of words, never the card or the answer to it (`be/chats/chat_slot_service.py:768-822`, `:360-470`).

**Usable as it stands:** catching words before the AI, the reply that is saved in the chat, the place under the answer, the way the highlight moves in and out of the card, and surviving popups.

**Not usable as it stands:**
- The highlight starts on Keep, the button that changes something (`NoteOfferCard.tsx:179-192`). The notes ask for the opposite.
- No Undo.
- It holds one note offer, not a setting.
- Nothing in the saved chat lets it be drawn again.
- "Helpful / Not really" and Retry would likely sit under it too (`MainTabChatTranscript.tsx:1376-1401`).
- Later, the AI is told your typed line as part of the chat. Only the reply is left out (`be/chats/plugin_worded_turns.py:69-87`).
- The sentence can become the chat's name. With ten chats saved and none open, you would be asked to delete one first (`useBonsaiAskOrchestration.ts:731, :924`).

### 3. How an open screen learns of a change

- The screen reads the settings once and keeps its own copy. The back end never tells it about a change.
- A change made through the screen's own setters shows at once on every tab.
- A change saved by the back end shows only when a later save answers, or when the screen is told to read the file again (`usePluginSettings.ts:321-340, :531-536`). The clean-up phrase does the second (`useBonsaiAskOrchestration.ts:1077-1085`).
- Some rows have their own small relay to reach a value (`set/screenshotNoticeSignal.ts`). The card could use the same trick, so the value need not be passed down through the large chat files.
- The Settings tab redraws from a hand-written list, so a new value must be added there (`useSettingsTabPayload.tsx:106-129`).

**While an answer is being written:**
- You cannot type a second question. Ask is gray (`src/features/ask/bar/AskStripSendButtons.tsx:226-232`), and the back end would say a request is already running (`background_ask_rpc.py:413-426`). So a typed change has to wait, unless the screen handles it alone.
- You can change it on a tab. Text size, chips and "Hide spoilers until I tap" change at once, including on the answer being written.
- Auto or Quick is fixed when you press Ask.
- Language, character, picture quality and how much to hide are read shortly after. A very early change may count. A later one counts from the next question.

### 4. The Search tab's index

- 31 entries (`src/features/search-tab/bonsaiSettingsIndex.ts:46-81`).
- Each holds: the name, other words, the tab, the section and the row (`:27-40`). No saved name, no values.
- It covers only Settings and AI. Auto / Quick is not in it.
- The words are mostly topics. Text size has: chat, text, font, bigger, smaller, large, small, zoom, readable. Voice input has: mic, microphone, voice, speech, talk, dictate, whisper and more.
- It matches only if the whole typed string sits inside a name or one word (`:87-91`). I ran a copy of that rule: none of your sentences finds anything, except "hide spoilers", which finds Spoilers.
- **A matcher cannot be built from it as it is.** Several words point at many rows (ollama, memory, screenshot, permission), and many are everyday game words (save, find, test, clear, reset, small, large).
- **What it can give:** where each setting lives, for "take me there" (`bonsaiSettingJump.ts:142-154`). The allowed sentences should be a new list beside it, with a test tying the two together.

### 5. What happens today with your nine questions

Ran: none is caught as a typed command, none draws a note card, and the input clean-up passes all nine.

| Typed | What happens | What the person gets |
|---|---|---|
| how do I change the language | Goes to the AI | Sent to Steam's settings (already an open bug, `docs/roadmap.md:225`) |
| where is the microphone | Goes to the AI | The same open bug |
| make the text bigger | Goes to the AI | A written answer. Nothing changes |
| turn off suggestions | Goes to the AI | A written answer. Nothing changes |
| hide spoilers | Goes to the AI | A written answer. Nothing changes |
| make it harder | Goes to the AI | An answer about the game or the last reply (not tried) |
| turn off the lights in the reactor | Goes to the AI | A game answer (not tried) |
| turn the volume down | Goes to the AI | A written answer (not tried) |
| limit to 40 fps | Goes to the AI, seen as a performance question (ran) | Advice about Steam's Performance menu. bonsAI changes nothing (`docs/guide.md:147`) |

With no PC address set, all nine get only a notice, "PC IP required" (`useBonsaiAskOrchestration.ts:705-707`).

### 6. What the Kids lock blocks today

- All five permissions read as off (`be/core/capabilities.py:136-143`; `src/features/permissions/useKidsLock.ts:44-47`).
- The permission switches are gray (`set/sections/PermissionsSection.tsx:83-101`).
- The screenshot notice switch is gray and off (`set/SettingsTabScreenshotNoticeRow.tsx:40-51`).
- Downloads are refused (`src/features/downloads/downloadNotice.tsx:229`; `FirstRunDownloadsSwitch.tsx:79`).
- No permission card is offered (`src/features/permissions/pressedAllow.ts:26-29`).

It does **not** block text size, chips, either spoiler setting, character, language, picture quality, Auto / Quick or game notes. The two model switches are an open question (`docs/roadmap.md:263`).

For the card: never offer a permission, and show the gray line for the screenshot notice. Check the lock again when Yes is pressed, not only when the card is drawn. The lock has only been tried with a stand-in (`docs/roadmap.md:230`).

### 7. Twenty dangerous wordings

1. make it harder (difficulty)
2. make it easier
3. turn it off
4. turn off the lights
5. make the text bigger in Skyrim
6. turn off subtitles
7. turn the volume down
8. turn off hints
9. turn off the tips
10. hide the markers
11. how do I hide better from the alien
12. show me everything
13. change the language (the game's)
14. switch to Japanese voices
15. turn on the microphone (game voice chat)
16. change character
17. pick a random character
18. make it quicker
19. best picture quality (game graphics)
20. reset everything (the save game)

Also: save memory, wait longer, make it smaller, talk like a pirate.

**Proposed guard:** show a card only when the whole line is the request, apart from small words like "please" or "can you". A game name, "in game" or any extra noun means no card. Never on a follow-up, a suggestion button or a choice button. Only words from the question box count. The screen knows this; the back end does not (`useBonsaiAskOrchestration.ts:865-870`).

**Already clashing (ran):** "no spoilers please", "don't spoil the ending", "I prefer bigger text" and "I don't want suggestions" already draw a **note** card. The builder must decide which card wins.

### 8. Files, overlapping bugs, size

**My lean on the design:** let the screen match the words and save with its own setters. The back end only records the reply in the chat. That keeps one list, not one in each language.

**New:** the list and matcher (in `src/features/settings/`), the card and its memory, a small relay for current values, and tests.

**Changed:**
- `src/features/ask/flow/`: `useBonsaiAskOrchestration.ts`, `applyBackgroundStatus.ts`, `localOnlyAskCommands.ts`
- `src/features/answer/reply-actions/buildReplyActionsElement.tsx`, possibly `transcript/MainTabChatTranscript.tsx`
- `src/features/settings/usePluginSettings.ts`, `src/types/backgroundAsk.ts`, styles
- `be/ask/background_ask_rpc.py`, `background_request_state.py`, `main.py`, `be/chats/plugin_worded_turns.py`
- `docs/focus-graph.md`, the guide, the test pages, the roadmap

Three of these already have a size ceiling (the Ask hook, `main.py`, `src/index.tsx`; `scripts/growth_limits.json`). New code should go in new files.

**Open bugs that touch the same places** (by subject; I did not trace each cause):

| Bug (`docs/roadmap.md` line) | Overlap |
|---|---|
| Asked how to change the language or where the microphone is (225) | Step one could fix it with a "take me there" card |
| Buttons that fill the question box write over typed words (205) | The send and box code |
| Of two crash questions, only one is kept (207) | The send code |
| "What else can I try?" loses that exchange (76) | Probably the chat and send code |
| A second fast press after the round arrow or "Tell me more" (210) | The buttons under the answer |
| An answer finishing while you are on another tab loses your place (84) | The chat and where the highlight goes |
| "Use the game notes" lands on the section line (212) | The same "take me there" jump |
| Kids lock and the model switches (263); Kids lock only tried with a stand-in (230) | The lock rules |

"Where is the key?" answered about the plugin (222) is nearby, but step one will not fix it.

**Size:** large. Roughly 500 to 800 lines of plugin code, plus about as many of tests. It needs a drawing first. It splits into three pieces: the list and matching; the card, Undo and highlight moves; the wiring into Ask, the chat and reopening. I found no new fault on the way that needs its own roadmap entry.

### 9. Questions only you can answer

1. **Where does the highlight start on the card?** My lean: on "No". The "remember" card does the opposite.
2. **A card instead of the AI's answer, or as well?** My lean: instead, for exact sentences only, with an "Ask the AI instead" button. A wrong guess then costs one press.
3. **Under the Kids lock, may the card uncover spoilers?** The Settings tab allows it today. My lean: the card only takes you there.
4. **What should a reopened chat show, and how long does Undo last?** My lean: Undo stays while it is the newest reply, until a restart. The saved line then says what was changed or left alone.
5. **Should "where is..." and "how do I change..." get a "take me there" card in step one?** My lean: yes. It uses the same list and helps an open bug.
6. **Which settings go in first?** My lean: Text size, Suggestion chips, both spoiler settings, Auto / Quick, Answer as a character, Picture quality, Answer language. English wording only. Everything else is take me there, or nothing.
