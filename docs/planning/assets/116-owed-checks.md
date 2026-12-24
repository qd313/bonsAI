# Plan 116: every owed check, and who can make it

Written 2026-12-24 by the planning chat for [plan 116](../116-bugs-and-verify-toward-zero-seventh-sweep.md), from both roadmaps at `050cef178` (24 December,
12:50), plan 114's evidence files and its Deck lists for the rest of that day. **The session counts again at go,** after plan 114's last sweep.

**The count at `050cef178`: 86 entries.** 50 bugs and 16 features to verify, 8 knowledge-base checks, 9 calls that wait for the maintainer, 3 half-built features with an owed check.
Plan 114 started with 73. It closed about 35 and its own fixes added about 48, which owe a look.

| Group | Entries | What happens |
|---|---|---|
| A. Plan 114 finishes it: today's Deck blocks, or its last paperwork | 33 | Not planned here. What fails or is not reached moves to group B |
| B. The rig can do it alone in plan 116 | 25 | Deck blocks 1 to 8 of the plan |
| C. The rig can do it once the monitor cable is out | 3 | Deck block 2. One minute of the maintainer |
| D. The maintainer, from the phone | 16 | The plan's section 9 |
| E. The maintainer, with their hands | 7 | The plan's section 9 |
| F. Waits for something outside | 2 | Named, with what it waits for |

An entry stands in the group of the **last** thing it needs. An entry in D or E can have a rig half, which is named.

**What changed since plan 114's sort: four new ways to make a case**

1. **Steam's own keyboard.** The rig now types a letter on it and presses its Enter with the right trigger (`plan114-B7-KEYBOARD-OTHER.json`, `plan114-B7-KEYBOARD-REAL.json`).
   Three checks that needed the maintainer's fingers move to the rig.
2. **The lost page focus can be made at will** (keyboard open, close Quick Access, open it). The check nobody could make for "Down gets stuck in a long answer" can now be made.
3. **A pretend Kids lock. Untested.** The plugin hears about Steam's lock through one function, `SteamClient.Parental.RegisterForParentalSettingsChanges`
   (`src/features/permissions/steamParental.ts`). A page script wraps it, reloads the plugin's screen part, and answers "locked". Everything behind it is the real thing, back end too.
   Evidence says "pretend lock". It does not prove that Steam itself says "locked" on a child account. That one look stays with the maintainer.
4. **A pretend finger. Untested, one try.** The rig's pretend controller (`vpad.py` in decky-plugin-studio) is made through `/dev/uinput`, and a touchscreen can be made the same way.
   Whether Steam's screen program takes it is not known. Evidence says "pretend finger".

---

## A. Plan 114 finishes it (33)

**By paperwork, the evidence is there (13).** Cancel on the download bar (`plan114-B5-V3-CANCEL-ON-THE-BAR.json`). The "2 jobs" chip (closed without the Deck, number 14). The "Random"
switch. The empty services folder. The stray byte. "Could not be saved" can vanish. The D-pad check that could not see helpers. The first Up from an answer. Several things with the page's focus lost.
Unused code, the word "thermal" and the greyed "Helpful", if today's rows pass. The suggestion buttons that match pieces of words.

**By today's Deck blocks (20).** 7C and 7B: the Search chips' fade (16), the lit word button, "From the notes", "picture too big", the Developer tab's words, the pop-up that says "kept", the closing status mark
(7), "No response text." (7), the "Community" tag, the PC address field, the Spy, the highlight after the library's removal, the cover that shuts itself, numbered lists, the broken-off pop-up. Block G: story buttons, the heavy
game (24), Headline first over a game. 6B: late bosses on the buttons, "gunner or scout", load order (10).

**If one of these fails or is not reached,** it goes into the plan's block 1, which has room for ten.

## B. The rig, alone, in plan 116 (25)

| Check | Row | How | Block |
|---|---|---|---|
| Remove on the library shows it at once | CANCEL1118-LIB-REMOVE | Read the first 0.3 seconds after the press, twice. Backup and put-back as in plan 114 | 5 |
| Enter on Steam's own keyboard, then Down reaches Stop | P110E-BG3-HAND-01 | Right trigger is Enter. **It fails today:** the keyboard stays open. After the fix (lane KE): the keyboard is gone, one Down is on Stop, 3 of 3 | 6 |
| A community copy typed by hand | P107-M1-COMMUNITY-COPY-01 | Type a small copy's name on Steam's keyboard, read the notice, pull it, remove it | 5 |
| A model name typed by hand and pulled | P107-P1-TYPED-NAME-01 | The same with `qwen2.5:0.5b` (about 0.4 GB) | 5 |
| The log after a wipe | P111-LOG-AFTER-WIPE | The wipe | 4 |
| The PC address box's name in the first popup | P111-PC-ADDRESS-LABEL | The wipe | 4 |
| The suggested model is open source and not dimmed | P111-TL-SUGGESTED-FOSS | In the wipe, while the AI is moved aside. The row asks for the Deck's own screen, so once more in block 2 if a model-less moment can be made there | 4 |
| First-time setup: the note-search model is offered later | P105-FIRST-RUN-STEPS-01, part h | The wipe | 4 |
| Install from the README's address, as a new person | README-INSTALL-01 | In the wipe: Decky's own "Install Plugin from URL" with the README's link. This is also the one try of the released 0.6.0 on the new Steam | 4 |
| The new notes library works with the released plugin | P104, "Works with the released plugin" | While 0.6.0 is on: the new library in, five questions. On this PC a helper judges the about sixty questions that attach other notes | 4 |
| "Update" does not come back after a yes | P113-UPDATE-BOX-YES | Needs an Ollama update on offer, and 1.5 GB. Read the version first. No update on offer: "could not run" | 5 |
| Tests that fail by chance, and GitHub's red run | P114-GH | The run of 24 December failed in one test, repaired since (`a228a9266`). Green after the next push, which is the maintainer's | none |
| Down stuck inside a very long answer | P111-XD-LONG-ANSWER-TRAP | The placed chat of 15 December, page focus lost on purpose, Down to the end and out | 1 |
| A stopped answer keeps its details after a chat change | P114-SN | Stop, other chat, back, Show details | 1 |
| A press refused by the lock leaves nothing behind | P77-OLLAMA-NOBOX-NOTE | Pretend lock | 3 |
| Under the lock, the screenshot switch is grey | P111-KL-KIDS-SWITCH-01 | Pretend lock | 3 |
| Steam + R1, the offer, the answer about the picture | P108F-HAND-01, P108F-KIDS-01 | The rig presses Steam + R1 in a game. The lock half with the pretend lock | 3 and 7 |
| Borrowed advice | P111-K-BORROWED-01, P107-KC | Six made-up bosses and two real ones, new wording each | 1 |
| Y on Main with Steam's keyboard open | P90-SEARCH-Y, last half | On Search it passed on 22 December | 1 |
| Yoshi's Story, "(USA)" and "ThousandYear" (3 entries) | P114-YS, YS2, YS-SHORTCUT | Three made-up entries in the Steam list that start a harmless program, removed after. **Needs the maintainer's yes** | 7 |
| The memory bar's number for the game | P110C-HAND-01, last part | The bar beside what the system says the game uses, three times over ten minutes. The tap and the lock with the pretend ones | 3 and 7 |
| Frame rate in a real fight | SCR-10 | Deep Rock Galactic: Survivor fights by itself. The rig starts a run and asks. At least 30 a second | 7 |
| The night run, second evening | P108E-NIGHT-RUN | Started as the last act | End |

23 lines for 25 entries: Yoshi's line is three, the tests' line is two, and the night run belongs to an entry in group E.

## C. The cable out, one minute of the maintainer (3)

| Check | Row | How |
|---|---|---|
| Every tab once on the Deck's own screen | QA-LOOK-01, own screen | Look check and a picture of each tab. The maintainer looks at six pictures on the phone |
| The AI models box shows enough rows | P111-MR-MODELS-IN-VIEW-01 | Tiny and Large, ten-row walk, at least four whole names at every step |
| More room for the answer | P84 rows | The rows that name the own screen. The touch half with the pretend finger |

**While the cable is out,** the rig also looks at what plan 114 could only see on the monitor: the question box above Steam's keyboard, the answer that moved 29 points, the screenshot picker, the Accent menu.

## D. The maintainer, from the phone (16)

**Five go away with the go,** because the plan's section 12 answers them unless the maintainer writes otherwise: the honest answer in Speed mode, the borrowed-advice fix, the four Paper Mario titles, the rest of the old
backups, the crash by graphics memory.

**Seven are one card each on the checks page,** about 9 minutes in all:

| Check | Minutes | What they see |
|---|---|---|
| The unused X-sign style | 1 | Two pictures: do they look the same? |
| Chips look | 1 | Two pictures |
| "Ask anyway" inside the bubble | 1 | One picture |
| Headline first on an ending question | 1 | One picture. Does the first line give too much away? |
| Sections that open as you walk | 1 | A short film. Is it fine that a heading slides? |
| Scroll while an answer is written | 2 | One film of the newest build |
| Smooth scrolling, and Reduce Motion | 2 | Two films. Is a film enough? |

**Four are reading** (ten replies, plan 100's wording, two samples of ten, ten old notes): 55 minutes, or about 10 if the auditor reads first and shows only what it doubts.

## E. The maintainer, with their hands (7)

| Check | Minutes | What |
|---|---|---|
| The tab bar's ghost (TAB-BAR-GHOST-01, P84-TABS-02) | 1 | A finger. Goes to the rig if the pretend finger works |
| The notice after a screenshot (P110D-HAND-TOUCH) | 2 | A finger on the notice. The rest of that entry is the rig's |
| The summary's rating on a chat of their own (P108C-EYES-01, LOOK-01) | 3 | Press "Sum up this chat" and look |
| The rig's safety stop, and the night report (P108E) | 8 | Press the stop, press it on again. Read one page |
| The Kids lock, once, for real | 5 | Does the Permissions page show the lock on a child account? That account does not exist yet. **Best after plan 115,** which moves that page |
| Auto mode over an evening, and a finger on its line | none extra | Note any odd pick. **Best after plan 115,** which makes Auto the start |
| Keep-alive over an evening | none extra | Is the first answer's wait in a game fine? |

## F. Waits for something outside (2)

| Check | Waits for |
|---|---|
| Left 4 Dead 2's new note words | The new notes library being published, which is the maintainer's |
| The follow-up after "I have no notes" | A switch that is off. Lane BF tries once more. After that it is a decision and not a check |

## Older rows in the hand-testing page that no roadmap names

Plan 114's list stands ([114-owed-checks.md](114-owed-checks.md), "Unticked rows"). Lane PW goes through them: FOCUS-GRAPH-01 to 05 (a blank form, not a check), QAMP-DECK-01 to 05 (withdrawn), P97-L11-PC-PACE-EYE,
THINKING-OPENER-01, KB-CANCEL-01, KB-FORMAT-REFUSE-01, ROUTING-FOCUS-01, PRESET-ONE-LINE-04, STRAT-SPOIL-DRG-01, DRG-01e and 01f, HADES-UNNAMED-01, and the five lines with no name. Each is ticked with its evidence, dropped with a
reason, or gets a line in block 1.
