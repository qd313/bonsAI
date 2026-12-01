# Plan 109: every owed check, sorted by what it really needs

Sorted on 2026-12-01 from [roadmap.md](../../roadmap.md) (Verify, 56 entries), [roadmap-kb.md](../../roadmap-kb.md)
(Deck check owed, 7 entries and the rows its opening paragraph names), the testing documents, plan 107's run log and
the newest Deck handovers. The plan is
[109-bugs-and-verify-toward-zero-fourth-sweep.md](../109-bugs-and-verify-toward-zero-fourth-sweep.md); its section 9
puts these into Deck blocks.

**The classes.** *Rig:* the rig can run it, with the setup named. *Outside:* needs the outside screen plugged in.
*New setup:* it has failed to produce its case before, so it is not run again as it was; second opinion S1 looks for
a new way, and if there is none it goes to the auditor as "tests only". *Tests only:* cannot be made on a real
screen. *Yours:* needs the maintainer's hand, eye, finger or a locked account. *Paper:* every row it owed has
already passed; only the paperwork is left. *Call:* waits on a pick.

**The rule that keeps this honest:** a check that could not produce its case is written "could not run", never
"passed". A "tests only" entry closes only after the auditor's own read, and is written "closed on tests only, by the
maintainer's word of 2026-12-01", never "verified on the Deck".

## Bugs that need verification (roadmap.md, 37)

| # | Entry (short) | Row | Class | What is left, and how |
|---|---|---|---|---|
| 1 | Note offer back after a screen-only reload | P93-B6-NOTE-OFFER | New setup | Never produced; the old route is closed for good. S1 |
| 2 | Two double presses did the thing twice | none | New setup | Two clicks made by script a few milliseconds apart (S1 says whether that is fair) |
| 3 | Chat controls that did not react | CANCEL1118-CHATS | Rig + new setup | "Sum up this chat" turning busy: a freshly placed long chat, as plan 108c did on 1 December. The true double press on +: as entry 2 |
| 4 | Remove on the library showed nothing | CANCEL1118-LIB-REMOVE | Outside | Quick Access closes under the box on the Deck's own screen. Try on the outside screen (block O), with the slow route |
| 5 | Parental lock leaves a stale ring note | P77-OLLAMA-NOBOX-NOTE | Yours | A child account with a PIN |
| 6 | Main's download bar "Cancel X" | P105-JOB-CARD-ELSEWHERE-01 | Rig, slow route | The library half of the card and bar (lane TA1's script) |
| 7 | The "2 jobs" chip's hand-over | P105-JOB-CARD-ELSEWHERE-01 | Rig | Untried: a voice Reinstall and a 1.4 GB model pull at once |
| 8 | Made-up model name; release months; the chat-placing script | none | Tests only | No screen shows it. Auditor |
| 9 | Clear all data looked frozen | CANCEL1118-CLEAR-ALL | New setup | "Clearing…" showed twice; "from the press" needs a time stamp taken inside the page (S1) |
| 10 | Lopsided and cramped buttons sweep | QA-LOOK-01 | Rig + outside + yours | The look check on every tab: own screen in block B1, outside screen in block O; the pictures are for the maintainer's eye |
| 11 | Notes list's switch, Remove, Keep | CANCEL1118-NOTES | New setup | Keep and the switch "at the press": the in-page time stamp (S1). Test notes only |
| 12 | "Ask anyway" shows it was pressed | P107-A1-ASKING-01 | Rig | The Deck's own screen, with a light game and the test file that raises the memory line (used 15 and 23 November) |
| 13 | Stop cannot hang on a stalled answer | P107-A3-STOP-STALL-01 | New setup | Untried: pause the AI's process mid-answer, press Stop, time it (S1) |
| 14 | An unreadable chat picked from the new-chat spot | P107-A4-CHAT-UNREADABLE-01 | Rig | The LT route: a broken chat file that is not the neighbour, listed by closing and reopening Quick Access |
| 15 | Cancel while a download is connecting | P107-D1-CANCEL-CONNECT-01 | Rig, blocked route | Lane TA1's script makes the library's site unreachable for two minutes |
| 16 | "Removing…" and the buttons change together | P107-D2-LIBRARY-REMOVE-01 | Outside | As entry 4; if the panel is still not drawn under the box there, tests only |
| 17 | The "summed itself up" row sits above its answer | P107-T1-SUMMARY-ROW-01 | Rig | A placed long chat summed with the real button. Not yet known whether that draws this exact row |
| 18 | The download card's site line | P107-C1-CARD-LINE-01 | Rig | Measure the line whole and the card's height during a model pull |
| 19 | Main's bar Cancel by D-pad | P107-M3-BAR-CANCEL-01 | Rig | Down from Clear, the mic and the mode button; A on Cancel; a 1.4 GB pull so the bar lasts |
| 20 | Community copies of models | P107-M1-COMMUNITY-COPY-01 | New setup or yours | The rig cannot type in the name box. S1: is a name set by script a fair test? Else the maintainer's hand |
| 21 | After +, an unreadable chat's words | P107-A4-CHAT-UNREADABLE-01 | Rig | Same row and fixture as entry 14 |
| 22 | Reinstall on a ready voice engine | P107-R1-REINSTALL-01 | Rig | The size line (about 650 MB) with the build image removed first |
| 23 | The storage site named in every download box | P107-N1-SHORT-BOX-01 | Rig, in the wipe | The downloads-on box and the ring's return after Cancel |
| 24 | The setup card names githubusercontent.com | P107-O3-SETUP-CARD-SITES-01 | Rig, in the wipe | Seen during a first-time setup |
| 25 | Cancel reachable on Search, Permissions, About | P107-X2-CANCEL-ROUTES-01 | Rig + yours | Search's other two shapes and the Up return; About from the QR code; X on the card; Quick Access closed and reopened mid-job. Parental controls: yours |
| 26 | Security leftovers from plan 106 | none | Paper | Closes when the entries that fixed its nine points close |
| 27 | Cancel on the library download | CANCEL1118-LIB-CANCEL | Rig, slow route | Cancel part way and in the lookup step, with lane TA1's script |
| 28 | Show details' tab strip on some chats | none open | Tests only | The out-of-focus half; never produced in three plans. Auditor |
| 29 | Cancel during a model download's first steps | CANCEL1118-PULL-EARLY | Tests only | The early click passed; the steps before it cannot be reached. Auditor |
| 30 | The first popup's sizes | P105-FIRST-RUN-STEPS-01 | Rig, in the wipe | A run with one box unticked and the offer it shows later. The press count (21 to OK, 24 to the card on 20 November) is filed as the count to beat |
| 31 | "Type a model name by hand" | P107-P1-TYPED-NAME-01 | New setup or yours | As entry 20 |
| 32 | Down loops after stop, leave, come back | P107-FL-STOPPED-DOWN-01 | Rig | The repeat: three times in a row, in two chats (block A2) |
| 33 | A Cancel that fails leaves "Stopping" | P106-OLLAMA-CANCEL-01 | Tests only | The failed-Cancel half cannot be made. Auditor |
| 34 | The starter box fits the screen | P103-STARTER-BOX-01 | Rig, in the wipe | Same box as entry 23 |
| 35 | The voice build's compiler check, and sites named | P105-JOB-CARD-ELSEWHERE-01 | Rig, slow route | The library-card half, as entry 6 |
| 36 | A question beside a heavy game | P107-ASK-ANYWAY-HEAVY-01 | Rig + call | The own-screen ring half, with entry 12. The three-minute wait was accepted as it is (board 8, tab 7, picked 2026-12-01) |
| 37 | The tab bar's ghost after touch | TAB-BAR-GHOST-01 | Yours | A finger on the screen, one minute |

## Features that need verification (roadmap.md, 19)

| # | Entry (short) | Row | Class | What is left, and how |
|---|---|---|---|---|
| F1 | Ten chats: Ask shows the delete list | P105-TEN-CHATS-ASK-01 | Rig | Ten placed test chats, none open; pick a **test** chat to delete; the maintainer's chats backed up and put back |
| F2 | An ending answer in one cover | P106-ENDING-COVER-01 | Paper + call | The chip passed on 17 November (testing.md); the roadmap text is stale. The follow-up choice is board 8, tab 5 |
| F3 | Chips look like chips | CHIP-BUTTON-05, -06 | Yours + call | The maintainer's eye on the pictures; the gap is board 8, tab 1 |
| F4 | A long answer is cut while it writes | P105-ANSWER-FOLLOW-01 | Paper | Case A passed; case B stays put by design. A film of a long answer writing is made in block B1 for the checks page |
| F5 | The streamed answer's frame rate | SCR-09, SCR-10 | Yours | The eye, and a real fight |
| F6 | "Update Ollama?" asks first | P107-X1 first half | Paper | Passed 20 November; a real update ran in 51 seconds |
| F7 | X stops nothing | P107-X1 second half, P107-X2 | Rig + yours | With entry 25 |
| F8 | "AI & models" first on the Ollama tab | P107-M2-AI-MODELS-01 | Rig, AI on the PC | The walk and a picture with the AI on this PC (block P) |
| F9 | The short box before the first downloads | P107-N1-SHORT-BOX-01 | Rig, in the wipe + call | With entry 23. The 102 words are board 8, tab 8 |
| F10 | The summary's spoiler chance | plan 108c rows | Outside + new setup + yours | Outside halves of the sweep and the look check (block O); "Sum up again" on an old chat (S1: a placed chat with very long turns?); two hand checks |
| F11 | The screenshot offer | plan 108f rows | Outside + yours | Outside halves (block O); a real Steam screenshot and the kids lock are the maintainer's |
| F12 | "Ask anyway" inside the warning's bubble | P107-L1-ASK-ANYWAY-LOOK-01 | Rig + yours | Own screen, with entry 12: B on the button, three Lefts, the reloaded warning, two character colours, a picture for the eye |
| F13 | Sections open as you walk | P105-SECTIONS-AUTO-01 | New setup | A section opening above the ring at the tab's end: not produced in two plans. S1, else auditor |
| F14 | Smoother D-pad scrolling | P108A-EYE-01, -REDUCED-01, QA-LOOK-01 | Yours + outside | Two hand checks; the outside half of the look check (block O) |
| F15 | Keep-alive and smart unload | P108B-HAND-01 | Yours | An evening's feel |
| F16 | First-time setup's starter set | P105-FIRST-RUN-STEPS-01 | Rig, in the wipe | With entry 30. The second language: only if the driver finds a language switch it may use; else the maintainer's list |
| F17 | The Ollama tab's job card and Cancel | P105-OLLAMA-BUTTONS-01 | Outside | The ring back on Update after B (Quick Access closes under the box on the own screen): block O |
| F18 | Kids master lock | KIDS-LOCK-01, -02, KIDS-FOCUS-01 | Yours | A child or locked account |
| F19 | The Search tab and your notes | none open | Yours | Y on Main with Steam's keyboard open, three minutes |

## Knowledge base, Deck check owed (roadmap-kb.md, 7 and the rows its opening paragraph names)

| # | Entry (short) | Row | Class | What is left, and how |
|---|---|---|---|---|
| K1 | Borrowed advice after "no notes" | P104-HONEST-03, P107-KC-BORROWED-ADVICE-01 | Rig | The typo question ("vortigant in Black Mesa"). First read whether the Deck's library holds a Vortigaunt note; if not, it is judged with this session's library in block K |
| K2 | New notes crowd the old ones | P107-KB-CROWDING-01 | Paper | The Deck pass is closed; the report line is already in the entry |
| K3 | "Load order" and the troubleshooting tips | P107-KD-LOAD-ORDER-01 | Tests only | The mod lookup is off, so nothing shows. Auditor |
| K4 | Down from the notes block, page out of focus | P103-DETAILS-STRIP-01 | Tests only | Could not run twice; S1 looks once more, else auditor |
| K5 | Thumbs-down Undo with a game running | P102-UNDO-FOCUS-01 | Tests only | As K4 |
| K6 | The spoiler box on a game with no Steam ID | STRAT-SPOIL-NAME-01 | New setup or yours | Could not run six times. S1: a way to start Doom 64: Retribution without the Recent Games shelf; else the maintainer plays it once |
| K7 | The notes line after a cover the plugin opens itself | P103-NOTES-AFTER-AUTO-OPEN-01 | New setup | Unclear three nights: no cover was ever drawn. S1, else auditor |
| K-A | The six saved walks, saved again on the final build | P104-WALKS-RESAVE-01 | Rig | At the end, on the final build, with the fixed test chat |
| K-B | "Ask anyway" beside a heavy game | P104-MEMORY-02 | Paper | Closed 15 November; the paragraph is stale |
| K-C | "Open the Ollama tab" under "The AI is not set up" | P104-M5-WARNING-FOCUS | Paper | Passed 20 November; the paragraph is stale |
| K-D | The slow-answer line's picture | P107-SLOW-ANSWER-LINE-01 | Rig, in the wipe | Needs a first answer slower than 60 seconds: after the wipe, before anything warms the AI |

## Stale lines the first bookkeeper sweep corrects (nothing is closed by this; the words are made true)

- roadmap-kb.md: the borrowed-advice fix is switched **on** since 20 November (two places still say off); the
  crowding call is answered by the fifth try, which is on; "Updating Ollama starts at once" is answered by the box
  built in plan 107; the Left 4 Dead 2 entry says six rows, and one (the Hunter question) was fixed on 19 November.
- roadmap.md: the ending-cover entry says the chip was not seen (it passed on 17 November); the notes-line bug counts
  notes the answer **used**, by the maintainer's rule of 24 September, so the entry is reworded to say what is
  really being asked; the chip-gap entry says 8 was expected (the design is 2).
- Two things plan 107's report listed as found are as designed and are not filed: the Heavy character's end line
  (dropped on purpose by lane S1, the maintainer was told) and the Voice input fold closing after a tab change (the
  maintainer's call of 12 October).

## What stays the maintainer's, in one list (about two and a half hours if all are done)

- **A locked or child account (30 to 45 minutes):** entries 5 and 25 (its parental half), F18, the kids-lock half of
  F11.
- **A finger or Steam's keyboard (about 15 minutes):** entry 37; F19; entries 20 and 31 unless S1 finds a fair way.
- **Your eye on the checks page (about 25 minutes):** F3, F12, F8, F10, F14, the look-check pictures of entry 10, and
  the new README clips.
- **A game played (about 20 minutes):** Doom 64: Retribution once, unless S1 finds a way to start it; a real Steam
  screenshot in a game (F11).
- **An evening's feel (about 50 minutes):** F15, F5 in a real fight, Reduce Motion on (F14).
- **The monthly reads** in roadmap-kb.md ("Calls waiting on you") are not part of this plan.
