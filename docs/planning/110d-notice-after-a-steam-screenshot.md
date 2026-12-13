# 110d — A notice after a Steam screenshot: the plan

**Status, 2026-12-06: every drawn pick is in (d1-B, d2-off, d3-B, d4-A). Planning only; nothing is built.** Part of [plan 110](110-four-features-and-a-deck-check-wave.md).
Take a screenshot in a game and bonsAI offers, in a small notice, to answer a question about it. A tap opens bonsAI
with the picture.

**Where to pick up.** Read §§ 1 and 4, then pick on mock-up board 9, tab 6 (calls d1 to d4). Call d5 is in words in
§ 4. Nothing here is built before its pick and step 0's numbers are in (§ 6).

**Files for this plan:** the briefs [assets/110d-lane-briefs.md](assets/110d-lane-briefs.md); the session's helper
rules [assets/110-helper-rules.md](assets/110-helper-rules.md). Decision number **D147** (shared with 110a to 110e),
this plan's calls d1 to d5, rows `P110D-…`, evidence files `plan110d-<ROW>.json` in the workshop's test-evidence
folder.

**The roadmap entry:** ★★ `[ui]` **A notice after a Steam screenshot: "Ask bonsAI about this screenshot"** — "OPEN, an
idea, filed 2026-11-29 from plan 108f's call f4; nothing built."

Written by plan writer d (Opus 5.5) on `experimental` at tip `cb88ba1ea`, from the front page, the code look, the
board brief, plan 108f's report, and a fresh read of the code. Every file and line in §§ 3 and 9 was re-found at the
tip.

---

## 1. What you would notice when this is done

- **You take a screenshot in a game** with Steam + R1. Steam shows its own "Screenshot taken". A second or two later
  bonsAI's notice shows beside it: the bonsAI logo, "bonsAI", and "Ask bonsAI about this screenshot" (call d1). It
  stays about five seconds.
- **Tap it** and Quick Access opens on bonsAI's Main tab. With what I recommend, the picture is already attached under
  the question box, with its Remove button (call d3). Type or speak your question.
- **Three screenshots in a few seconds give one notice**, about the newest picture (call d4).
- **No notice while bonsAI is open.** The picture is offered by the question box instead, as plan 108f built. New:
  it now appears there even when the panel was already open when you took it.
- **No notice for bonsAI's own "Close menu & take screenshot".** You asked for that picture already; it is offered
  when you come back, as today.
- **It is off until you switch it on** (call d2): a new switch in Settings, "Offer to ask about new screenshots". It
  needs "Read game & screenshot context". With Steam's Kids lock on there is no notice, and bonsAI does not even look
  at the folder.
- **What it costs.** While the switch is on, bonsAI checks once a second whether Steam's screenshot folders changed.
  It never opens a picture until you ask about it. Nothing leaves the Deck.

Presses, from the moment the screenshot is taken:

| | Today (plan 108f) | After, with what I recommend |
|---|---|---|
| Ask about the screenshot you just took | Open Quick Access, reach bonsAI, Up, A | One tap on the notice |
| With buttons only | The same | The same: a notice is tapped with a finger |

## 2. What was already written down, and what has gone stale (checked against the code on 2026-12-05)

**Still true**

- Nothing is built. bonsAI does not notice a screenshot being taken; plan 108f's offer only looks when the panel opens.
- Plan 108f's reasons against it: a second notice after every screenshot (answered by the switch starting off, d2);
  it hung on Steam's own signal (answered by the folder watch); a Settings switch costs about 18 files (still true;
  the session's settings lane adds this one with the other features' in one change).

**Stale**

- **"It waits on step 0 showing that Steam's 'screenshot written' signal arrives."** No longer: you chose a folder
  watch (front page, answer 4). Steam's signal is recorded once, if you press Steam + R1, and nothing waits on it.
- **"Whether its Settings switch starts off or on is asked then, with a drawing."** It is asked now, on board 9 (d2).
- The entry has no long notes in either notes file.

**Never written down; found in this read**

- **bonsAI's hidden half can send a message to the screen at once,** even with the panel closed: the plugin loader
  offers it. bonsAI has never used it. The first Deck check proves it; if it fails, the screen asks every two
  seconds instead (§ 7).
- **With the panel closed since the Deck started, nothing in bonsAI knows whether the Kids lock is on.** The hidden
  half starts each time believing it is off, and only the open panel tells it, and only when the lock changes. A
  notice that works with the panel closed needs this fixed first (call d5).
- **The reply notice has no switch of its own,** so the board brief's "put the new switch after the reply notice's
  switch" points at nothing. The natural home is the Settings tab's first section, "Screenshot quality". The drawing
  decides.
- **A screenshot taken while the panel stays open is not offered today** until the panel is reopened. Call d4's
  "the offer is already there" is made true by this plan.

## 3. How it works today

1. **Plan 108f's offer.** `refreshFreshScreenshot` (`src/features/media/freshScreenshot.ts` L99-123) asks for the
   newest picture at most every 5 s (L52); "fresh" is two minutes by file time (L50, `isFresh` L76-79). The hook
   `useFreshScreenshotOffer.ts` refreshes on mount (L94-103) and can already attach a marked picture on the next open
   (`takePendingOwnCapture`, L97; store L153-158); mounted at `MainTabPresetRow.tsx` L224. Back end:
   `list_recent_screenshots` (`py_modules/backend/media/media_desktop_rpc.py` L48-83, refused with the permission off,
   L52) over `resolve_recent_screenshot_paths` (`screenshot_media.py` L125-183): `*/760/remote/*/screenshots/*`.
2. **Steam's files on the Deck** (plan 108f): `YYYYMMDDHHMMSS_1.jpg` in `userdata/<user>/760/remote/<app>/screenshots/`,
   a small copy in `thumbnails/`; 830 files in 8 game folders. A game's folder appears with its first screenshot.
3. **bonsAI's own capture** (`take_steam_screenshot`, `media_desktop_rpc.py` L238-277, then `take_steam_game_screenshot`,
   `screenshot_media.py` L418-464) writes `YYYYMMDD-HHMMSS.png` into the same Steam folder (L439-440), may delete and
   retry it (L373-411), then turns it into a `.jpg` and deletes the `.png` (L302-336). A watch sees up to three files
   come and go for one own capture.
4. **Notices.** `showPhaseToast` (`answer/notices/bonsaiPhaseToast.ts` L22-27) keeps one bonsAI notice at a time; the
   reply notice uses it (`bonsaiReplyReadyToast.ts` L60-68). Its tap is `openBonsaiReplyFromToast`
   (`bonsaiReplySurface.ts` L53-60): it marks "open on Main" and calls `Navigation.OpenQuickAccessMenu(QuickAccessTab.Decky)`;
   the mark is read at `src/index.tsx` L232-236 and `useSessionRestoreAfterRemount.ts` L108. Whether the panel shows:
   `useReplySurfaceVisibility` (`bonsaiReplySurface.ts` L43-51), fed at `src/index.tsx` L228-230.
5. **Code that runs with the panel closed:** `definePlugin` (`src/index.tsx` L1222-1238) starts
   `startGameSessionWatch()` (`ai-connection/gameSessionWatch.ts` L60-100) and stops it in `onDismount`.
6. **A message from the back end to the screen:** `decky.emit(event, *args)` (`decky.pyi` L181) and
   `addEventListener` / `removeEventListener` (`node_modules/@decky/api/dist/index.d.ts` L12-13). No use in `main.py`,
   `py_modules` or `src` (searched). The tests' stand-in for `@decky/api` (`src/test-harness/setup.ts` L10-20) has
   neither; the Python stand-in for `decky` (`tests/backend_module_stubs.py` L39-48) has no `emit`.
7. **The Kids lock.** `useKidsLock` (`permissions/useKidsLock.ts` L71-115) lives inside the panel (`src/index.tsx`
   L376) and pushes `set_kids_lock_state` only on a change from its starting "off" (L79-85). The back end's flag
   (`py_modules/backend/core/capabilities.py` L88-99) is set off at every load (`main.py` L354) and is checked first in
   `capability_enabled` (L135-148). `set_kids_lock_state` is at `main.py` L1036-1043.
8. **Where a watch would start and stop:** `save_settings` (`main.py` L839-868) already stops voice and downloads
   when a permission goes off (L861-867); `clear_plugin_data` (L889 on); `_unload` (L413-430). Background jobs are
   `asyncio` tasks kept on the plugin and cancelled with `cancel_and_await` (pattern: `ollama_game_unload.py`
   L240-262; `main.py` L422). Nothing in the back end uses `ctypes` or `inotify` (searched).
9. **Settings.** Sections in `settingsTabFolds.ts` L36-43, the first "Screenshot quality" (`SettingsTab.tsx`
   L210-225); greyed-without-the-permission pattern in `VoiceInputSettingsSection.tsx` L264-266, L346-352. "Read game
   & screenshot context" sets `media_library_access` and `steam_logs_read` (`PermissionsTab.tsx` L217-231).
10. **Room.** `main.py` 1685 code lines of 1710 (25 left, shared with WD and MA); `src/index.tsx` 987 of 1158;
    things handed to tabs 201 (best 215).

## 4. Calls

**Drawn on board 9, tab 6** (every option pressable there):

- **d1, the words.** `d1-A`: Steam's "Screenshot taken", then bonsAI's notice with the logo, "bonsAI" and "Ask bonsAI
  about this screenshot". `d1-B`: the same with "Ask about this screenshot". **I suggest d1-A,** the drawing you liked
  on board 7. **If left unanswered:** d1-A, because that like is already on record from plan 108f.
- **d2, the switch and how it starts.** `d2-off` or `d2-on`. **I suggest d2-off:** nobody gets a second notice on every
  screenshot without asking. Note for d2-on: everyone who already has "Read game & screenshot context" on would get
  notices after the update. **If left unanswered:** the switch is not built, so nothing you can see is built; the
  hidden half may land, switched off.
- **d3, what a tap does.** `d3-A`: the picture is offered in the suggestion chips' place, as today; Up, then A
  attaches it. `d3-B`: it is already attached, with its Remove button. **I suggest d3-B:** the tap was the yes. If a
  picture was already attached, the tapped one takes its place (the drawing does not show this case).
  **If left unanswered:** the tap only opens bonsAI, where today's offer shows (the same as d3-A; nothing new is
  built for the tap).
- **d4, when no notice shows.** `d4-A`: one notice for a burst, about the newest picture, and none while bonsAI is
  open. `d4-B`: a notice for every screenshot. **I suggest d4-A.** **If left unanswered:** d4-A, the choice with
  fewer notices; d4-B is the one that needs your yes.

**Picked on 2026-12-06:** d1-**B** ("Ask about this screenshot", not the suggested A); d3-B; d4-A; and **d2-off**,
picked on board 9's tab 7, where the call was drawn again as a story of the day the update arrives (on tab 6 both
cards were liked, with the note "No idea the difference between A and B"). So the switch starts off for everyone,
lane S1's default is false, and lane NC no longer waits on a pick.

**Call e1 answered 2026-12-12: e1-A** (board 9, tab 9; [D147](../audit/maintainer-decisions-locked.md) section 2d).
The Deck test showed a tap on a notice can open only Decky's own list. So a tap opens that list; you press A on
bonsAI's row; bonsAI opens with the picture already attached (d3-B), and bonsAI holds the picture until it opens.
Lane NB built it that way and it landed `48bf6bcc6`; row P110D-TAP-01 passed on the Deck the same night (rows in
[testing-plan-110.md](../testing-plan-110.md)). Where this plan says a tap "opens bonsAI", read this path.

**In words, because no screen shows it** (you can skip this):

- **d5, the Kids lock while the panel is closed.** Today bonsAI's hidden half hears about Steam's Kids lock only after
  the panel has been opened. The notice works with the panel closed, so it must know sooner.
  - **A.** From the moment the plugin loads, bonsAI tells its hidden half what Steam's lock says, and again at every
    change, for everything. Downloads then also stop at once when the lock comes on with the panel closed.
  - **B.** Only the screenshot watch hears it, through a message of its own. Everything else stays as today.
  - **I recommend A:** one answer for the whole plugin, and it follows Steam both ways, exactly as the open panel
    already does. Until Steam has answered once, the watch stays off either way. **If left unanswered:** A.

## 5. The build, in order

| Lane | What you get | Who builds it | Waits on | Check |
|---|---|---|---|---|
| S0 | The test to find out: ten placed pictures timed, ten minutes of watching measured, whether the rig can tap a notice, the Settings sizes, your one Steam + R1 (recorded) | The Deck driver (Sonnet 5.5, medium), from a written runbook | Block 0 | P110D-S0 rows |
| NA | The hidden half: the folder watch behind the switch, the permission and the Kids lock; one message to the screen per burst; nothing for bonsAI's own capture | Sonnet 5.5, high | Nothing to start. Lands after S0's two lines pass and the security reviewer's read | Its tests; the P110D rows after NB |
| NB | The notice and the tap: the listener that starts with the plugin, the Kids lock told at load (d5), the words (d1), the tap (d3), the burst and panel-open rules (d4), the offer refreshed while open | Opus 5.5, medium | NA's message (fixed in the briefs), picks d1, d3, d4, d5, and S0's tap reading | P110D-NOTICE, BURST, OPEN, TAP, OWN |
| NC | The switch in Settings (d2), greyed without the permission | Opus 5.5, medium | S1 landed, pick d2, S0's Settings sizes | P110D-SWITCH-01, the walk and the look on Settings |
| S1 | The switch's stored value (in the session's one settings change) | Sonnet 5.5, high (front page) | Pick d2 | Its own |
| K | The paperwork | The bookkeeper (Sonnet 5.5, medium) | Each landing, each Deck block | — |

**The order.** S0 runs with the session's other tests to find out (front page, wave 0). NA starts at go. NB can be
written from the briefs at once but starts after its picks. NC starts after S1. Landing: NA, then NB, then NC. NA
alone does nothing a person can notice (nothing can turn it on yet). NB makes the Kids lock change (d5) live when it
lands. NC makes the feature usable. Then one build goes onto the Deck and the rows in § 6 run.

## 6. The checks

**Step 0, the test to find out. Its lines were written before anything was measured.** The rig cannot press
Steam + R1, so every rig row uses a picture placed in a game's Steam screenshot folder and removed at the end. You
allowed that in D140, call 6 ("place test pictures in the Deck's screenshot folder and remove them at the end").

- **P110D-S0-SEEN:** a twin of the planned watch runs on the Deck while the driver places ten pictures, one every
  30 seconds. **Line: all ten are seen, each within 3.0 seconds of the file's own time.**
- **P110D-S0-COST:** the same twin watches for ten minutes. **Line: at most 0.6 seconds of processor time in the ten
  minutes (a tenth of one percent of one core), and no single look over 50 milliseconds.** If a game is running in
  the same block for Auto mode's test, a second ten minutes with the game; the line is judged on the worse run.
- **P110D-S0-TAP** (recorded): whether the rig can tap a notice, using bonsAI's reply notice; where the tap opens
  (bonsAI's Main tab, or Decky's own list when Decky was left there); where the ring lands. It decides only who runs
  the tap rows: the rig, or you.
- **P110D-S0-ROOM** (recorded): sizes of the Settings tab's first section, open, on the live screen, for NC.
- **P110D-S0-STEAM** (recorded): your one Steam + R1 in a game, with Steam's signal and the twin both listening:
  does Steam's signal arrive, and how does Steam write the file. Nothing waits on it.
- **P110D-S0-FACTS** (recorded): the plugin loader's version; whether bonsAI's hidden half is its own process.

**If S0-SEEN or S0-COST misses its line, the session stops and asks before NA lands.**

**By the rig, on the Deck, after NA, NB, NC and S1 are on it.** Before every row: the switch on, "Read game &
screenshot context" on, the panel closed, the game (where one is needed) Deep Rock Galactic: Survivor. Steam's
notice layer is read every 200 milliseconds.

- **P110D-NOTICE-01** (no game) **and -02** (the game in front): place one picture. **Pass:** exactly one bonsAI
  notice with d1's words, within 4.0 seconds of the placing command returning.
- **P110D-BURST-01:** place three pictures in one command (they land about a second apart). **Pass (d4-A):** exactly
  one notice in the 15 seconds after the command started. With d4-B: three.
- **P110D-OPEN-01:** the panel open on Main, the ring on the question box; place a picture. **Pass:** no notice in
  10 seconds; the offer shows in the chips' place within 4 seconds; the ring is still on the question box; Up, then
  A attaches it.
- **P110D-TAP-01:** place a picture; when the notice shows, tap it (the rig's way if S0-TAP proved one, else this row
  is yours). **Pass:** Quick Access shows bonsAI's Main tab within 2 seconds. d3-B: the attached row shows that
  picture's name within 2 seconds of the panel appearing. d3-A: the offer shows; Up, then A attaches it. Where the
  ring starts is written down, not judged (§ 7).
- **P110D-OWN-01**, the game running: the paperclip, "Close menu & take screenshot". **Pass:** no bonsAI notice in
  the 10 seconds after; on reopening, the picture is offered as today.
- **P110D-OFF-01** (the switch off) **and P110D-PERM-01** ("Read game & screenshot context" off, the switch left on):
  place a picture. **Pass:** no notice in 10 seconds; the plugin's log says the watch is off; in PERM-01 the switch
  shows greyed with its line.
- **P110D-SWITCH-01:** the Settings tab. **Pass:** the switch shows where board 9 drew it, starts as d2 says, and A
  flips it and it stays flipped after closing and reopening the panel. Then **QA-FREE-PLAY-01 and QA-LOOK-01 on
  Settings:** every stop is in view, none twice; one picture of the tab is looked at.
- **P110D-WIPE-01**, in the data-wipe group at the end: after Clear all data, the switch reads its starting value and
  a placed picture brings no notice.
- **P110D-COST-01**, only if S0-FACTS could name bonsAI's own process: ten idle minutes with the switch on and ten
  with it off. **Pass:** the difference is under 1.0 second of processor time. Otherwise this row is closed by S0-COST
  and says so.

**Only you can do** (for the "checks only you can do" page):

- **P110D-HAND-01:** in a game, press Steam + R1. See Steam's notice, then bonsAI's. Tap it. bonsAI opens with your
  picture attached (or offered). Ask "What is on this screen?" and read an answer about that picture.
- **P110D-HAND-KIDS:** turn Steam's Kids lock on in Steam's settings **without opening bonsAI**, then take a
  screenshot in a game. **Pass:** no bonsAI notice. Then open bonsAI: the switch is greyed.
- **P110D-HAND-TOUCH**, only if S0-TAP found the rig cannot tap: your finger on the notice opens bonsAI as in
  P110D-TAP-01.

## 7. What could go wrong, and what stops the work

- **The instant message from the hidden half may not reach the screen on the Deck.** It has never been used here.
  Then the screen asks every two seconds instead, only while the switch is on: a tiny call that stays on the Deck.
  This is the planned fall-back, one fix round.
- **Steam may write a screenshot in a way the once-a-second look catches half-written.** The look waits until the
  file's size holds still for one more look. Your Steam + R1 in step 0 shows how Steam writes.
- **A notice is probably for a finger only;** with buttons, open bonsAI as today. **The tap may open Decky's own list**
  instead of bonsAI if Decky was last left there, as the reply notice does. **The ring may start on the Ask button**
  with a game running (plan 108f saw it). All three are recorded in step 0, not fixed here.
- **A picture copied onto the Deck counts as new.** That is how the rig tests; nothing is attached without your tap.
- **The Kids lock change (d5) touches who tells the hidden half about the lock.** A slip there could let a download
  run under the lock. The security reviewer reads it, and tests prove both directions.
- **What stops the work:** step 0's SEEN or COST line fails; a notice row fails on the Deck twice (then the second
  opinion, with the measurement); or Steam's lock never answers when the plugin loads (then no notice ever shows,
  which is safe; the session stops and reports).

## 8. Not in this plan

- **Steam's own "screenshot taken" signal** (recorded once, not used); **game recordings and clips.**
- **A picture inside the notice;** **looking at a picture before you ask** (nothing reads it until you send a question).
- **A notice for bonsAI's own capture.**
- **Changes to the reply notice,** to where the ring starts when the panel opens, or to Decky opening its own list.
- **A new permission.** The notice lives under "Read game & screenshot context".

## 9. For the one running the session

- **First acts.** Re-check plan 108f's files at the tip (`freshScreenshot.ts`, `useFreshScreenshotOffer.ts`,
  `MainTabPresetRow.tsx` L224, `useScreenshotBrowser.ts` L175-193, `bonsaiReplySurface.ts`). Read tab 6's picks from the
  page, and where d2's drawing put the switch. Tell lane S1 the key `screenshot_notice_enabled` (true only when
  explicitly true; default false, pick d2-off) and that its value reaches the Settings tab through a small published-value file
  (the shape of `openSectionsAsYouWalkSignal.ts`, commit `4621169fe`), not a new tab property. If the maintainer is at
  the Deck in the first ten minutes, run S0-STEAM's listener and the twin, then ask for the one press (front page
  § 12, item 6).
- **Reviewers.** The security reviewer reads NA and NB before each lands; its six questions are at the end of the
  briefs. The licence reviewer is not needed: nothing is installed, downloaded or sent off the Deck. NB and NC are
  D-pad landings: the auditor reads them (A1), and the house rule's second read before a focus landing applies;
  the second opinion's slot S5 is for a row that fails twice.
- **The bookkeeper is handed:** this plan's share of D147 (d1 to d5); the § 6 rows for `docs/testing-plan-110.md`, the
  hand rows for `docs/testing-manual.md`; at K0 the entry's stale "waits on Steam's signal" replaced by the plan link;
  Features to Verify once NA, NB, NC and S1 are in; Done when the rig rows and P110D-HAND-01 pass; one troubleshooting
  line; S0-TAP's and S0-STEAM's findings in `docs/mcp-setup.md`; one changelog line.
- **Busy files.** `main.py` (NA, about 6 code lines; land one at a time with WD and MA). `src/index.tsx` (NB, about
  3 lines). `src/test-harness/setup.ts` (NB adds two stand-ins to the `@decky/api` mock; a later lane adding to that
  mock re-reads it). `media_desktop_rpc.py` (NA only). `freshScreenshot.ts`, `useFreshScreenshotOffer.ts`,
  `bonsaiReplySurface.ts`, `useKidsLock.ts` (NB only). `SettingsTab.tsx`, `settingsTabFolds.ts` (NC only).
- **Landing order:** NA, NB, NC (NC after S1). Then one build onto the Deck and § 6.
- **Stars.** The front page and the roadmap say ★★. My read is ★★★: a job that runs all day in the hidden half, the
  first message pushed from it to the screen, and a change to how the Kids lock reaches it. The maintainer sets them.
- **At the end,** the code-work summary and the plain "how it was built" guide.
