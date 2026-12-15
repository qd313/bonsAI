# Roadmap details

The long notes for roadmap entries that are still open or on the watch list. The roadmap keeps each entry short
and links to its note here. A note says what was tried, what it cost, what was ruled out and how to reproduce it.

The knowledge base long notes live in [roadmap-kb-details.md](roadmap-kb-details.md). Parked and watched items live in
[roadmap-shelved.md](roadmap-shelved.md). Notes for finished work go, word for word, to
[archive/roadmap-details-closed.md](archive/roadmap-details-closed.md) and, since 2026-10-03, to the trimmed archives
[archive/roadmap-trimmed-2026-10-roadmap-details.md](archive/roadmap-trimmed-2026-10-roadmap-details.md) and its sister files.

This file is near its size limit. A second file, [roadmap-details-2.md](roadmap-details-2.md), holds the text moved by the
roadmap's consolidation of 2026-11-24 and takes new long notes when this one has no room.

<!-- toc: written by scripts/docs_toc.py; do not hand-edit -->
**Contents**

- [The panel stops half way down and the Ask button is out of reach](#the-panel-stops-half-way-down-and-the-ask-button-is-out-of-reach)
- [Make the preset chips look more like chips](#make-the-preset-chips-look-more-like-chips)
- [Ask / reply items with short entries, as filed](#ask--reply-items-with-short-entries-as-filed)
- [Dynamic keep-alive / smart unload: round 1 of plan 108b (2026-11-23)](#dynamic-keep-alive--smart-unload-round-1-of-plan-108b-2026-11-23)
- [Auto mode: bonsAI picks the mode and the model for you](#auto-mode-bonsai-picks-the-mode-and-the-model-for-you)
  - [The direction the maintainer set (2026-11-24)](#the-direction-the-maintainer-set-2026-11-24)
- [The memory bar shows what is using the memory](#the-memory-bar-shows-what-is-using-the-memory)
- [Deck health snapshot, Local reply TTS, On-Deck model benchmark](#deck-health-snapshot-local-reply-tts-on-deck-model-benchmark)
- [First-run ghost New chat label](#first-run-ghost-new-chat-label)
- [Focus / Deck UI items with short entries, as filed](#focus--deck-ui-items-with-short-entries-as-filed)
- [Permissions / safety items, as filed](#permissions--safety-items-as-filed)
- [Platform / upstream items, as filed](#platform--upstream-items-as-filed)
- [Controller macro test rig and live view](#controller-macro-test-rig-and-live-view)
- [The five-star and six-star platform items, as filed](#the-five-star-and-six-star-platform-items-as-filed)
- [A tap outside the AI models screen started the queued downloads and left the D-pad stuck in the Ollama tab](#a-tap-outside-the-ai-models-screen-started-the-queued-downloads-and-left-the-d-pad-stuck-in-the-ollama-tab)
- [Headline first: every answer opens with one line that stands alone](#headline-first-every-answer-opens-with-one-line-that-stands-alone)
- [Give the reclaimed height to the transcript](#give-the-reclaimed-height-to-the-transcript)
- [The floating panel inside SteamVR](#the-floating-panel-inside-steamvr)
- [One decision for three items: the SteamVR panel, leaving Decky, and reopening llama.cpp](#one-decision-for-three-items-the-steamvr-panel-leaving-decky-and-reopening-llamacpp)
- [Flow 2b bugs](#flow-2b-bugs)
- [Flow L6 findings](#flow-l6-findings)
- [Overnight run's first real run](#overnight-runs-first-real-run)
- [Flow L10 findings](#flow-l10-findings)
- [What bonsAI costs a running game](#what-bonsai-costs-a-running-game)
- [A faded ghost of the tab bar is left drawn over the chip row after touching the screen](#a-faded-ghost-of-the-tab-bar-is-left-drawn-over-the-chip-row-after-touching-the-screen)
- [A press that never opens its box (parental lock on) can leave a stale "return the ring here" note behind](#a-press-that-never-opens-its-box-parental-lock-on-can-leave-a-stale-return-the-ring-here-note-behind)
- [Reloading the plugin while a heavy game is running can leave Steam's interface gone until the Deck is restarted](#reloading-the-plugin-while-a-heavy-game-is-running-can-leave-steams-interface-gone-until-the-deck-is-restarted)
- [Plan 107 sweep K4 notes moved from the roadmap (2026-11-20)](#plan-107-sweep-k4-notes-moved-from-the-roadmap-2026-11-20)
- [Plan 107 sweep K5 notes moved from the roadmap (2026-11-20)](#plan-107-sweep-k5-notes-moved-from-the-roadmap-2026-11-20)
- [Plan 107 sweep K6 notes moved from the roadmap (2026-11-20)](#plan-107-sweep-k6-notes-moved-from-the-roadmap-2026-11-20)
- [Plan 108 notes moved from the roadmap (2026-11-23)](#plan-108-notes-moved-from-the-roadmap-2026-11-23)
- [Finish the controller test rig: older note, moved from the roadmap 2026-11-24](#finish-the-controller-test-rig-older-note-moved-from-the-roadmap-2026-11-24)
- [Plan 108 sweep notes moved from the roadmap (2026-11-24)](#plan-108-sweep-notes-moved-from-the-roadmap-2026-11-24)
- [Notes moved from the shelved roadmap, 2026-12-06 (plan 110)](#notes-moved-from-the-shelved-roadmap-2026-12-06-plan-110)
- [Notes moved from the roadmap 2026-12-14 (plan 111 sweep K0)](#notes-moved-from-the-roadmap-2026-12-14-plan-111-sweep-k0)
  - [Auto mode: bonsAI picks the mode and the model for you](#auto-mode-bonsai-picks-the-mode-and-the-model-for-you-1)
- [Notes moved from the roadmap 2026-12-15 (plan 111 sweep K3)](#notes-moved-from-the-roadmap-2026-12-15-plan-111-sweep-k3)
<!-- /toc -->

## The panel stops half way down and the Ask button is out of reach

Long version of the roadmap entry. Moved here 2026-09-15; the roadmap keeps the symptom, what clears it and why the
entry is still open.

**The mechanism, found by reading after three deliberate attempts failed to reproduce it (2026-09-05).** The table that
hands the highlight between the panel's parts lives outside the panel and is keyed by fixed names, not by which copy of
the panel is on screen; it is only emptied when the plugin's code loads fresh. A stale entry therefore survives a panel
reopen, and the handler that asks it to move the highlight gets back something that still looks alive, reports the press
as handled, and moves nothing. That matches every symptom on record, including why only a loader restart clears it.

**The signature to chase.** At the moment of the trap Steam's ring and the page's own focus were on different elements
every time — the answer bubble versus a highlighted word, the question box versus the Ask button.

**A fix for that mechanism landed 2026-09-05** — a departing part of the panel can no longer unregister the one on
screen. Nothing proved it against the fault, because the fault never reproduced on demand. Three deliberate attempts
that day all failed to bring it back: leaving with B and reopening from the Decky list; a button-then-cancel around the
question box; and switching through all six tabs and back six times before walking the panel top to bottom. Every walk
reached the Ask button. How a person gets into the state is still not pinned down — it followed a game launch and
several panel reopens.

**Evidence, in order.** `round34-BUG-down-cannot-reach-ask-bar.json` (trapped, 10 presses),
`round34-BUG-down-walk-strategy-mode-control.json` (trapped, other Ask mode),
`round34-BUG-empty-chat-input-trap.json` (trapped, empty chat), then
`round34-BUG-down-walk-after-loader-restart.json` and `round34-BUG-input-to-ask-final-check.json` (both clean after the
restart). All under `workshop:test-evidence/`. Also `workshop:test-evidence/round35-trap-*.json` and
[plan 35](../../bonsAI-workshop/archive/35-bugfix-session.md) § 7.

**Reproduced on demand 2026-09-15, which the entry had been waiting for.** It happened twice in one
sitting, both times within seconds of starting a brand new, empty chat while the panel was showing a
Session context row — that is, while the session still carried turns from another chat. Down, Left and
Right all did nothing from the question box and only Up escaped; the character button, the mode chip and
the Ask button were all on screen and none could be reached. Emptying the box first made no difference, so
it is not the text. Restarting the plugin cleared it both times. Three walks in the same sitting where
that row was absent, or the chat already had a reply in it, all reached the Ask button normally. That is
five observations, not proof of a cause, but it is a recipe to try. Evidence
`workshop:test-evidence/plan48-BUG-ask-input-ring-trap-2026-09-15.json`.

**Found again 2026-09-18 with a game running, and the trigger is now known.** Pressing A on the question box
opens Steam's own on-screen keyboard; once B closes it, Down and Right out of the box stop moving the
highlight -- the page's own idea of what is focused moves on to the Ask button or the mode button, but the
ring a person actually sees stays on the box, and only Up still gets out. It happened five times across two
panel reopens and one full close-and-reopen of the whole Quick Access Menu on Half-Life 2, and again in a
brand-new chat with Hades running; by the time Portal 2 was running it had cleared on its own, with no
restart needed. Three tries of the 15 September new-chat recipe the same night came back clean, so opening
the keyboard, not starting a new chat, looks like the real trigger. Evidence
`workshop:test-evidence/plan61-ASKBAR-FOCUS-TRAP-01.json` (the sighting), `workshop:test-evidence/plan61-focustrap-try2.json`
and `-try3.json` (the clean tries).

**A second sighting, later the same night, reached a different way, with a working fix found.** This time
the question box itself was never pressed: a pinned suggestion filled the box, and the freeze appeared after
pressing the Ask button itself -- the press left no line in the plugin's own log, and the box emptied back to
its placeholder, as if the send had silently failed partway through. From there, Down and Right out of the
box did nothing a person could see, while the browser's own idea of what was focused had already moved to a
button; only Up worked. Four things were tried in order: going up to the chip row and back down did not
clear it; switching the panel's tabs with the shoulder buttons brought the two focus readings back into
agreement but Down was still dead; closing and reopening just the plugin panel left a different snag, the
ring stalling partway through an old reply, instead of a clean fix; **closing the whole Quick Access Menu and
reopening it did clear it**, restoring a normal walk from the top of the panel down through the chips to the
question box and the Ask button. On a controller alone, a person stuck like this can press the Steam button,
close the Quick Access Menu, and reopen it. Evidence `workshop:test-evidence/plan61-ASKBAR-FOCUS-TRAP-02.json`.

**Later still the same night, with a game running throughout, the freeze stopped being occasional.** Across
the rest of the games block it reproduced on nearly every attempt to send a question, and reopening the whole
Quick Access Menu cleared it only until the next question. This is why the roadmap entry now says the trap
hits on most sends with a game running, not just sometimes. See the games-block write-up in plan 61's own log
for the full count.

A smaller, separate fault was found and fixed 2026-09-20 while chasing this one: pressing Ask left Down doing nothing for as long as an answer was arriving (row **ASKBAR-DOWN-TO-STOP-01**). It reproduced every time and is not this bug.

**Sighting 2026-09-26, no evidence file:** ring stuck in the question box after an answer finished,
reported by the Deck helper. **Seen again 2026-09-26 (plan 70 flows 1+2a), twice more:** the ring sat in
the question box on its own after an answer, with nobody pressing anything. **Seen again 2026-09-26 (plan
70, flows L3 + 2d), a related shape:** right after pressing Ask, the ring moved onto the question box on
its own while the answer was still streaming in — an A there would have opened the on-screen keyboard
instead of doing nothing.

**Reproduced again 2026-09-26 (plan 70, flow R), the chip-fills-the-box shape from the 2026-09-15
recipe.** With a fresh Brotato chat, walking a chip's own words into the question box then trying to
reach Ask: the box took the ring and Down (3 presses) and Right (1 press) both did nothing, so Ask could
not be reached. Closing and reopening Quick Access cleared it and emptied the box.
A related shape seen the same session: walking Up from the question box with a game running landed

the ring on "Save chat to Desktop" while it read 0% visible, fully covered by the dock, and Up did
nothing further — also cleared only by closing and reopening the panel. Evidence
`workshop:test-evidence/plan70-R-R3-try2.json` (+ two screenshots).

**F2 looked at the code and found no clear cause (2026-09-26); the hidden "Save chat" shape was a
separate fault, fixed in `12ee3dfb`.** F2 listed the Deck readings that would settle the chip route
instead, and they were taken the same night.

**The reading, 2026-09-26 (plan 70, flow L7): not reproduced, 0 of 6.** With nothing running, three
chips that switch the Ask mode and three that do not, each pressed once with A: every time the ring
stayed on the chip and the page's own focus agreed, no on-screen keyboard opened, and afterwards Down
went to the question box and Right to the mode button. No press reached the box itself on A — Steam
delivers every press as a button event, never as a key or direction event. So the chip route alone does
not trap with nothing running. The same symptom did appear that night over Fallout 4 with no chip pressed
at all (its own entry now). Evidence `workshop:test-evidence/plan70-CHIP-TRAP-reading.json` (+ screenshots).

## Make the preset chips look more like chips

Shipped 2026-09-17 under plan 60 (D110). Each chip now looks raised: a thin light line along its top edge and a soft
shadow beneath it. The two chips sit 6 pixels apart instead of 4. In decode, static and carousel mode there is now
8 pixels of open space between the chips and the question box, where before they touched (fade mode was already open
and keeps its own spacing). The word "Tip" became a small dot, the colour on the tags and on the resolving-text label
is quieter, and the chip the controller is on now shows a light bar along its bottom edge instead of the old blue
outline — a ring around the chip that nobody could actually see is gone too.

Passed on the Deck by measurement: rows 02, 03, 04, 05 and 06 (the one-chip check), and 08. **Row 09 failed on the
Deck 2026-09-18** — a real knowledge-base chip showed with no Tip dot — and is filed as its own bug on the roadmap.
Still owed: the maintainer's own look at rows 01 and 05, from the three screenshots named in the evidence file, and
row 07 (reduced motion), both on the maintainer's own page; and a look at the help and agent chips, which were not
on screen during this run. Italics were tried earlier for the label and turned down.

**Since then (2026-10-02):** row 09 passed on the Deck. The dot stayed still while a long label scrolled
(`workshop:test-evidence/plan79-CHIP-BUTTON-09.json`). Row 07 passed in all three styles. The roadmap entry has the
current state.

[Plan](../../bonsAI-workshop/archive/60-chip-button-restyle.md) · evidence `workshop:test-evidence/plan60-QA-chip-button.json`.

## Ask / reply items with short entries, as filed

- ★★★ **Custom model in Pull Models picker** (custom pull + Ask pin + New badges)
  - **Goal:** Pull any valid Ollama-library tag; **Use for Ask** pin; **New** badge (≤30 days).
  - **Depends on:** shipped Pull Models picker + living overlay merge.
  - **Not in scope:** LAN/remote `ollama pull` (→ **LAN custom model pull**).
- ★★★ **Dynamic keep-alive / smart unload** (research spike)
  - **Goal:** Research-only: hold models loaded vs unload when a game takes focus on Deck APU? Spike decides go/no-go.
  - **Not in scope:** production unload before spike doc.
- ★★★ **Per-mode latency timeouts** (warn vs hard limit profiles)
  - **Goal:** Separate warning and timeout values per selected mode.
  - **Depends on:** Mode selector (shipped).

- ★★★★ **Connection doctor** (guided first-Ask repair — candidate)
  - **Status:** Accepted 2026-09-05 (D64) as one feature with the snapshot folded in. Planned in [39-connection-doctor.md](../../bonsAI-workshop/planning/39-connection-doctor.md).
  - **Goal:** **Fix this** on Ask failure walks probes → one next action with Ollama-tab deep link.
  - **Source:** [13-roadmap-feature-ideas.md](../../bonsAI-workshop/archive/13-roadmap-feature-ideas.md) § B3.
- ★★★★ **LAN custom model pull** (remote host — decision review)
  - **Goal:** LAN Ask host: add/pull models not in catalog. Blocked until a way is chosen (the four ways are below). **A choice among them is still owed.**
  - **The four ways, as first written down in `67b2b3f7`:**
    - **R1, instructions only.** The Deck shows the person how to pull the model on the PC themselves. Nothing is pulled by bonsAI.
    - **R2, pull from the Deck.** The Deck pulls the model onto the PC even though Ask runs on the PC. Likely the wrong way.
    - **R3, the plugin runs the pull on the PC.** Needs a security review before anyone builds it.
    - **R4, pin and route only.** bonsAI only pins and routes a model that is already on the PC. Nothing is pulled.

  - **Depends on:** **Custom model in Pull Models picker**.
- ★★★★ **Session context and user stash** (deck-first context)
  - **Goal:** Live session facts + user-editable stash notes for Ask; no embeddings/cloud.
  - **Not in scope:** vector DBs; cloud sync.

## Dynamic keep-alive / smart unload: round 1 of plan 108b (2026-11-23)

What the test to find out showed on the Deck on 2026-11-23, in plain words. The light game was Deep Rock Galactic: Survivor. Nothing here is a product result; each reading is "measured as written". The plan: [plan 108b](planning/108b-keep-alive-and-smart-unload.md), its report is section 10; the rows: [testing-plan-108b.md](testing-plan-108b.md).

- **Steam tells the plugin a game started** about one second after Play, with the panel closed (three launches of three). Evidence `workshop:test-evidence/plan108b-P108B-S0-NOTICE.json`.
- **With no game running,** the first words of an answer came after about 9 seconds when the AI had to load, and after about 1 second when it was already loaded. A warm answer is about 7 seconds sooner. **Beside the light game** the cold half could not run: the plugin's own low-memory warning stopped the question (6,601 MB free, 729 MB would have been left), so there is no warm number there. Evidence `workshop:test-evidence/plan108b-P108B-S0-COLD-WARM.json`.
- **An idle AI beside the light game** took free memory from about 7,150 MB to 1,476 MB within 30 seconds, and the stop line unloaded it. The line for holding the AI longer beside a game was at least 3,000 MB. So the test said no-go: the one-minute rule stays and the two steps that would have held it longer (B1, B2) were not built. The game's frame rate with the AI loaded is unclear, because the stop line ended the reading before frames were taken. Evidence `workshop:test-evidence/plan108b-P108B-S0-IDLE-HOLD.json`.
- **Starting the game on top of a loaded AI** took free memory down to about 2,200 MB and pushed 955 MB into swap. A clean start (AI not loaded) never went below about 7,600 MB. Evidence `workshop:test-evidence/plan108b-P108B-S0-GAME-START.json`. God of War was not run (D145 call b7).
- **A loaded AI survived two minutes of sleep** with its timer unchanged; the next answer was instant. The sleep was shorter than the timer, so a timer that runs out during a sleep is not shown. Evidence `workshop:test-evidence/plan108b-P108B-S0-SLEEP.json`.
- **The Ollama tab's room** was measured on both screens for the memory bar's lane: `workshop:test-evidence/plan108b-P108B-M-TAB.json` (the outside screen) and `workshop:test-evidence/plan108b-P108B-M-TAB-own.json` (the Deck's own screen).
- **After the build** (block S1, build `51de12f4befa`): starting a game let the AI go under a second later, free memory up about 4.2 GB; an answer being written finished first; "Ask anyway" let the AI go 0.04 seconds after the answer. The Developer warm-up never ran on the Deck, because it only warms models of 3 billion parameters or fewer and the starter model reports 4.6 billion (`workshop:test-evidence/plan108b-P108B-WARMUP-01.json`); the roadmap has a bug for that limit.

## Auto mode: bonsAI picks the mode and the model for you

Filed 2026-11-24 by the maintainer. OPEN: nothing built; it needs a plan and drawings first. The answer modes today are Speed, Strategy and Expert (`src/features/ask/bar/askMode.ts:28-30`).

**The maintainer's words, exactly:** "when it of memory, offer the user to switch to Auto mode. This setting will allow bonsai to downgrade automatically to a speed model. It should also bump to a different/better mode if Strategy or Expert (asking strategy type questions, speed ai model is repeated making mistakes, things like that). What else should be allowed in auto mode to smooth over the user experience for someone who may not want to tinker with the app as much. In the roadmap entry, call for some outside the box ideas along with sensible features."

1. **What it is.** A fourth choice beside Speed, Strategy and Expert, for people who do not want to tinker. bonsAI picks the mode and the model for each question.
2. **How it starts.** When the low-memory warning shows (the one with "Ask anyway"), it offers "Switch to Auto". It is drawn as an idea on mock-up board 7, tab 2, the card "Use a lighter model" ([board 7](https://claude.ai/artifact/XQKZYJTyu7ZtWjmZND56qz), card `ba108b-idea-lighter`), with the maintainer's note "Add an option to switch to speed mode and load a lighter model to answer". **One catch is already known:** the Deck has one model today, so a smaller Speed model must be downloaded first.
3. **The two behaviours the maintainer named:**
   - go down to a Speed model when memory is short;
   - go up to Strategy or Expert when a question is strategy-like, or when the Speed model keeps getting things wrong.
4. **A call for ideas.** The plan for this entry must bring both sensible features and some outside-the-box ones, and draw each before it is asked.
5. **Starting ideas, sensible** (to be weighed in the plan, not promises):
   - pick the biggest model that fits beside the running game, using the memory check that exists, and say so in one line under Show details instead of warning;
   - route by the question (a quick fact goes to Speed; a boss, a build or a strategy question goes to Strategy; a crash or a log question goes to Expert), using the words the plugin already reads;
   - step up and answer again by itself when the person re-asks the same thing or says the answer was wrong;
   - keep the AI longer beside a light game and let it go at once beside a heavy one (the plan 108b numbers);
   - use the smaller model on battery below a level, and the bigger one when plugged in;
   - offer a one-press download of the Speed model when Auto needs it and it is missing;
   - a "why this mode" line the person can tap, with "always do this" and "never do this";
   - a mode the person picks by hand always wins; Auto never overrides it.
6. **Starting ideas, outside the box:**
   - draft, then polish: answer fast with the small model, then quietly write a better answer with the bigger one when memory frees up (the game paused or closed), and offer "a better answer is ready";
   - ask later: when memory is too short, keep the question and answer it the moment the game is paused or closed, with a notice;
   - when the PC's AI is on and reachable, use it automatically when the Deck is short of memory;
   - warm the AI quietly when a light game starts and there is room, so the first question is instant;
   - learn per game: if strategy questions for this game always need Strategy, start there next time;
   - shorter answers while a game is running, the full answer one press away;
   - lean on the notes: if the offline notes cover the question, the small model is enough; if not, step up.
7. **Related entries.** "Dynamic keep-alive / smart unload" (in Verify, [plan 108b](planning/108b-keep-alive-and-smart-unload.md)); [The memory bar shows what is using the memory](#the-memory-bar-shows-what-is-using-the-memory) (below); the model-picking entries "How fast is this model on this Deck" and "LAN custom model pull" in the roadmap's Features list.

### The direction the maintainer set (2026-11-24)

The maintainer's words, exactly: "I like a lot of those ideas, even the out of box ones. Im debating whether it should be a 4th mode or a separate setting that allows bonsai to adjust a lot of these settings and prevent some of these warning messages. Regardless of the path, if it works well enough, well depreciate some of these use facing settings and push auto mode to make the ux much simpler like other leading ai chat apps. Also with a successful auto mode, we can start to decouple which ai models go with which mode. The downloaded ai model list would get more important and we could incorporate the feature for the separate priority list for different modes (but even that could go away in the future)"

1. **The open call (not decided).** Auto could be a fourth mode on the mode chip, or a separate setting that lets bonsAI adjust many settings and hold back some warnings. Both shapes are to be drawn on a mock-up board before the maintainer chooses.
2. **The session's suggestion, for the plan to weigh.** One switch, shown on the mode chip as "Auto". It sits where people already choose, but behind it is a setting that also manages memory, keeping the AI loaded, the warm-up and the warnings. Picking Speed, Strategy or Expert by hand is the override for answers.
3. **The direction if Auto works well.**
   - Auto becomes the default for new installs once a measured bar is met: answers as good as a hand-picked mode on a fixed question set, and fewer warnings shown;
   - several settings people see today move under an "advanced" fold, or are retired;
   - the UX gets as simple as leading AI chat apps.
4. **Models and modes come apart.** A mode becomes a way of answering (length, depth, how hard it thinks). The model is picked separately, by what fits and what the question needs. The list of downloaded models becomes the pool Auto chooses from, so it matters more. A separate model order per mode can exist as an advanced option for a while, and may go away later.
5. **How models are ordered today (found in the code, nothing added).** There is no model order per mode yet. The answer mode changes the prompt only; the shipped starting order is the same for Speed, Strategy and Expert (`_text_safe_chain` in `py_modules/backend/ollama/ollama_routing.py` drops the mode on purpose). The person keeps two orders, one for text questions and one for questions with a picture (the settings `text_model_routing_order` and `vision_model_routing_order`), and `resolve_routing_order` in the same file reads the saved one, or builds a first one from what is installed, then drops heavy models unless the high-memory switch is on. Each installed model row in the AI models box shows its place in that order with up and down buttons ([D129](audit/maintainer-decisions-locked.md#d129--locked-2026-10-12-raised-2026-10-12--plans-90-to-92-the-search-tab-your-notes-the-models-box-column-and-the-denser-tabs-the-calls); the order's earlier calls are in [the locked calls](audit/maintainer-decisions-locked.md), search "try order"). Related roadmap entry: [On-Deck model benchmark](roadmap.md) (rank installed models by measured speed, cut down to a readout, [plan 43](../../bonsAI-workshop/planning/43-model-speed-readout.md)). So a per-mode order would be new work, not a switch that exists.

## The memory bar shows what is using the memory

Filed 2026-11-24 by the maintainer. **Built 2026-12-11 (plan 110c) and in Verify; Deck results 2026-12-12 are in [testing-plan-110.md](testing-plan-110.md).** The text below is the original ask. Your answer to call c7 (2026-12-12, [D147](audit/maintainer-decisions-locked.md)) put the game inside "Everything else", so the bar shows three parts, not the four sketched here.

The maintainer's note on board 7, word for word: "Mark in the bar what is bonsAI, what is the game, so the user know exactly whats taking up the memory and if they want to allocate more to bonsAI, they can". Sketch: [board 7](https://claude.ai/artifact/XQKZYJTyu7ZtWjmZND56qz), tab 2, card `ba108b-idea-split`. It shows four parts, of about 14.8 GB:
- bonsAI's AI, about 5.9 GB;
- the game, about 3.3 GB for Deep Rock Galactic: Survivor;
- Steam and the Deck, about 2.8 GB;
- free, about 2.8 GB.

Known limits:
- bonsAI cannot take memory from a running game, so "more for bonsAI" means closing the game or a smaller model (see [Auto mode](#auto-mode-bonsai-picks-the-mode-and-the-model-for-you));
- reading a game's memory use is a new read of the Deck's process list, so the security reviewer reads it first.

The bar was built in [plan 108b](planning/108b-keep-alive-and-smart-unload.md).

## Deck health snapshot, Local reply TTS, On-Deck model benchmark

- ★★★★★ **Deck health snapshot** (full diagnostics + Ollama)
  - **GitHub:** [bonsAI Issues](https://github.com/qd313/bonsAI/issues) — issue TBD.
  - **Goal:** Read-only diagnostics dump to Desktop; Magic Ask `bonsai:diagnostics`.
  - **Folded 2026-09-05 (D64):** into **Connection doctor** as its **Save a report** button and typed command. The roadmap entry is
    retired; this note is what remains of it. [39-connection-doctor.md](../../bonsAI-workshop/planning/39-connection-doctor.md).
- ★★★★★ **Local reply TTS** (Phase 1–2 character voice)
  - **GitHub:** [bonsAI Issues](https://github.com/qd313/bonsAI/issues) — issue TBD.
  - **Goal:** Phase 1 offline TTS play/stop; Phase 2 character-aligned read-aloud (legal gate).
  - **Memo 2026-09-05:** [42-read-aloud-feasibility.md](../../bonsAI-workshop/planning/42-read-aloud-feasibility.md). SteamOS ships a voice since 3.7.13;
    the natural voice is the sherpa-onnx runner (Apache 2.0, 28 MB) plus one Piper voice (63 MB); playback goes out through the
    background program the way the microphone comes in. The legal gate is one rule: stock voices only, never a real person's voice.
    Calls open as D74, including a split into Phase 1 (three stars) and Phase 2 (two stars).
  - **Split 2026-09-05 (D74):** the five-star line is retired. The roadmap now carries **Read answers aloud** (two stars: the
    Deck's own voice, no download, auto-read setting, spoken spoiler phrase) and **A voice per character** (three stars: the
    natural voice download, then a stock regional voice or an invented one copied from a five-second clip). This note is what
    remains of the single entry.

- ★★★★★ **On-Deck model benchmark** (measured routing order)
  - **GitHub:** [bonsAI Issues](https://github.com/qd313/bonsAI/issues) — issue TBD.
  - **Goal:** Rank installed models by measured speed/completion; offer as try order (with confirmation).
  - **Depends on:** shipped routing pickers; overlaps **Dynamic keep-alive** measurements.
  - **Source:** [13-roadmap-feature-ideas.md](../../bonsAI-workshop/archive/13-roadmap-feature-ideas.md) § C1.
  - **Descoped 2026-09-06 (D75, open):** the gate in § C1 asked whether timings hold still before ranking on them. Nobody ran
    it; the plan takes the descope now: [43-model-speed-readout.md](../../bonsAI-workshop/planning/43-model-speed-readout.md) shows each model's last
    timing on this Deck, keeps a ten-entry record per model with the running game, and adds a one-press timing button. The
    record answers the gate over weeks of ordinary use; if timings hold still under "no game, Speed, thinking off", the ranking
    becomes a small feature on top. Retiring this line is call 5 of D75.

## First-run ghost New chat label

- ★★ **First-run ghost "New chat" label at the create position**
  - **Goal:** On a fresh install the `[+]` position carries a faint "New chat" hint, so the first
    thing a new user sees says what the button does.
  - **Board 6c-A; deliberately not built.** Locked decision: the create position is the literal
    `[+]`, re-confirmed on board 8f. Same rule as above — reopen the decision before building it.

## Focus / Deck UI items with short entries, as filed

- ★★★ **Search density UX** (match emphasis + tighter rows)
  - **Goal:** Tighter, more scannable search results with highlighted match tokens.
- ★★★★ **SteamOS Share path** (capture → attach)
  - **Goal:** Faster path from SteamOS Share / capture flows into screenshot attach where APIs allow.
- ★★★★ **SteamOS spin hint card** (immutable spins)
  - **Goal:** Detection + deep link to troubleshooting for immutable spins.

## Permissions / safety items, as filed

- ★★★★ **Web permission** (Ask live search + online deps)
  - **Goal:** Opt-in capability for live web answers; offline Ask + local KB when off.
  - **Status:** Discovery locked; docs only; shelved 2026-12-06. [web-permission-discovery.md](planning/web-permission-discovery.md).
  - **Depends on:** Capability Permission Center; Kids master lock (shipped — forces Web off when that key lands).
  - **Shelved 2026-12-06 (the maintainer's call, [plan 110](planning/110-four-features-and-a-deck-check-wave.md), § 2 answer 1).** Nothing was built. A full plan was written and is kept: [plan 110a](planning/110a-web-permission.md). The switch, its box and what an answer shows were drawn on [mock-up board 9](demos/mockup-board-9/README.md), tabs 1 and 2; no pick was made on them.
  - What the plan found: a real web search needs the person's own key or their own search server, because search services give programs no free way in. Steam's own news needs no key.
  - The maintainer's lean for the later version: Ollama's search (a free account and a key from ollama.com), and a search server the person runs themselves. Open question for that version: can that server run on the Deck itself? Most likely yes, in a container, at a cost in memory. Not tried.

- ★★★★★ **VAC Phase 2 opponent IDs** (lobby/session API research)
  - **GitHub:** [bonsAI Issues](https://github.com/qd313/bonsAI/issues) — issue TBD.
  - **Status:** Phase 1 complete; on-device QA in [Verify](roadmap.md#verify).
  - **Goal:** Surface live opponent Steam identities for ban checks when metadata allows.

## Platform / upstream items, as filed

- ★★★★ **Llama.cpp provider spike** (Deck perf / replacement eval)
  - **Goal:** Research-only go/no-go vs Deck-local Ollama. Deliverable: `workshop:archive/spikes/llama-cpp-provider-eval.md`. Prior: [llama-cpp-provider.md](../../bonsAI-workshop/archive/spikes/llama-cpp-provider.md).
- ★★★★ **Steam Input layout parse** (VDF → AI context)
  - **Goal:** Parse controller VDF configs for actionable control context.
  - **Not in scope:** editing/writing controller configs.

## Controller macro test rig and live view

- ★★★★★ **Controller macro test rig + live view** (real gamepad input; DPS-owned)
  - **GitHub:** [bonsAI Issues](https://github.com/qd313/bonsAI/issues) — issue TBD.
  - **Goal:** Close the last missing capability for unattended on-Deck QA — [01-qa-automation-plan.md](../../bonsAI-workshop/archive/01-qa-automation-plan.md) **F1**, "there is no input injection on the Deck." A bridge board the Deck sees as a real controller (wired USB on the dock by default, Bluetooth for handheld-geometry runs, both from day one), a macro runner whose steps are gated on real UI state (`gpfocus` markers, never `activeElement` — the P1-5 lesson), and one PipeWire pipeline teeing the QA `.mkv` to file **and** a live analyzer stream for a single encoder's APU cost.
  - **Status, 2026-09-24:** built and in daily use; now ★★★★ on the roadmap and the maintainer's priority 1.
    The board, the press, chord and walk tools and the stop switch all exist. What is left: a recording that is
    also a live view (S3), checking the highlight from the video (S4), handheld runs over Bluetooth, and the
    nightly unattended run (P4). P4 needs the saved-walk replay fixed first. The full account is at the top of
    [plan 19](planning/19-controller-macro-test-rig.md).
  - **This is one track of five.** The program plan — including the two tracks that need no hardware and should land first (CI gate, static focus checks, both above) — is [21-ai-owned-testing-program.md](../../bonsAI-workshop/planning/21-ai-owned-testing-program.md), with effort, milestones and the autonomy boundaries.
  - **Owner split:** primitives (`deck_pad*`, `deck_macroRun`, `deck_stream*`, extension kill switch + always-visible agent-control status) land upstream in decky-plugin-studio per [AGENTS.md](../AGENTS.md); bonsAI keeps only its macro files and CDP assertions (`tests/macros/`). Answers findings-log **P1-5**; retires DPS's "Deck UI cannot be automated in v1" note.
  - **V1 acceptance:** one unattended golden-path smoke — QAM chord → bonsAI tab → question via the existing injector → real A-press on Ask → reply-finished signal → recording, step log and plugin log land on the PC, no human touch after invocation.
  - **Safety (locked):** QAM-open interlock (presses halt if the overlay closes), neutral-on-silence firmware watchdog, extension kill switch; dev tooling only, never shipped inside the plugin.
  - **Depends on / related:** deliberately **not** blocked on **Frozen test chips** (typed-question path first; chip-select macros when chips land). Makes **STREAM-09 / D-PAD-SCROLL-02** and the chunky-streaming row repeatable, but corroborates rather than replaces the poll/paint timestamp instrumentation that row calls for.

## The five-star and six-star platform items, as filed

- ★★★★★ **Steam Controller copilot** (Ibex gen-2)
  - **GitHub:** [bonsAI Issues](https://github.com/qd313/bonsAI/issues) — issue TBD.
  - **Goal:** AI copy tuned to gen-2 hardware + Steam Input–aligned suggestions.
- ★★★★★ **Wake-word listening** (beta; Deck first)
  - **GitHub:** [bonsAI Issues](https://github.com/qd313/bonsAI/issues) — issue TBD.
  - **Goal:** Opt-in always-on local wake **bonsAI** → STT → quiet Ask.
  - **Depends on:** Whisper voice Ask; Reply ready toast; Voice STT session daemon (shipped).
  - **Feasibility:** [10-wake-word-listening-feasibility.md](../../bonsAI-workshop/planning/10-wake-word-listening-feasibility.md).
- ★★★★★★ **Deep mod AI hints** (install paths + compatdata)
  - **GitHub:** [bonsAI Issues](https://github.com/qd313/bonsAI/issues) — issue TBD.
  - **Goal:** Detect mod frameworks/files; mod-aware AI guidance. [12-deep-mod-ai-hints-feasibility.md](../../bonsAI-workshop/planning/12-deep-mod-ai-hints-feasibility.md).
- ★★★★★★ **In-game answer surface** (no-QAM reply; overlay research)
  - **GitHub:** [bonsAI Issues](https://github.com/qd313/bonsAI/issues) — issue TBD.
  - **Goal:** Read answer without leaving game. Full overlay upstream-gated; unblocked slice: toast carries ~2 lines (suppress Strategy/fenced replies).
  - **Source:** [13-roadmap-feature-ideas.md](../../bonsAI-workshop/archive/13-roadmap-feature-ideas.md) § C3.
  - **Reframed 2026-09-08:** the same surface is open in a headset, because SteamVR lets a separate program on the PC draw a panel over
    any game. The headset shapes (a notification card, a wrist panel, a note pinned in space, the full floating panel) are planned in
    [49-steam-frame-features.md](../../bonsAI-workshop/planning/49-steam-frame-features.md).
- ★★★ **bonsAI's own icon in the Quick Access Menu** (was ★★★★★★ "Native QAM shortcut tile")
  - **GitHub:** [bonsAI Issues](https://github.com/qd313/bonsAI/issues) — issue TBD.
  - **Goal:** bonsAI on its own icon in the menu, two stops instead of three.
  - **Re-planned 2026-09-23:** the separate free plugin [Quick Tab](https://github.com/moi952/decky-quick-tab) already
    does the pinning. bonsAI's share is a Deck test and a few fixes. [Plan 66](planning/66-quick-tab-own-menu-icon.md).
  - **Old study:** [archive/11-native-qam-tile-feasibility.md](../../bonsAI-workshop/archive/11-native-qam-tile-feasibility.md), kept for its
    section on running bonsAI outside Decky.
- ★★★★★★ **Remote Play diagnostics layer** (streaming host/client)
  - **GitHub:** [bonsAI Issues](https://github.com/qd313/bonsAI/issues) — issue TBD.
  - **Goal:** Streamed gameplay answers weight encode latency and host-vs-client fixes.
  - **Related:** noted (not folded) in [09-steam-frame-companion-feasibility.md](../../bonsAI-workshop/archive/09-steam-frame-companion-feasibility.md) § B8.
- ★★★★★★ **Steam Frame companion UX** (VR / LAN Deck)
  - **GitHub:** [bonsAI Issues](https://github.com/qd313/bonsAI/issues) — issue TBD.
  - **Goal:** Research-first companion workflows for Steam Frame. [09-steam-frame-companion-feasibility.md](../../bonsAI-workshop/archive/09-steam-frame-companion-feasibility.md).
  - **Planned 2026-09-08:** nine entries in [49-steam-frame-features.md](../../bonsAI-workshop/planning/49-steam-frame-features.md), each marked with whether a
    PC running SteamVR can test it before the Frame ships; PC setup steps in [50-steamvr-pc-setup.md](../../bonsAI-workshop/planning/50-steamvr-pc-setup.md).
    Still owed from the study: the four Frame tips rewritten, one README line, and the re-rate to ★★.

## A tap outside the AI models screen started the queued downloads and left the D-pad stuck in the Ollama tab

- ★★ `[ollama]` `[focus]` **A tap outside the AI models screen started the queued downloads and left the
  D-pad stuck in the Ollama tab** — **OPEN, reported 2026-09-16, not reproduced.** The maintainer did not
  press Done; they think they tapped outside the screen, and afterwards the models started downloading and
  the D-pad could not move in the Ollama tab, as if the screen were still open. Two things read in the code,
  neither proven on the device: (a) a tap outside closes the popup through Steam's own path, which never runs
  the plugin's own close (`onClose` in `src/features/models/useOllamaModelsHubModal.tsx` runs only from
  the screen's own Done and Cancel), so the tab restore and the return of the ring to the opener in
  `finalizeShowModalAndRestoreActiveTab` (`src/features/plugin-shell/useBonsaiPluginShell.ts`) are skipped and nothing owns
  the ring afterwards; the "Manage AI models…" button also never registers itself as the return-focus owner
  the way the two try-order buttons beside it do (`rememberModalReturnFocus`), so even a clean close returns
  the ring to whichever opener was remembered last; (b) the last frame of the maintainer's recording shows the
  Pull selected button lit, at the popup's bottom edge, so a tap meant for outside may have landed on it and
  started the queued download. Needs a device reproduction with an empty queue, so nothing downloads.

## Headline first: every answer opens with one line that stands alone

- ★★ `[reply]` **Headline first: every answer opens with one line that stands alone** — **OPEN, filed 2026-09-08. Not yet
  (D99, 2026-09-12): it waits for its own go.** The model would be asked to start every answer with one short sentence that
  carries the point and gives nothing away, so the reply-ready popup, a spoken answer and any headset card always have a good
  first line to show. Sits beside Terse mode without replacing it. No headset or PC test needed.
  **The count that decided it ran 2026-09-12:** 2 of 10 answers already opened with a sentence that stands alone, and 0 of 10
  gave anything away. By the rule the maintainer locked (D97 call 4), that poor score means build it — then they read the
  count and said not yet. **When the go comes, the first step is still to count the 2026-09-07 answer-first run the same
  way**, because that run may already be the change. Stars stay at two. [Plan](../../bonsAI-workshop/planning/49-steam-frame-features.md) ·
  [Second look § 2](../../bonsAI-workshop/planning/52-frame-features-second-look.md#2-headline-first-the-weakest-one-and-what-to-do-instead) ·
  [Bench findings § 4](../../bonsAI-workshop/planning/53-steamvr-bench-findings.md#4-the-headline-first-count-run-the-same-morning) ·
  [The count, sentence by sentence](../../bonsAI-workshop/planning/assets/53-headline-count-2026-09-12.md).

## Give the reclaimed height to the transcript

- ★★★ `[layout]` **Give the reclaimed height to the transcript** — **OPEN, measured 2026-09-16 on the Deck's built-in
  screen, no single cause, not built in plan 56.** On the Deck's own 1280 by 800 screen the panel is 454 pixels tall, not
  the 696 every earlier number assumed. There is no gap above the dock at all, because even a two-turn chat overflows the
  panel by 321 pixels and scrolls under the dock: a person sees about 143 pixels of chat, roughly three lines. The fixed
  rows take 311 of the 454 pixels before any chat: Steam's header (64), the tab bar plus its reserve (24), the chat slot
  row (54), a 12-pixel gap, and the dock (157). Getting more chat on this screen means shrinking or hiding one of those
  rows, which is a design call for the maintainer, not a fix. External-monitor record:
  [archive/30-collapsing-tab-bar.md](../../bonsAI-workshop/archive/30-collapsing-tab-bar.md) § 8 ·
  [plan 56 block 0](../../bonsAI-workshop/archive/56-feature-session-four.md#block-0--hygiene-and-three-measurements-the-session-alone-about-forty-minutes).

**The design call, 2026-10-08 ([D126](audit/maintainer-decisions-locked.md), [plan 84](../../bonsAI-workshop/planning/84-more-room-for-the-answer.md)).**
Re-measured that day: Steam's empty strip 14, Decky's title bar 34, Decky's gap 16, the tab bar 24, the ask area 162, the
answer 204 (the saved-chats row now scrolls away with the chat). The maintainer picked, over seven mockup rounds, the tab
bar in the empty strip, the chat's name in Decky's title bar, the ask area folded into the box, and Read aloud in the
answer's corner: 297 points for the answer. Every option drawn is in [the drawing](planning/assets/84-vertical-room.html).

**Status wording moved here from the roadmap entry on 2026-10-09 (docs sweep after plan 84), to keep the entry at five lines. Nothing was removed.** The entry read, word for word, until then:

- ★★★★ `[layout]` `[tabs]` **Give the reclaimed height to the transcript** — **OPEN, planned 2026-10-08 ([plan 84](../../bonsAI-workshop/planning/84-more-room-for-the-answer.md), calls in [D126](audit/maintainer-decisions-locked.md#d126--locked-2026-10-08-raised-2026-10-08--plan-84-more-room-for-the-answer-the-calls-from-seven-mockup-rounds)). Step 1, three Deck tests, passed the same night ([evidence](../../bonsAI-workshop/test-evidence/plan84-STEP1-DECK-TESTS.json)). Steps 2 and 3 (the ask area folds, Read aloud into the answer's corner) built and passed on the Deck's own screen that night too: the answer has 259 points now ([evidence](../../bonsAI-workshop/test-evidence/plan84-STEPS2-3-DECK.json)). Steps 4, 5 and 7 (the new tab bar, the chat's name with L2/R2 and the chats menu, the version in About) built and passed on the Deck the same night, with one bug sent on to step 6 ([evidence](../../bonsAI-workshop/test-evidence/plan84-STEPS4-5-7-DECK.json)); steps 6, 8 and 9 are not done.**
  On the Deck's own screen the answer gets 204 of the panel's 454 points. Picked over seven mockup rounds: the tab bar moves into the empty strip at the top, the chat's name goes in Decky's title bar, the ASK button and the context line fold into the question box, and Read aloud moves into the answer's corner.
  The answer then gets 297 points, about twice the words of a long answer on screen. [Drawing](https://claude.ai/artifact/EoRoxs11bVjfyBZ28tkM5P) · [Detail](roadmap-details.md#give-the-reclaimed-height-to-the-transcript).

**Where the build stood on 2026-10-09 ([plan 84](../../bonsAI-workshop/planning/84-more-room-for-the-answer.md) § 10).** Steps 2 and 3 (2026-10-08): the ask area measured 107 points (was 162) and the answer 259 ([evidence](../../bonsAI-workshop/test-evidence/plan84-STEPS2-3-DECK.json)). Steps 4, 5 and 7 (2026-10-08/09): the new tab bar, the chat's name with L2 and R2 and the chats menu, the version on the About tab ([evidence](../../bonsAI-workshop/test-evidence/plan84-STEPS4-5-7-DECK.json)). Step 6 (2026-10-09): the tab bar moved into the strip at the top, the other tabs lost their back arrow and name, and the answer measured 295 points ([evidence](../../bonsAI-workshop/test-evidence/plan84-STEP6-DECK.json)). The maintainer's question from the name helper, a Features entry of its own: should New chat warn when there are already eight chats.

*Moved out of the roadmap on 2026-09-21, superseded by the current summary there.*

## The floating panel inside SteamVR

- ★★★★★ `[platform]` **The floating panel inside SteamVR** — **OPEN, filed 2026-09-08; the first step is a ★★ test to find
  out.** bonsAI's panel floating over any VR game, drawn by a small program on the PC that runs SteamVR, so it serves every
  SteamVR headset and the Frame comes along. Not a Decky plugin. The in-game answer surface that is blocked on the Deck is open
  here. **Locked rule (D97):** the panel goes only through SteamVR's own panel door and never touches the game itself — in file,
  in memory or in input — because anything else risks an anti-cheat ban for someone playing online with bonsAI open. Best
  effort: each game's anti-cheat sets its own policy, and the README will say so once the panel ships.
  **Bench result, 2026-09-12: the panel works.** A panel showing a sample bonsAI answer appeared inside the headset view over a
  running SteamVR scene, with no plugin code at all, drawn entirely through SteamVR's own door. The in-headset menu is confirmed
  to be a web page, the same way the Deck's menu is. **Two things still unknown:** pointing at the panel, because the pretend
  headset has no controllers and a real one is needed; and whether the small notification card SteamVR accepted actually drew on
  screen. [Plan](../../bonsAI-workshop/planning/49-steam-frame-features.md) · [PC setup](../../bonsAI-workshop/planning/50-steamvr-pc-setup.md) ·
  [The anti-cheat rule in full](../../bonsAI-workshop/planning/52-frame-features-second-look.md#4-the-floating-panel-and-anti-cheat) ·
  [Bench findings](../../bonsAI-workshop/planning/53-steamvr-bench-findings.md) · [The picture](../../bonsAI-workshop/planning/assets/53-panel-in-headset-2026-09-12.jpg).

*Moved out of the roadmap on 2026-09-21, superseded by the current summary there.*

## One decision for three items: the SteamVR panel, leaving Decky, and reopening llama.cpp

- ★★★★★★ `[platform]` **One decision for three items: the SteamVR panel, leaving Decky, and reopening llama.cpp** —
  **OPEN, filed 2026-09-08. Not yet (D99, 2026-09-12): nothing is built until the maintainer says.** The floating panel needs
  bonsAI to run outside Decky, which the old menu-icon study (archive, plan 11) kept circling, and any model on the Frame
  itself runs through llama.cpp, not Ollama. Three entries, one question: **does bonsAI grow a second way to run.** Decide it
  once. **The gap underneath it: there is no network door into bonsAI's Python side today**, so a panel on the PC would have a
  screen and no brain.
  **The price is now known, which is what D97 call 2 asked for.** The check ran 2026-09-12: the plugin's Python side started
  outside Decky on the maintainer's Windows PC behind a fifty-line stand-in for Decky, nine calls the frontend normally makes
  all came back with a working answer, and it reached Ollama on that PC. So "run the same Python side on the PC too" is a
  priced decision rather than a guess. What is missing: a small starter program, a way for a panel to reach it on the same
  machine, and PC-shaped answers for which game is running, the speaker, and the screenshot folder. llama.cpp stays closed.
  [Plan](../../bonsAI-workshop/planning/49-steam-frame-features.md) ·
  [Second look § 5](../../bonsAI-workshop/planning/52-frame-features-second-look.md#5-the-second-way-to-run-the-gap-plan-49-underplayed) ·
  [Bench findings § 3](../../bonsAI-workshop/planning/53-steamvr-bench-findings.md#3-the-plugins-python-side-on-this-pc-it-runs).

*Moved out of the roadmap on 2026-09-21, superseded by the current summary there.*

## Flow 2b bugs

Only the open sightings from plan 70's flow 2b + 2e D-pad walks (2026-09-26) stay here. The closed ones, with their
fixes and Deck passes, are in [archive/roadmap-trimmed-2026-10-roadmap-details.md](archive/roadmap-trimmed-2026-10-roadmap-details.md).

**In carousel style, Down from "Save chat to Desktop" can land on a chip slid mostly off screen.** Found
on the Deck 2026-09-26 (plan 70, flow 2b.9). The ring landed on a chip showing only about 4% of itself at
the left edge, with the fully visible chip beside it holding no ring; Right moved the ring onto the
visible chip. Evidence `workshop:test-evidence/plan70-PRESET-ONE-LINE-03.json` (+ screenshot). **Not fixed
this wave — helper F2's guess:** Steam may be ignoring a chip's own change to "focusable" after it first
appears on screen. Needs one more Deck reading (flow L4.2) before a fix is attempted.

**Re-measured on the Deck 2026-09-26 (plan 70, flow L4.2): not reproduced in 3 tries, kept as a sighting,
not a bug.** The ring was left on "Save chat to Desktop", then the row was made to reappear by switching
to another tab and back — in all three tries the ring, the page's own active element and the highlighted
carousel slot were all the same chip, and that chip sat fully inside the visible strip, whether the
carousel had moved on its own or not. The afternoon sighting may need a different way of making the row
appear (right after an answer finishes, or a first open) rather than a tab switch. Evidence
`workshop:test-evidence/plan70-L4-CAROUSEL-READING.json` (+ screenshots).

**Three more one-off focus sightings from free play, 2026-09-26 (plan 70, flow 2b/2e), not yet reproduced
on purpose:** the newest answer's turn folded shut by itself after switching tabs and back; after
pressing Clear, nothing held the ring afterward; after picking a new character Accent, the ring landed on
"Show Developer tab" and the first LB press did not switch tabs. Recorded to check for a pattern next
time, not measured closely enough yet to fix.

## Flow L6 findings

Only the open sighting from plan 70's flow L6 Deck pass (2026-09-26, build `532b76f8`) stays here. The rest is in
[archive/roadmap-trimmed-2026-10-roadmap-details.md](archive/roadmap-trimmed-2026-10-roadmap-details.md).

**With details open, Down from "N earlier" jumps straight to the notes block.** Sighted during free play.
Expanding an older turn and walking Down from its "N earlier" row skips over the newest turn's own Retry,
question, answer and "Hide details" entirely, landing straight on the notes block underneath. Not yet
reproduced on purpose or measured further.
## Overnight run's first real run

**Run 2026-09-26, 20:03-20:04 EDT, 76 seconds, unattended.** `node scripts/deck_overnight_run.mjs` held
the Deck awake, deployed the newest build, replayed all 30 saved walks one at a time, ran this PC's own
`python scripts/verify.py --quick` (passed), and wrote its plain-words report. Nothing needed a human
mid-run — the command itself worked end to end.

**But the walks proved nothing this time.** All 30 came back showing differences. The cause is not the
walks or the build: deploying leaves the plugin's own panel closed, and the command neither reopens it
nor puts each walk back on the specific screen it is meant to start from, so every walk was compared
against the wrong starting point rather than a real regression. Some walks also compared against an
older build on top of that (their own saved build hash differs from tonight's), which the report already
says does not count as a real difference on its own.

**Next step, not yet built:** open the plugin after deploying, and start each saved walk from its own
starting screen — each walk file already says which screen that is — before replaying it. Once that is
in place, a real overnight run can put this row on the schedule. Evidence
`workshop:test-evidence/overnight-2026-09-26-200443.md` (+ `.json`).

**2026-11-19, a correction (checked for plan 108e):** a saved walk does not say which screen it starts from. Each of
the 106 walk files in the workshop's `checks` folder holds its presses, its expected landings and its run options,
and no tab and no chat. So the next step above cannot be built as written: the night run's own list has to hold each
walk's start ([plan 108e](planning/108e-finish-the-controller-test-rig.md)).

## Flow L10 findings

Only the open item from plan 70's last three Deck blocks (flows L8, L9 and L10, 2026-09-27) stays here. The rest,
which later closed, is in [archive/roadmap-trimmed-2026-10-roadmap-details.md](archive/roadmap-trimmed-2026-10-roadmap-details.md).

**New, open: walking Down while an answer is still arriving loses the ring (★★).** Header, tab, chat row,
Retry, question, Show reasoning, then the first answer part, partly off screen; three Downs do nothing,
then nothing has focus. The same walk on the finished answer is fine. Not yet known whether the
piece-by-piece drawing is involved; worth checking with it switched off. Evidence
`workshop:test-evidence/plan70-FPS-pieces.json`.

## What bonsAI costs a running game

Older dated notes moved here from the roadmap entry on 2026-09-30 (docs sweep 5, plan 78), to bring the roadmap under its size limit. Nothing was removed.

  **A worse sighting 2026-09-26,** plus a screen freeze of up to 7.6 s during a later Deck check that same
  night. **Target set by the maintainer 2026-09-27:** at least 30 frames a second in the panel while an answer
  arrives with a game running. **PARTIAL, measured 2026-09-27:** from about 12 to 36 with the decode effect off
  and 30–33 with it kept (the maintainer's call), dipping into the 20s late in long answers; the game itself
  went from 14–17 to 23–31. Rows **GAME-LIGHT-01**, **STREAM-PIECES-01** partial. Next: a Deck processor
  profile mid-answer. [Detail](roadmap-details.md#flow-l10-findings).

  **2026-09-29 (plan 76, block 3):** with Deep Rock Galactic: Survivor on its title screen, the panel's median while an answer arrived was
  84.5 frames a second (thinking 90, idle 87.5). Evidence `workshop:test-evidence/plan76-SCR-10-try2.json`.
  **2026-10-02 (plan 79):** in a live mission, stopped on a level-up menu, the panel held about 69 frames a second while answers
  arrived, and the game 43 to 44 against 45 idle. Not yet tried in a real fight. Evidence `workshop:test-evidence/plan79-SCR-10-MISSION.json`.

**Step 0 of plan 108b, 2026-11-23 (the readings that bear on this entry), in plain words:**
  An idle AI beside the light game (Deep Rock Galactic: Survivor) took free memory from about 7,150 MB to 1,476 MB within 30 seconds (`workshop:test-evidence/plan108b-P108B-S0-IDLE-HOLD.json`). Starting the game on top of a loaded AI took free memory down to about 2,200 MB and pushed 955 MB into swap, while a clean start never went below about 7,600 MB (`workshop:test-evidence/plan108b-P108B-S0-GAME-START.json`). With no game, the first words came after about 9 seconds cold and about 1 second warm; beside the game the cold question was stopped by the plugin's own low-memory warning (`workshop:test-evidence/plan108b-P108B-S0-COLD-WARM.json`). So the AI costs a game real memory even when idle, and letting it go when a game starts is worth about 4.2 GB (`workshop:test-evidence/plan108b-P108B-GAME-START-01.json`). The frame rate with the AI loaded beside a game was not taken, and the Deck's God of War case was skipped by the maintainer's call.

## A faded ghost of the tab bar is left drawn over the chip row after touching the screen

Older dated notes moved here from the roadmap entry on 2026-10-01 (docs sweep 14, plan 78), to bring the roadmap under its size limit. Nothing was removed.

  **2026-09-28 (plan 76, build `39c17312`):** not reproduced with the D-pad. 66 samples over 15 s after Show details → Session and one D-pad press, exactly one tab bar drawn each time. The touch half still needs a person. Evidence `workshop:test-evidence/plan76-P76-M-TABBAR-GHOST.json`.

Moved here from the roadmap entry on 2026-10-18 (plan 96 docs sweep, to keep the entry at five lines). Nothing was removed.

  **2026-10-03 (plan 81):** one pretend touch showed no ghost ([note](archive/roadmap-trimmed-2026-10-roadmap.md#plan-81-note-one-pretend-touch-showed-no-ghost)). **2026-10-09 (plan 84):** the drop-down strip is gone from the code ([note](archive/roadmap-trimmed-2026-10-roadmap.md#plan-84-note-the-drop-down-strip-is-gone)).

## A press that never opens its box (parental lock on) can leave a stale "return the ring here" note behind

Moved here from the roadmap entry on 2026-10-02 (docs sweep, plan 79), to keep the roadmap under its size limit. Nothing was removed.

  **2026-09-29 (plan 77 block 2, row P77-OLLAMA-NOBOX-NOTE):** the box half PASSED: the Update, Tier 1 and Tier 2 boxes open on "Not now" and B returns the ring. The parental-lock half **still owed**: it needs Steam Family View with a PIN, so it is on the maintainer's checks page; the no-box half rests on unit tests. Evidence `workshop:test-evidence/plan77-BLOCK2-CHATS-BACKEND.json`.

## Reloading the plugin while a heavy game is running can leave Steam's interface gone until the Deck is restarted

Moved here from the roadmap entry on 2026-10-03 (plan 81 paperwork 8), to keep the entry short. Nothing was removed.

In block 3d a reload during a game's start was also followed by the game's window never coming to the front (twice: Deep Rock Galactic: Survivor, Half-Life 2). Related: the entry above about the Home screen in front of a game.

**2026-10-03 (plan 81, Deck block 6, build `7e963807`):** a developer reload with a game running did not freeze Steam in either try, so the 2026-10-01 freeze was not reproduced. With plenty of memory the Decky tab was missing for about 1 min 40 s until Quick Access was closed and reopened; with the AI loaded and 2.4 to 3.4 GB free the plugin was back in about 45 s. The maintainer's call on marking it accepted is open (plan 81, question 3). Evidence `workshop:test-evidence/plan81-P81-RELOAD-LOOK.json`.

## Plan 107 sweep K4 notes moved from the roadmap (2026-11-20)

Moved to make room, word for word; a short note of the same entry stays in the roadmap. Nothing deleted.

**Other size watchers made in the plugin's own window may react late on the Deck** (the older dated notes):
  **Measured 2026-11-20 (plan 107 block C1, build `07d48537d`, the Deck's own screen; one 8.5 s bar from a small model pull, since the library is too short):** nothing answered late. The question box moved 56 px in the same frame as the bar, both ways, and no later jump was seen. The chip row was not on screen, and the help strip, the card and the panel height guard were not measured. **Measured, not seen; lane FW did not run.** It goes to the maintainer as a yes-or-no: close as not reproduced? Row **P107-FW-LATE-WATCHERS-01**: not run. Evidence `workshop:test-evidence/plan107-P107-M-WATCH-01.json`.

**On the Developer tab with no test chips pinned, the last row ("Frozen test chips") can sit under the Open all band at the bottom of the page** (the older dated notes):
  **Measured 2026-11-19 (plan 107, build `ecbfaf7bb`, the Deck's own screen, no test chips pinned, logging section open):** the last row clears the help strip by 99.9 px and the "Open all" band by 63.9 px at the first landing, and the band by 45.9 px after coming back from "Open all"; no negative gap at any stop; the help strip is 117.7 px tall on that row (`workshop:test-evidence/plan107-M-TAIL.json`). **Measured, not seen; no fix lane ran.** It goes to the maintainer as a yes-or-no: close as not reproduced? Row **P107-FT-DEV-TAIL-01** in [testing-plan-107.md](testing-plan-107.md): no lane ran.

**Maintainer's ask: the README clips look choppy and blotchy; refilm them at 60 to 90 frames a second** (the older dated notes):
  **Plan 97 (call 1, [D134](audit/maintainer-decisions-locked.md#d134--locked-2026-10-22-raised-2026-10-22--plan-97-the-bug-list-and-the-verify-list-toward-zero-the-second-sweep-the-ten-calls)):** out of plan 97: a filming job for the maintainer's PC and camera settings, not a helper's. Stays open. **Plan 105 (lane DF): not refilmed (weekly budget); stays open.**

**Headline first: every answer opens with one line that stands alone** (the older dated notes):
  **Deck 2026-11-17 (plan 106 block W1, build `4dfa35f7e`):** two questions opened with one short sentence that carries the point (PASS); the ending question's opening names the final boss and an outcome (UNCLEAR: the question asked for it); no pictures (`workshop:test-evidence/plan106-P105-HEADLINE-01.json`). An ending question's whole answer now sits inside one spoiler cover ([D143](audit/maintainer-decisions-locked.md#d143--locked-2026-11-17-raised-2026-11-17--plan-106-plan-105s-wrap-up-the-eight-calls) addendum, `2eef601e2`; row **P106-ENDING-COVER-01**).

**If only the screen side reloads, the last answer's note offer can show again** (the older dated notes):
  **Fixed 2026-10-14 (plan 93, `0e619d7c`):** a kept or dismissed offer is remembered across a screen-only reload. Owes row **P93-B6-NOTE-OFFER** on the Deck; proven by its tests only so far (the rig cannot reload only the screen side; a possible route is reloading only Steam's Quick Access page, not run).

**Maintainer's ask: sweep every tab for buttons that are lopsided, pressed against an edge or too small for their words** (the older dated notes):
  **Fixed 2026-10-18 (plan 96 F25, commits `098e8a08`, `a978d095`, `0fd1818b`, `a29f9eb0`):** the Developer tab's rows got the Settings side gap, About's long link wraps, the Ask pill takes its content's width (measured: `workshop:test-evidence/plan96-P96-F25-ASK-PILL.json`, content 56 px in 51), and the look check skips full-bleed rows and the chat's own rows. Owes **QA-LOOK-01** on the new build, on every tab.

**The notes list's switch and Remove, and Keep on a note card, changed only after the Deck answered** (the older dated notes):
  **Deck 2026-11-20 (plan 107 block A2b, build `07d48537d`): Remove PASSED** (the row dims to 0.45 within 23 ms of the press and is gone at 56 ms; the count fell by one; both test notes removed through the sheet). **UNCLEAR:** Keep reading "Saving…" and the switch flipping at the press (the press could not be stamped). Still owed (`workshop:test-evidence/plan107-CANCEL1118-NOTES.json`).

**Stop in the middle of an answer closes the reply from another thread, which could wait on a stalled stream** (the older dated notes):
  **Deck 2026-11-20 (plan 107 block C1b, build `07d48537d`, the Deck's own screen): measured, not a strict pass.** Two tries: the words already written stayed (232 and 561 characters) and the "Stopped - partial answer kept." notice came with the Stop button gone in one frame, 413 ms and 360 ms after the stopwatch started. The press itself could not be stamped, so those are upper bounds, not a pass of the one-second part (`workshop:test-evidence/plan107-P107-A3-STOP-STALL-01.json`).

**The first popup says the download is about 4.6 GB; the real total is about 6.1 GB (about 6.9 GB with the speech models and the voice engine)** (the older dated notes):
  **Fixed 2026-11-17 (plan 105 lane D3, commits `646ae39b4` to `66dc60bfe`):** the first-time setup is one screen with a checklist of the downloads, and its totals are put right (about 6.9 GB in all, counting Ollama and the voice engine). Owes row **P105-FIRST-RUN-STEPS-01** (landed 2026-11-17; the box half passed on the Deck in block D3a, the maintainer's own run is owed).

**In Browse models, "Type a model name by hand": the D-pad cannot reach the text field** (the older dated notes):
  **Deck 2026-11-20 (plan 107 block C1b, build `07d48537d`, the Deck's own screen): the walk passed.** After A on the chip the ring sat on the close x; two Lefts reached the field (the greyed Pull took the ring on the way), the third Left held, Right twice came back to the x, A on the field brought Steam's keyboard and nothing downloaded, B closed the keyboard and the second B closed only the row. **Failed:** Up or Down out of the field and back lands on the close x, not the field (filed in Bugs). **Could not run:** the typed-name and slash-name halves (the rig cannot type into that field). Row **P107-P1-TYPED-NAME-01** stays open for those (`workshop:test-evidence/plan107-P107-P1-TYPED-NAME-01.json`).

**A Cancel that fails leaves the card on "Stopping" for good, and turning Internet downloads off does not stop a download already running** (the older dated notes):
  **Deck 2026-11-17 (block W1c):** turning Internet downloads off in the middle of a run ended it in under about 3 s with nothing left (`workshop:test-evidence/plan106-P106-OLLAMA-CANCEL-01.json`, row **P106-OLLAMA-CANCEL-01**). **Tests only:** a failed Cancel putting the button back (not made to happen on the Deck), the parental lock stopping a download, a stopped library download leaving no half file and the speech model download hearing a stop.

**On a fresh install, the starter-models box is taller than the Deck's screen: its title and the line saying where Ollama downloads from are hidden** (the older dated notes):
  **Fixed 2026-11-09:** the box has a fixed height; its title and site lines stay put, and Down and Up scroll the rest with a "More below" line. Proven by its tests' arithmetic (fits at Normal and at Large text). Owes **P103-STARTER-BOX-01** on the maintainer's checks page (needs a fresh install). **Deck 2026-11-20 (plan 107 block A1b): COULD NOT RUN:** the "Install the starter set" button is not drawn on a Deck that has its models (`workshop:test-evidence/plan107-P103-STARTER-BOX-01.json`). Open point for you: the paragraph explaining "Turn on and download" sits last, hidden until Down.

**A faded ghost of the tab bar is left drawn over the chip row after touching the screen** (the older dated notes):
  **Still owed: the maintainer's touch check** (**TAB-BAR-GHOST-01**); the rig cannot touch the screen, so the pop-up route is all the Deck run could show. The maintainer's call of 2026-10-18, the plan 96 hand check and the older notes: [roadmap-details.md](archive/roadmap-details-closed.md#plan-97-third-sweep-notes-moved-from-the-roadmap-2026-10-22); scoping note [plan96-scope-ghost-tab-bar.md](audit/plan96-scope-ghost-tab-bar.md).

**Developer option: sections open and close by themselves as the D-pad walks through them** (the older dated notes):
  **Deck 2026-11-17 (plan 106 block W1, build `4dfa35f7e`): five landings PASS**, within 0.4 px on every one of 91 to 92 frames; the 4 px settle on Reply style was not seen (`workshop:test-evidence/plan106-P105-SECTIONS-AUTO-01.json`). **Still owed:** a section opening above the ring with the tab scrolled to its end (could not run; **not produced in three more rounds on 2026-11-20, plan 107 block B1: the page was never at its end, so it goes to the maintainer's yes-or-no list**, `workshop:test-evidence/plan107-P106-SECTIONS-ABOVE-RING-01.json`); row **P105-SECTIONS-AUTO-01**.

**First-time setup: bring back the starter set and make it simpler** (the older dated notes):
  **Built 2026-11-17:** one first screen with a checklist of five downloads (sizes, sites, tick boxes), the real Internet downloads switch, OK grey until the switch is on and saved, "Use the AI on my PC" and "Not now"; the totals are put right (about 6.9 GB in all); what was left out stays out later; the run shows on the empty chat as a card with Stop; the first mic press offers its downloads. **Deck 2026-11-17 (block D3a, build `94a561bbf`): the box half PASSED on the Deck's own screen** (the box fits the screen, the ring starts on "Not now", grey OK starts nothing and moves the ring to the switch, no line wraps; `workshop:test-evidence/plan105-P105-FIRST-RUN-STEPS-01.json`; after that run the header read "New chat" until the test chat was picked again, and block D3b's put-back check found the maintainer's chat open). **Still owed:** the full flow by the maintainer's hands. **Not run this plan:** the stand-in block S2 (Decky's panel crashes on this PC until Steam is restarted). Row **P105-FIRST-RUN-STEPS-01**.
**Cancel on a model download was only heard when Ollama printed a line, and three short setup steps did not hear it at all** (the older dated note):
  Deck 2026-11-19 (build `bf446f1bc`): a Cancel part way through a download ended the card in 382 ms (`workshop:test-evidence/cancel1118-PULL-MID.json`). **Row CANCEL1118-PULL-EARLY COULD NOT RUN** (`workshop:test-evidence/cancel1118-PULL-EARLY.json`): the rig cannot get the ring onto Cancel in the download's first second (megabytes show about 1.4 s after the card), so that case is proven by tests only and stays owed, by hand if ever. Steps in `workshop:planning/assets/cancel1118-runbook-A.md`.

**Picking a chat from the "new chat" spot, when that chat cannot be read, returns to the chat underneath, not to the new-chat spot** (the older dated note):
  **Deck 2026-11-20 (plan 107 block B1, build `07d48537d`): half passed.** The header stayed "New chat", the ring stayed on the chat's name and a healthy chat opened afterwards. But the toast's second line read "You are back in the chat you were in." instead of "You are still on a new chat.": the driver reached "New chat" with the + icon (an unsaved new chat), not with LT past the newest chat, which is the spot the fix covers. **Still owed:** run it again by the LT route (`workshop:test-evidence/plan107-P107-A4-CHAT-UNREADABLE-01.json`; the + case is filed in Bugs).

**After Remove on the library succeeds, the "Removing…" line goes a moment before the Update and Remove buttons do** (the older dated note):
  **Deck 2026-11-20 (plan 107 block C1b, build `07d48537d`):** the done-line half read "✓ Library ready." with one tick (not two), also after closing and reopening Quick Access, but that line was already on screen before the download, so it proves the end state and not a fresh write. The same-frame half is UNCLEAR: Quick Access is not drawn while the Remove box is up, so the recorder never saw the line (`workshop:test-evidence/plan107-P107-D2-LIBRARY-REMOVE-01.json`). Still owed.

**On the Deck's own screen, Quick Access closes itself when one of bonsAI's boxes opens, and afterwards the ring is on the tab strip** (the older notes):
  Seen with the "Turn on internet downloads?" box, the AI models box and the notes sheet. After the box closes, Quick Access has to be opened again and the ring starts on the tab strip, not on the control that opened the box, so "the ring is back on Update after B" could not be observed. Not yet known whether this is Steam's own behaviour on the small screen. Evidence `workshop:test-evidence/plan107-P105-OLLAMA-BUTTONS-01.json`; handovers `workshop:planning/assets/107-handover-A1b.md` and `107-handover-A2.md`.
  **Also seen 2026-11-20 (plan 107 block C1b):** with the "Remove knowledge base?" box and with the AI models box after a pull; it made the "Removing the library…" line impossible to catch.

## Plan 107 sweep K5 notes moved from the roadmap (2026-11-20)

Moved to make room, word for word; a short note of the same entry stays in the roadmap. Nothing deleted.

**On Search, Permissions and About, the D-pad could not reach the download bar's Cancel** (the Deck note before the About run):
  **Deck 2026-11-20 (block B4, build `606388d72`): Permissions and Search PASS** (`workshop:test-evidence/plan107-P107-X2-CANCEL-ROUTES-01.json`). **About PASS (block C2, builds `606388d72` and `2369ed392`):** the bar shows a Cancel button and no X sign; one Down from "Bugs & Feature Requests" lands on it, one Up returns, A on it stops the download ("Update cancelled", nothing left) (`workshop:test-evidence/plan107-P107-X2-CANCEL-ROUTES-01-about.json`, `-about-try2.json`).

**The voice engine's build fetches its compiler without a check, and the download sites named are not complete** (the Deck note of 2026-11-17):
  **Deck 2026-11-17 (block W1e, build `127fadad9`, the maintainer's yes to a real install):** the voice install's card passed (the ring on its Cancel, the site line whole, Cancel ended the install, the second install finished; `workshop:test-evidence/plan106-P105-JOB-CARD-ELSEWHERE-01-w1e-V1.json`). The checksum and the unsigned-source refusal are proven by tests only.

## Plan 107 sweep K6 notes moved from the roadmap (2026-11-20)

Moved to make room, word for word; a short note of the same entry stays in the roadmap. Nothing deleted.

**An ending question's whole answer sits inside one spoiler cover** (the Deck notes of 2026-11-17 and 2026-11-20):
  While the answer writes only the "Spoiler hidden until complete" chip shows; when done, one closed cover holds the whole answer, opening sentence included. **Deck 2026-11-17 (block W1d, build `2eef601e2`): PASS** for the cover, the opened cover, and two questions that should not be covered (`workshop:test-evidence/plan106-P106-ENDING-COVER-01.json`). **2026-11-17 UNCLEAR on the opening (one 124-character sentence); Deck 2026-11-20 (plan 107 block A2, build `ecbfaf7bb`, the Deck's own screen): the opening PASSES** (104 and 76 characters, one sentence each, one closed cover each time; a control question was not covered). **Still owed:** the follow-up choice is drawn outside the cover, a call for the maintainer (in Bugs); the "Spoiler hidden until complete" chip was not seen (answers finish in 4 to 5 seconds). Row **P106-ENDING-COVER-01**, `workshop:test-evidence/plan107-P106-ENDING-COVER-01.json`.

**A long answer is cut into sections while it writes, so nothing changes when it finishes (its newest line also follows into view while it writes)** (the notes of 2026-11-17 (block D1)):
  The newest line now follows into view while a long answer writes, even with the ring on the answer. **Deck 2026-11-17 (block D1, build `60fb81b61`), row P105-ANSWER-FOLLOW-01:** case A (nothing holding the ring) passed: the scroll position went 6 to 288 and the newest line was in view at every sample. Case B (ring on the answer's first paragraph) stays put by design, since the ring stays in view first. The newest line sat 71 to 86 px above the dock, wider than the planned 50 px. Evidence `workshop:test-evidence/plan105-P105-ANSWER-FOLLOW-01.json`. A related Bugs entry covers the page stopping 147 px short at the end. Older notes: [Detail](archive/roadmap-details-closed.md#plan-105-notes-moved-from-the-roadmap-2026-11-17) · [plan 69](../../bonsAI-workshop/planning/69-streamed-answers-scramble.md).

**Picking a chat from the "new chat" spot, when that chat cannot be read, returns to the chat underneath, not to the new-chat spot** (the Deck runs of 2026-11-20):
  **Deck 2026-11-20 (plan 107 block B1):** half passed (header and ring right; the second line's words wrong, because the Deck used +). [Full note](roadmap-details.md#plan-107-sweep-k4-notes-moved-from-the-roadmap-2026-11-20). **Deck 2026-11-20 (plan 107 blocks B2 and B3, build `794f77093`):** run 2 could not produce the toast (the menu did not list the placed chat; `workshop:test-evidence/plan107-P107-A4-CHAT-UNREADABLE-01-try2.json`). Run 3: toast, header "New chat" and ring on the name pass; the second line still read "You are back in the chat you were in." twice, because the Deck used + (fixed in the entry below; `workshop:test-evidence/plan107-P107-A4-CHAT-UNREADABLE-01-try3.json`). A fourth run (block B4) passed the + route; the LT new-chat route is still owed.

## Plan 108 notes moved from the roadmap (2026-11-23)

Moved word for word by the plan 108 bookkeeper (round 1 close), to make room in the roadmap. Each block names the entry it stood in; the entry keeps a shorter note and a link here. Nothing deleted.

**A question asked while a heavy game runs can use all the Deck's memory and freeze it (the Deck note of 2026-11-20, as it stood):**
  **Deck 2026-11-20 (plan 107 block Z, the OUTSIDE screen live, build `34dfb8d91fac`, God of War running):** the warning showed (about 3,871 MB free, about 5,872 MB needed) and the ring part PASSES (one Down then one Up reaches "Ask anyway"; Down from the warning's words reaches it). **The press, MEASURED:** the AI loaded, free memory fell to 1,323 MB with about 6,600 MB of swap in use, and after 180.2 seconds the plugin showed "Ollama did not finish within 180 seconds for model gemma4:e2b-it-qat." No answer; the Deck did not freeze; the game was closed afterwards. **An open call for the maintainer:** is a three-minute wait ending in a failure acceptable, and should the warning say an answer is unlikely; it needs a drawing first. **Still owed:** the Deck's own screen half of "Ask anyway" (`workshop:test-evidence/plan107-P107-ASK-ANYWAY-HEAVY-01.json`, `workshop:test-evidence/plan107-P107-ASK-ANYWAY-HEAVY-01-press.json`).

**The box before the first downloads (the Deck note of 2026-11-20, as it stood):**
  **Fixed 2026-11-09 (plan 103 lane F2).** **Plan 107 lane N1 (2026-11-20, `a1f0e8534`) shortened the box to 59 to 95 words in its four forms, nothing to scroll: "More below" no longer shows.** **Deck 2026-11-20 (plan 107 block W1, the Deck's own screen, build `e7478cc84df3`), the downloads-off form ("Turn on internet downloads?"):** it fits (124 to 410 inside 40 to 492), nothing scrolls, all six sites are named and Cancel installs nothing; its body is 102 words, above the 95 the step list expected (N1's pick said about 80): a point for the maintainer, not a new bug (`workshop:test-evidence/plan107-P103-STARTER-BOX-01-try2.json`). **Still owed:** the downloads-on form ("Also install the starter models?") and the ring's return after Cancel; rows **P103-STARTER-BOX-01** and **P107-N1-SHORT-BOX-01**. [Full note](roadmap-details.md#plan-107-sweep-k4-notes-moved-from-the-roadmap-2026-11-20).

**The voice engine's Reinstall (the Deck note of 2026-11-20, as it stood):**
  Owes row **P107-R1-REINSTALL-01** in [testing-plan-107.md](testing-plan-107.md), the size line only. **Deck 2026-11-20 (plan 107 block C2b, build `606388d72`): both halves PASS** (about 91 s; a Cancel while building left a state Install recovered from). **Size line UNCLEAR:** the 500 MB build image was already on the Deck; it needs a Deck with no build image (the wipe keeps podman's images). **For the maintainer:** a cancelled Reinstall leaves no engine and no speech model until Install is pressed (the line under the button says so) (`workshop:test-evidence/plan107-P107-R1-REINSTALL-01.json`).

**Show details strip (the Deck note of 2026-11-09, as it stood):**
  The strip and the chip grid now have their own D-pad stops, and a chip-to-chip step moves the ring while the page lacks focus. **Deck 2026-11-09 (plan 103 block D0b, old build, 15 tries):** the strip was reached by one Down when the newest answer had no notes line above it; with one, the first Down landed on the notes line and the second on the strip. The page never lost focus, so the strip was always reachable and the sighting's "cannot be reached" did not happen (`workshop:test-evidence/plan103-P103-M-DETAILS-STRIP.json`).

**After you stop an answer, leave and come back (the Deck note of 2026-11-20, as it stood):**
  **Deck 2026-11-20 (plan 107 block B2, build `794f77093`): passed by the session's reading, the driver's note kept.** After stop, leave and return, nothing was drawn under the answer; twelve Downs reached a visible chip, the question box and Ask, never Retry, never the hidden Show details copy; the control passes. **The driver wrote UNCLEAR** because one landing inside the answer (after the page scrolled) sat 70 px above the one before; **the session reads that as the normal order inside an answer.** Evidence `workshop:test-evidence/plan107-P107-FL-STOPPED-DOWN-01.json`.

## Finish the controller test rig: older note, moved from the roadmap 2026-11-24

Moved word for word to make room under the roadmap's size limit.

**Seen 2026-11-20 (plan 107 block C1b):** the rig cannot type into a text field that Steam draws in the Big Picture page (the AI models box's name field); `deck_typeText` works only inside the Quick Access panel, so typed-name checks need a person's hand.

## Plan 108 sweep notes moved from the roadmap (2026-11-24)

Moved word for word by the bookkeeper while adding the Auto mode and memory bar entries, to make room in the roadmap. Each block names the entry it stood in; the entry keeps a shorter note and a link here. Nothing deleted.

**The first popup says the download is about 4.6 GB; the real total is about 6.1 GB (the Deck note of 2026-11-20, as it stood):**
  **Deck 2026-11-20 (plan 107 block W2a, the Deck's own screen, build `e7478cc84df3`):** the popup read "about 6.9 GB in all" and its total moved 6.9, 6.6, 6.1 and 5.8 GB with the ticks; the new files came to about 7.38 GB, because Ollama takes 2.49 GB once unpacked against "about 1.5 GB" in the popup (its download): a note for the maintainer, not a fail (`workshop:test-evidence/plan107-P105-FIRST-RUN-STEPS-01.json`).

**On Main, the download bar's Cancel (the Deck note of 2026-11-20, as it stood):**
  **Deck 2026-11-20 (blocks B4 and C2): Permissions, Search and About PASS** (one Down lands on the bar's Cancel, one Up returns, A stops the download; no X sign; `workshop:test-evidence/plan107-P107-X2-CANCEL-ROUTES-01-about-try2.json`).

**Chat controls that did not react or failed silently (the Deck note of 2026-11-20, as it stood):**
  **Deck 2026-11-20 (plan 107 block S3, the OUTSIDE screen live): the "Summing up" half COULD NOT RUN again:** a chat placed on disk is not listed until the plugin reloads, and the test chat's menu reads "Sum up again" (`workshop:test-evidence/plan107-CANCEL1118-CHATS.json`).

**Finish the controller test rig (the round 2 note of 2026-11-23, as it stood):**
  **Round 2 (2026-11-23):** the night command, its page and the film command passed on the Deck; the timer wake passed, the network wake waits on a cable; the ring read from a picture missed its line and is parked, like Bluetooth runs ([shelved](roadmap-shelved.md)). 

**First-time setup: bring back the starter set and make it simpler (the Deck note of 2026-11-20, as it stood):**
  **Deck 2026-11-20 (plan 107 block W2a, the Deck's own screen, build `e7478cc84df3`): the whole first-time setup passed by the rig on all seven lettered parts of row P105-FIRST-RUN-STEPS-01** (the popup fits, grey OK starts nothing, the totals read 6.9, 6.6, 6.1 and 5.8 GB, the switch saves, one Down from it lands on OK, the card shows with Stop, "The AI is ready on this Deck" after 3.5 minutes; 21 presses to OK, 24 to the card) (`workshop:test-evidence/plan107-P105-FIRST-RUN-STEPS-01.json`).

**Clear all data (the Deck note of 2026-11-20, as it stood):**
  **Deck 2026-11-20 (plan 107 block W1, the Deck's own screen, build `e7478cc84df3`; two wipes):** "Clearing…" showed (716 ms, then 217 ms), the box closed by itself and the first-time popup opened; the whole wipe took under a second. **Still owed: "from the press"**, because the press was not stamped and the gap to "Clearing…" was not measured (`workshop:test-evidence/plan107-CANCEL1118-CLEAR-ALL.json`, `plan107-CANCEL1118-CLEAR-ALL-second.json`).

**"Ask anyway" sits inside the warning's own bubble (the Deck note of 2026-11-20, as it stood):**
  **Deck 2026-11-20 (block Z, the OUTSIDE screen live, build `34dfb8d91fac`): passed in part.** The button sits inside the bubble under a 0.99 px line, the fill has two see-through stops, and the ring routes PASS. **Owed:** the Deck's own screen (see the heavy-game entry), the maintainer's eye on the picture (checks page), two character accents, B on the button with three Lefts, the reloaded warning and a "Helpful" row picture (a warning has none; Down from the button reaches "Show details") (`workshop:test-evidence/plan107-P107-L1-ASK-ANYWAY-LOOK-01.json`).

**AI model downloads are handed on to a storage site (the Deck note of 2026-11-20, as it stood):**
  **Deck 2026-11-20 (block W1, the Deck's own screen, build `e7478cc84df3`):** the "Turn on internet downloads?" box named all six sites, `cloudflarestorage.com` among them, and so did the first-time popup (`workshop:test-evidence/plan107-P103-STARTER-BOX-01-try2.json`, `plan107-P105-FIRST-RUN-STEPS-01.json`); the other forms are not yet seen.

## Notes moved from the shelved roadmap, 2026-12-06 (plan 110)

Moved word for word to make room in the shelved roadmap.

- ★★★★★ `[platform]` **Global quick-launch macro** — **shelved 2026-09-19.** The maintainer said drop it. It never ran on
  real hardware. The Guide-chord notes stay in [troubleshooting.md](troubleshooting.md) § 5.
  [Decision D113](audit/maintainer-decisions-locked.md#d113--locked-2026-09-19-raised-2026-09-18--plan-61-automated-verification-session-the-thirteen-questions).

- ★★ `[ui]` **Glance view: the answer alone, in big text** — **shelved 2026-09-12.** From the popup, the menu would show
  only the answer, large, with the chips, question box and tab bar out of the way. Open, read, close in a couple of
  seconds; B returns to the full panel. The maintainer shelved it: too much UI change, not ready.
  [Decision D97](audit/maintainer-decisions-locked.md#d97--locked-2026-09-12-raised-2026-09-11--the-frame-features-four-calls-the-tips-go-the-voice-shape-and-the-anti-cheat-rule) · [Mockup and press list](../../bonsAI-workshop/planning/52-frame-features-second-look.md#6-glance-view-the-brief-and-the-mockup) · [Drawing](https://claude.ai/code/artifact/c48fb3e2-38ef-4c91-997c-c515353eec96).

## Notes moved from the roadmap 2026-12-14 (plan 111 sweep K0)

Older dated notes of the Verify entries below, moved here word for word to keep the roadmap inside its size ceiling.

### Auto mode: bonsAI picks the mode and the model for you

Passed on the Deck 2026-12-11 (build `928f0c438`): the menu line, the button reading "Auto" and it still reading "Auto" after the panel is reopened (**P110B-MENU-01**, `workshop:test-evidence/plan110-P110B-MENU-01-b5.json`); Speed, Strategy and Expert picked with their reasons, each under 2 ms, no question words in the log (**P110B-PICK-01**, `workshop:test-evidence/plan110-P110B-PICK-01-b5.json`); the choice buttons come back after a plugin restart, under Auto and with Strategy picked by hand, and a press answers in Strategy (**P110B-STRATEGY-01**, reload half, block 6, build `275c3f3df`, `workshop:test-evidence/plan110-P110B-STRATEGY-01-b6.json`, `workshop:test-evidence/plan110-P110B-STRATEGY-02-b6.json`; the chat switch, `workshop:test-evidence/plan110-P110B-SWITCH-CHAT-01-b6.json`); a follow-up keeps Strategy, "Is it co-op?" and a thank-you go to Speed, "tell me more" carries on (**P110B-FOLLOW-01**, rerun on the reworked rules in block 7, 5 of 5, `workshop:test-evidence/plan110-P110B-FOLLOW-01-b7.json`); the step-by-step picks (**P110B-PICK-01**, block 7, 3 of 3, `workshop:test-evidence/plan110-P110B-PICK-01-b7.json`); Strategy's buttons and checklist under Auto, a tick surviving a reload (**P110B-STRATEGY-01** PASS, `workshop:test-evidence/plan110-P110B-STRATEGY-01-b7.json`; a typed follow-up starts a new list by design); a mode picked by hand wins, with today's warning and with no Auto line (**P110B-HAND-WINS-01**, `workshop:test-evidence/plan110-P110B-HAND-WINS-01-b5b.json`); the free-play sweep with the menu open (**QA-FREE-PLAY-01** and the look check, `workshop:test-evidence/plan110-QA-FREE-PLAY-01-main-menu-b5.json`; own screen only).

**On this PC:** the rules agree with 40 of 40 hand marks, 9 of 9 pairs, 20 of 20 and 4 of 4 held-back questions and pairs, and the auditor's 40 fresh questions, with no crash question sent to Speed (**P110B-S0-RULES** PASS, `workshop:test-evidence/plan110b-P110B-S0-RULES.json`).

## Notes moved from the roadmap 2026-12-15 (plan 111 sweep K3)

Older dated notes of open roadmap entries, moved to keep the roadmap under its size limit, word for word.

**Auto mode: bonsAI picks the mode and the model for you**

**Still owed:** your hand checks P110B-HAND-01 and P110B-TOUCH-01 (the Auto line), and both sweeps (QA-FREE-PLAY-01 and QA-LOOK-01) on the outside screen with the menu open; a tap on a Strategy chip was not run (none offered). The older Strategy list that stayed hidden after a Speed answer is fixed and passed on the Deck 2026-12-15 (row P111-AS-HIDDEN-LIST-01; see Done). The step-by-step bug, the "same as the last answer" bug and the vanishing buttons are closed (see Done); three misses are known: "Step by step please" after Strategy goes to Expert, an item named "Strategy Guide", and a follow-up of nine words. Rows P110B-* in [testing-plan-110.md](testing-plan-110.md). Not in version one: stepping up when the Speed model keeps getting things wrong, and anything about the battery.

**A spoiler-chance rating for the chat's own summary**

A chat summed up before this build, summed up again, now counts every turn up to the last covered one, so an ending answered early no longer reads low (`cd427285e`). Warning the AI about a risky summary failed twice and was dropped by the maintainer's word (`plan108c-P108C-REPEAT-02.json`).

**A spoiler-chance rating for the chat's own summary**

**On the Deck, 2026-12-01 (build `0219952433c8`, the Deck's own screen):** the high and low lines, the card, the D-pad rows, Stop during a first summary and an old summary all passed; the full list with its evidence files is in [the long notes](roadmap-details-2.md#notes-moved-from-the-roadmap-2026-12-14-plan-111-sweep-k0).

**Smoother D-pad scrolling: the page slides to its new place instead of jumping**

**Re-run on the Deck 2026-12-02 (plan 109 block D2, for lane AF1):** Settings, the Developer slides, the fast-press leg and the four other tabs PASS; the landings leg and the Developer tab's end places were UNCLEAR (the two extra stops then came from a captured error entry that lane BG1 removed on 2026-12-11; see Done). Numbers and evidence files: [the long notes](roadmap-details-2.md#notes-moved-from-the-roadmap-2026-12-14-plan-111-sweep-k0).

**On Show details, A leaves the ring on the "Hide details" line, and the first chip is two Downs away; with a long Session list the ring walks all of it first**

**Deck 2026-12-15 (`workshop:test-evidence/plan111-P111-SD-SESSION-LIST-01.json`): the list itself passes** (five newest, "Show all 21", A lists all 21 with the ring whole on the oldest, every question visited once each way, reopened = five again). The seven-press line could not hold: a chat that has summed itself up has a "What the AI remembers" card in the same box that takes 6 presses first, so "Show all 21" was press 14, not 7; whether that card stop is wanted is the maintainer's call.

**On an answer section taller than the visible chat, the ring's outline runs past the bottom bar, across the "Show details" line and the question box**

**Deck 2026-12-02 (plan 109 block D1, build `e002afce1`): PASS with one UNCLEAR line.** Sections landed at their bottom end at the bar (351.0 to 351.6 against 351); the short last section showed all four sides; one Down walk brought each section into view. **UNCLEAR:** a tall section lined up at its top has its frame running 17 to 33 points under the bar, where it fades (`workshop:test-evidence/plan109-P109-RO1-TALL-FRAME-01.json`).

**On an opened ending cover, Up from the follow-up's first button did not go back to "tap to hide"**

**Deck 2026-12-14 (plan 111 block M3), before the fix:** Down from the "Your question" row landed on "Answer, part 1", not "tap to hide" (MEASURED); the Up walk was UNCLEAR, because neither covered answer held an underlined word (`workshop:test-evidence/plan111-P111-M3-COVER-WORD-UP.json`).

**After you stop an answer, leave that chat and come back, Down from the answer loops and never reaches the question box**

**Deck 2026-12-01 (plan 109 block A2, a re-run): UNCLEAR overall.** Five of six rounds produced a stopped answer and all five passed (twelve Downs reached the question box, no repeat, ring never on Retry or a hidden copy); round a2 could not make the case twice (the answer finished before Stop), so "six of six" is not met. That round also found the Stop-turns-into-mic press (in Verify). Evidence `workshop:test-evidence/plan109-P107-FL-STOPPED-DOWN-01.json`.

**While an answer is being written, the page jitters and flickers as it scrolls**

**Block 5 (no game):** 0 step-backs in 31 steps, longest pause 375 ms (`workshop:test-evidence/plan110-P110-JITTER-AFTER-b5.json`), and a 20-second film (`workshop:test-evidence/plan110-P110-JITTER-AFTER-b5.mkv`).

**A notice after a Steam screenshot: "Ask about this screenshot"**

Rows NOTICE-01, NOTICE-02, BURST-01, OPEN-01, TAP-01, OFF-01, PERM-01 and COST-01 passed (build `48bf6bcc6`, `workshop:test-evidence/plan110d-P110D-NOTICE-01-b10.json` and its siblings); WIPE-01 passed 2026-12-14 (`workshop:test-evidence/plan110d-P110D-WIPE-01-b11.json`); OWN-01's first half passed; the step-0 readings are in too.

**SteamOS Share path: the screenshot you just took is offered by the question box**

Passed on the Deck 2026-11-29 (rows P108F-OFFER-01 to 04, QA-FREE-PLAY-01 sweep, QA-LOOK-01 on the Deck's own screen) and 2026-11-30 with a game running (P108F-OWN-01: bonsAI's own screenshot is offered, not attached by itself; P108F-S0-NEWEST: the newest-picture check took 20.7 ms, the line is 300 ms).

**On the Deck's own screen, the AI models box shows one model row at a time under its filters (more)**

**Passed on the Deck's own screen 2026-12-15 (build `f9f9f07c3c49`), your bar ("Yes, that bar"):** five model names whole in view as the box opens and at least four at every step of a ten-row walk, with the AI on the Deck (Normal) and on this PC (Normal, Tiny, Large); before the fix 1 and 0 (`workshop:test-evidence/plan111-P111-MR-OWN-DECK.json`, `workshop:test-evidence/plan111-P111-MR-OWN-PC.json`, `workshop:test-evidence/plan111-P111-MR-TEXTSIZES.json`). **Measured below the bar in the walk to the end (`workshop:test-evidence/plan111-P111-MR-WALK.json`):** with the word list open, 3 whole rows; with the ring on Done and the closing lines showing, 3. **Still owed:** the outside screen (block O, about seven rows or more); Tiny with the AI on the Deck, and most of the Large walk with the AI on the Deck, were not read.

**Two small things about the download bar, for the maintainer's eye (not bugs) (more)**

The Deck's frame reading before the fix: Main drawn in frame 43, the old card gone and the bar there in frame 48 (181 ms), the box jumping 56 points in that frame (`workshop:test-evidence/plan111-P111-M10-CARD-UNMOUNT-FRAMES.json`).

**On the About tab, the "Follow system" dropdown is drawn white among dark controls (more)**

**Deck 2026-12-15 (`workshop:test-evidence/plan111-P111-LK-DROPDOWN-01.json`):** ring on: dark fill, 2-point outline, 16 points free on every side, line whole (pass). List open: Steam's own list hides the page, so the button could not be read (unclear). After B the ring went to the About tab strip, not back to the dropdown (unclear). Pictures exist; your eye is the last word on the look.

**With the ring on "Ask anyway" in the low-memory warning, the question above scrolls out of view (more)**

**Known limits:** at Large text a question of three lines can lose its top line if the Copy icon takes a line of its own under the warning; a warning saved before this change (long words) can still push the question out of view.

**On the Developer tab with every section open, walking Down, the page drifts about 7 to 8 points by itself after some page turns (more)**

On some page turns the page goes 8 points too far and eases back within 52 ms, ending inside the slide. With the slide on nobody sees it; with the slide off (a game running, or Reduce Motion) it is a 52-ms settle. **Cause:** the turn stops early with the row's top on the plan's line, leaving the button 12 points under Steam's line, and Steam eases it to 20. Evidence `workshop:test-evidence/plan109-M-DRIFT.json`, `workshop:test-evidence/plan109-M-DRIFT-2.json`.

**Remove one answer from a chat, or keep it out of what the AI remembers (more)**

The maintainer asked: "If a user gets an answer with a spoiler and they decide they don't want to look at it, is there anyway for them to delete the message or prevent the chat being summed up with that spoiler?" Today there is not. A chat has no way to remove one answer, only to delete the whole chat or start a new one, and there is no setting to stop a chat summing itself up ([D118](audit/maintainer-decisions-locked.md#d118--locked-2026-09-24-raised-2026-09-24--plan-68-the-chat-sums-itself-up-the-calls-from-discovery) call 5). A spoiler that was covered ("Spoiler — tap to show") is already left out of the summary; an answer seen with "spoilers are okay", or one with nothing covered, is kept.
