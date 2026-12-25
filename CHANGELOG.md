# Changelog

All notable changes to this project are documented in this file.

<!-- toc: written by scripts/docs_toc.py; do not hand-edit -->
**Contents**

- [\[Unreleased\]](#unreleased)
  - [What you will notice first](#what-you-will-notice-first)
  - [If you update](#if-you-update)
  - [Added](#added)
  - [Changed](#changed)
  - [Fixed](#fixed)
- [\[0.6.0\] - 2026-10-23](#060---2026-10-23)
  - [What it does](#what-it-does)
  - [What is different from 0.4.9](#what-is-different-from-049)
  - [Known problems](#known-problems)
  - [Installing over 0.4.9](#installing-over-049)
  - [The full list](#the-full-list)
- [\[0.5.0\] - 2026-07-15](#050---2026-07-15)
  - [Added](#added-1)
  - [Changed](#changed-1)
- [\[0.4.9\] - 2026-07-08](#049---2026-07-08)
  - [Fixed](#fixed-1)
  - [Changed](#changed-2)
- [\[0.4.8\] - 2026-07-07](#048---2026-07-07)
  - [Added](#added-2)
  - [Fixed](#fixed-2)
  - [Changed](#changed-3)
- [\[0.4.7\] - 2026-07-07](#047---2026-07-07)
  - [Added](#added-3)
  - [Fixed](#fixed-3)
  - [Changed](#changed-4)
- [\[0.4.6\] - 2026-07-06](#046---2026-07-06)
  - [Fixed](#fixed-4)
  - [Changed](#changed-5)
- [\[0.4.5\] - 2026-07-06](#045---2026-07-06)
  - [Added](#added-4)
  - [Changed](#changed-6)
  - [Fixed](#fixed-5)
- [\[0.4.4\] - 2026-06-27](#044---2026-06-27)
  - [Added](#added-5)
  - [Changed](#changed-7)
  - [Fixed](#fixed-6)
- [\[0.4.3\] - 2026-06-26](#043---2026-06-26)
  - [Added](#added-6)
  - [Changed](#changed-8)
- [\[0.4.2\] - 2026-06-21](#042---2026-06-21)
  - [Added](#added-7)
  - [Changed](#changed-9)
- [\[0.4.1\] - 2026-06-15](#041---2026-06-15)
  - [Added](#added-8)
  - [Changed](#changed-10)
- [\[0.4.0\] - 2026-06-14](#040---2026-06-14)
  - [Added](#added-9)
  - [Changed](#changed-11)
  - [Fixed](#fixed-7)
- [\[0.3.0\] - 2026-04-30](#030---2026-04-30)
  - [Changed](#changed-12)
- [\[0.2.1\] - 2026-04-28](#021---2026-04-28)
  - [Changed](#changed-13)
  - [Docs](#docs)
- [\[Unreleased\] - 2026-04-19](#unreleased---2026-04-19)
  - [Added](#added-10)
  - [Changed](#changed-14)
  - [Fixed](#fixed-8)
  - [Docs](#docs-1)
<!-- /toc -->

## [Unreleased]

### What you will notice first

- **One choice beside the microphone, Auto or Quick,** takes the place of three settings.
- **"Tell me more"** under a Quick answer gets you a fuller answer to the same question.
- **The waiting line** says what bonsAI is doing and about how long is left.
- **Long answers fold** to their start, and "Show the rest" brings back the rest.
- **A small card asks for a permission** right when you need it.
- **What am I missing?** Press the game's name in the question box to list the achievements you still need, then press one to ask how to get it.
- **"Did it work?"** After a boss, bonsAI asks once whether its advice worked.
- **Four tabs instead of six,** with plain names: Search, bonsAI, AI and Settings.
- **The suggestion buttons can be Two, One or Off.**
- **Caveman is now a character** you can pick.

### If you update

- Speed, Strategy, Expert, Detailed and thinking now read Auto. Terse reads Quick. The Caveman reply style is now the Caveman character, unless you already had a character on.
- The hidden Developer tab has the finer controls, including thinking. Turn it on in Settings, under Reset and developer. bonsAI first warns you that thinking is not checked for spoilers.
- Permissions and About are now sections inside Settings.
- Nothing has to be set up again. For newer game notes, open the AI tab, go to Game notes and press Update.

### Added

- **What am I missing?** While you play, the game's name in the question box is a button while you still miss an achievement. It opens the list, hidden ones covered. Press one and bonsAI says how to get it.
- **"Did it work?"** After boss advice, "I beat ..." and "Still stuck" stand where the suggestions were, when you open bonsAI five minutes or more later.
- **A small card asks for a permission where you need it.** For the game's log on a crash question, the microphone, the screenshot list and saving an answer. Press Allow and it goes on. Press Not now and nothing changes.
- **One line says what you are waiting for,** such as waking the AI or reading the notes, and about how long is left.
- **Caveman is a character** you can pick.
- **The suggestion buttons can be Two, One or Off.**
- **A warning to back up** shows when you ask about deleting or resetting something.
- **A notice after a Steam screenshot.** With the new Settings switch "Offer to ask about new screenshots" on, bonsAI shows its own notice (its logo and "Ask about this screenshot") about two seconds after Steam saves a picture. Several pictures at once give one notice, and none shows while bonsAI is open, with the switch off, or with "Read game & screenshot context" off. A tap on the notice opens Decky's list; press A on bonsAI's row and bonsAI opens with that picture already attached. bonsAI also now hears Steam's Kids lock from the moment the plugin loads, even with the panel closed.
- **A room bar in the low-memory warning.** Under the warning's words, a thin bar shows how much room there is beside the game and how far the AI would go over it, in red, with one line such as "Too big by 1.3 GB: needs 5.7, room for 4.4."
- **The memory bar shows what is using the Deck's memory.** On the Ollama tab, the bar now splits the Deck's memory into bonsAI's AI, everything else and free, with a "Memory: X of Y GB in use" line above it. A still frees the AI.
- **Auto: a fourth line at the top of the mode menu.** Pick "Auto" and the button reads "Auto". bonsAI then picks Speed, Strategy or Expert for each question from its words, in a couple of thousandths of a second, and a mode you pick by hand always wins. Show details names the pick and why ("Auto · Strategy", "This reads like a boss question."). A short follow-up such as "And its second phase?" keeps the last answer's mode, and a thank-you does not wipe it. Strategy's checklist and choice buttons follow each answer's own mode, and a chat reopened from its saved file brings them back. Clear session forgets the chat's last mode. When memory is short you still get the same low-memory warning as before. Checked on the Deck on 2026-12-11: the menu, the button, the picks and the follow-up rule; keeping a tick and a Strategy chip tap are not yet checked.
- **Choice buttons come back after a restart.** When the plugin restarts and a chat reopens, the newest answer's choice buttons ("Where are you at?") are drawn again, and a button you press asks about the question from that same chat. This also fixes Strategy picked by hand, not only Auto.
- **Under Auto, "step by step" plans and tips get Strategy.** "Give me a step by step plan to beat the boss" or "step by step tips" now go to Strategy, with the reason "this reads like you want a plan or tips." A bare "step by step" or "every detail" still goes to Expert.
- **Under Auto, a short fact question no longer stays in the last mode.** "Is it co-op?" or "How much is it?" after a long answer now gets its own quick pick, while "tell me more", "go on" and "more details please" keep the last answer's mode.
- **A switch in Settings for the notice after a Steam screenshot.** "Offer to ask about new screenshots" sits under Screenshot quality, starts off, and stays as you set it. It is greyed when "Read game & screenshot context" is off. The notice itself is not in this build yet. Checked on the Deck on 2026-12-11: where it sits, that it starts off, that A flips it and that it stays flipped.
- **A spoiler chance for the chat's summary.** After a chat sums itself up, the summary card now says how likely the summary is to hold a spoiler: "Summary's spoiler chance: low", "medium" or "high", coloured by level, with a short reason at medium and high. Older summaries show nothing until they are summed up again.
- **The screenshot you just took is offered by the question box.** Right after you take a screenshot, bonsAI offers it in the row above the question box: Up, then A attaches it. It shows for two minutes, only with "Read game & screenshot context" on, and not twice for the same picture.
- **The Deck's AI gives memory back to a starting game.** Starting a game now frees the AI's memory, and "Ask anyway" lets the AI go when its answer ends. The Ollama tab's slider explains itself, a memory bar under it shows how much memory the AI holds and frees it when you press A, and the start-up warm-up follows the slider.
- **A "No notes for this game" line under every answer about a game the library holds nothing on.** With a game such as Stardew Valley, the answer now ends with "No notes for this game — this answer is from the model's own knowledge." in every mode.
- **Half-Life 2 and Black Mesa notes.** 15 Half-Life 2 notes (headcrab and zombie kinds, the Antlion Guard, weapons, health kits and chargers) and 12 Black Mesa notes arrive with the next library update. Checked on the Deck on 2026-11-16: two Half-Life 2 questions and two Black Mesa questions each brought up one of the new notes.
- **Tap-to-define words for every game in the library.** Underlined words in answers now exist for all of the library's games, not just a few. They arrive with the next library update.
- **A "How much to hide" setting for story spoilers.** Settings now has a row under Story spoilers: Hide more, Default or Hide less. Hide more also covers bosses, endings and chapters in every game; Hide less covers nothing; Default is the rule as it was. Naming a boss still unlocks it.
- **A thumbs-down that stops a wrong note coming back.** "Not really" now offers Wrong tip, Outdated and Wrong edition when the answer used a note, and asks which note it was when there were two or three. That note ranks last next time, and after three marks it stops coming back. Undo takes the mark back. Show details tags a lowered note "ranked lower by you".
- **A route look for the strategy checklist.** A checklist of three or more steps is drawn as a line of dots: the next step open, later steps covered, and A shows the next one.
- **A warning when the notes are about something else.** The "No close match" line now shows whenever the thing a question names is in none of the attached notes, even with a game running, and it no longer vanishes when the answer echoes a note.
- **The test-library button's hint is right.** It now says it installs the library built with this plugin, for testing, and that players download the library from the Ollama tab.
- **A thank-you or a greeting no longer repeats the last answer.** "Thank you", "hello" and questions about the time, date or weather now get a short reply of their own, with no notes searched, and the boss you were asking about is kept for your next real follow-up.
- **Route steps you opened by hand are saved with your ticks** and cleared with them. (A "Needs: ..." ending on steps was tried and removed in plan 102: the Deck's AI never wrote it.)
- **Hide more keeps covers shut on games with no story.** The "How much to hide" setting now reaches the screen, and searching "spoilers" or "how much" in the Search tab lands on that row.
- **Plain problem sentences reach the troubleshooting tips.** Five tips use the words people type, two new tips cover sound going to the TV and menus out of place on a TV, and "game won't open" reaches the launch tip. On the PC test, 17 of 24 plain sentences now reach a tip, up from 8.
- **A screenshot taken while a game runs is read as that game.** The picture rules now say the running game named to the AI is the game in the picture.
- **Fixes in the library:** Yoshi's Story's levels read six worlds of four. Baldur's Gate 3, GTA San Andreas, The Sims 4 and Portal 2 gain enemy and item notes (51 in all). They arrive with the next library update.
- **A thumbs-down you can take back later.** After "Not really" then "Wrong tip", Show details shows "ranked lower by you" at once and Undo takes it away. The Knowledge base section (Ollama tab) shows "Lowered notes: N" with a Clear button when N is above 0; Clear asks first.
- **Suggest as a tip.** A button under a finished answer saves a note file to your Desktop and shows a link for sending it in. With "Save files to Desktop" off it points you to the Permissions tab.
- **A question about a "storage" item is no longer handed the storage-full tip.** The bare word "storage" does not route a question to the storage tips; it needs words like full, space or free beside it.
- **A game that closes or will not open now reaches the crash tip even in a chat about a game.** "My game keeps closing on its own", "the game wont even open" and "when I try to launch the game nothing happens" bring up the crash tip; the bare words "crash" and "black screen" work as before.
- **A thank-you or an off-topic question gets one short friendly line.** After a boss question, "thanks a lot for that" or "what is the date today" no longer repeats the boss advice, shows no menu and adds no "Not in my notes" line; your next real follow-up still knows the boss.
- **"GTA San Andreas" finds the San Andreas notes.** Typing "GTA San Andreas", "San Andreas", "GTA SA" or "Grand Theft Auto San Andreas" brings up its notes, such as Body Armor, even in a chat about another game. It arrives with the next library update.
- **The Sims 4 fire notes agree.** The older "Fires" note and the "Fire extinguisher" word now say what the wiki says: firefighters come on their own when a smoke alarm is in the room where the fire breaks out. They arrive with the next library update.
- **"I can't find my PC" reaches a tip.** A new tip (167) tells a Deck that cannot find its PC to put both on the same home network and open the port. On the PC test, 19 of 24 plain problem sentences now reach a tip, up from 17.
- **A screenshot question now starts by saying which game it is.** When a game is running and you attach a picture, the question to the AI starts "This screenshot is from <game>." On the PC test the AI named the right game 91 and 92 times in a hundred, up from 67 and 70, but named the place on screen less often (29 and 30, down from 52 and 53).
- **Notes for eight more games.** Grand Theft Auto V, Grand Theft Auto IV, Super Mario 64, Paper Mario: The Thousand-Year Door, Pikmin 2, Doom 64, Donkey Kong 64 and Mario Kart 64 gain enemy and item notes (118 in all). They arrive with the next library update.
- **Down after Undo no longer freezes on the notes block.** After a thumbs-down with a game running, the D-pad keeps moving. The open details panel and its chips now have their own stops (see "The answer screen's D-pad follows the answer").
- **More fixes in the library:** Super Mario 64's Metal and Vanish Caps last about twenty seconds (not a minute) and the Wiggler takes three stomps; Pikmin 2's Waterwraith, spray and Rock Pikmin sentences and Mario Kart 64's Rainbow Road rails now follow the wiki. They arrive with the next library update.
- **The starter-models box fits the Deck's screen.** On a fresh install the box's title and the line saying where Ollama downloads from now stay in view. Down and Up scroll the rest, and a "More below" line says when there is more.
- **The quick-start box starts with running the AI on the Deck.** "Using bonsAI" no longer opens with typing in a home PC's address, and it points at the Install Ollama button.
- **The quick-start box fits the Deck's screen.** Its title and first lines were above the top of the screen. It now uses the same two-button box as the other confirm boxes: the text scrolls with Down and Up, and the ring opens on "Got it". Checked on the Deck.
- **A covered answer says notes were used.** An answer hidden behind a spoiler cover now shows "Notes were used for this answer — show the spoiler to see them" until you open the cover.
- **The notes line shows when the plugin opens a cover for you.** On a game with no story, or after you agreed to open covers, an answer whose cover opened by itself kept its notes line hidden. It now shows.
- **Brotato's covers open with nothing running.** Naming Brotato in your question now counts as naming a game with no story, so its covers open by themselves.
- **The chat summing-up says why it gave up.** A summary the AI wrapped in a code fence is kept instead of thrown away, and the line under your question says why summing up failed.
- **Eighteen tips about mods.** Mod managers, loaders, folders, backups and anti-cheat: a question about setting up mods now reaches them. They arrive with the next library update.
- **No stray mic lines in the log with the mic off.** Leaving the screen with the mic off no longer asks the back end to stop a recording that never ran.
- **Notes for twenty more games, and Left 4 Dead 2 versus notes.** Left 4 Dead 2, Fallout 4, Red Dead Redemption 2, Cyberpunk 2077, Mario Party, Mario Party 2, 3, 6 and 7, Super Smash Bros., Super Smash Bros. Melee, Grand Theft Auto III, Yoshi's Story, Diddy Kong Racing, Fallout: New Vegas, Brotato, Palworld, Skyrim Special Edition, Hollow Knight and DOOM Eternal gain enemy and item notes (14 or 15 each), and Left 4 Dead 2 gains 15 notes on playing versus and as the infected. They arrive with the next library update. On the Deck, 17 of the 20 games brought up one of their new notes (the line was 18); Fallout 4, Brotato and DOOM Eternal missed. Checked again on the Deck on 2026-11-16: Fallout 4, Brotato and DOOM Eternal now bring up their new notes too, so all 20 games do.
- **The answer screen's D-pad follows the answer.** Down from the Copy icon reaches the first step of a checklist and Up from step 1 goes back into the answer, not onto Copy. Down from "Hide details" lands on the "This answer / Session" strip, and the details chips step one by one, even when the panel has lost focus. Checked on the Deck on 2026-11-10 with the panel in focus; the out-of-focus case is checked by tests only.
- **Suggestion chips follow your last question.** After an answer, the game's suggestion chips lead with up to four notes closest to what you just asked; the rest follow in the usual order, and a fresh open looks as before. Checked on the PC; on the Deck the chips passed the row's conditions in two games, but a person's look at the real screen is still owed (in a long chat the chip row sat behind the "Show details" line). Checked again on the Deck on 2026-11-16: both chips were the closest notes within half a second of the answer ending.
- **More fixes in the library:** Diddy Kong Racing, Yoshi's Story, Left 4 Dead 2, Hollow Knight, Fallout: New Vegas and Palworld notes now follow their wiki pages on a few points (a tram route, a doctor's bag, Predator Pals, the Charger and Smoker). They arrive with the next library update.
- **Left 4 Dead 2: the right note comes first again.** "How to beat tank" now leads with the Tank note, and "tips for playing as the hunter in versus" brings up "Playing as the Hunter" instead of the survivors' note. Four versus notes lost "in versus" from their names. Checked on the PC and on the Deck (three versus questions each brought a versus note); three smaller mix-ups remain, and a question about pouncing that never says "Hunter" still does not lead with the Hunter note (it failed on the Deck on 2026-11-15). Checked on the Deck on 2026-11-16: a plain Tank question and a plain Charger question each lead with their own note, with no versus note beside it except "Playing as" that same subject.
- **The AI says so first when your notes do not cover the question.** When the plugin shows "No close match" (a boss the library has never heard of, say), the reply now opens with one short sentence saying it has no notes on that, then helps from what the AI itself knows. Speed mode is unchanged. Checked on the Deck: the opening showed 2 of 2 times, but on one made-up boss the reply still gave advice borrowed from a nearby boss's notes.
- **Library 2026.11.10 is published.** It carries the notes and tips listed above that were built by then, including the Left 4 Dead 2 versus notes; "They arrive with the next library update" in those lines means this one.
- **Left 4 Dead 2 loses the "Fallen Survivor" note.** Asking about that rare infected no longer finds a note of its own. The library published on 10 November still has it; it goes at the next library update.
- **A warning before the AI loads into too little memory.** With a heavy game running, bonsAI now says "Not enough free memory to start the AI" instead of loading it, and offers an "Ask anyway" button. This is a warning in front of the load, not proof that the freeze is gone: an AI that is already loaded is not checked again, and "Ask anyway" has not been pressed beside a heavy game. "Sum up this chat" says when it has no memory to run in.
- **The two chips on screen after an answer are the two closest notes.** The next picks keep to the closest notes not yet shown. On the Deck the second chip took about seven seconds to change; when only one note is clearly close, the next nearest note now takes the second spot, so both chips are about your question at once. Checked on the Deck on 2026-11-16.
- **The log says why a long chat got no new summary.** For each question it now says a summary was made, or that none was due and how many entries the saved one covers.
- **More Left 4 Dead 2 versus notes.** Fifteen notes on how a versus match runs, Scavenge play for both sides and ambush spots arrive with the next library update.
- **"Ask anyway" is one Up press from the question box.** Under the low-memory warning, one Up reaches "Ask anyway"; under "The AI is not set up", one Up reaches "Open the Ollama tab". Down from either still reaches the chips. The ring does not start on the button by itself, so a stray A cannot send the question the warning is about. Checked on the Deck's external screen on 2026-11-16 for the memory warning; the "AI is not set up" case has not been checked yet.
- **The Session card fits above the dock.** The "What the AI remembers" card no longer sits half behind the dock: it scrolls inside itself with Down and Up and says "More below (press Down)". Checked on the Deck's external screen on 2026-11-16.
- **Reopening Show details keeps "Hide details" on screen.** Closing Show details with B and opening it again no longer leaves the ring on a line above the visible pane. Checked on 2026-11-16 on an external screen (20 of 20 reopenings) and on 2026-11-20 on the Deck's own screen, where the fault was seen (20 of 20 again).
- **The "Notes were used" line comes out from behind the question box.** Under a hidden answer it now rises above the question box, with "Show details". Checked on the Deck's external screen on 2026-11-16.
- **The summed-up note under an answer is a D-pad stop.** Down from the answer and Up from "Mark reply helpful" land on it, and opening Show details from it keeps the note on screen. Checked on the Deck's external screen on 2026-11-16; the case with the panel out of focus is checked by tests only.
- **A game with no notes no longer gets another genre's general card.** A question naming a game the library holds nothing on (Terraria, say) shows the "No notes" line and no longer borrows words from the Soulslike basics card. Checked on the Deck on 2026-11-16, and again on 2026-11-20 with Stardew Valley (two questions).
- **A question ending ", give me the full attack pattern" is read for the boss it names.** A made-up boss named that way now shows "No close match" like any other. Checked on the Deck on 2026-11-16.
- **The Ollama tab shows the version really running.** After an Ollama update that was cancelled or stopped part way, the Ollama tab no longer keeps showing the old version. Checked on the Deck on 2026-11-16: the line read v0.40.16, the same as the running Ollama, before and after closing and reopening Quick Access. No update was run there, so the cancelled-update case itself is checked by tests only.
- **On the Session tab, "Sum up again" shows whole and "More below" stays right.** Up from the top of the "What the AI remembers" card puts "Sum up again" fully inside the pane, and changing Text size no longer leaves the "More below (press Down)" line showing or missing wrongly. Checked on the Deck's external screen on 2026-11-16, also on Large text.
- **The knowledge library download and the voice install show the same card as the Ollama tab, with Cancel, and the bar at the panel's foot follows them to other tabs.** The voice install gets its first Cancel. The card names every site it uses; the voice build's package servers (archive.ubuntu.com and security.ubuntu.com) and github.com for Ollama are now on the checklist, the download box and the card.
- **Cancel and Stop now act as kill switches on the five download and answer paths.** Cancel on the voice engine build ends in about a second (it took about ten), Cancel on the knowledge library download no longer waits on the network, Cancel on a model download is heard even while Ollama prints nothing, and Stop before an answer's first word lets go of the Deck's AI at once. Download cards show the result within about a second of the job ending, not up to 1.5 seconds later. Measured on the Deck over SSH; not yet checked through the plugin's own screen.
- **A cancelled model download frees its disk space.** The part it had fetched is deleted once the card says "Cancelled", and the next try starts from zero. A model that finished earlier in the same run stays.
- **More controls react at the press.** The + for a new chat makes one chat, "Sum up this chat" says "Summing up" and Delete chat says "Deleting…" at once, a failed delete, rename or open says so, and picking another chat clears the old chat's words. The notes list's switch flips and Remove dims the row at once, Keep reads "Saving…", Browse models and the try order show each change at the press, "Install the starter set" reads "Starting…", Remove on the library reads "Removing the library…", and Clear all data reads "Clearing…". Paste clipboard and "Ask anyway" act once when pressed twice.

### Changed

- **One control for answers: Auto, Quick or Deep.** It takes the place of Speed, Strategy and Expert. If you had Expert, yours reads Deep. Reply style and Thinking moved to the Developer tab.
- **Four tabs with plain names.** Search, bonsAI, AI and Settings. Permissions and About are now inside Settings. The AI tab was called Ollama. Settings has eight sections.
- **A long answer shows its start and "Show the rest".** It folds a moment after your next press, not while you read.
- **The paperclip's menu always opens where you can see it.** With a long answer scrolled to its middle, the two lines of the paperclip's menu ("Close menu & take screenshot" and "Attach recent screenshot") used to open below the bottom of the panel, with the ring on a line nobody could see. The menu now opens above the paperclip, like the mode menu beside it. On the Deck's outside screen both lines were whole with the answer near its top, at its middle and at its end.
- **"Ask anyway" no longer makes the AI answer about the warning.** The plugin's own warning, a connection error or a refused attachment used to be handed to the AI as if it were its own earlier answer, so after "Ask anyway" it talked about free memory. The chat now leaves out whatever the plugin answered itself, and keeps your question above it unless you asked the same thing twice in a row. On the Deck, "Ask anyway" beside a heavy game gave an answer about the question in three chats out of three.
- **A chat with nothing to sum up is no longer summed up before the answer.** After "Ask anyway" the plugin ran a six-second summary of an empty chat first and saved it. It now starts the answer at once, 10 milliseconds after the press on the Deck.
- **Up gets out of a very tall answer.** After a tab turn and back, Up used to creep through a very long answer 80 points at a time, with the chat's name and New chat nowhere near. Now the first Up goes to the part you can see, and then one part at a time. On the Deck, 43 presses took the ring from Ask to the chat's name, and each one moved something.
- **The dock and the question box come back down when the download bar goes.** After a download finished or was cancelled, "Open all" and Main's question box stayed 56 points too high until you pressed a tab. They now drop back on their own, in the same moment the bar leaves.
- **After "Clear all data", the plugin's log keeps working.** The wipe used to delete the log file while it was still open, so nothing was written until the next start. It now closes the log, deletes the old ones and opens a fresh one, and a problem with the log can never stop the wipe.
- **A voice-model download pressed again right after a Cancel runs on a thread of its own.** This is how the library download already worked. A Cancel could leave an error behind that the next download read as a failure at once. The starter set's speech step does the same.
- **The low-memory warning knows what each AI model really needs, and also watches graphics memory.** The old guess was far too small for some models, and a model loading beside a game could run the graphics memory out and take Steam down with no warning. The warning now uses each model's measured need and warns when graphics memory would be too short; its bar shows the numbers of whichever memory is short.
- **Stop keeps everything the AI had written, also in a long answer's later parts.** Pressing Stop in the second or a later part of a long answer used to throw that part away, and Stop after a broken hidden mark lost the words after it. Both are kept now, on screen and in the saved chat. Words behind a cover, also one fenced with tildes, no longer come back in plain view after a Stop.
- **The highlight in the AI models box is whole.** The ring on a model's tick box, the red X, the arrows and the first control of a line showed only part of its outline; Up from the opened word list goes to the button that opened it.
- **With the AI on a PC, the lines under the last model in the AI models box show.** Walking down with the D-pad now brings them into view.
- **No suggestion of a model the list greys out.** With "Open source only" on, the one suggested model is an open-source one.
- **A model Ollama lists as "name:latest" is counted once.** It is one row in the AI models box, and the count and size at the top no longer count it twice.
- **The AI models box follows the four looks you picked.** With no AI model on the Deck, the starter-set button stands out on its own. With the word list open, the first B folds it and the second B closes the box, and a held B never closes it. At Large text the model row keeps its height and only its two lines spread apart, and the column name PULL is whole. With the AI on a PC, a line at the top says that Pull and Remove act on this Deck. The full star sits on the model the next question will really use, and a star on a model Ask passes over says why. The words "Skipped: too big" no longer sit under the ring.
- **Downloading a model has its own words.** A pull of the models you ticked says "Downloading qwen3:1.7b" while it runs and "qwen3:1.7b is ready" at the end, and no longer borrows the words of an update. A cancelled download says "was not kept" only when that is true, and a stopped AI program is no longer reported as "no connection".
- **Three small wordings under an answer.** An answer that was only a set of choices bonsAI could not read says what happened and which button to press. A checklist the AI wrote with no sentences stands alone, with no bubble above it. The "No close match" line goes under the answer when nothing is covered. The plugin's own words are never saved as a tip.
- **A long answer that breaks off keeps its text.** When a later part of a long answer times out, loses its connection or hits an error, the parts already on screen stay, with one quiet line under them saying why. An answer whose words are all behind a cover still open now shows the ordinary error.
- **The safety warning also stands under a stopped or broken-off answer.** Advice about deleting saves or wiping a game's data used to get its warning only when the answer finished. Now the kept words of a stopped answer get the same warning, once.
- **A library download right after a cancel works.** Pressing Download again right after Cancel no longer fails at once with "Broken pipe".
- **Down no longer gets stuck in a very long answer.** When the page had lost the window's focus, Down could swing between two places in a long answer. It now walks on.
- **No stray mark at the end of a half answer.** A stopped or broken-off answer no longer ends with a bold mark cut in half, such as a lone pair of stars.
- **"Are you sure?" boxes wait half a second.** For the first half second the button that wipes, removes or clears does nothing. A fast second or third press can no longer confirm it before the ring has moved to Cancel, and a press held down from before the box never confirms. Cancel and B work at once.
- **A stopped answer still says it was stopped when you come back.** Leave a chat after pressing Stop and open it again, and the line "Stopped - partial answer kept." is under the newest stopped answer.
- **No rating buttons under half an answer.** Under an answer that was stopped, or whose later part did not arrive, the "Was this helpful?" row is gone, so there are no buttons that look pressable and are not.
- **A jump from Search always shows its target.** With the AI on a PC, a jump to "AI models" no longer leaves the button below the panel. A jump to "Clear all data" lands on that button, not on "Clear cache" beside it. A jump also lets go once you scroll yourself.
- **The PC address box has a name for a screen reader.** On the Ollama tab and in the first-run popup, the box is now called "PC address". Nothing looks different.
- **Full stops, not semicolons.** The notices, model descriptions, quick start and the plugin's own sentences use full stops. About sixty places changed.
- **The low-memory warning is one short sentence.** "Not enough free memory to start the AI, and asking anyway may freeze the Deck." now sits above the room bar, so your question stays in view above "Ask anyway". Copying the warning gives that one sentence.
- **The AI models box shows five models at a time on the Deck's own screen, not one.** The filters share one row and the count sits beside the title, so five models are whole in view when the box opens and at least four at every step down the list. With the AI on a PC, the count names both places: "Installed on this Deck (2) · 4.3 GB" and "On the PC (34) · 155 GB".
- **An answer is no longer lost when the AI writes a broken hidden mark.** If the AI left a status mark open or broke a choice block, the sentences after it used to be thrown away and the bubble read "No response text." Now the answer keeps its sentences, and a broken opener no longer shows raw while the answer is written.
- **A follow-up no longer hands back words that were behind a cover.** After a covered ending answer, a bare follow-up used to give the AI the covered words again; it no longer does.
- **No false "Local Ollama setup complete".** The notice now shows only for a setup you started, not after a model download or after opening and closing the AI models box.
- **The "No close match" line stands above a covered ending answer.** The plugin's own line is no longer hidden under the cover, and the walk past it with the D-pad is tested with the real line.
- **Under Auto, an old Strategy checklist no longer shows under a quick answer.** After a boss answer with a checklist and then a quick one, the checklist stays out of sight, even if you set the mode button to Strategy by hand.
- **The low-memory warning's room bar no longer depends on the warning's words, and keeps its numbers when the game closes.** Nothing looks different; a later change to the sentence cannot take the bar away.
- **The low-memory warning remembers each model's real size across restarts.** After a plugin reload, the first guess for a model that was loaded before uses what it really took, not a rough guess from its download size.
- **With a game running, + makes an empty "New chat" that is removed when you leave it.** Before, the empty chat was named after the game and stayed in the list.
- **Pressing Ask in a new chat and switching chats at once no longer loses the question.** Before, the chat could be taken for an empty one and deleted, and its answer stopped.
- **The Session list shows the newest five questions, then "Show all N".** A long chat no longer takes about 29 presses to walk past.
- **Under the Kids lock, the screenshot-notice switch is greyed and off.** It reads "Parental controls keep screenshot notices off." and a press changes nothing.
- **A looping answer is stopped.** When a small model writes the same line again and again, the answer now ends within its first piece with the repeats cut to one copy, instead of running for minutes.
- **The Reply language dropdown on the About tab stays dark when the ring is on it**, like the buttons around it, instead of turning white.
- **After bonsAI's own screenshot, the offer to attach it is there when the panel reopens, with the ring on it.** One A attaches the picture.
- **A misspelled creature name inside a longer question finds its note.** "How do I beat a vortigant in Black Mesa?" now finds the Vortigaunt note, and one-letter swaps of ordinary words no longer pull in wrong notes.
- **Down into an opened spoiler cover lands on its "tap to hide" line from every side**, and Down no longer skips an underlined word for a shut cover below it.
- **The download bar is there as Main opens, so the question box no longer jumps up when you switch to Main during a download.** After "Download cancelled" the bar leaves after about 2 seconds, not 4.
- **A writing answer is followed line by line.** While an answer is being written the page now keeps up smoothly instead of moving in hops about every 0.4 seconds, and it no longer pulls back when the answer gets shorter for a moment. Checked on the Deck on 2026-12-11 by measuring: the page never stepped back in 15 seconds, and the longest pause between steps was about 0.43 seconds. The look of it is not yet checked by eye.
- **A question sent with Enter leaves the ring on the question box.** One Down then reaches "Stop generation", the same as after the Ask button. Checked on the Deck on 2026-12-11 (3 of 3 tries); typing with Steam's own keyboard and pressing its Enter is not yet checked.
- **Walking a long tab with the D-pad, the page now slides to its new place instead of jumping.** On Search, Ollama, Settings, Permissions, Developer and About the page takes about a sixth of a second to move, after a short hop. It ends in the same place as before. It stays instant while a game runs and with Reduce Motion on.
- **"Ask anyway" shows it was pressed.** The button reads "Asking…" the moment you press it, and a second press does nothing.
- **Clear on the question box keeps the "Was this helpful?" row.** Helpful, Not really and Suggest as a tip stay under the answer after you clear the box.
- **Stop in the middle of an answer ends at once, even if the connection has gone quiet.** The chat summary gives up just as quickly instead of waiting for a stalled connection.
- **A chat that cannot be read leaves you on the new-chat spot.** Picking it shows "You are still on a new chat." and the header stays on "New chat".
- **Cancel while a download is still connecting ends within a second.** This holds for the knowledge library download and the speech model's second-choice download.
- **Remove on the knowledge library changes the buttons together with the line,** and after a first install or an update the line is one sentence: "Library ready."
- **Browse models: the D-pad reaches the "Type a name" field again.** Left from the close X steps to Pull and then to the field.
- **A failed voice engine build puts the old engine back.** If the new build fails its test, a step fails or you cancel, the voice engine you had keeps working, and the test that checks it runs before the old one is let go. A build of only the server refuses files bonsAI did not record.
- **Left 4 Dead 2: a question about pouncing on the infected team brings up the Hunter note first.** "Any advice for pouncing well when I am on the infected team" now attaches "Playing as the Hunter". Checked on the Deck on 2026-11-20 for that question.
- **The Ollama update card shows megabytes while the program file downloads,** and Setup asks the AI twice before it decides it was not running. The download box, the first-time checklist and the line under the Install and Update buttons name the file site GitHub hands Ollama's download to (githubusercontent.com).
- **A typo in a name no longer brings "No close match" over the right note.**
- **Pyro's suggestion line shows on the chip only.** His answers no longer end with it (checked on the Deck on 2026-11-20: none of six did). The Heavy character's "bad advice" line shared the instruction, so his answers also stop ending with it; his chip still shows it.
- **The "summed itself up before this answer" row sits above the answer it speaks of.** Down from the question lands on it on the way down to the answer, and Up from the top of the answer lands on it.
- **Older notes corrected from their wikis, second set.** About 18 wrong claims in 16 older notes across 11 games (among them Red Dead Redemption 2, Skyrim, Pikmin 2, Grand Theft Auto V and San Andreas, The Sims 4 and Mario Kart 64) and five glossary entries now say what the wikis say. They arrive with the next library update.
- **Older notes corrected from the wikis.** The Fallout 4 Deathclaw note says which kind you meet at which level and where its belly is weak; the Left 4 Dead 2 defibrillator note says the wiki gives no chapter-by-chapter list; the Fallout: New Vegas Hardcore note lists the Auto-Doc and the binding ritual; Predator Pals no longer claim how they spawn; the Snack Orb's turns are described correctly. They arrive with the next library update.
- **Left 4 Dead 2 versus questions lead with the right note.** In Speed mode "how to beat tank" attaches the Tank note; a plain Tank question no longer gets the survivors' versus note beside it; a question about playing as the Hunter in versus leads with "Playing as the Hunter".
- **The Deck's back end no longer crashes when the knowledge library is read from several places at once.** Each reader now has its own connection to the library. This was the crash behind "Install Ollama timed out"; after a plugin reload on the Deck there was no crash and no database error.
- **First start: Install Ollama no longer blames Internet downloads while they are on.** A settings save that fails is reported and sent again, and Install Ollama retries once after a "downloads off" refusal.
- **Twelve older notes files reworded and checked again.** Baldur's Gate 3, Portal 2, The Sims 4, San Andreas, Super Mario 64, Mario Kart 64, Paper Mario: The Thousand-Year Door, Pikmin 2, Donkey Kong 64, Grand Theft Auto IV and V and Doom 64 no longer follow the wikis' sentences. Mario Party, Super Smash Bros., Cyberpunk 2077's iconic weapons, Grand Theft Auto III and eight Black Mesa notes were corrected where the wiki differs. They arrive with the next library update.
- **Show details names its chip row "Behind this answer".** The line above the chips now reads "Behind this answer · 1 of 6" instead of "Chip 1 of 6".
- **A plain Left 4 Dead 2 question gets no versus note by accident.** A question with no mode and no side gets no versus or other mode note beside an ordinary first note, except "Playing as" that same subject.
- **An Ollama install or update can be stopped while it downloads.** Cancel ends the download; the new Ollama is checked against the checksum Ollama publishes and swapped in only when it unpacked, so a cut-off download leaves the old Ollama in place, and a Stop never switches off the AI you are using. Checked on the Deck: a cancelled update left nothing behind and the AI still answered.
- **A Cancel that does not get through puts the button back.** The card says it could not stop and you can press Cancel again, instead of staying on "Stopping".
- **Turning Internet downloads off stops a download that is running** (checked on the Deck: under 3 seconds), and Steam's parental lock does too. A stopped library download leaves no half-written file, and a stopped voice install says "cancelled", not "failed".
- **Turning "Run AI on this Deck" off in the middle of an update keeps the update on the bar with its Cancel.** Checked on the Deck.
- **The voice engine is built from checked parts.** The build refuses unsigned package sources, writes down what it used, checks the built programs before first use and builds in a spare folder swapped in only on success. Clear all data also removes the kept old copy of Ollama.
- **A model name with a part before the slash, such as `hf.co/...`, no longer counts as open source.** Under "Open source only" such copies count as unknown. One that is already there (pulled by hand, or on the PC when the AI runs on the PC) is listed with no label and passed over when asking, until the unlock is on. bonsAI's own name box refuses any name with a slash, so such a copy cannot be downloaded through bonsAI. Gemma 3 270M now shows August 2025.
- **"Open sections as you walk" no longer jumps, and Up from "Open all" stops on the last section's last control.** Checked on the Deck: the ringed row moved 0.4 px at most across every frame of five landings.
- **Left on an answer's "Show details" line and on "Suggest as a tip" works like everywhere else:** two Lefts stay, the third goes to Steam's menu. Checked on the Deck.
- **Your notes win over Headline first.** A note that asks for a different opening, such as "Give me the full answer, no summary line first", makes the answer skip the house opening sentence. On this PC's AI 1 of 30 answers opened with a summary line with the note, against 26 of 120 before. Checked on the Deck.
- **An ending question's whole answer sits inside one spoiler cover.** The opening sentence no longer shows outside it. Checked on the Deck.
- **The Developer tab's log no longer fills with ResizeObserver warnings.** Checked on the Deck: none in a whole block.
- **The download card's waiting line fits.** It reads "Keep the Deck awake and online until done." instead of being cut off with "…".
- **After you stop an answer, leave the chat and come back, Down no longer loops.** From the end of a stopped answer Down goes on to the chips and the question box instead of jumping back up to Retry.
- **The voice engine's build is guarded more carefully.** One lock covers everything that changes the engine's files and their record; a deleted record reads as changed; only a program inside the engine's folder runs; an old engine left aside by a crash is put back; a failed put-back is said in plain words; and a second Install after a failed model download no longer builds the engine again.
- **The green "Library ready." line goes away when the library is removed.** It used to stay beside "Not installed" until you reloaded the screen.
- **On Main, the D-pad reaches the download bar's Cancel.** Down from any button under the question box lands on Cancel and Up goes back, also with a screenshot attached.
- **A made-up boss no longer gets advice borrowed from another boss's notes.** After the honest "no notes" opening, the reply keeps to what the AI knows. An independent read of 24 test answers found 6 of 6 clean of borrowed detail in both runs, against 1 of 6 and 3 of 6 before; two of 1,524 test questions lose their right note for it. Invented detail after the opening can still show on some made-up bosses. Not yet checked on the Deck.
- **A question whose best note is only close in meaning now gets that note.** The note closest in meaning may take the third place. On the PC test 15 more asks of 1,829 get their right note and none lose it. Not yet checked on the Deck.
- **Community copies of models can be downloaded by name.** The name box takes a name with a slash from Ollama's own registry, hf.co or huggingface.co; it asks first and names the site. The list tags a "Community copy", it is used from "Also try open-weight models" up and never under "Open source only", and a reply from one says on its model chip that bonsAI did not check who made it or its licence. "Update AI & models" skips community copies and says so.
- **"Ask anyway" sits inside the warning's own bubble.** It is a lighter button at the foot of the bubble; from the press it reads "Asking…" with a small turning ring. Only the newest warning shows it, and Up and Down visit the same stops as before. "Open the Ollama tab" is drawn the same way.
- **Reinstall on a ready voice engine asks first, then really reinstalls.** The box "Reinstall the voice engine?" says about 650 MB in all; the engine, the chosen speech model and the build image are removed and installed again. A Cancel at any moment leaves something Install can finish.
- **A on Update asks first.** "Update Ollama?" names the size and the sites, says how many community copies will not be updated, and starts with the ring on Cancel.
- **X stops nothing.** Only A on a Cancel button stops a long job; the small X sign beside Cancel is gone from the job card and the bar.
- **Search, Permissions and About reach the download bar's Cancel with the D-pad.** Down from the tab's last control lands on Cancel, and Up or B goes back.
- **After + (a fresh empty chat), picking a chat that cannot be read says "You are still on a new chat."** Before, only the new-chat spot reached by LT said it.
- **The box before the first downloads is short.** It says the same in 59 to 95 words, with nothing to scroll, and every model download now also names `cloudflarestorage.com`.
- **The Ollama tab's first section is "AI & models".** It holds the one "AI models" button in both states; the tab has four sections; Search's "AI models" result lands on the button; messages that said "Where AI runs" or "Browse models" use the new names.
- **The download card's small "From ..." line says when there are more sites than it can name.** On an Ollama install, update or setup it now reads "From ollama.com, github.com and 3 more"; before, it listed three names that looked like the whole list. The box and the line under the buttons still name every site.
- **The speech model's card line shows megabytes going up while it downloads.** It used to read "0 of 148 MB" until the download ended; it now follows the size of the file as it grows. Seen on the Deck: 0, 41, then 108 of 148 MB.
- **The first-time setup card names `githubusercontent.com` among its download sites.** The small print on the Main tab now lists every site the first-time popup lists.
- **After a stopped Reinstall of the voice engine, the voice section no longer says the engine is not installed.** When every engine file is on the Deck, the engine line counts it as there; the model line still says the model is not downloaded. Seen on the Deck: after a Reinstall stopped at 83 of 148 MB the section read "Engine: whisper-cli ready" and "Model: base.en not downloaded".

### Fixed

- **The keyboard closes when you send a question** from it.
- **Your place in a long answer stays** after LB and RB, and on Up from the bottom row.
- **The round arrow asks your whole question again,** also after a suggested reply. Stop no longer writes over what you have typed since you asked.
- **A question about another boss no longer gets the last boss's advice** word for word. An answer about another game is not told again.
- **"Clear cache" no longer takes a stopped answer's "Show details" away.**
- **Lists of steps stay with their own chat,** and no longer show up with ticks from another one.
- **Long answers no longer show a line break** a few words into a paragraph.
- **Words no longer vanish, and hidden words no longer show,** around half-written choice boxes, checklists and broken code marks. Half-written status marks no longer leave letters on screen.
- **A "back it up first" answer no longer gets a second warning.**
- **Most crash questions now get the game's log,** if "Read game & screenshot context" is on.
- **The AI models box says what it knows.** When the Deck's AI does not answer, the box says "no answer" with a Try again button, not that nothing is installed. A new switch, "Use models bonsAI does not know", lets you use them.
- **An answer cut off early keeps its words.** If the connection to the AI drops, what you had read stays in the chat.
- **You see that a chat is being summed up.** A line at the end of the chat counts the seconds, then says it is done.
- **A model that was passed over is named, with why,** and a button takes you to the Ollama tab.
- **The D-pad when the panel loses its focus.** Underlined words, strategy choices, the "AI models" button, the Chats menu, the help words at the bottom and Up from "Close all" work again, and the page no longer jumps there and back. The Session panel, Retry and the details can be reached again too.
- **Smaller highlight and page fixes.** The highlight stays after Clear on the Developer tab, returns to the chat's name after the rename box, and reaching the last word of an answer no longer moves the page.
- **A changed PC address no longer shows the old address's result,** and a late answer does not save the old one.
- **Under the PC address** there is a shorter hint, then two buttons side by side. Words fit their buttons at large text.

- **Typing with Steam's keyboard.** The keyboard no longer covers the question box.
- **The answer stays put.** Moving along the row under the question box, or onto the mic, no longer scrolls the answer.
- **Stop keeps every letter.** When the AI went silent in the middle of an answer, the last letters were lost. A stopped question now says "Stopped." and can be asked again with its round arrow.
- **A stopped answer keeps "Show details"** and its notes after you change chats.
- **Long numbered lists keep their numbers** instead of starting at 1 again part of the way down.
- **Suggestion buttons no longer give the story away.** In a story game they name no boss, enemy or place until you have named it.
- **After a story question,** the buttons are two about the game, then one about how well it runs on the Deck.
- **With the game notes off,** no suggestion button comes from the notes.
- **Asking again takes the picture along.** "Ask anyway" and the round arrow send the question's own picture, also after a restart.
- **More questions about how a story turns out get a covered answer.** Some ways of asking are still missed.
- **Game questions with a word like "thermal" or "battery" in them** are no longer treated as questions about the Deck's power.
- **Game names from added games now find their notes**, such as names ending "(USA)", "Yoshi's Story" and "ThousandYear" run together.
- **Spoiler covers and hidden marks.** Several rare cases where words vanished, or a cover opened by itself, are fixed.
- **The D-pad.** The first Up from a fresh answer lands on your question. Right from Steam's menu comes back to the part you left.
- **Menus and buttons.** The Accent intensity menu shows "Wild". The chats menu says "Save to Desktop". Greyed rows look greyed. A slider's highlight stays inside its card.
- **The AI on a PC.** A star a PC cannot use says why. "Test connection" no longer says Ollama was started when nothing was. A refused download's line goes once downloads are allowed again.
- **Smaller ones.** The PC address shows whole, the "Community copy" tag keeps its words inside, the "picture too big" message names a setting that exists, and the pop-up for a broken-off answer says what happened to it.

## [0.6.0] - 2026-10-23

bonsAI is an AI chat that lives in the Steam Deck's Quick Access Menu. It talks to Ollama, running on the Deck itself or on a PC on the same network, so you can ask about the game you are playing without leaving it. bonsAI is free and open source. It runs on your own hardware, your privacy stays yours. No paid API, no data centers.

### What it does

- **Ask about the game you're playing.** bonsAI knows which game is running, so you can ask about a boss, a level or a puzzle.
- **Notes from the game's wiki.** Answers can use notes from community wikis, 38 games so far, and it works offline.
- **The knowledge library.** The notes from game wikis are downloaded once, after you say yes, and then used offline.
- **Your own notes.** Tell bonsAI what matters to you and it remembers.
- **Spoilers stay hidden until you ask.** In Strategy mode, anything that looks like a spoiler is covered.
- **"Where are you at?"** Strategy can ask where you are in the game, then gives you a checklist of steps.
- **Ask about a screenshot.** Take a screenshot and ask what is on screen, like a puzzle, a menu or an error message.
- **Search your chats, settings and notes.** A Search tab to the left of Main finds things without any AI.
- **Close the menu, keep playing.** Close the menu while an answer is being written, and a popup tells you when it is ready.
- **Saved chats.** Keep up to ten chats and flip between them with the triggers.
- **Talk instead of typing.** Press the mic button and talk. Your speech becomes text on the Deck itself.
- **See how it answered.** Show details under any answer shows which model wrote it and which notes it used.
- **A first-run popup.** The first time you open bonsAI, it asks where the AI should run: on the Deck or on a PC.

### What is different from 0.4.9

- A new tab bar.
- Saved chats: ten of them, with "Sum up this chat".
- The Search tab.
- Your own notes.
- A thinking fold that shows how the AI worked toward an answer, and a decode effect while the answer is written.
- An Internet downloads permission. It is off on a fresh install, so nothing downloads without a yes from you.
- Gone: reading answers aloud.
- Gone: the Steam ban lookup.
- Gone: the recommended-models list refreshing itself from the internet.

### Known problems

- Rarely, the D-pad may stop moving in the panel. Close and reopen the Quick Access Menu. If that does not help, reload the plugin from Decky's settings. Restarting the Deck always clears it.
- On the Settings tab, after opening several sections and walking with the D-pad, the ring can skip a control (for example Terse mode). Closing and reopening the menu puts it right.
- Rarely, after you touch the screen, a faded second copy of the tab bar shows over the suggestion chips for a moment. The plugin hides it again by itself.
- The kids lock (Steam's parental controls turning bonsAI's high-impact permissions off) has not yet been checked on a child account.
- The first answer after installing the AI on the Deck takes a minute or two while the model loads. The panel says so.
- With a game running, the panel can update more slowly while an answer arrives, and very long answers can dip further. With the AI on a PC it stays smooth in our tests.
- Answers come from a small AI model on your Deck or PC. They can be wrong, can repeat wording from an earlier answer, and questions that aren't about a game can pick up game notes.
- Once, with a game running and the AI on the Deck itself, Steam's screen stopped responding a few minutes after an answer; restarting the Deck cleared it.

### Installing over 0.4.9

0.6.0 was not tested as an upgrade from 0.4.9. If anything looks off after installing over the old version, open Settings, press Clear all data, and set up again. Your settings from 0.4.9 are read and carried over where they still exist, but the Steam key is deleted, because the ban lookup it was for is gone.

### The full list

Every change since 0.4.9, session by session, is in [the detailed list](https://github.com/qd313/bonsAI/blob/main/docs/changelog-0.6.0-full.md).

To see the code changes themselves, open the [compare view from v0.4.9 to v0.6.0](https://github.com/qd313/bonsAI/compare/v0.4.9...v0.6.0).

## [0.5.0] - 2026-07-15

### Added
- **Token streaming — live markdown (experimental):** Developer **Token streaming** toggle now renders progressive markdown in one live bubble (R2 closed/tail split), spoiler-safe incomplete fences, code-fence wait chip (2s pulse/spinner), ~3× fence reveal burst, T3 settle→terminal handoff. Stop keeps partial reply.

### Changed
- **Strategy streaming:** Strategy asks with spoiler masking now stream with masked open spoilers (S1) instead of suppressing the preview entirely.

## [0.4.9] - 2026-07-08

### Fixed
- **Bazzite / gamescope QAM layout:** Tab strip crush, tab body overlapping LB/RB icons, and thin left strip on first open when scope collapsed to ~80px. `useQamPanelHeightGuard` locks scope to Steam QAM tab host height; `useTabStripBodyOffset` reserves strip space via `--bonsai-tab-strip-reserve` after carousel settles.

### Changed
- **Docs:** QAM Bazzite fix archived in `docs/archive/roadmap-completed.md`; **QAM-BAZZITE-01** regression row in `docs/testing.md`.

## [0.4.8] - 2026-07-07

### Added
- **Voice STT Tier 1 latency tuning:** Shorter decode interval, rolling window, poll cadence, and 4-thread whisper decode for faster interim text on Deck.
- **Voice maintainer guide:** `docs/voice-input-follow-up.md` (SIGILL triage, pinned podman digest, Tier 2 daemon backlog).

### Fixed
- **Voice STT on Deck:** CPU-safe whisper-cli compile (`GGML_NATIVE=OFF`) when prebuilt binary SIGILLs on Zen 2; inference smoke test on install.
- **Voice STT capture:** Gaming Mode mic RMS gate lowered; filler hallucinations still rejected at high RMS.
- **Voice transcript junk:** Strip `>>`, `[INAUDIBLE]`, and related whisper noise tags from decoded text.
- **Voice stop UX:** Skip final whisper pass on user stop; mic icon clears immediately instead of waiting on RPC.

### Changed
- **Pinned whisper.cpp image** to digest `sha256:c0b535ad…` (no floating `:main` prebuilt copy).
- **Docs:** `docs/testing.md` VOICE-06 latency row; `docs/troubleshooting.md` voice input updates; roadmap STT daemon follow-up.

## [0.4.7] - 2026-07-07

### Added
- **Ollama first-install UX:** **Install Ollama** above **Browse models**; ~5 minute first-install hint; **Install Ollama** label when loopback is not set up (vs **Update AI & models**).
- **Tier 2 pull confirm:** Browse & pull prompts to enable **Tier 2 (open-weight)** when queueing open-weight tags on Tier 1 policy.
- **Tiny-model thinking blurbs:** Pull confirm for `qwen2.5:1.5b` returns to **Ollama** tab after accept.

### Fixed
- **Voice engine install:** Copy whisper.cpp libs from `/app/build/bin/` (not `src/`) in podman image layout.
- **Clear all data + Ollama:** Teardown when `~/.ollama` or user-prefix install exists; stop stale listeners; gate loopback connection test on `~/.ollama/id_ed25519`; force fresh `ollama serve` when keys missing after clear.
- **Tier 2 policy survival:** Modal session snapshot patched after Tier 2 RPC save so remount does not revert policy label on Ollama tab.
- **Thinking blurbs navigation:** Post-modal survival restores **Ollama** tab; developer-tab guard waits for `settingsLoaded` (no spurious **Developer tab hidden** toast).
- **Settings focus rings:** Tighter outline on Install voice engine / Install Ollama action buttons.

### Changed
- **Preset chips:** Tighter fade-animation gap; more space before Ask text area.
- **Docs:** `docs/testing.md`, `docs/troubleshooting.md` rows for Ollama install, Tier 2 pull, clear-data, thinking blurbs.

## [0.4.6] - 2026-07-06

### Fixed
- **Clear all data — settings and permissions wipe:** In-app **Clear all data** no longer restores pre-clear settings after the beta disclaimer modal re-captured stale session survival. Backend wipe clears the full Decky settings directory (voice STT assets, feedback log), always removes `~/.bonsai/cache`, and stops voice install tasks. Uninstall vs clear documented in `docs/troubleshooting.md` §1b; manual wipe script `scripts/wipe-bonsai-data.sh`.

### Changed
- **Docs:** README uninstall note; `DATA-CLEAR-01` regression row in `docs/testing.md`.
## [0.4.5] - 2026-07-06

### Added
- **UI scale slider (Deck focus graph):** Settings **UI scale** manual snap uses shared `DeckFocusSlider` with explicit D-pad focus bridge (`SettingsTabUiScaleSection.tsx`, `deckSliderMath.ts`, `focus-graph-patterns.md` policy).
- **MainTab modularization:** `MainTabPresetRow`, `MainTabUnifiedAskBar`, `MainTabScreenshotBrowser`, `MainTabChatTranscript`; `index.tsx` shell hooks (`useBonsaiPluginShell`, `useScreenshotBrowser`, `useSteamSettingsSearch`).
- **Backend service extraction (Phase 3):** `ollama_ask_service.py`, `async_background_job.py`, `network_service.py`, `transparency_service.py`, `ask_local_commands.py`; Ollama routing moved to `ollama_routing.py` / `ollama_connectivity.py`; `main.py` slimmed ~500 LOC.

### Changed
- **Thinking blurbs:** Always-sarcastic witty/deadpan copy via `composeThinkingBlurb.ts`; stream tag and tiny-model prompt alignment (`bonsai_stream_tags.py`, `thinking_tiny_model_service.py`).
- **Stylesheet split:** `bonsaiScopeStylesheet.ts` composes `src/styles/sections/*.ts` for maintainability.
- **Settings schema:** `bonsaiSettingsSchema.ts` + `bonsaiSettingsNormalizers.ts` + `settingsPayload.ts` centralize persistence shape.

### Fixed
- **Seven critical regressions (post-refactor):** Settings save RMW lock; abort busy gate (Stop releases Ask); voice PCM buffer lock; intent pack corrupt-file preservation; Pillow decode containment; strategy checklist stale-ref + game-switch hydration; intent-pack and strategy-checklist store write locks. Regression tests: `test_background_abort_busy`, `test_settings_save_lock`, `test_intent_pack_store_lock`, `test_strategy_checklist_store_lock`.
- **Connection / Ollama keep-alive sliders:** Migrated to `DeckFocusSlider` with parent focus-graph wiring.

## [0.4.4] - 2026-06-27

### Added
- **Offline intent packs:** Bundled offline Q&A for common Deck setup questions (`data/intent-packs/deck-basics.json`); Settings → **Offline help packs** with install/update and search integration (`intent_pack_service.py`, `SettingsTabIntentPacksSection.tsx`, `useIntentPacks.ts`).
- **Strategy checklist (Strategy Guide follow-ups):** Model emits `bonsai-strategy-checklist` JSON; interactive `ToggleField` rows in `StrategyChecklistPanel.tsx`; progress synced into subsequent Strategy asks and persisted per game in `strategy_checklist_session.json` (`strategy_checklist_session_service.py`, `strategy_guide_parse.py`).
- **Take screenshot (attach menu):** Capture the running game screen into the Ask attachment flow from the attach paperclip menu; expanded `screenshot_media.py` with game-focus capture paths and tests.

### Changed
- **Ask mode styling:** Refined Speed / Strategy / Expert chip fills, borders, and asking-state glow on the unified input bar (`askMode.ts`, `bonsaiScopeStylesheet.ts`, `MainTab.tsx`).
- **Thinking blurb polish:** Mid-Ask phase lines weave question snippet + game context; character voice variants preserved; redundant background `starting` publish removed (`bonsai_stream_tags.py`, `game_ai_request.py`, `main.py`).
- **README and About tab:** End-user README refresh with hero image, clearer quick start and feature overview; About tab quick-start wording and spacing (`README.md`, `AboutTab.tsx`, `pluginQuickStartInstructions.tsx`).

### Fixed
- **Screenshot attach UX:** Attach menu and modal focus/layout fixes for screenshot capture on Deck (`MainTabAttachMenuPopover.tsx`, `BonsaiModalScope.tsx`, `bonsaiScopeStylesheet.ts`).

## [0.4.3] - 2026-06-26

### Added
- **Ask mode visual indicators:** Speed / Strategy / Expert mode chip shows a colored fill and border (green / yellow / red) on the unified Ask bar, similar to Cursor’s mode affordance. `ASK_MODE_ACCENT` / `ASK_MODE_FILL` in [`src/data/askMode.ts`](src/data/askMode.ts); paint via [`src/styles/bonsaiScopeStylesheet.ts`](src/styles/bonsaiScopeStylesheet.ts) (beats Decky transparency flattening on `.bonsai-askbar-target`).
- **Thinking outline on Ask input:** While an Ask is in progress, the unified input host gets a mode-colored border glow with a breathing animation (`bonsai-unified-input--asking`, `bonsai-ask-input-breathe`); static accent border when `prefers-reduced-motion: reduce`. [`src/components/MainTab.tsx`](src/components/MainTab.tsx).

### Changed
- **Preset chip refresh:** [`src/data/presets.ts`](src/data/presets.ts) — LAN/Ollama connection chips, Expert/voice setup prompts, Steam Input advice chip; graduated strategy/VAC/essentials chips off `[beta]`; removed fan-noise/long-session thermal and redundant GPU/battery dupes; rephrased model-policy tier chip.
- **Ask mode id rename (soft migration):** Persisted/RPC `ask_mode` **`deep`** renamed **`expert`** to match UI label **Expert**. Legacy `"deep"` in settings coerces to `"expert"` on load (`normalizeAskMode`, `sanitize_ask_mode`).

## [0.4.2] - 2026-06-21

### Added
- **bonsai-mcp knowledge server:** In-repo IDE-agnostic MCP (`packages/bonsai-mcp/`) for policies, workflows, specialist personas, doc search, and generated RPC/architecture index. Cursor bootstrap via `.cursor/mcp.json` and `sessionStart` hook. CI: `validate-mcp.yml`.

### Changed
- **Documentation consolidation:** Active docs are now `README.md`, `docs/development.md`, `docs/troubleshooting.md`, `docs/roadmap.md`, and `docs/testing.md` (merged PR gates, device QA runbook, prompt testing, and failures). Historical research, plans, sweeps, and the full completed-feature checklist moved to `workshop:archive/`. Removed stale root `TODO.md`.
- **Agent/bootstrap lean-out:** `.cursorrules`, subagent stubs, and skills now point at MCP; canonical knowledge in `packages/bonsai-mcp/knowledge/`.

## [0.4.1] - 2026-06-15

### Added
- **Tier 2 one-model multimodal preset:** Connection → **Install Tier 2 one-model multimodal** pulls `gemma4:e2b-it-qat` (falls back to `gemma4:e2b`) with open-weight license disclosure and auto Tier 2 policy.
- **Clear all data — local Ollama teardown:** When **Ollama on this Deck** was enabled, clearing plugin data removes downloaded models, user-prefix Ollama binary, `~/.ollama`, and `~/.bonsai/cache`.
- **Living Pull Models catalog:** Bundled `pullModelCatalog.ts` merged with remote overlay on catalog refresh; disk cache under `~/.bonsai/cache` (`pull_model_catalog_service.py`, `PullModelsModal.tsx`).

### Changed
- **Deck essentials model simplification:** Tier 1 default is one pull (`qwen2.5vl:3b`); shortened Ask routing chains; Pull Models defaults to **Essentials only**; removed 11-model “full Tier-1” and dual-model starter presets.
- **Docs/scripts:** README and `scripts/setup-ollama.sh` recommend `qwen2.5vl:3b`; troubleshooting covers essentials tags and clear-data Ollama purge.

## [0.4.0] - 2026-06-14

### Added
- **Ollama tab + models hub:** Dedicated **Ollama** tab (between Main and Settings) for where AI runs, connection test, timeouts/keep-alive, **Find LAN** (mDNS), saved LAN hosts, and **Models & routing** hub (policy tiers, browse/pull, advanced routing). `OllamaTab.tsx`, `OllamaWhereAiRunsSection.tsx`, `OllamaModelsHubModal.tsx`, `ModelPolicyTierPanel.tsx`.
- **Ask thread accordion:** Main tab shows one collapsible row per turn; expand to read the full answer inline (`expandedTurnKey`, `BonsaiChatTurnRow.tsx`, `useBonsaiAskOrchestration.ts`).
- **Thinking status during Ask:** Deterministic phase lines via `format_thinking_phase` plus optional model `<bonsai-status>` while pending (`bonsai_stream_tags.py`, `game_ai_request.py`, `MainTab.tsx`).
- **Retry same prompt:** **Retry same prompt** on completed replies re-runs the last sanitized Ask without retyping (`onRetryLastResponse`, `BonsaiChatReplyActions.tsx`).
- **Per-turn reply feedback:** Thumbs up/down under AI replies (`save_ask_feedback` RPC, `BonsaiChatReplyActions.tsx`).
- **Named Ollama hosts:** Save and quick-switch up to four labeled LAN Ollama base URLs on the Ollama tab (`named_ollama_hosts`, `OllamaWhereAiRunsSection.tsx`).
- **Voice input (local STT):** Mic button on the unified Ask bar records via backend PipeWire/Pulse/ALSA capture and streams interim whisper.cpp transcription into the text field. **Permissions → Voice input (microphone)** (default off). **Settings → Voice input** for `tiny.en` / `base.en` model download. RPCs: `start_voice_transcription`, `stop_voice_transcription`, `get_voice_transcription_status`, `install_voice_engine`. `voice_transcription_service.py`, `useVoiceTranscription.ts`, `VoiceInputSettingsSection.tsx`.
- **LAN Ollama discovery (mDNS):** **Ollama** tab **Find LAN** — user-triggered browse for `_ollama._tcp` only (no subnet scan). `ollama_mdns_discovery_service.py`, `discover_mdns_ollama_hosts` RPC, `OllamaWhereAiRunsSection.tsx`.
- **Maintainer automation:** Vitest headless Decky harness (`src/test-harness/`, `vitest.config.ts`); `scripts/watch-deploy.sh` / `.ps1`; prepare-only `pnpm run version:bump`; Cursor skill `.cursor/skills/bonsai-deck-dev-loop/`.
- **Token streaming (experimental, Developer tab):** When **Token streaming (experimental)** is enabled (`bonsai_token_streaming_enabled`), Main shows a single growing preview chunk while Ollama NDJSON deltas arrive (`partial_response` on background status poll at 350ms); `useSmoothStreamReveal` RAF smoothing. Terminal replies still run strategy branches, TDP apply, model-policy disclosure, and normal D-pad chunk splitting. `main.py`, `ollama_service.py`, `useBonsaiAskOrchestration.ts`, `MainTab.tsx`, `DeveloperTab.tsx`.
- **Developer tab (opt-in):** Settings → Data → **Show Developer tab** (`show_developer_tab`; migrates legacy `show_debug_tab`). Merges former Debug diagnostics with advanced logging, connection tuning, Steam Web API key, and model-policy advanced controls. `DeveloperTab.tsx`, `index.tsx`, `settings_service.py`, `settingsAndResponse.ts`.

### Changed
- **Settings UX cleanup:** Plain-language labels on Settings and Permissions; technical options moved to Developer tab; simplified connection test output and AI model choice on Permissions. `SettingsTab.tsx`, `PermissionsTab.tsx`, `PermissionsTabModelPolicyPanel.tsx`, `modelPolicy.ts`, `aiCharacterAccentIntensity.ts`.
- **Desktop logs folder rename:** All Desktop writes (chat auto-save, Ask traces, manual notes, app logs) now use `~/Desktop/bonsAI_logs/` instead of `~/Desktop/BonsAI_notes/`. Existing folders are not auto-migrated — rename manually if you already have notes there.
- **Pull models:** Filters Speed / Strategy / Expert / Vision (coding removed); coverage-based suggestions; install bundles dropdown; default slow warning **45s** and hard timeout **3 min** when custom timeouts are off.

### Fixed
- **Token stream isolation:** Background Ask partial streaming binds only to the active background `request_id`; foreground asks no longer corrupt shared partial snapshots (`main.py`, `game_ai_request.py`).
- **Settings persist safety:** Debounced `save_settings` gated on successful hydrate; atomic `settings.json` writes; epoch cancel before clear/sync (`usePluginSettings.ts`, `settings_service.py`).
- **Ask input survival:** `no_persist` mode no longer clears the Ask field on every Decky remount after modal close (`unifiedInputPersistenceMode.ts`, `index.tsx`).
- **Local-only Ask commands:** Sanitizer keywords, shortcut setup, and vac-check work without a configured Ollama PC IP (`localOnlyAskCommands.ts`, `useBonsaiAskOrchestration.ts`).
- **Ollama stream integrity:** NDJSON streams that end without Ollama's `done: true` marker are rejected instead of returning truncated success (`ollama_service.py`).
- **Local toggle no longer overwrites LAN PC IP:** Ask no longer persists `127.0.0.1:11434` to `bonsai:pc-ip` localStorage while **Ollama on this Deck** is enabled, so toggling local off restores the user's LAN host (`src/utils/persistOllamaIp.ts`, `src/index.tsx`).
- **Deck UI polish (QAM):** Avatar containment in unified input; 1px Ask spacing; full-bleed settings/pull picker; clearer no-game hint (replaces “Limited context” chip); pull picker D-pad on filter toggles; logging level persists after reload; merged screenshot+log permission; PC IP hidden when local Ollama is on; **Clear all data** clears modal session survival; Proton attach toggle removed from Developer.

## [0.3.0] - 2026-04-30

### Changed
- Refactor / contributor-UX pass: deduplicated synchronous immediate background Ask paths in `main.py`; split `Content` orchestration into focused hooks under `src/hooks/` (and related modules); moved prompt/policy helpers to `py_modules/backend/services/ollama_prompts.py` with HTTP/streaming remaining in `ollama_service.py` (stable re-exports); aligned capability grandfather tests with `steam_web_api` privacy default; expanded tiered code comments on RPC shapes, capability gates, and Decky UI assumptions.

## [0.2.1] - 2026-04-28

### Changed
- **Local Ollama routing default off:** Omitting `ollama_local_on_deck` in `settings.json` now normalizes and sanitizes to **`false`** (`settingsAndResponse.ts`, `settings_service.py`); LAN PC IP applies until the user opts in. Existing explicit `true`/`false` preserved.
- **Local-runtime (beta) modal on enable:** `bonsAI:local-runtime-beta-dismissed-v1` **`ConfirmModal`** runs when the user turns **Ollama on Deck** **on** (tracked `false→true` transition), after global disclaimer and settings load — not solely because the key was defaulted on (`src/index.tsx`).
- **Connection Test — loopback wake-up:** Failed probe to **`127.0.0.1:11434` / localhost** attempts `systemctl --user` start/restart and **`ollama serve`** (reuse `recover_loopback_ollama_listening` in `py_modules/backend/services/local_ollama_setup_service.py`), then retries **once**. Response may include **`recovery_attempted`**; **`SettingsTab`** uses a longer Decky RPC deadline for localhost tests (~52s padded).
- **Beta disclaimers + quick-start persistence** (prior drop): LAN speed + VRAM/crash wording on global banner; **`bonsai:plugin-help-dismissed`** chip; changelog items from **[Unreleased] - 2026-04-28** drafts consolidated here where still accurate.

### Docs
- **`docs/troubleshooting.md`:** localhost Connection Test wake-up note; Clear all behavior for stored flags.
- **`docs/roadmap.md`:** Completed bullet updated for routing default / modal UX.


## [Unreleased] - 2026-04-19

### Added
- **Running-game character suggestions (AI picker):** `CharacterPickerModal` shows a **Playing:** strip with up to three catalog presets when Steam reports a running game (`Router.MainRunningApp`); matching uses `src/utils/runningGameCharacterSuggestions.ts` (AppID map, normalized title hints, TF2 merge). Async resolve after first paint with a delayed spinner; D-pad links Random, suggestions, catalog column 0, and custom character field.
- **Mode selector (main screen):** Persisted `ask_mode` (`speed` / `strategy` / `deep`) with UI labels Speed, Strategy, Expert; outline button (green / bronze / gold) left of mic/stop opens an anchored popover menu (no layout reflow); D-pad order text → mode → mic/stop. Backend `refactor_helpers.select_ollama_models` maps each mode to ordered Ollama fallbacks; `start_background_game_ai` sends `ask_mode`. `src/data/askMode.ts`, `AskModeMenuPopover.tsx`, `MainTab.tsx`, `index.tsx`, `settingsAndResponse.ts`, `settings_service.py`, `main.py`.
- **Character accent intensity:** When **AI characters** is on, Settings includes **Accent intensity** (four levels: subtle / balanced / heavy / unleashed, default balanced) with short Doom-difficulty–style chip labels. Persisted `ai_character_accent_intensity`; `backend/services/ai_character_service.py` modulates roleplay dialect strength for preset, random, and custom character paths; TDP/JSON policy unchanged. `src/data/aiCharacterAccentIntensity.ts`, `src/index.tsx`, `src/utils/settingsAndResponse.ts`, `backend/services/settings_service.py`.
- **Input handling transparency:** Main tab **Input handling (last Ask)** shows raw Ask text, sanitizer output, system/user messages sent to Ollama, model id, and responses; **Run original in Ask** and **Copy JSON**. RPC `get_input_transparency`; optional Settings **Verbose Ask logging to Desktop notes** (`desktop_ask_verbose_logging`) appends traces to `~/Desktop/BonsAI_notes/bonsai-ask-trace-YYYY-MM-DD.md` when filesystem writes are allowed. `main.py`, `backend/services/desktop_note_service.py`, `src/components/MainTab.tsx`, `src/utils/inputTransparency.ts`, `src/utils/settingsAndResponse.ts`, `backend/services/settings_service.py`.
- **Input sanitizer lane (hybrid):** Default-on deterministic Ask sanitization before Ollama (NUL/control cleanup, length cap, empty/junk block). No Settings-tab controls; disable/re-enable with exact Ask-only phrases `bonsai:disable-sanitize` and `bonsai:enable-sanitize` (persisted `input_sanitizer_user_disabled`, confirmation without model call). `backend/services/input_sanitizer_service.py`, `main.py`, `src/index.tsx`, `src/data/inputSanitizerCommands.ts`, `src/utils/settingsAndResponse.ts`, `backend/services/settings_service.py`.
- **Preset chip fade opt-out:** Settings **Preset chip fade animation** `ToggleField` (persisted `preset_chip_fade_animation_enabled`, default on). When off, main-tab suggestion chips stay fully visible and swap text without crossfades while keeping the same rotation window and post-Ask re-seed. `PresetAnimatedChips.tsx`, `MainTab.tsx`, `src/utils/settingsAndResponse.ts`, `backend/services/settings_service.py`.
- **Character Voice Roleplay Mode (Opt-In):** Settings **AI character** toggle (default off); fullscreen `CharacterPickerModal` with per–work-title sections, **Random** toggle, custom character `TextField`, OK/Cancel; unique 8×8-pixel SVG emoticons (`characterPlaceholderEmoticonGrids.ts`, `CharacterRoleplayEmoticon.tsx`); main-tab glass avatar opens picker; persisted `ai_character_*` in `settings.json`; backend `backend/services/ai_character_service.py` appends roleplay instructions to the Ollama system prompt (`main.py`). Catalog: `src/data/characterCatalog.ts` (keep in sync with Python allowlist).
- **Preset carousel (Phase 1):** Main tab shows three suggestion chips with staggered fade in/out (2s each) and hold time scaled to prompt length (doubled dwell vs earlier tuning); chips rotate independently and re-seed when follow-up presets refresh. `PresetAnimatedChips.tsx`, `holdMsForPresetText` / `getRandomPresetExcluding` in `src/data/presets.ts`, styles in `src/index.tsx`. Manual next/previous arrow controls deferred.
- **Capability Permission Center:** Permissions tab (`LockIcon`, `TAB_TITLE_ICON_PX_PERMISSIONS`) with persisted `capabilities` in `settings.json` (filesystem write, hardware control, media library access, external/Steam navigation). New installs default all OFF; legacy settings files without a `capabilities` object are grandfathered ON until the user saves. Backend enforcement in `main.py` (`backend/services/capabilities.py`); UI in `PermissionsTab.tsx`, `AboutTab.tsx`, `MainTab.tsx`, `src/index.tsx`.
- **Desktop daily chat auto-save (V2):** Settings tab toggle `desktop_debug_note_auto_save` (default off). When on and filesystem writes are allowed, each Ask and each AI response append to `~/Desktop/BonsAI_notes/bonsai-chat-YYYY-MM-DD.md` (UTC day); Ask entries list attached screenshot paths. RPC `append_desktop_chat_event`, `backend/services/desktop_note_service.py`, `src/index.tsx`.
- **Desktop Mode Debug Note Save (V1):** After a successful ask, **Save to Desktop note…** opens a consent dialog and writes append-only markdown to `~/Desktop/BonsAI_notes/<name>.md` (UTC timestamps, question + answer). Backend: `append_desktop_debug_note`, `backend/services/desktop_note_service.py`. UI: `DesktopNoteSaveModal`, `MainTab`, `src/index.tsx`.
- **Search Surface Glass Pass:** Unified search `TextField` and ask bar use a shared glass surface (`rgba` ~25% fill, `backdrop-filter` blur, light border); attach/mic/stop/clear icons render at 50% opacity; input height follows wrapped text (min/max clamp); AI response chunks use the same glass family instead of near-black fills (`src/index.tsx`).
- **Built on Ollama** About tab link to upstream `https://github.com/ollama/ollama` (`OLLAMA_UPSTREAM_REPO_URL`, `AboutTab`).
- Phase 1 experimental **Steam Input jump** (Debug tab): per-game `steam://controllerconfig/{appId}` via `SteamClient.URL.ExecuteSteamURL`, `Navigation.CloseSideMenus`, and a versioned lexicon in `src/data/steam-input-lexicon.ts` with CEF route-discovery and update-discipline notes in `workshop:archive/research/steam-input-research.md`.
- Background prompt completion flow so requests can finish while QAM is closed and recover state on reopen (marked complete in `docs/roadmap.md`; verification matrix in `docs/testing.md` under `Background Prompt Completion (V1)`).
- Local/dev workflow support and deployment-oriented setup scripting for Linux and Bazzite-focused environments.
- Expanded prompt test coverage and strategy-mode ideation notes for upcoming tuning work.
- Added backend service modules under `backend/services/` and extracted frontend tab/data modules for milestone refactor decomposition.
- Added baseline service/data tests: `tests/test_settings_service.py`, `tests/test_ollama_service.py`, `src/data/presets.test.ts`, and `src/data/steam-input-lexicon.test.ts`.

### Changed
- **Preset chip refresh (advice-first):** [src/data/presets.ts](src/data/presets.ts) `PRESET_PROMPTS` rephrased so battery / TDP / performance chips ask questions (e.g. "Optimize for battery life" → "How can I optimize for battery life?"), letting bonsAI advise first and apply only when the user asks during chat. Action wording kept only for strong shipped surfaces (Steam Input jump → `Open Steam Input config`; vision V1 → `Describe what you see in this screenshot`). Dropped `Reduce fan noise` and `Best thermal settings for long play sessions` because the fan's job is cooling and bonsAI cannot meaningfully change Deck thermals without trading performance. Added bonsAI-feature chips: `Diagnose a slow Ollama response`, `What does my model policy tier mean?`, `Which Ollama model fits my Deck setup?`, `Why is my Deck running hot?`. Eight `beta: true` chips preview roadmap items: quiet fan profile (QAMP), Proton log analysis, Steam Input layout analysis, `Which Ollama models do I need for bonsAI?`, `How do I use strategy mode?`, spoiler-safe tips, `VAC bans on opponents?`, and restored `Suggest mods or tweaks for this game`. Maintainer approved 2026-04-24 as freeze-week-compatible content tuning; no logic, schema, RPC, or runtime change. See [workshop:archive/red-blue-fight-2026-04-21.md](../bonsAI-workshop/archive/red-blue-fight-2026-04-21.md) § _Content tuning approvals_.
- **AI character avatars (higher resolution):** Roleplay avatars render from a unified 16×16 cell SVG grid: each preset’s 8×8 art is pixel-doubled (`expand8To16`), with hand-tuned 16×16 overrides for the full catalog cast (GTA V leads, TF2 mercs + graphic-novel Announcer bonsai tree, Random/Custom dice and custom tile, Portal/BG3/Fallout/Zelda/RDR/Cyberpunk/Hades/Other busts). `src/components/characterPlaceholderEmoticonGrids.ts`, `src/components/CharacterRoleplayEmoticon.tsx`.
- **Settings (Connection):** Hard timeout uses one Steam `SliderField` in `ConnectionTimeoutSlider.tsx` (10s steps, max 300s), while soft warning remains visible as a readout and is auto-reconciled to stay before timeout. Ordering is enforced when loading settings via `reconcileLatencyWarningAndTimeout` in `src/utils/settingsAndResponse.ts` and matching logic in `backend/services/settings_service.py`.
- **Refactor (unified input / main tab):** `UNIFIED_*` / Ask label color and `splitResponseIntoChunks` live under `src/features/unified-input/constants.ts` and `src/utils/splitResponseIntoChunks.ts`; Deck layout measurement and refs are in `useUnifiedInputSurface`; the main tab body is `src/components/MainTab.tsx` (behavior parity; `src/index.tsx` composes hooks + tabs).
- **Tabs:** Main/settings/debug tab titles use 4× larger icons (`TAB_TITLE_ICON_PX_*`); plugin store / loader entry icon remains `BonsaiSvgIcon` in `definePlugin`. ResizeObserver and unified-input remeasure run only on the **main** tab to cut tab-switch jitter; tab strip `transition-property: none` reduces twitchy animations (`src/index.tsx`).
- **Unified search / Ask:** Ask full-bleed width uses the same `calc(100% + 24px)` rule as other `bonsai-full-bleed-row` rows (no `--bonsai-ask-sync-width` from the unified host). Textarea/input use stable `margin-top: 0` so crossing wrap no longer toggles margin and throws off the caret on line 2+ (`src/index.tsx`).
- **Ask row:** `bonsai-ask-bleed-wrap` + `PanelSectionRow` `overflow: visible` / `align-self: stretch` so full-bleed negative margins are not clipped narrower than the search field (`src/index.tsx`).
- **Search layout (expand + bleed):** Text-body height adds `UNIFIED_INPUT_EXPAND_AHEAD_PX` (one line at `UNIFIED_TEXT_FONT_PX` × `UNIFIED_TEXT_LINE_HEIGHT`) on top of remeasure padding; **global** `.bonsai-scope .bonsai-full-bleed-row` restores `calc(100% + 24px)` for every tagged row so Ask matches unified input even when `PanelSectionRow` DOM nesting differs (`src/index.tsx`).
- **Main tab fixes:** Bottom attach/mic strip overrides `flex-direction: row` so icons are not stacked by the TextField column `Panel.Focusable` rule; Ask bar gets `min-width` on full-bleed rows and full-width `DialogButton`; zero top inset/padding and hiding empty Decky field label nodes improve caret alignment (`src/index.tsx`).
- **Settings tab icon:** `GearIcon` now uses `react-icons/fi` `FiSettings` (stroke-based, readable at 26px on Deck CEF) instead of the custom filled gear (`src/components/icons.tsx`).
- **Unified search caret vs overlay:** `UNIFIED_TEXT_FONT_PX` / `UNIFIED_TEXT_LINE_HEIGHT` now drive measure div, overlay, `TextField`, and scoped textarea CSS so the caret lines up with painted text; `Panel.Focusable` uses column flex with `justify-content: flex-start` to avoid vertically centering short text in a tall field (`src/index.tsx`).
- **Search Surface Glass Pass:** Typed overlay uses asymmetric insets (top 1px, L/R/B 0) + tighter strip height; bottom attach/mic in one horizontal `Focusable` (`flex-wrap: nowrap`); Clear sits inside the Ask glass (Ask flex-grow to near full width); Ask label `#a8b4c4` with scoped `!important` so SteamOS/Decky `DialogButton` theming does not force accent/yellow; full-bleed ask row; `TextField`/`textarea` padding trimmed; subtler glass borders; removed temporary debug ingest `fetch` instrumentation from `remeasureUnifiedInputSurface` / `reportGlassStyleProbe` (kept `window.__bonsaiGlassDebug` snapshot).
- **Search Surface Glass Pass (margins):** Icon strip 24px; remeasure pad 7px; overlay/ measure `line-height` 1.2; zeroed `Panel.Focusable` margins and `text-indent`; logical padding resets on transparent input; overlay `margin`/`padding` pinned to 0; slightly smaller corner hit targets (20px) and glyphs.
- **Search Surface Glass Pass (height + Ask):** Default empty text-body min height +1 line (`UNIFIED_TEXT_BODY_MIN_PX` 42); Clear control absolutely positioned on the Ask bar so the Ask `DialogButton` spans full bleed width (with right padding when Clear is visible).
- Reorganized documentation under `docs/` (`development.md`, `troubleshooting.md`, `prompt-testing.md`, `roadmap.md`, `refactor-specialist-sweep.md`) and moved dev automation scripts under `scripts/` with repository-root resolution for `.env`, builds, and Decky CLI paths.
- Refined frontend request state handling and response UX behavior in `src/index.tsx`.
- Updated backend request lifecycle and orchestration paths in `main.py` for more resilient local AI interactions.
- Updated roadmap and prioritization details in `docs/roadmap.md` (consolidates former root `roadmap.md` and `FUTURE_FEATURES.md` planning), including moving completed items into `Implemented Baseline` where applicable.
- `main.py` now delegates settings/TDP/Ollama internals to service-layer helpers to keep plugin RPC methods focused on orchestration.
- `src/index.tsx` now delegates debug/about tab rendering and prompt preset logic to extracted modules.

### Fixed
- **Settings (Connection):** Soft warning remains visible as a dedicated readout line under the single hard-timeout slider so users can confirm both thresholds on Deck CEF (`src/index.tsx`, `ConnectionTimeoutSlider.tsx`).
- **Unified search caret vs wrapped text:** Hidden measure + text overlay now use the same horizontal origin and width as the real `textarea`/`input` (from layout rects + `clientWidth`), so word-wrap matches the native field on line 2+ instead of using the full glass width (`src/index.tsx`).
- **Unified search measure node:** Removed React `left`/`width`/`top` props from the hidden measure div so they are not reset to `width: 0` every render (which broke `scrollHeight` and height sync). Vertical alignment uses `--bonsai-unified-field-top` from the field’s bounding rect; last remeasure snapshot is exposed as `window.__bonsaiLastRemeasure` for on-device debugging (`src/index.tsx`).
- **Unified search caret baseline:** Disabled the extra painted text overlay and render the native `TextField` text directly (non-transparent), eliminating Deck-specific dual-layer baseline drift where the blinking caret sat ~1-1.5 lines below visible text (`src/index.tsx`).
- **Ask bar width parity:** Ask row width now keys off `--bonsai-search-host-width` captured from the live unified host measurement, so Ask and search bars stay the same rendered width on-device (`src/index.tsx`).
- Synced `experimental` with latest remote updates before consolidation to avoid drift and preserve branch history.
- Resolved roadmap documentation integration conflict during sync so both upstream and local planning updates are retained in `docs/roadmap.md`.

### Docs
- Documented **Input handling transparency** (main tab + verbose Desktop trace) in `README.md`, `docs/troubleshooting.md`, `docs/roadmap.md`, `docs/development.md`, and this changelog.
- Documented **Input sanitizer lane** in `README.md`, `docs/testing.md`, `docs/troubleshooting.md`, `docs/roadmap.md`, and `docs/development.md` (field names).
- Documented **Character Voice Roleplay Mode** in `docs/roadmap.md`, `workshop:archive/research/voice-character-catalog.md`, `docs/testing.md`, `docs/troubleshooting.md`, and this changelog.
- Documented single hard-timeout slider + visible soft-warning readout in `docs/troubleshooting.md` and this changelog.
- Documented **Preset carousel (Phase 1)** in `docs/roadmap.md`, `docs/testing.md`, `docs/development.md`, and this changelog.

- Documented **Desktop daily chat auto-save (V2)** in `docs/roadmap.md`, `docs/troubleshooting.md`, and this changelog.
- Documented **Capability Permission Center** in `docs/roadmap.md` (Completed + Implemented Baseline + candidate status), `docs/troubleshooting.md` (permissions section), and `docs/foss-advocate-report.md`.
- Marked **Search Surface Glass Pass** complete in `docs/roadmap.md` (Completed + Implemented Baseline); noted glass tokens and layout in `docs/development.md`.
- Marked **Built on Ollama Link (About Tab)** complete in `docs/roadmap.md` (Completed + Implemented Baseline).
- Marked **Steam Input Jump Phase 1** complete in `docs/roadmap.md` and noted Phase 2+ (search + full catalog) as deferred; aligned `workshop:archive/research/steam-input-research.md` and `docs/testing.md` status language.
- Expanded `workshop:archive/research/steam-input-research.md` with CEF debugging steps, History API console snippet, verified-route log template, and Steam client update smoke-test discipline.
- Expanded troubleshooting guidance in `docs/troubleshooting.md`.
- Updated prompt testing notes in `docs/testing.md`.
- Refined project rules and planning notes in `.cursorrules`.

- **Documentation refresh:** README recommended multimodal models (`llava` default, library link); expanded developer doc map table; network troubleshooting TODOs replaced with numbered steps (Ollama listen address, `ollama pull`); roadmap cross-links to troubleshooting and prompt-testing; `docs/development.md` adds `characterUiAccent`, ask-mode pointers, and release doc checklist; `workshop:archive/refactor/refactor-specialist-sweep.md` historical banner; `docs/security-audit-report.md` line refs and Open status re-verified (2026-04-19); `docs/foss-advocate-report.md` dependency and license snapshot.

