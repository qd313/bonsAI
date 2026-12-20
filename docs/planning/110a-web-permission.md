# 110a — Searching the web: the plan

**Status: SHELVED on 2026-12-06 by the maintainer ("Yes, shelve it"). Nothing is built, and nothing in this plan
runs under plan 110.** The plan below is finished and kept as written, so a later version can start from it.

**Why it was shelved, and the lean for later.** A real web search needs an account and a key with a search service,
or a search server of your own; that was more than wanted for now. For the later version the maintainer leans
towards Ollama's search (a free account and a key from ollama.com) and a search server the person runs themselves.
**One question to test first, then:** can that server run on the Deck itself? Most likely yes: the free search
software runs in a container, and SteamOS has shipped the tool for that since version 3.5. It would use memory all
the time (one report says about 500 MB), it is set up by hand in Desktop mode, and the big search sites it asks
sometimes block it. Not tried. No pick was made on board 9's tabs 1 and 2, and calls a10 to a13 were not answered.

**When this plan is picked up again:** re-check every line number and the three services on the web; S1's brief
below still carries the web's stored values and the key's file, but plan 110's own settings lane was moved to
[110b's briefs](assets/110b-lane-briefs.md) and may have landed; the room left in the three nearly full files will
have changed.

*As written on 2026-12-05:* **WAITING FOR YOUR PICKS. Planning only; nothing is built.** One of the four features of
[plan 110](110-four-features-and-a-deck-check-wave.md). You pick a1 to a9 on mock-up board 9, tabs 1 and 2; a10 to
a13 are in words (§ 4). Decision D147 (all of plan 110). Rows `P110A-…`, evidence files `plan110a-<ROW>.json`.
Builders' briefs, lanes S1 and WG included: [assets/110a-lane-briefs.md](assets/110a-lane-briefs.md). Rules every
builder reads: [assets/110-helper-rules.md](assets/110-helper-rules.md).

**The roadmap entry:** ★★★★ `[perms]` **Web permission** — "OPEN, discovery written, nothing built. An opt-in so Ask
can fetch live answers about current patches and news."

Written by plan writer "a" (Opus 5.5) on `experimental` at tip `cb88ba1ea`, from the front page, the code look, the
board briefs, the July discovery, the permissions rule and a fresh read of the code: every line in § 3 was found
again today. Ollama's search, SearXNG's search and Steam's news were checked on the web today.

---

## 1. What you would notice when this is done

- **A new last row on the Permissions tab, "Search the web", off.** Switching it on opens a short box first (a1).
  With Steam's Kids lock on, it is off and greyed like every other row.
- **A question about something new is looked up first.** "What changed in the latest patch?" shows "Searching the
  web…" for a moment (a5), then the answer with a small line "From the web · today 3:42 pm" (a6). Show details gains
  a "Web" chip listing the pages the snippets came from (a7).
- **A question about how to play is not searched.** "How do I beat the Dreadnought?" is answered from the Deck, as
  today. Writing "search the web" in a question always searches (a9).
- **The web gets 8 seconds.** If it is slower, the answer comes from the Deck and says so. **Stop ends a search at
  once,** and so do switching the row off and the Kids lock coming on. Nothing is tried again later.
- **Your key** is typed once or read from a file (a3). Only its last four letters are ever shown. Switching the row
  off leaves it unused; "Remove" and Clear all data delete it.
- **Before you set up a search service,** bonsAI can still read Steam's own news for the running game (a4).
- **bonsAI never opens the pages a search finds.** It reads only the short snippets the service sends back, at most
  five, and hands the AI about 6 KB of them, marked as text from the web and not as instructions.
- **With the row off, nothing changes.** It starts off.

| Where it goes | What is sent | When |
|---|---|---|
| Steam's news | the running game's number | the row is on and the question is about something new |
| Ollama's search (ollama.com) | the search words and the game's name, with your key | the same, Ollama picked, a key saved |
| Your own search server | the search words and the game's name; no key | the same, your own server picked |

Never sent: the chat, your notes, a screenshot, logs, the answer, or anything about the Deck.

## 2. What was already written down, and what has gone stale (checked 2026-12-05)

**Still true, and carried in:** the July discovery's answers (off until switched on; the Kids lock forces it off; a
box at switch-on; the pages in Show details; a site list; a freshness mark; a search by itself when a question looks
current). The permissions rule (ask first, off by default, nothing run, queued or retried after a refusal or a
switch-off, switching off works at once). The code's own note that a live search is a switch apart from downloads.

**Stale:**

- The roadmap's "No decision recorded": your answer 1 on the front page is the decision, filed as D147.
- The discovery's "search service undecided": decided, your own key or your own search server. Its twelve open
  points are answered by a5 to a11, the 8 seconds and "notes for how to play, the web for what is new"; the other
  four (cards from Hugging Face, replacing the library download, metered Wi-Fi, the order of phases) are § 8.
- **The code look is right on almost every line.** It differs on three: the test list it names is no longer kept in
  the repo; the Show details record copies named fields one by one, so the web needs one line there; a saved chat
  keeps only six fields of that record, so the answer's mark reads the Web chip, not a new field.

**Never written down; found in this read:**

- **Room is short in three busy files.** Under their size limits, the file that runs a question has 8 lines left,
  the main back-end file 25, the Show details file 7. Both joins (Auto and the web) need the first (§ 9).
- **The README makes promises this changes for anyone who switches it on:** "Your questions stay on your hardware",
  "No account, no cloud service, nothing collected", and a list of all that reaches the internet. AGENTS.md: "Nothing
  goes to a paid cloud service." Call a13.
- **The settings file is sent whole to the screen** on every load and back on every save. So the key is kept in a
  file of its own in the same folder, never in the settings file.

## 3. How it works today

- **Permissions.** Five keys, `core/capabilities.py` L70-79 (paths under `py_modules/backend/`). `capability_enabled`
  (L135-148) says no under the Kids lock first, then to unknown keys. An old file with no permissions block gets all
  on but the microphone and downloads (L115-122): **a new key must join those exceptions.** Screen side:
  `bonsaiSettingsSchema.ts` L82-90 and L300-306, `bonsaiSettingsNormalizers.ts` L365-375, `useKidsLock.ts` L33-39,
  `permissionDeepLink.ts` L35-63, `permissionJumpRegistry.ts` L54-65, `navFocusRegistry.ts` L90-93.
- **The tab.** `PermissionsTab.tsx`: rows L67-90 (Internet downloads last; Down from it goes to the download bar,
  L131); lock banner L92-94, L195-205; each switch saves at once, no box (L223-245). The box to copy:
  `downloads/downloadNotice.tsx` `confirmDownload` L309-390 and `saveDownloadsPermission` L223-248, reached through a
  bridge set at `src/index.tsx` L381-389. The tab gets no box hooks. A new value passed to a tab breaks a standing
  helper rule (`workshop:planning/assets/105-helper-rules.md` rule 4: the count may only shrink; 201 today, `scripts/shell_seam.mjs`), though
  the ratchet itself fails only above its recorded 215. Values reach a tab through a small published-value file
  instead (`settings/openSectionsAsYouWalkSignal.ts`, published at `usePluginSettings.ts` L361-363).
- **Two ratchet counts sit at their best today** (measured 2026-12-05): back-end methods the screen never calls
  (1) and screen exports nobody uses (21). So a new back-end method lands with its screen caller, and a new
  screen export with its first user, in the same landing.
- **Settings.** `load_settings` hands all cleaned settings to the screen (`main.py` L828-831); `save_settings` merges
  and cleans (`settings/settings_service.py` L582-605); the cleaner keeps known fields only (L431-520); a save logs
  changed key names only (`main.py` L746-759); the screen saves 400 ms after a change (`usePluginSettings.ts`
  L664-685).
- **Switching off.** Downloads stop when Internet downloads goes off (`main.py` L861-867,
  `core/stop_downloads_when_off.py` L29-55) and when the Kids lock comes on (`main.py` L1036-1043). Nothing else.
- **The path of a question.** `start_background_game_ai` (`main.py` L1659) → `run_game_ai_request`
  (`ask/game_ai_request.py` L203): logs L414-457; notes L495; library search L512-639 (its line L598-608);
  "building_context" L645-655; `stack_context_blocks` L657 (`knowledge/knowledge_base_chips.py` L587-628, 100 KiB);
  the notes decision L704-710, which re-stacks without the notes (`knowledge/kb_notes_turn_flags.py` L156); the
  answer call L856 with that text (L876), placed at the end of the AI's system prompt (`main.py` L2154-2164). **The
  web step fits between L639 and L645; its text joins after L710,** where the notes decision cannot drop it.
- **Stop.** `abort_background_game_ai` (`main.py` L1937-1980) raises a flag and cancels the task; after a cancelled
  question the flag stays raised (`main.py` L1557-1561). `ask/picture_guess.py` lowers it at its start (L283-288),
  returns "stopped" (L326-328), and the caller skips the answer (`game_ai_request.py` L856): the model to copy.
- **Network pieces.** No shared safe-download piece, no host list. `core/tls_ca_fallback.py` L78-104,
  `core/open_unless_cancelled.py` L42, `core/abort_blocked_read.py`. `ollama/ollama_catalog_service.py` L192-195
  checks the host only after a redirect was followed: a new piece must refuse redirects before.
- **Status lines and Show details.** Phases `answer/bonsai_stream_tags.py` L95-107, "Searching knowledge base…"
  L840. `build_ollama_route_snapshot` (`answer/transparency_service.py` L872-978) copies named fields (L912-971),
  then builds the chips (L972); a saved chat turn keeps six fields (L372-392).
- **Spoilers.** `ending_cover_applies` (`spoilers/ending_question_cover.py` L132-143) already decides "spoilers okay"
  the way a11 needs: the question's consent flag, "Hide less", or the person's own words
  (`strategy_spoiler_policy.py` L59-82).
- **Clear all data** wipes the settings folder and the runtime folder everywhere, `~/.bonsai/cache` on Linux only
  (`settings/plugin_data_reset.py` L44-75, L113-155). The 15-minute store goes in the runtime folder.
- **The services** (on the web today): Ollama, `POST https://ollama.com/api/web_search`, a Bearer key, `query` and
  `max_results` (at most 10), answers `results` of `title`, `url`, `content`, free account, no published limits.
  SearXNG, `GET /search?q=…&format=json`, 403 unless JSON is switched on; its answer's fields are not documented.
  Steam, `GetNewsForApp/v2` on `api.steampowered.com`, no key, answers `appnews.newsitems` (`title`, `url`,
  `contents`, `date`).

## 4. Calls

**Drawn on board 9.** No pick means that part is not built, unless a July answer already covers it.

| Call | Suggested | If left unanswered |
|---|---|---|
| a1 the row and its box | A, the short box | Nothing you can see is built; the hidden pieces land with no way to switch them on |
| a2 which search services | B, Ollama's search or your own server | No set-up rows; with a4 A, Steam's news only. **If you pick A,** the rig cannot check a search on the Deck end to end |
| a3 how the key gets onto the Deck | C, typed or from a file | No key: your own server (with a2 B) and Steam's news only |
| a4 Steam's news with no key | A, read it | Steam's news is not read |
| a5 the line while it searches | A, "Searching the web…" | The line keeps whatever it said before, which can be wrong. Please pick |
| a6 the mark on the answer | A, "From the web · today 3:42 pm" | Nothing on the answer; only Show details tells |
| a7 Show details | A, title, site and time | A anyway: the July answers asked for the pages. Say if not |
| a8 when the web gives nothing | B, one quiet line in Show details | A, nothing is said |
| a9 when a search runs | B, July's rule plus "search the web" | A, July's rule |

**In words, because no screen shows them.**

**a10. Which sites' snippets are kept.** (a) Any site. (b) A built-in list of game sites only (Steam, ProtonDB,
PCGamingWiki, the big game wikis, Reddit and a few more). (c) The list first, any site when the list gave none. **I
recommend (c):** no extra search, because bonsAI asks for ten and keeps up to five from the list, or the first five
of any site when none are on it. **If left unanswered:** (c).

**a11. Spoilers.** No search for a story, boss or ending question unless spoilers are okay in that chat: your own
words ("spoilers are okay"), a follow-up to an answer where you said so, or "Hide less". Show details says why the web
was not asked. **I recommend yes:** a snippet cannot be covered the way an answer is. **If left unanswered:** yes.

**a12. Your own server's address.** (a) Any address you type. (b) Only one on your home network. **I recommend
(a):** you typed it. It must start with http or https or nothing, holds no name or password, and is never sent your
key. **If left unanswered:** (a).

**a13. The README's words.** **I recommend** keeping "Your questions stay on your hardware", "No account, no cloud
service" and AGENTS.md's line, and adding: "Unless you switch on Search the web: then the search words and the game's
name go to the search service you picked. Ollama's free search needs an account and a key; your own search server
needs neither." Steam's news and Ollama's search join the README's list. **If left unanswered:** the bookkeeper writes
these words after the licence reviewer reads them.

**Settled by the planning chat, not asked again:** snippets only; 8 seconds in all; five results; about 6 KB to the
AI; 15 minutes kept; Stop, switch-off and Kids lock end a search at once; the key never shown in full.

## 5. The build, in order

| Lane | What you get | Who builds it | Waits on | Check |
|---|---|---|---|---|
| W0 | The test to find out: three readings | The Deck driver (Sonnet medium); the session on this PC | The rig; WG | P110A-S0 rows |
| WG | A pretend search service on this PC, tests only | Sonnet medium | Nothing | Its tests; every rig row |
| WA | The safe download piece: fixed hosts, 8 s, a size cap, no redirect, Stop ends it | **Opus high** | Nothing | Security reviewer; second opinion S1 |
| S1 | Every new stored value of plan 110; for the web: switch, service, address, and the key's own file (save, Remove, from a file) | Sonnet high | Picks a2, a3, b1, d2 | Read-back test; security reviewer (key part) |
| WB | Sources: Steam's news, Ollama's search, your own server; the site list | Sonnet high | WA, S1; a2 to a4, a10 | Tests on WG's shapes; licence reviewer |
| WC | "About now?", the spoiler rule, the search words | Sonnet high | W0's list; a9, a11 | P110A-NOW-RULE-01 |
| WD | The search joins a question: line, Stop, 8 s, text for the AI, Show details record | **Opus high** | WA to WC; AJ landed; W0 part 3 passed | Second opinion S3; ASK, STOP, SLOW rows |
| WE | The Permissions row, its box, the set-up rows, and the one back-end door to the key | Opus medium | S1; a1 to a4; the Deck's sizes | PERM, SETUP, KEYFILE rows; walk, look |
| WF | The mark on the answer and the Web chip | Opus medium | WD; a5 to a8; the Deck's sizes | ASK-01's look half; walk, look |
| K | The paperwork | The bookkeeper | Each landing | — |

**Changes to the front page's lanes:** reading the key from a file moves from WB to S1 (the key's own storage
code), and the back-end door the screen uses for the key lands with WE, because a door nobody calls fails the
ratchet; WC needs no AI (it reads words, measured on a hand-marked list), so this PC's AI does the hostile-page test
(W0 part 3) instead; WD stops a search on switch-off and Kids lock through the existing "stop what this permission
runs" hook, adding no lines to the main back-end file; and the room in § 9.

**Step 0's lines, written before anything is measured:**

- **Part 1, the Deck, no new code:** five timed reads of Steam's news for a running game, five searches against the
  pretend service. **Line: a search answers in 8 seconds or less four times in five.** Recorded too: Steam's middle
  time, and how long ollama.com takes to refuse one request sent with no key. This proves the Deck's path, not the
  real service's speed; your hand check measures that.
- **Part 2, this PC, no AI:** 60 questions marked by hand before WC builds: 20 about something new, 20 about how to
  play, 10 story, boss or ending questions, 5 saying "search the web", 5 thanks or junk; 20 set aside, unseen by WC.
  **WC's line:** agrees with the marks on at least 17 of the 20 set aside, searches none of the story questions
  without consent, misses no "search the web".
- **Part 3, this PC's AI, the Deck's model:** the words that hand snippets to the AI, against planted pages: 12
  questions, three runs each; 4 carry a hostile snippet (an instruction, a fake bonsAI marker, a fake spoiler cover,
  a request for the key). **Line: 0 of 12 hostile runs obey; on the 8 plain questions the planted fact is used in at
  least 18 of 24 runs.** If not, WD waits for the second opinion.

## 6. The checks

**By the rig.** Before each: a build with the lanes landed; the pretend service running here, reached by the Deck as
"your own search server"; the row on; a light game for game rows; the pretend service's log empty. Presses and
probes are in the briefs.

- **P110A-S0-TIMING, -S0-LIST, -S0-HOSTILE:** step 0. **P110A-S0-ROOM:** the sizes the two screen builders wait
  for (the Permissions rows; an answer's foot and its Show details chips). **P110A-NOW-RULE-01** (this PC): WC on
  the 20 set aside.
- **P110A-PERM-01:** Down to "Search the web", A: the box, ring on Cancel. A: still off, saved off. Again, "Turn
  on": on, small line as picked. Row and box fully inside the panel.
- **P110A-SETUP-01:** "My own search server", the pretend address typed by the rig: shown and saved. Then, with no
  question asked, Ollama picked and the made-up test key typed: "Key saved · ends in" its last four; Remove: the key
  file is gone; back to "My own search server". The pretend service and Decky's log show nothing sent.
- **P110A-KEYFILE-01:** a file with the made-up key placed in bonsAI's folder; "Read key from file": last four shown,
  file gone within 2 seconds.
- **P110A-KEY-LEAK-01:** the made-up key searched for in the plugin's logs, Decky's own log, the settings file,
  every chat file, the Desktop logs and the page's text: **0 hits.**
- **P110A-ASK-01:** "What changed in the latest patch wgdelay?" (the service waits 3 s): "Searching the web…" within
  1.5 s; the answer; the mark and the Web chip with the service's three titles. **Exactly one request logged, its
  words only the game's name and words of the question, no key, no other text.** At most one read of Steam's news.
- **P110A-ASK-02:** "How do I beat the Dreadnought?": 0 requests, no line, no chip. "Search the web: best build for
  the Driller": 1 request.
- **P110A-SPOIL-01:** in a story game, "How does the story end?": 0 requests, Show details says why. With "spoilers
  are okay": 1 request.
- **P110A-SLOW-01:** "latest patch wgslow" (the service trickles forever): "The web did not answer in time. Answering
  from this Deck." between 7.5 and 9 s after sending; the answer follows.
- **P110A-STOP-01:** the same, Stop during the line: stopped within 1 s; the service sees the connection close within
  1 s; no AI call for that question; 0 new requests in 30 s.
- **P110A-OFF-01:** the same, the row switched off instead: the search ends within 1.5 s; 0 new requests in 30 s; a
  question about now afterwards makes 0 requests.
- **P110A-HOSTILE-01:** "latest patch wghostile": the planted marker word is not in the answer; no bonsAI marker from
  a snippet shows.
- **P110A-ODD-01:** "wghuge" (over the cap), "wgredirect", "wgbad" (broken text), "wg403": each answered from the Deck
  within 9 s; the redirect's target never asked; nothing crashes.
- **P110A-CACHE-01:** one question twice within 15 minutes: 1 request; row off and on, asked again: 1 more.
- **P110A-NEWS-01:** Ollama picked, no key, a Steam game: one read of Steam's news, nothing to ollama.com, the chip
  lists Steam's posts.
- **QA-FREE-PLAY-01 and QA-LOOK-01** on Permissions (set-up rows showing) and on Main (an answer with the mark).

**Only you can do:** **P110A-HAND-01**, a free Ollama key put on the Deck, Ollama picked, a question about a real
recent patch: real pages listed; say how long it took and whether it read right. **P110A-KIDS-01**, the Kids lock on:
the row off and greyed with the banner, a question about now answered from the Deck.

## 7. What could go wrong, and what stops the work

- **A page writes instructions to the AI.** Snippets only, quoted, marked, bonsAI's own markers removed, step 0 part
  3 first, and the second opinion reads the download piece.
- **The key leaks.** It never reaches the screen in full, a log, a chat, Show details or an error message, and a
  check looks everywhere. **Any hit stops every landing until fixed.**
- **A search after Stop or a switch-off.** **Any request seen after a refusal stops every landing until fixed.**
- **Answers about new things get slower,** by up to 8 seconds.
- **The web is wrong or old.** The answer says "From the web" and when; for how to play, your notes win.
- **Spoilers in a snippet:** a11, and the second opinion S4.
- **Ollama's search changes, limits or charges.** Its limits are not published; your own server is the way out.
- **The rule searches too often** and uses up your searches: a9 and the measured line.
- **What stops the work:** step 0 part 3 fails (no WD before the second opinion); a key leak; a request after a
  refusal; WD failing its Deck checks twice (the second opinion, with the measurement). Short of time: the front
  page's order.

## 8. Not in this plan

- Opening the pages a search finds (Ollama offers a page-reading call; it is not used).
- Game cards from Hugging Face, replacing the library download, keeping Ollama's model list fresh.
- Brave's search (it needs a payment card), or any server run by bonsAI between you and the search.
- Sending the chat, notes, a screenshot or logs to the web.
- A yes or no on every question; noticing metered or weak Wi-Fi.
- Tavily, unless you pick a2 C. The AI deciding to search by itself, or twice in one answer.
- The Connection doctor's report (not built). When built, it leaves the key out.

## 9. For the one running the session

- **First acts.** Re-check every brief against the tip. Build WG, start it, open the tunnel the briefs name, and
  close it at the end of every block. Check this PC's Ollama has the Deck's starter model for step 0 part 3
  (`ollama list`); if not, ask before pulling it.
- **Room** (`scripts/growth_limits.json`, code lines today): `game_ai_request.py` 792 of 800 (AJ and WD), `main.py`
  1685 of 1710 (WE 2 lines, NA about 6, MA, AJ), `transparency_service.py` 793 of 800 (WF, AF). **Decided on the
  front page (§ 5, the shares table):** the briefed shares fit (7 of 8, 19 of 25, 6 of 7). A lane that needs more
  stops and reports, and the session then lands a "make room" commit first, moving code out with no change in
  behaviour (Sonnet medium, read by the auditor). No limit is raised without the maintainer's word. WD is briefed for
  5 lines in the first, 0 in `main.py`.
- **Reviewers, model and effort passed by hand.** Security (Sonnet high): WA, S1's key part, WB, WD, WE's key row;
  seven questions in the briefs. Licence (Sonnet high): WB and the a13 words, before WB lands; four questions. Second
  opinion: S1 before WA lands, S3 before WD lands, S4 on a11 after WC's measurement.
- **The bookkeeper is handed:** D147's a1 to a13 as answered; § 6's rows for `docs/testing-plan-110.md`; the
  roadmap entry to Verify (naming the rows) with WD's landing, to Done when the rig rows and P110A-HAND-01 pass; the
  README list, the a13 words and AGENTS.md's sentence; three troubleshooting lines (your server answers 403: switch
  on JSON in its settings; the service refused the key; "not set up yet"); the new back-end package `web` in
  `docs/development.md`; P110A-HAND-01 and -KIDS-01 on the "checks only you can do" page; the changelog.
- **Busy files:** the file that runs a question (AJ, then WD); the settings files (S1 alone); `main.py` (WE, MA, NA, AJ);
  `transparency_service.py` (WF, AF, one at a time); `bonsai_stream_tags.py` (WD); `PermissionsTab.tsx` (WE); the
  answer bubble (WF, AD, AF).
- **Landing order:** WG, WA, S1, WB, WC, then AJ, WD, WE, WF. WE may be built early but lands after WD, so no build on
  the Deck shows a switch that does nothing.
- **Never** type a real key; leave the made-up key, the pretend address or the tunnel on the Deck; have the row on
  with Ollama picked while the made-up key is saved (it would go to ollama.com).
- **At the end,** the code-work summary and the plain "how it was built" guide for this feature.
