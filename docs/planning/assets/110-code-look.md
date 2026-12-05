# Plan 110: what the code looks like today (the read of 2026-12-05)

For helpers and for the chat that runs [plan 110](../110-four-features-and-a-deck-check-wave.md). Five read-only
helpers read the code at tip `cb88ba1ea`; this page is their findings, kept so nobody has to work them out again.
**Every line number here is a pointer, not a promise: re-find it in your own copy before you build on it.** Paths are
from the repo root; `src/…` paths are under `src/features/` unless they start with `src/`.

## 0. Corrections (found by the four plan writers the same day; these win over the text below)

- **Reply limits.** Strategy has the longest reply limit (1,600), not Expert (1,200).
- **The small "last resort" model.** The code only puts it at the low-priority end of the list of models to try; it
  is not a special case.
- **A repeated question is answered from memory** (plan 108b found the answer cache). A Deck test that compares
  models uses a new chat and new wording for each.
- **Candidates for the small model.** The small Llama and Gemma 3 models are hidden on default installs by the
  open-source rule, so they cannot be candidates. The three chosen are in 110b, § 5 (3.7 GB together).
- **Auto does need a screen change beyond the menu.** Strategy's choice buttons and checklist look at the menu's
  mode, not the answer's own; under Auto they would vanish (lane AK).
- **The mode menu has no per-row hints.** The grey hint sits in the empty question box.
- **Auto's model swap** happens at the memory check, a moment after the mode is picked, because that is where the
  list of models to try is known. Still before anything loads.
- **The Show details record copies named fields one by one** (`answer/transparency_service.py` L912-971), so a new
  feature needs its one line there. A saved chat turn keeps only six fields (L372-392), so anything shown on an old
  answer must be read from a chip.
- **The key cannot live in `settings.json`:** the whole settings file is sent to the screen on every load. It gets
  a file of its own in the settings folder (helper rule 4).
- **The 15-minute store** goes in the plugin's runtime folder, which Clear all data wipes on every system; the other
  cache folder is wiped on Linux only.
- **No "connection report" exists** (the Connection doctor is not built).
- **The test list named below for seam contracts** is no longer kept in the repo; `tests/test_seam_contracts.py`
  pins no settings or permission function today. Re-check before relying on either statement.
- **The plugin has no switch for any notice today,** and an open panel does not notice a new screenshot. Both are
  new work in 110d.
- **The memory bar today** is a share of a fixed 16 GB; in the plugin's own unit the Deck's total reads 14.5 GB.

## 1. Web permission

**Permissions today.**
- Five keys in `py_modules/backend/core/capabilities.py` L70-79: `filesystem_write`, `media_library_access`,
  `steam_logs_read`, `microphone_access`, `internet_downloads`. The block is saved generically
  (`settings_service.py` L497). Old files with no block get all on except mic and downloads (L115-122). L75 says live
  search must be its own switch. Do not reuse the retired name `steam_web_api` (load strips it).
- Screen side: type `bonsaiSettingsSchema.ts` L82-90, defaults all off L300-306, normalizer
  `bonsaiSettingsNormalizers.ts` L365-375. The tab draws four rows (screenshots and logs share one):
  `PermissionsTab.tsx` ROWS L67-90, shared row L216-233.
- **A new permission key touches about 23 files:** nine production files (`capabilities.py`,
  `bonsaiSettingsSchema.ts`, `bonsaiSettingsNormalizers.ts`, `useKidsLock.ts` L33-40, `permissionDeepLink.ts` L32-63
  (four tables), `permissionJumpRegistry.ts` L55-65, `navFocusRegistry.ts` L87-94, `PermissionsTab.tsx`,
  `search-tab/bonsaiSettingsIndex.ts` L74-77); two contract files (`tests/contracts/settings-defaults.json` L8-15,
  `settings-hostile-inputs.json` L211-220); `tests/test_capabilities.py` (hardcodes the two off-by-default
  exceptions); about ten screen tests that hold whole five-key objects (PermissionsTab ×3, permissionDeepLink,
  useKidsLock, SettingsDeveloperLeftoverRing, SearchTab.bonsaiJump, usePluginSettings.readBack, steamWordsScaled,
  settingsContracts); and the generated `packages/bonsai-mcp/knowledge/architecture/test-inventory.json`
  (`npm run mcp:validate`).
- AGENTS.md "Settings" (L109): one ordinary true/false setting measured about 18 files and 30 edits. The hook names
  each setting once in `SETTINGS_FIELD_BACKEND_KEY` (will not compile with one missing); a read-back test saves and
  reloads every setting; two shared contract files are checked from both languages and Python wins.

**Kids lock.** `steamParental.ts` watches Steam's flag; `useKidsLock.ts` treats "unknown" as unlocked unless it
already saw locked; `src/index.tsx` L376-379 builds the lock-gated capabilities; pushed to the back end by
`set_kids_lock_state` (`main.py` L1036, memory only, reset at L354). `capability_enabled` (`capabilities.py` L142)
returns False first for every key, so a new key is denied automatically. **Gap:** at lock time only downloads are
stopped (`main.py` L1042); a web search in flight needs the same stop. On screen: banner `PermissionsTab.tsx` L92-94
and L195-205, each switch off, disabled and guarded (L221-243).

**Confirm box.** No permission row asks when switched on today; the tab saves at once (L242-245). Steam's own
ConfirmModal is not used any more. The shared box is `src/shared/TwoButtonConfirmModal.tsx`, opened with
`showModal`, Cancel on the right with the ring on it. **Pattern to copy:** `downloads/downloadNotice.tsx`:
`confirmDownload` L309-390 ("Turn on internet downloads?"), `saveDownloadsPermission` L221-247 (saves, patches the
session snapshot, reverts with a toast on failure); the Kids lock gives a toast and no box. Toggle-row model:
`ai-connection/useThinkingNoticeGate.tsx`. **Wiring gap:** the Permissions tab gets no modal hooks today;
`downloadNotice` uses a bridge set at `src/index.tsx` L381-389.

**The path of a question (back end).** Entry `start_background_game_ai` (`main.py` L1659), then
`run_game_ai_request` (`py_modules/backend/ask/game_ai_request.py` L203). Order inside: Proton logs L414; your notes
L495; knowledge search L512-639 (its status line at L599); "building_context" status L645; `stack_context_blocks`
L657 (`knowledge/knowledge_base_chips.py` L587, a 100 KiB cap, logs first); `notes_for_the_ai` L707; `ask_ollama`
L856 with the text passed as `proton_log_attachment`.
- **Where a web step fits:** between L639 and L645.
- **Gotcha:** when notes are held back, `kb_notes_turn_flags.py` L156 re-stacks the blocks without them. A web block
  is dropped there unless it is carried too.
- `tests/test_seam_contracts.py` pins the shape of `stack_context_blocks` (and many other back-end signatures).

**Show details.** The snapshot is built at `game_ai_request.py` L1064-1097 (spreads extra dicts in).
`transparency_service.py` `build_context_chips_manifest` (L539) makes the chips: id, label, short label, and a body
with title, paths, bullets and attribution (source, license, url, cards, captured). Short labels:
`chip_short_labels.py`. Chip ids are free strings. Drawn by `answer/details/ChipExpandedBody.tsx` L103-160; types in
`src/types/inputTransparency.ts`. Saved turns keep their chips. The model chip reads "Routed <model> · Tier N"
(`transparency_service.py` L813-840); the mode is stored (L955) but no chip names it.

**Status lines while asking.** `answer/bonsai_stream_tags.py` L95-107: starting, proton_logs, tdp_read,
screenshot_prep, searching_kb ("Searching knowledge base…", L839), building_context, connecting_model,
loading_model, model_retry, generating, summing_up. An unknown phase shows "Working…". Route:
`_publish_thinking_phase_key` (`main.py` L621) → `_merge_partial_into_background_status` →
`get_background_game_ai_status` (L1912); the screen polls about every 150 ms
(`ask/useBonsaiAskOrchestration.ts` L565-569).

**Network calls that exist, and their guards.** There is **no shared safe-fetch helper and no allowlist module.**
Parts: `core/tls_ca_fallback.py` `urlopen_with_ca_fallback` L78 (certificate retry only);
`core/open_unless_cancelled.py` and `core/abort_blocked_read.py` (cancel; a cap of four opens left waiting);
`ollama/ollama_reply_limits.py` (size caps, Ollama address only). Best model for a small guarded call:
`ollama_catalog_service.py` (one host, 5 s per call, 8 s total, 1 MiB cap, checks the final host after redirects
L193-195; no cancel). Others: the library download (`rag_corpus_download_service.py`, fixed addresses in
`knowledge_base_schema.py` L96-101, checksums, Cancel, redirects followed unchecked); the voice model download (pinned
commit, sha256, byte cap, Cancel); the Ollama program install (curl, https only, sha256, Cancel). The Steam ban
lookup is removed; only a scrub of its old key remains (`settings_service.py` L523-555). There is no `fetch()` in
`src/`.

**The running game.** The screen reads `Router.MainRunningApp` (`useBonsaiAskOrchestration.ts` L1172-1174) and sends
`appId` and `appName`; the back end reads them in `ask/ask_payload.py` L96-110. The title can be blank (a resolved
fallback at `game_ai_request.py` L476).

**Stop.** The screen calls `abort_background_game_ai` (`useBonsaiAskOrchestration.ts` L948, L979; `main.py` L1937).
It sets a `threading.Event` (`_abort_current_ollama_chat`) and cancels the task, which only helps at await points;
the flag stays raised until the next call clears it (`main.py` L1559). **Model to copy:** `ask/picture_guess.py`
L270-331 returns "stopped" and the caller skips the answer (L856).

**Clear all data.** `main.py` L889-985 and `plugin_data_reset.py` L62-140 wipe the settings folder, the runtime
folder, logs, `~/.bonsai/cache` (skipped on Windows), the knowledge folder and chats. A web cache inside one of
those needs no new code.

**Policy and earlier calls.** The decisions file has no call on Web permission. Discovery:
[web-permission-discovery.md](../web-permission-discovery.md) (locked 2026-07-30: opt-in, Kids lock forces off, a
confirm box at switch-on, sources in Show details, a domain list, a freshness mark, search by itself when a question
looks current). `packages/bonsai-mcp/knowledge/policies/permissions-safety.md` demands explicit capability-scoped
consent before any web call, default deny, no run, queue or retry after a denial or a revoke, and an immediate
revoke. AGENTS.md L57 says "Nothing goes to a paid cloud service": this plan's Web search changes that sentence, and
the README's matching words, for people who switch it on. **Precedent for a stored key:** the plugin once kept the
maintainer's Steam Web API key in its settings; that feature and its key were removed completely in plan 86 (the
decisions file, lines 1963 and 2378-2387).

**Search services, read on the web 2026-12-05 (check each again before building):**
- **Ollama's web search:** `POST https://ollama.com/api/web_search`, the key as a Bearer header, body `query` and
  optional `max_results` (default 5, at most 10). Answers `results`: a list of `title`, `url`, `content` (a snippet).
  Needs a free Ollama account; limits are not published.
- **Tavily:** 1,000 free searches a month, no card needed, a key.
- **Brave:** its free plan ended in February 2026; a card is needed (about 1,000 searches of monthly credit).
- **SearXNG on your own PC:** free software, no account and no key; JSON answers must be switched on in its settings
  file (`search: formats: [html, json]`), else it answers 403.
- **Steam's own news feed** needs no key: `GET https://api.steampowered.com/ISteamNews/GetNewsForApp/v2/?appid=<id>&count=3&maxlength=300`
  answered 200 in 0.2 s with 2.5 KB from this PC (titles, dates, addresses and short text of the last posts).

## 2. Auto mode

**Modes today.** List `ask/bar/askMode.ts` L23-30 (`speed`, `strategy`, `expert`), colours L34-70, hints
`askModeHints.ts` L20-24. The chip is a button in `MainTabUnifiedAskBar.tsx` L691-739; its menu
`MainTabAskModeMenuPopover.tsx` L175-247 loops over the list. Saved as `ask_mode` (`usePluginSettings.ts` L149,
`bonsaiSettingsNormalizers.ts` L319-329, default `speed` at `bonsaiSettingsSchema.ts` L297; back end
`settings_service.py` L163). Sent in `useBonsaiAskOrchestration.ts` L1157, L1256; read in `ask_payload.py` L114-122
(valid set L36). The back end uses the mode for the prompt (`ollama_prompts.py`, `reply_style_blocks.py` L157), the
reply length cap (`ollama_ask_budgets.py` L25-29: 800, 1200, 1600), notes search (`knowledge_base_service.py`
L541-568, `game_ai_request.py` L533) and spoiler scoring (`spoiler_risk_service.py` L195-207). **It never picks the
model.** Thinking effort is a separate setting.

**A fourth mode value.** All three names together appear in 42 files (9 back end, 1 script, 6 screen, 26 Python
tests). Real edits are about six or seven source files (`askMode.ts`, `askModeHints.ts`, `ask_payload.py` L36,
`ollama_ask_budgets.py`, `ollama_routing.py` L247, plus prompt and notes code that silently falls back to Speed).
Pinning tests: `test_ollama_ask_budgets.py` L50-81, the settings tests, `MainTabAskModeMenuPopover.test.tsx`.
**If Auto is turned into one of the three before it reaches the prompt code, no new prompt is needed.**

**The low-memory warning.** Back end, `ollama/ollama_memory_guard.py`, called at `ollama_ask_service.py` L330 for
the first model in the try list only. Reads free memory from `/proc/meminfo` (L114); needs the larger of the loaded
size seen earlier and the installed size × 1.42 (L74, L209-214); warns when free minus need is under 2,000 MB (L66,
L216). Never warns when the AI is on a PC, the model is already loaded, or anything cannot be read. Words
(L219-231): "Not enough free memory to start the AI. The Deck has about X MB free and the AI needs about Y MB, so
loading it would leave only about Z MB (bonsAI keeps at least 2,000 MB back). To make room, close the game, pick a
smaller model on the Ollama tab, or use the AI on a PC. Asking anyway may freeze the Deck." One button, "Ask anyway"
("Asking…" while pending), at the foot of the bubble: `answer/…/ChatTranscriptHintRows.tsx` L178-278, placed from
`buildAnswerBubbleElement.tsx` L490. The press: `MainTabChatTranscript.tsx` L1699 → `lowMemoryNotice.ts` L61-76 →
`arm_ollama_ask_anyway` (`main.py` L1227), a 60-second one-shot, then the same question is sent again. The screen
spots the warning by its opening words only (`lowMemoryNotice.ts` L22). **A second button is new D-pad work:** the
foot allows one button per kind with one stored handler and one D-pad node ("answer-row-button"); Right goes to Copy
today; the refusal at `ollama_memory_guard.py` L271 is plain text and would have to carry a field.

**Model choice.** `ollama/ollama_routing.py`: `resolve_routing_order` L388-413 (the saved order, or one built from
the starter list plus what is installed, L376); `_text_safe_chain` L237 drops the mode on purpose; all modes use
gemma4:e2b-it-qat, qwen2.5vl:3b, qwen2.5:3b, gemma4:e2b, gemma4:latest (L70-80). Heavy models are dropped (L408)
unless `model_allow_high_vram_fallbacks` is on; "heavy" is a fixed name list (L83-132) or 15 GB or more (L291).
**The Ask never passes model sizes** (`ollama_ask_extras.py` L98), so only names work at Ask time; sizes come from
Ollama's own report (`ollama_health_probe.py` L67-119). A pin exists for reply-chip follow-ups only
(`game_ai_request.py` L401, `ollama_ask_extras.py` L99). A newly pulled model lands at the bottom of a saved order
(`ollama_routing.py` L416).

**Models.** Starter: gemma4:e2b-it-qat (`ollama_routing.py` L140), a 4.3 GB download (`downloadSizes.ts` L31),
about 5.9 GB once loaded, reports 4.6 billion parameters. Catalog: `models/…/pullModelCatalog.ts` and
`pullModelCatalogAdded.ts` (`sizeGb` is the download size). One-press download: `pull_ollama_models`
(`ollama_local_setup_rpc.py` L365, `_start_custom_ollama_pull` L247); needs the AI-on-Deck switch and downloads
allowed; one download at a time; licence-limited models need a confirm (`usePullModelSubmitSelected.tsx`). Precedent
for a button after a notice: `KnowledgeBaseSection.tsx` L607-640. **Small candidates (download GB, licence, the
catalog's rating):** qwen3:1.7b (1.4, Apache, 5); llama3.2:1b (1.3, open-weight, 5); llama3.2:3b (2.0, open-weight,
5); qwen3.5:0.8b (1.3, Apache, reads pictures, unrated); qwen3-vl:2b (1.9, Apache, pictures, unrated); qwen2.5:1.5b
(1.0, Apache, 3; named by the timeout message for Speed, `ollama_stream_failures.py` L79, and on the last-resort
list, `ollama_routing.py` L149); gemma3:1b (0.8, open-weight, 4); qwen2.5:3b (1.9, open-weight, already third in the
default list).

**Keep-alive, unload, warm-up (plan 108b).** One-minute rule `ollama_keep_alive_rule.py` L42, L75. Unload on game
start `ollama_game_unload.py` L238 (`on_game_session`), `_let_go_when_quiet` L198, `let_go_after_ask_anyway` L265,
`free_memory_now` L277, `memory_in_use` L302; screen side `ai-connection/gameSessionWatch.ts`, wired at `main.py`
L1233. Warm-up `ollama_preload_service.py` L134 (only models of 3 billion parameters or fewer, L37) and L213.

**Known at Ask time.** The game: yes (id and name sent; Steam start and stop notices arrive by themselves). Free
memory: back end only, and only with the AI on the Deck. Battery or plugged in: **no read anywhere.** The PC's AI:
the setting `ollama_local_on_deck` and the saved address (`useOllamaConnectionState.ts` L68); reachability is
checked only by the manual test (`ollamaConnectionProbe.ts` L44).

**Wrong-answer signals.** "Helpful" and "Not really" with reason chips are saved to a file **nothing reads**
(`useReplyFeedbackChips.ts` L160-222, `feedback_service.py`). Retry re-asks the same text and records nothing
(`useBonsaiAskOrchestration.ts` L1450). No repeat-question detection and no answer cache was found.

**Cheap on what exists:** choosing the mode from the question's words (the notes search and prompt code read them
already); a screen-side Auto that becomes Speed, Strategy or Expert before sending; pinning one model; a one-press
download; a "why" line in Show details; re-asking with a bigger model on Retry. **Needs new plumbing:** a
memory-aware model order; a second button in the warning; battery; a standing PC-reachable check; learning from
feedback; "answer later" and "draft then polish" (no queue).

**Board 7's sketches** (`docs/demos/mockup-board-7/src/73-before-after.js`, cards registered L430-437):
`idea-lighter` L376 (the warning in full with "Ask anyway" and a new "Use a lighter model" button, and "Switches to
Speed and answers with a smaller model."); `idea-split` L336-371 (the four-part bar, below).

**D145, plan 108b's calls:** b1 always let the Deck's AI go when a game starts; b2 keep the one-minute rule; b3
after "Ask anyway" let the AI go when the answer ends; b4 let go everything in the Deck's own Ollama, nothing on a
PC; b5 the plainer help line; b6 the button drawn as a memory bar under the slider; b7 skip the God of War test.

## 3. The memory bar

- **Drawn by** `ai-connection/OllamaMemoryBar.tsx` (header L1-35, words L79-94, component L105-137), inside the
  "Keep models loaded" row, only while "Run AI on this Deck" is on; mounted at `OllamaTab.tsx` L368; focus in
  `useOllamaTabFocus.ts` L94, L147-178. State and words in `useOllamaMemoryBar.ts` L42-52: "AI in memory: 5.9 GB",
  "Nothing loaded", "Freeing memory…", "Freed 5.9 GB · next answer about 8 s slower", "Nothing was loaded", "The AI
  is answering. It will be let go when it finishes." **The bar is the button:** A frees the AI (L117). It is a 4 pt
  rail filled `#77c4da` out of a fixed 16 GB (`useOllamaMemoryBar.ts` L27); a 6 pt gap plus a 33 pt button, 39 pt in
  all (`OllamaMemoryBar.tsx` L21-24).
- **Tests:** `OllamaMemoryBar.test.tsx`, `OllamaTab.memoryBarWalk.test.tsx`,
  `tests/test_ollama_free_memory_button.py`; the fake back end `src/test-harness/fakeDeckyRpc.ts` L35, L137.
- **Fed by** `get_ollama_memory_in_use` (`main.py` about L1247) → `memory_in_use`
  (`ollama_game_unload.py` L302-313), which reads only Ollama's list of loaded models (through
  `probe_ollama_health`, L118-133) and returns `reachable`, `loaded_bytes`, `waiting`. The screen asks when the
  panel opens, then every 10 s, every 3 s while a let-go waits, never while hidden (`useOllamaMemoryBar.ts` L38-39,
  L166-185). Free memory (`MemAvailable`) is read elsewhere: `read_available_mb`, `ollama_memory_guard.py` L114.
- **Room.** The column is 300 points wide. The room at the tab's end was raised from 120 to 172 points for the bar
  (it was 130 against 139 needed). A taller bar needs it raised again. The two evidence files plan 108b names
  (`plan108b-P108B-M-TAB.json`, `-own.json`) are in the workshop repo, not this one.
- **The game's memory.** The plugin is **not root** (`plugin.json` `"flags": []`). No code keeps the game's process
  id and no helper maps an AppID to processes. Code that already walks processes: `ollama_stop_service.py` L376-400
  (walks `/proc` for same-user Ollama workers) and L464 (`/proc/<pid>/stat`); `ollama_server_restart.py` L189;
  `media/screenshot_media.py` L660-720 (`pgrep`, `/proc/<pid>/environ`); `voice_audio_capture_service.py` L55. The
  game's AppID reaches the back end through `note_ollama_game_session(app_id, running, any_game_running)`
  (`gameSessionWatch.ts` L53).
- **Permission.** "Read game & screenshot context" (`PermissionsTab.tsx` L219), stored as `steam_logs_read` and
  `media_library_access`; the screen calls the row `game_context_read` (`permissionDeepLink.ts` L59). The memory bar
  and the game-start notice use no switch today.
- **The security reviewer will ask:** is a permission check explicit and run before the read; do process names or
  command lines (which can hold personal data) reach logs, the screen or the AI's prompt; is any screen input checked
  before it reaches a `/proc` path or a shell; do errors leak internals.
- **Board 7's sketch:** head line "Memory in use: 12.0 GB of 14.8 GB"; an 8 pt rail of four parts; a key of four
  rows: bonsAI's AI 5.9 GB `#77c4da`; the game (Deep Rock Galactic: Survivor) 3.3 GB `#f0a35e`; Steam and the Deck
  2.8 GB `#5c6573`; Free 2.8 GB, green stripes `rgba(134,239,172,…)`, with "bonsAI keeps at least 2 GB of this back".
- **Colours to reuse** (`docs/design-tokens.md`): `#9ce7ff` for the number and active controls; neutrals `#e8eef5`,
  `#cdd9e6`, `#8fa8c4`, `#6b7c90`; warning `#f2cf84`; the bar's own fill `#77c4da`, rail `rgba(255,255,255,0.14)`,
  freed green `#86efac`. `#4ade80` is the Speed accent and `#f87171` the Expert accent: do not use either for "the
  game".

## 4. A notice after a Steam screenshot

- **How plan 108f notices a screenshot today:** it does not listen; it looks when the panel opens. Back end
  `list_recent_screenshots` (`media/media_desktop_rpc.py` L48-83, through `main.py` L1260), which checks the
  permission first (L52) and reads Steam's userdata folders (`resolve_recent_screenshot_paths`,
  `screenshot_media.py` L125). Screen side: `media/freshScreenshot.ts` (`refreshFreshScreenshot` L99, asks for the
  newest one, at most every 5 s L52, "fresh" is two minutes L50 by file time L76) and `useFreshScreenshotOffer.ts`
  (refresh on mount L94-103, `attachOffer` L122-134). The chip: `preset-carousel/FreshScreenshotChip.tsx` L190-225,
  mounted at `MainTabPresetRow.tsx` L224, words "Attach the screenshot you just took" (L66).
- **Steam's "screenshot taken" signal has never been seen to arrive.** Steam's page has three screenshot functions
  (a last-screenshot read, a local path read, a "screenshot taken" signal); with no real screenshot nothing arrived.
  The rig's GUIDE then RB saved nothing (plan 70 twice, plan 108f once; `docs/mcp-setup.md` L107), and a lone Steam
  button press once needed a cable replug (L81).
- **bonsAI's own "Close menu & take screenshot" does not go through Steam:** `take_steam_screenshot`
  (`useScreenshotBrowser.ts` L158-215) → `take_steam_game_screenshot` (`screenshot_media.py` L418) → a gamescope
  capture written into Steam's folder (`media_desktop_rpc.py` L238-277). It would not fire Steam's signal, but a
  folder watch would see its file.
- **Notices today.** The reply-ready notice: `showPhaseToast({… onClick: openBonsaiReplyFromToast})`
  (`answer/notices/bonsaiReplyReadyToast.ts` L60-70), a wrapper of `toaster.toast` from `@decky/api`
  (`bonsaiPhaseToast.ts` L22-27). A tap runs `Navigation.OpenQuickAccessMenu(QuickAccessTab.Decky)` and sets a flag
  so the Main tab takes focus (`bonsaiReplySurface.ts` L53-67).
- **Code that runs while the panel is closed:** `src/index.tsx` L1223 calls `startGameSessionWatch()` inside
  `definePlugin`, so it runs at plugin load and returns a stop function (`gameSessionWatch.ts` L36-83). A screenshot
  watch follows this pattern.
- **One setting costs** 11 files for a plain one ("How much to hide", `d3d211fd6`) and 18 with a Developer-tab
  switch ("Open sections as you walk", `4621169fe`).
- **Gates.** `src/index.tsx` L376-380 builds the gated capabilities (everything denied under the Kids lock,
  `useKidsLock.ts` L43-48); `MainTab.tsx` L398-400 passes `allowed: mediaLibraryEnabled`; with it false,
  `refreshFreshScreenshot` makes no call and clears the offer (`freshScreenshot.ts` L106-112); the back end checks too
  (`media_desktop_rpc.py` L52; the lock is mirrored at `capabilities.py` L86-93). The notice must obey the same gates.
- **Board 7's drawing:** `docs/demos/mockup-board-7/src/78-share.js`, `b7t6NoticeCard` (L570 on, registered L642),
  styles `68-share.css` L144. The whole Deck screen with a game and two notices: Steam's ("Screenshot taken") and
  bonsAI's (the logo, "bonsAI", "Ask bonsAI about this screenshot"). "Show me" plays a flash, Steam's notice at
  0.7 s, bonsAI's at 1.7 s, both gone at 7 s.

## 5. The owed Deck checks the rig can run alone

Grouped by the state they need. The full rows are in the testing files named; "T107" is `docs/testing-plan-107.md`,
"T109" `docs/testing-plan-109.md`, "T" `docs/testing.md`, "M" `docs/testing-manual.md`.

1. **No game, a long download running** (a big pull, or `scripts/deck/deck_netblock.py` to slow it):
   P107-M3-BAR-CANCEL-01 (T107:18); P107-X2-CANCEL-ROUTES-01 (T107:20) and the second half of P107-X1 (T107:19);
   P107-FW-LATE-WATCHERS-01, the help strip (T107:15); P109-X1-DEAD-STYLE-01 (T109:27); P107-R1-REINSTALL-01
   (T107:17, the voice build image removed first). Earlier tries failed because a pull lasts about 34 s.
2. **No game, chats, the Deck's own screen:** P107-A4-CHAT-UNREADABLE-01 (T107:9); P107-FL-STOPPED-DOWN-01 (T107:14,
   T109:58); CANCEL1118-CHATS, the true double press on + (two scripted clicks); CANCEL1118-NOTES (T:216).
3. **No game, the AI held or slow:** P107-A3-STOP-STALL-01 (T107:8, pause the AI's process mid-answer);
   P108C-OLD-CHAT second half (M:577).
4. **No game, tab walks:** P108A-GLIDE-04; P109-G2-SEARCH-FADE-01 (T109:44, teach the look probe about sideways rows
   first); P109-D-FREEPLAY-01 (T109:66).
5. **The AI on this PC:** P107-M2-AI-MODELS-01 (T107:21); P109-PC1-PC-DOWN-WALK-01 (T109:37, needs a saved PC, back
   up the settings first); P109-R-README-CLIPS-01 (T109:64, the README refilm at 60 to 90 frames a second).
6. **A game running:** P107-A1-ASKING-01 (T107:7); P107-L1-ASK-ANYWAY-LOOK-01 (T107:22); STRAT-SPOIL-NAME-01 (M:590,
   Doom 64: Retribution); P108B-GAME-START-PC.
7. **No game, near the end:** P104-WALKS-RESAVE-01 (T:251, with the kept test chat, then the clean-up T109:65);
   P104-HONEST-03, the "vortigant" half.
8. **A data wipe, last:** P107-N1-SHORT-BOX-01 and P103-STARTER-BOX-01 (T107:23); P107-SLOW-ANSWER-LINE-01
   (T107:29); P105-FIRST-RUN-STEPS-01 (T:257).

**Left on the Deck by plan 109:** Ollama 0.40.19; the test chat "Say hello in one short sentence for plan 109 block
A1" (kept on purpose for the walk re-saves); the browser key `bonsai:pc-ip`; an empty chat file (9 files, not 8);
library 2026.11.10; build `063dbbe27`; backups `~/p109w-*` and `~/p109-*` (about 1.5 GB). The mode chip's state is
written two ways (Strategy and Speed): read it on the Deck. Whether the parental lock is off was never established.

**Open bugs a helper can take with no call from the maintainer:** the captured "ResizeObserver loop" entry on the
Developer tab; "Plugin data cleared" never shows after Clear all data; the first Down during an answer (a look only,
no steady way to make it happen).
