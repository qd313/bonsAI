# Plan 117, Deck blocks 0 and 1: setting up, and the readings the builders wait for

Written 2026-12-24 by the planning chat for [plan 117](../117-nine-features-and-0-7-0.md), so that the Deck works from the first minute after go. Driver: Opus 5.6 medium, one driver for both. About 75 minutes.
**Nothing here is judged. The numbers are the point.** The session fills in the three places marked `<...>` in its task text: the build's fingerprint, the backup's folder, the test chat.

**For every row**

- Commands to the Deck are exactly `ssh deck@192.168.86.52 '<command>'`. Your own driver rules hold for everything not said here. Do not deploy.
- Read which screen is live and write it into every evidence file. Before every row read `document.hasFocus()` in the Quick Access page. False: close Quick Access, open it with the plugin, read again.
- Evidence: `plan117-B1-<ROW>.json` in the workshop's `test-evidence` folder. Scratch: `C:\Users\still\Documents\BonsAI\.scratch\p117\deck\`. No address, account name or avatar in any of it.
- **Ask only in the test chat** `<name>`. Never in one of the maintainer's. Every question below is asked once and word for word.
- Under 20 percent battery: say so and stop pressing.

## Block 0: setting up (25 minutes)

| Row | What to do | What to write down |
|---|---|---|
| READY | Nobody else holds the Deck (`deck_status`). The safety stop is armed. Steam is online. No game runs, on the Deck or on the PC. Parental lock off, Text size Normal. Awake hold for 480 minutes, read back | Each of them, the battery, the fingerprint against `<fingerprint>` |
| BACKUP | The session has copied settings, chats, notes library, the AI program and its models to `<folder>`. Count the files on both sides | Both counts. Different: stop and report |
| NOW | The settings file's keys and values as they are, names of the installed AI models and their versions, the mode, style and thinking level | Copies in scratch. They are what "put back" means |

## Block 1: readings (50 minutes)

| Row | For | What to do | What to write down |
|---|---|---|---|
| ENTER | KE | Highlight on the question box, A, Steam's keyboard opens. Type one letter on it, press its Enter with the right trigger. Three times. Then the same once in one of Steam's own fields (the Library's search) | After 1, 2 and 5 seconds: is the keyboard still there, where is the highlight. Which button event the right trigger sends to the keyboard, and whether the letter key for Enter gets the same |
| PLACE | RP | An older chat with a long answer, **only to read**. By D-pad to the middle of the answer. Put a mark on the answer's element in the page (`el.__mark = 1`). LB, RB | Is the mark still there, so was the answer redrawn or not. `scrollTop` before and after, which part had the highlight before and after. Three times |
| UP-BOTTOM | RP | The same middle. Down to the bottom row (the menu with the modes), then Up | `scrollTop` before and after, three times. Today it jumps to the answer's end |
| LOADING | 2a | Let the AI go (`curl -s http://127.0.0.1:11434/api/generate -d "{\"model\":\"<the Deck's model>\",\"keep_alive\":0}"`). Start a loop that prints the clock and `/api/ps` every half second for 40 seconds. Ask: "what does the shield button do in most action games" | When the AI first stands in the list, and when the first word comes. Three times, new words: "what is a parry", "what does stagger mean in games" |
| DEEP-WAITS | T1 | No game. The ten pairs below: the left one with today's Auto, the right one with Expert and Thinking on Balanced. First all left ones, then all right ones. A watcher in the page notes the times | For each: seconds to the first thought, the first word, the end. Letters in the answer. How long it thought |
| BESIDE | T1, and the maintainer's question | A light game that has notes, in front for a minute. The AI let go. A boss question in Strategy mode: "how do I beat the dreadnought". When it has ended, at once: "what should I do against the hiveguard". Then pair 1, 2 and 3 again, right side only, reworded by you | The same times. **The second boss question is the number the plan's section 2 has no value for: the first line beside a game when the AI is awake.** The game's frames a second before and during each answer |
| ACH | 7a | The code block of `.scratch/p117/TO-114.md` in Steam's shared page, with the number of every installed game in turn. Then Steam restarted once, and the first one again without opening any game's page | Counts only, no names. Which games give nothing, and whether the restart changes anything |
| BACK | | Mode, style, thinking as in NOW. Every key compared. The game closed, the plugin on Main | Same keys and values. A handover note in scratch: build, awake time, what the next driver should know |

**The ten pairs**

| | With Auto | With Expert and Thinking on Balanced |
|---|---|---|
| 1 | What is geo good for in Hollow Knight? | What should I spend my geo on in Hollow Knight? |
| 2 | How do charms work in Hollow Knight? | What do I need to know about charm notches in Hollow Knight? |
| 3 | Which class is easiest in Deep Rock Galactic: Survivor? | Which class should a beginner take in Deep Rock Galactic: Survivor? |
| 4 | What do overclocks do in Deep Rock Galactic: Survivor? | When should I take an overclock in Deep Rock Galactic: Survivor? |
| 5 | How do I get more nitra? | What is the fastest way to find nitra? |
| 6 | How does the mirror work in Hades? | What should I unlock first at the mirror in Hades? |
| 7 | What are keepsakes for in Hades? | Which keepsake helps early on in Hades? |
| 8 | How do I save battery on my Deck? | What drains my Deck's battery the most, and what can I do about it? |
| 9 | What does Proton do? | When should I change the Proton version of a game? |
| 10 | What is a good frame rate limit for the Deck? | Should I limit games to 40 or to 60 frames on my Deck? |

**If time runs short:** stop after a finished row and hand over. ENTER, PLACE and LOADING first, builders wait for them.
