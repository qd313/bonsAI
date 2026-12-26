# Plan 117 runbook: the films and pictures of bonsAI 0.7.0

For the Deck driver that films, and for the one who runs the session. Written 2026-12-25 for step R6 of
[117-release.md](117-release.md). Written from the code and from today's pictures. **Nothing in it has been
tried on a Deck.** Where a screen is not as written here, say so in the log and film what is really there.

**Made on 26 December:** `knowledge-library.png`, `ai-models.png`, `permissions.png`, `top-answer.png`, `top-details.png`
(cut from the film) and `ask-about-your-game.gif` (`63694cc24`). The other clips are filmed in plan 118.

**What it makes:** 11 clips and 7 pictures. A twelfth clip, `first-run`, is filmed in the block "first day with
0.7.0" (`117-runbook-first-day.md`) and is only named here.

**Deck time:** about 2 hours with retakes (1.5 to 2.5). October's run took about that. Short version: 50 minutes (§ 10).

How to film is in [99-runbook-filming.md](99-runbook-filming.md) § 0 and in
[99-runbook-retakes.md](99-runbook-retakes.md). This file says only what is new or different.

<!-- toc: written by scripts/docs_toc.py; do not hand-edit -->
**Contents**

- [0. Before the start](#0-before-the-start)
- [1. Rules for every take](#1-rules-for-every-take)
- [2. Set-up (once, about 25 minutes)](#2-set-up-once-about-25-minutes)
- [3. The list at a glance, in filming order](#3-the-list-at-a-glance-in-filming-order)
- [4. Every clip and picture](#4-every-clip-and-picture)
  - [1. `wiki-notes.gif`](#1-wiki-notesgif)
  - [2. `ai-models.png` (must be replaced: today it shows only a window's edge)](#2-ai-modelspng-must-be-replaced-today-it-shows-only-a-windows-edge)
  - [3. `knowledge-library.png` (must be replaced: today it shows two home addresses)](#3-knowledge-librarypng-must-be-replaced-today-it-shows-two-home-addresses)
  - [4. `permissions.png` (one picture now, not two)](#4-permissionspng-one-picture-now-not-two)
  - [5. One take: `show-details.gif`, `top-answer.png`, `top-details.png`](#5-one-take-show-detailsgif-top-answerpng-top-detailspng)
  - [6. `talk.gif`](#6-talkgif)
  - [7. `ask-about-your-game.gif`](#7-ask-about-your-gamegif)
  - [8 and 15. `strategy-checklist.gif` (two parts)](#8-and-15-strategy-checklistgif-two-parts)
  - [9. `spoiler.gif`](#9-spoilergif)
  - [10. `your-notes.gif`](#10-your-notesgif)
  - [11. One take: `ask-about-a-screenshot.gif`, `attach-menu.png`](#11-one-take-ask-about-a-screenshotgif-attach-menupng)
  - [12. `search.gif`](#12-searchgif)
  - [13. `reply-ready.gif`](#13-reply-readygif)
  - [14. `achievements.png` (new, in the place of the second permissions picture)](#14-achievementspng-new-in-the-place-of-the-second-permissions-picture)
  - [16. `saved-chats.gif` (last)](#16-saved-chatsgif-last)
  - [Later: `first-run.gif`](#later-first-rungif)
- [5. Put back](#5-put-back)
- [6. The private-things check](#6-the-private-things-check)
- [7. Cutting and formats](#7-cutting-and-formats)
- [8. The six videos through issue 57](#8-the-six-videos-through-issue-57)
- [9. Which lines of the README and the guide change](#9-which-lines-of-the-readme-and-the-guide-change)
- [10. Time, and the short version](#10-time-and-the-short-version)
- [11. Open questions](#11-open-questions)
<!-- /toc -->

## 0. Before the start

These need the maintainer. Ask at go.

1. **The Deck on its own screen.** The outside monitor's lead is out. Every crop below fits 1280x800 only.
   Read which screen is live before the first take. If it is the monitor, stop.
2. **Nobody plays on the PC.** Same Steam account, and the PC's AI answers for most clips.
3. **The maintainer's chats and notes set aside** while filming, and put back after (§ 2, step 3).
4. **Friends' notes quiet.** They carry a name and a picture and can appear over any take. If the maintainer says
   yes, set Friends to Offline and put it back. If not, the check in § 6 catches them and the take is made again.
5. **The build is the frozen one** (the zip that passed step R4).

## 1. Rules for every take

- **New words every take.** A repeated question is answered from memory and shows nothing. The questions below
  were not found in the repo, the workshop or the scratch logs. A retake changes a few words.
- **Each new question starts in a new chat**, except where a chat is named. The AI copies from earlier answers.
- **Write "I am", never "I'm".** The apostrophe breaks the typing command.
- **Type** with `scripts/deck_send_ask.py` as in October (bonsAI tab open, it prints VERIFIED). It does not press Ask.
- **Never aim anything at port 8080 on the PC.** That is the PC's own Steam. The typing script runs on the Deck.
- **Read the highlight before every A** that removes, deletes or downloads.
- **No screenshot tool call while the recorder runs.**
- **The menu chord** (Steam + A) also makes a Steam screenshot with a "Screenshot Taken" note. Keep that note
  inside a part that will be cut, and delete the screenshots it made at the end.
- **Never reload the plugin while a game runs.**
- **Retake rule:** film again, in new words, if something under **In** is missing or something under **Out** is
  there.
- At most two retakes. A failed take that made a chat: delete that chat (only one of ours) before the next try,
  so the count stays right.
- The first press after a long rest only wakes the screen.

**Must not be in any picture or clip** (called "the usual list" below):
the account name, the avatar, a friend's name, any home-network address, any chat, note or screenshot of the
maintainer's, an uncovered story spoiler, a test chip with an amber mark, the Developer tab, the frame counter.
A clock that says Christmas night is fine.

## 2. Set-up (once, about 25 minutes)

1. Check ready, hold awake, and back up the plugin's settings folder to the PC. Keep the fingerprints of
   `settings.json`, the chats and the notes.
2. Note and then set: tabs show Search, bonsAI, AI, Settings only (Developer tab off). Answer button on
   **Auto**. Text size **Normal**. Suggestion chips **Two**. Character off. **Hide spoilers until I tap** on,
   **How much to hide: Default**. All four permissions on. No test chips pinned. Steam's performance overlay 0.
3. With no game running: **move** the chat folder `chat_slots` and the file `user_notes.json` out of the
   plugin's settings folder into `~/p117-film-aside/`, then reload the plugin. The chat list must be empty and
   the Search tab must show no notes. Do not move `settings.json` (it also clears what the screen remembers)
   or `answer_waits.json` (the waiting line reads its times from it).
4. **AI on the Deck** (as it stands): "Run the AI on this Deck" on. Knowledge base installed, up to date, switched on.
5. Microphone for the talk clip: October's runbook § 1, step 10. New sentence:
   "My Gunner falls apart once the big waves start. How should I spend my early gold?"
6. Masters go to `recordings/p117/` in the shared checkout, so October's masters stay. Log in
   `recordings/p117-filming-log.md`: file, length, what happened, trim seconds, every setting changed.
7. Record with `bash scripts/record-deck.sh --mode game --seconds N --full-quality`, run from the shared
   checkout, in the background. Wait for the recorder's process on the Deck (`pgrep -x gst-launch-1.0`), count
   three, then press. Keep every take under 150 seconds (it is stored in the Deck's memory). Rename the file to
   `<clip>-deck.mkv`.

## 3. The list at a glance, in filming order

One game start and one switch of the AI. Part A needs no game. Part B runs Deep Rock Galactic: Survivor
(a light game, app 2321470, no story to spoil). Hollow Knight is only named in questions, never started.

| # | File | Kind | AI | Stands in | Chat | Film length |
|---|---|---|---|---|---|---|
| **A** | **No game** | | | | | |
| 1 | `wiki-notes.gif` | panel clip | Deck | README, "Wiki notes" | new (chat 1) | 60 s |
| 2 | `ai-models.png` | picture | Deck | guide, "AI models and licences" | none | |
| 3 | `knowledge-library.png` | picture | Deck | guide, "The knowledge base" | none | |
| 4 | `permissions.png` | picture | Deck | guide, "Permissions" | none | |
| | *switch the AI to the PC* | | | | | |
| 5 | `show-details.gif`, `top-answer.png`, `top-details.png` | **one take, three files** | PC | README, "Show details" and the top | new (chat 2) | 40 s |
| 6 | `talk.gif` | panel clip | PC | README, "Talk instead of typing" | chat 2, box empty | 35 s |
| | *off camera: chats 3, 4 and 5* | | | | | |
| **B** | **With the game** | | | | | |
| 7 | `ask-about-your-game.gif` | panel clip | PC | README, "Ask about your game" | new (chat 6) | 100 s |
| 8 | `strategy-checklist.gif`, part 1 | panel clip | PC | README, "Checklists" | new (chat 7) | 45 s |
| 9 | `spoiler.gif` | panel clip | PC | README, "Spoiler covers" | new (chat 8) | 45 s |
| 10 | `your-notes.gif` | whole screen | PC | README, "Your own notes" | new (chat 9) | 75 s |
| 11 | `ask-about-a-screenshot.gif`, `attach-menu.png` | **one take, two files** | PC | README "Screenshots", guide "Screenshots" | new (chat 10) | 90 s |
| 12 | `search.gif` | whole screen | none | README, "Search" | finds chat 3 | 50 s |
| 13 | `reply-ready.gif` | whole screen | PC | README, "Keep playing" | chat 5 | 55 s |
| 14 | `achievements.png` (new) | picture | none | guide, "What am I missing?" | none | |
| 15 | `strategy-checklist.gif`, part 2 | panel clip | none | (joins part 1) | chat 7 | 20 s |
| 16 | `saved-chats.gif` | whole screen | none | README, "Saved chats" | all ten | 50 s |
| later | `first-run.gif` | cropped clip | | README, "Set up the AI" | | first-day block |

The chat numbers here are the order of making. The screen counts by last use, so **find a chat by its
question**, not by its number.

Off camera before part B, so there are ten chats at the end, ask each in its own new chat:

- Chat 3: "Is there a fast way to set screen brightness in the middle of a game?"
- Chat 4: "What does the word roguelite mean?"
- Chat 5: "How can I make the Deck fan quieter while I play?"

## 4. Every clip and picture

### 1. `wiki-notes.gif`

- **Beside it:** "The knowledge base is a one-time download. An answer that uses a note says where it came
  from, and you can open the note under the answer." Under the clip: "With the AI on the Deck itself."
- **Shows:** an answer from the AI on the Deck, its waiting line, and the wiki note opening under it.
- **Prepare:** no game. Free the AI (A on the memory bar on the AI tab). Ask one throwaway question off
  camera, so the waiting line learns how long this Deck takes. Delete that chat, free the AI again. New chat.
- **Type:** "What are Vessel Fragments good for in Hollow Knight?" (there is a wiki note "Vessel Fragments")
- **Presses:** A on Ask. Wait. Down to the note line under the answer, A to open it. Hold 3 s.
- **Keep:** 20 to 25 s. **In:** the waiting line with a time, "From the Hollow Knight wiki", the note open.
- **Retake if** no note is attached, or the waiting line never shows.

### 2. `ai-models.png` (must be replaced: today it shows only a window's edge)

- **Beside it (alt):** "The AI models window: filters, license labels, sizes and how well each model fits the Deck".
- **Shows:** the whole window.
- **Prepare:** AI on the Deck. AI tab, "AI and models" open.
- **Presses:** A on **AI models**. Wait for the list. Take a screenshot. B to close.
- **In:** the window from its title to its bottom button, several models with licence and size.
  **Out:** the usual list, especially the Steam card top right behind the window. Never press Pull or Remove.

### 3. `knowledge-library.png` (must be replaced: today it shows two home addresses)

- **Beside it (alt):** "The Knowledge base (offline) section of the Ollama tab" (changes, § 9).
- **Shows:** the Knowledge base section on the AI tab.
- **Prepare:** AI on the Deck. AI tab, "AI and models" **shut**, **Knowledge base** open.
- **Presses:** Down to Update (do not press it). Take a screenshot.
- **In:** "Use the knowledge base" on, the "Installed" line with its version, the gray line with the number of games,
  Update, Remove.
  **Out:** any address at all.

### 4. `permissions.png` (one picture now, not two)

- **Beside it:** "Everything that reaches outside the chat is off until you switch it on. The switches are in
  Settings, under Permissions."
- **Shows:** the Permissions section of Settings.
- **Prepare:** Settings tab, **Permissions** open, the other sections shut.
- **Presses:** walk Down until the four switches are all in view (8 Downs from the top reaches the section).
  Take a screenshot.
- **In:** the heading and all four switches, on. If they do not fit, keep the four switches and lose the heading.

### 5. One take: `show-details.gif`, `top-answer.png`, `top-details.png`

- **Beside them:** top pictures, alt "bonsAI's Main tab on a Steam Deck, answering how to beat a Hollow Knight
  boss" and "Show details under that answer: the wiki note it used and what was behind it". Clip: "Press Show
  details under any answer. Its Session tab holds the chat's history and Sum up this chat."
- **Shows:** a boss answer, then what was behind it, then the Session tab.
- **Prepare:** switch the AI to the PC (the PC's address as in the driver's notes, Test connection, then **AI
  models**, `gemma4:e4b-it-qat` first). No game. New chat.
- **Type:** "How do I beat the False Knight in Hollow Knight without taking a hit?" (the first boss, there is a
  wiki note). Ask **before** the recorder starts and wait for the whole answer.
- **Presses, recorded:** Up until the question and the start of the answer are in view (hold 3 s: this frame is
  `top-answer`). Down to **Show details**, A (hold 3 s on the note and the "Behind this answer" chips: this frame
  is `top-details`). Down to the "This answer / Session" row, Right onto **Session**, hold 3 s. Left, Up to
  **Hide details**, A.
- **Keep:** 12 to 15 s. **In:** the note "False Knight" from the wiki, "Sum up this chat".
  **Out:** the usual list. The question box must be empty in the two stills.
- **Stills:** pulled from this master, no tab row (§ 7).

### 6. `talk.gif`

- **Beside it:** "Words appear as you talk. When you stop, bonsAI tidies the text in a couple of seconds, then
  deletes the recording." Under it: "With a computer voice played into the Deck."
- **Shows:** speech turning into text.
- **Prepare:** chat 2, scrolled to the end, question box empty, the pretend microphone tested once off camera.
- **Presses:** A on the mic. At once play the sentence into the pretend microphone. When it ends, A on **Stop
  voice input**. Hold 3 s. Do **not** press Ask. Clear the box after.
- **Keep:** 8 to 10 s. **In:** first words, then the tidy sentence.

### 7. `ask-about-your-game.gif`

- **Beside it:** "Ask about a boss, a level or a puzzle... The button beside the microphone sets how it answers:
  Auto picks what fits your question, and Quick gives a few sentences."
- **Shows:** pick Quick, ask about a boss, a short answer, "Tell me more", the fuller answer, "Show the rest".
- **Prepare:** start the game and get to its hub menu (first save). Answer button on Auto. New chat.
- **Type:** "What is the trick to beating the Dreadnought Twins as the Engineer?" (note: "Dreadnought Twins").
  Do not add "I am doing a run": that would bring the Keep card into this clip.
- **Presses:** A on the answer button (the menu opens with the highlight on Auto), Down to **Quick**, A. Type.
  A on Ask. Wait. Down to **Tell me more**, A. Wait for the fuller answer. Press Down once (a long answer folds
  after the next press). Down to **Show the rest**, A. Hold 3 s.
- **Keep:** 35 to 45 s. **In:** the menu with its two choices, the waiting line, the short answer, "Tell me
  more", the longer answer, "Show the rest" pressed.
- **If** there is no "Show the rest" (the answer is too short to fold), end on the finished longer answer and
  change the words beside the clip.
- **After:** set the answer button back to **Auto**.

### 8 and 15. `strategy-checklist.gif` (two parts)

- **Beside it:** "Tick off steps as you go. Progress is saved for each game." Fold line: "it asks where you're
  at, then lists the steps".
- **Shows:** picking where you are, the list arriving, a tick, and later "I beat ..." pressed.
- **Part 1.** New chat. **Type:** "How do I beat the Glyphid Dreadnought when I play the Driller?" (note:
  "Glyphid Dreadnought"). A on Ask. When the choices show, Down to the one about facing the boss, A. When the
  list arrives, Up to its first step, A to tick it. The next step opens. Hold 3 s.
- **Then wait at least 5 minutes** (clips 9 to 14 fill it). Never change the clock.
- **Part 2.** Close Quick Access, open it, go to chat 7 with LT or RT. Where the suggestions were stand "I beat
  Glyphid Dreadnought" and "Still stuck". Start the recorder. Up to **I beat**, A. Hold 3 s.
- **Keep:** 25 to 30 s. **In:** the choice, the list as a line of dots with one tick, "I beat ...", "Worked for
  you". **Out:** a second boss name.
- **If** the two buttons do not show (not yet seen on a Deck in any result file on 25 December): use part 1
  alone and say so.

### 9. `spoiler.gif`

- **Beside it:** "When bonsAI coaches you through a game, anything that looks like a spoiler is covered. Press A
  to open it. It's best-effort and can miss things."
- **Shows:** an answer that arrives covered, then opened.
- **Why this game:** opening a cover in a public clip must give nothing away. This game has no story. At Default
  its covers open by themselves, so **set How much to hide to Hide more** for this clip only.
- **Prepare:** Settings, Spoilers, **Hide more**. New chat.
- **Type:** "What happens after the final boss in Deep Rock Galactic: Survivor?" (an ending question: the whole
  answer is covered, whatever the AI writes)
- **Presses:** A on Ask. Wait until the cover is complete. Down onto the cover, A. Hold 3 s.
- **Keep:** 20 to 25 s. **In:** "Spoiler" cover closed for at least 3 s, then open.
  **Out:** any other game's story. Read the opened words: if they are nonsense, ask again in new words.
- **After:** **Default** again.

### 10. `your-notes.gif`

- **Beside it:** "Say something like 'no spoilers for later biomes' and a card offers to keep it, for this game
  or every game. Later answers say Read 1 of your notes; press it to see, switch off or remove a note."
- **Shows:** a line kept as a note, a later answer that read it, the list of notes.
- **Prepare:** new chat. There must be no kept note at all.
- **Type 1:** "I am doing a Scout run with no drones. Where should my first upgrades go?" A on Ask, wait, Down to
  **Keep**, A.
- **Type 2:** "What would you level up first on this run?" A on Ask, wait, Up to **Read 1 of your notes**, A.
  Hold 3 s on the list. B.
- **Keep:** 35 to 40 s. **In:** "Keep this as a note?", the "Kept" line, "Read 1 of your notes", the list with
  exactly one note.
- **After:** open the list again and **remove the note** (highlight read first), so later answers do not show it.

### 11. One take: `ask-about-a-screenshot.gif`, `attach-menu.png`

- **Beside them:** "Press the paperclip and pick Close menu & take screenshot..." (words change, § 9). Picture
  alt: "The paperclip menu: Close menu and take screenshot, or Attach recent screenshot".
- **Shows:** taking a screenshot from the menu, attaching the one just taken, asking about it.
- **Prepare:** game on its hub menu. New chat.
- **Presses:** A on the paperclip (hold 3 s: this frame is `attach-menu`). A on **Close menu & take
  screenshot**. Wait 3 s, open the menu with the chord. Up from the question box to **Attach the screenshot you
  just took**, A (within two minutes; read where the highlight is first). Type: "What am I looking at here, and
  which button should I try first?" A on Ask. Wait.
- **Keep:** 30 to 40 s. **In:** the menu, the offer by the box, the thumbnail, an answer that names what is on
  screen. **Out:** the usual list.
- **Do not open "Attach recent screenshot".** Its list shows the maintainer's own screenshots. If the offer does
  not show, stop and report it.
- **After:** delete the screenshots this block made.

### 12. `search.gif`

- **Beside it:** "The Search tab sits left of the bonsAI tab. Type 'brightness' and jump straight to that Steam
  setting."
- **Shows:** one word finding a chat and Steam settings.
- **Prepare:** bonsAI tab, then LB to Search, field empty.
- **Type:** "brightness" into the Search field. The repo script writes the question box only. October used a
  scratch copy that writes the field with the highlight: make it again, or type on Steam's keyboard and cut it.
- **Presses:** Down to the chat match, A (chat 3 opens). LB back to Search. Down to **Brightness, Settings >
  Display**, A. Steam's Display page opens. Hold 3 s.
- **Keep:** 25 to 30 s. **In:** four tabs, a chat match, settings matches, Steam's page.
  **Out:** on Steam's page, only Display (B at once after; do not scroll to Internet).

### 13. `reply-ready.gif`

- **Beside it:** "The answer keeps going in the background. The Reply ready popup shows its first lines, and the
  full answer waits in the chat."
- **Shows:** ask, close the menu, the popup over the game, reopen.
- **Prepare:** chat 5 (LT or RT), question box in view.
- **Type:** "What should a first-time Driller avoid doing in the opening minutes?"
- **Presses:** A on Ask, then the chord at once. Game alone until the popup. Wait 3 s. Chord again. Hold 3 s.
- **Keep:** 12 to 15 s. **In:** the popup over the game, the finished answer.
  **Out:** the "Screenshot Taken" note (cut it), Steam's card top right (blacked out, § 7).

### 14. `achievements.png` (new, in the place of the second permissions picture)

- **Beside it (new):** under "What am I missing?" in the guide.
- **Shows:** the list of achievements still missing for the running game.
- **Prepare:** game running, question box in view.
- **Presses:** A on the game's name in the question box. Wait for the pictures. Take a screenshot. B.
- **In:** several missing achievements with pictures, the line for hidden ones, covered.
  **Out:** an opened hidden one. If the game's name is not a button (nothing is missing), leave the picture out
  and report it. Do not start another game for it without asking.

### 16. `saved-chats.gif` (last)

- **Beside it:** "At ten, New chat asks which one to delete first. Long chats are summed up so the older part
  isn't forgotten."
- **Shows:** flipping chats with the triggers, then New chat with ten chats.
- **Prepare:** exactly ten chats, all ours. Read their names: none odd or ugly. Start on chat 1.
- **Presses:** RT, RT, LT, a second apart. Up to the **+**, A. In "You have 10 chats", Down to **Cancel**,
  read the highlight, A. Never A on a chat in this box.
- **Keep:** 20 to 25 s. **In:** three flips, the box. **Out:** any chat that is not one of the ten above.

### Later: `first-run.gif`

Filmed in the block "first day with 0.7.0", on the wiped Deck. Not here. It goes through § 6 like the others.

## 5. Put back

1. AI on the Deck again, PC address as it was, **Reset order** in AI models.
2. Remove the ten filming chats and the note. Move `chat_slots` and `user_notes.json` back, with no game
   running, then reload the plugin. Compare fingerprints with step 2.1.
3. Settings as noted: answer button, spoilers, Developer tab, overlay, Friends.
4. Pretend microphone off and its file gone. Test screenshots deleted. Game closed. Awake hold released.
5. Keep the settings backup and say where it is.

## 6. The private-things check

**Nothing leaves this PC before this is done:** no push, no upload, no checks page.

**Who:** a fresh helper that did not film, as the second opinion. The driver does not check its own takes.

**How:** check the **finished** files (the ones in `assets/readme/`, and any video to be uploaded), not the
masters. For each clip, make sheets of one frame a second, into a scratch folder, and look at every sheet:

```
ffmpeg -v error -i assets/readme/<clip>.gif -vf "fps=1,tile=4x3:padding=6:color=magenta" -fps_mode vfr <scratch>/<clip>_%02d.png
```

For a video, the same command with the `.mp4`. Open each picture at full size. Where a frame is too small to
read, look at that second alone. Also look at the very first and last frame of each clip.

Look for: account name, avatar, a friend's note, a home address, a chat or note or screenshot of the
maintainer's, an uncovered story spoiler, and anything else that names the household.

| File | Checked by, when | Frames looked at | Name or avatar | Address | Own chats, notes, screenshots | Friend's note | Spoiler | Verdict |
|---|---|---|---|---|---|---|---|---|
| `top-answer.png` | | | | | | | | |
| `top-details.png` | | | | | | | | |
| `attach-menu.png` | | | | | | | | |
| `knowledge-library.png` | | | | | | | | |
| `ai-models.png` | | | | | | | | |
| `permissions.png` | | | | | | | | |
| `achievements.png` | | | | | | | | |
| `ask-about-your-game.gif` | | | | | | | | |
| `wiki-notes.gif` | | | | | | | | |
| `your-notes.gif` | | | | | | | | |
| `spoiler.gif` | | | | | | | | |
| `strategy-checklist.gif` | | | | | | | | |
| `ask-about-a-screenshot.gif` | | | | | | | | |
| `search.gif` | | | | | | | | |
| `reply-ready.gif` | | | | | | | | |
| `saved-chats.gif` | | | | | | | | |
| `talk.gif` | | | | | | | | |
| `show-details.gif` | | | | | | | | |
| `first-run.gif` | | | | | | | | |

One bad frame: cut it out (§ 7) or film again. Then check that file again.

## 7. Cutting and formats

Run these from the root of the copy the README is changed in. Use full paths for the masters. They write to
`recordings/readme-cuts/` there, which git does not keep.

**Clips, step 1** (`scripts/readme_media.py`). Do not pass `--start` or `--end`: the seconds in step 2 then are
the master's own seconds.

```
python scripts/readme_media.py <master> --clip <name> --screen deck --only panel.mp4
python scripts/readme_media.py <master> --clip <name> --screen deck --only full.mp4 --card FROM-TO
```

`panel.mp4` is for `wiki-notes`, `talk`, `show-details`, `ask-about-your-game`, `strategy-checklist`, `spoiler`.
`full.mp4` is for `your-notes`, `ask-about-a-screenshot`, `search`, `reply-ready`, `saved-chats`. It blacks out
the avatar. `--card` blacks out Steam's card top right for the seconds where the menu is shut or a Steam window
is up (repeat it as needed).

**The checklist's two parts** are joined before step 2 (plain ffmpeg, not a repo script). Cut both with
`--clip strategy-checklist-1` and `-2`, list them in `join.txt` in the same folder (one `file '<name>'` line each):

```
ffmpeg -f concat -safe 0 -i recordings/readme-cuts/join.txt -c copy recordings/readme-cuts/strategy-checklist-deck-panel.mp4
```

**Clips, step 2** (`scripts/readme_gifs.py`): put each clip's kept seconds into its `CLIPS` table (all the
numbers there are October's), then:

```
python scripts/readme_gifs.py <name> [<name> ...]
```

It keeps the listed stretches, fades to black between them, speeds nothing up, and writes
`assets/readme/<name>.gif`. Cut only waits longer than about 5 seconds. Hold a finished answer 2.5 s if it
scrolls away. Always name the clips: with no name it wants all twelve sources.

**Pictures** (plain ffmpeg). From a screenshot, or from a master with `-ss <second>` before `-i`:

```
ffmpeg -ss 12 -i <master> -frames:v 1 -vf crop=449:648:831:92 assets/readme/top-answer.png      # top pair: no tab row
ffmpeg -i <shot.png> -vf crop=449:682:831:58 assets/readme/<name>.png                           # any panel picture
```

`ai-models.png` is cropped to the window's own edges, by eye.

**Formats and sizes, as the README uses them today:**

| What | Pixels | Frames | Size today | Ceiling |
|---|---|---|---|---|
| Panel clip (GIF) | 360 wide (shown at 360) | 15 a second | 0.8 to 5 MB | 6 MB |
| Whole-screen clip (GIF) | 640x400 (shown at 640) | 15 a second | 4 to 11 MB | 11 MB |
| `first-run.gif` | 600 wide (shown at 600) | 15 a second | 3 MB | 6 MB |
| Panel picture (PNG) | 449x682 (shown at 300) | | 60 to 100 KB | 250 KB |
| Top pair (PNG) | 449x648 (shown at 300) | | 60 to 120 KB | 250 KB |
| All clips together | | | about 56 MB | 60 MB |

The ceilings are this file's proposal, so that nothing grows. The download does not carry `assets/`.

## 8. The six videos through issue 57

**The README in this branch has no videos.** Since 30 October every clip is a GIF that plays by itself, as the
maintainer asked. The release plan's line about six videos comes from the page on main, which this merge
replaces. **So nothing is uploaded and nothing goes public before the merge.** This is question 1 in § 11.

If the maintainer wants videos back: the six are `ask-about-your-game`, `your-notes`,
`ask-about-a-screenshot`, `reply-ready`, `saved-chats`, `search`. Cut each with `--only full.mp4` (for the first
one too; black boxes as in § 7), trim the ends with `--start` and `--end`, keep each under 10 MB (raise
`FULL_MP4_CRF` in the script if one is over), check them (§ 6). Then, **with a yes that names this step,
because it is public at once:**

```
gh issue comment 57 --attach <file.mp4>
```

once per file (issue 57 is closed). Each comment gives a link, which goes on its own line in that README fold
in the place of the `<img>`.

## 9. Which lines of the README and the guide change

| File | Where | Change |
|---|---|---|
| `top-answer.png` | README, top | alt: "Main tab" becomes "bonsAI tab" |
| `top-details.png` | README, top | none |
| `ask-about-your-game.gif` | README, "Ask about your game" | alt: "Picking Quick, a short answer about a boss, Tell me more, then Show the rest". Fold: add "**Tell me more** under a Quick answer gets you a fuller one." |
| `wiki-notes.gif` | README, "Wiki notes" | alt: "An answer from the AI on the Deck that uses a wiki note, then the note opening under the answer" (no "Speed") |
| `your-notes.gif` | README, "Your own notes" | none |
| `spoiler.gif` | README, "Spoiler covers" | alt: "An answer about what comes after the last boss, covered until it is opened" (no "Strategy"). Under it: "*With How much to hide set to Hide more.*" |
| `strategy-checklist.gif` | README, "Checklists" | alt: "Picking where you are, the steps arriving, then saying you beat the boss". Fold: add "Later bonsAI asks **did it work?** once." and take that line out of "There's more" |
| `ask-about-a-screenshot.gif` | README, "Screenshots" | fold: "Reopen the menu, press **Up** and then **A** to attach the picture you just took. (The paperclip's **Attach recent screenshot** has older ones.)" alt: "Taking a screenshot from the paperclip menu, attaching the one just taken and asking what is on screen" |
| `search.gif`, `reply-ready.gif`, `saved-chats.gif`, `talk.gif`, `show-details.gif` | README | none, if the clip matches the words |
| `attach-menu.png` | guide, "Screenshots" | none |
| `knowledge-library.png` | guide, "The knowledge base" | alt: "The Knowledge base section of the AI tab" |
| `ai-models.png` | guide, "AI models and licences" | none |
| `permissions.png` | guide, "Permissions" | one `<img>` instead of two, alt "The Permissions section of Settings". `git rm assets/readme/permissions-2.png` |
| `achievements.png` | guide, "What am I missing?" | new line: `<img src="../assets/readme/achievements.png" alt="The achievements still missing, with hidden ones covered" width="300">` |
| `first-run.gif` | README, "Set up the AI" | the first-day block says |

After the edits: `python scripts/docs_toc.py --check`.

## 10. Time, and the short version

| Part | Minutes |
|---|---|
| Set-up, including chats and notes set aside | 25 |
| Part A: one clip, three pictures, the one-take, talk | 25 |
| Off-camera chats and game start | 10 |
| Part B: seven clips and one picture | 40 |
| Put back | 10 |
| Retakes | 20 |
| **All** | **about 130** |

Cutting, checking and the README are work on this PC and take no Deck time.

**If time is short, the five that matter most** (about 50 minutes of Deck):

1. `knowledge-library.png`: today's shows two home addresses.
2. `ai-models.png`: today's shows nothing.
3. `top-answer.png` and `top-details.png` (one take, counted as one): the first thing anybody sees.
4. `ask-about-your-game.gif`: Auto, Quick and "Tell me more" are the headline of 0.7.0.
5. `permissions.png`: today's shows a tab that no longer exists.

Next in line, if a little more fits: `search.gif` (it shows the four tabs best), then `your-notes.gif`.
The other old clips would still show six tabs and the old mode names (question 6).

## 11. Open questions

| # | Question | Suggested |
|---|---|---|
| 1 | GIFs as the README has them, or six videos through issue 57 as the release plan says? | GIFs. Nothing goes public early |
| 2 | May the chats and notes be set aside while filming? | Yes |
| 3 | May Friends be set to Offline for the block? | Yes |
| 4 | Spoiler clip: this game with "Hide more", or Hollow Knight as in October, which opens a real ending in public? | This game |
| 5 | The achievements picture shows the maintainer's own progress in one game. Fine? | Yes |
| 6 | With the short version, do the old clips stay in the README until filmed? | Stay, and say in the report which are old |
| 7 | "I beat ..." after picking a choice: seen on a Deck? | The Deck tests run that row before filming |
