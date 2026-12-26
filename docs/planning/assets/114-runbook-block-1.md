# Plan 114, Deck block 1: what the fixes wait for (in two parts)

Written 2026-12-23 by the one running [plan 114](../114-bugs-and-verify-toward-zero-sixth-sweep.md). Part 1A is one driver, part 1B is the
next one. **Nothing here is judged for looks. The numbers and the pictures are the point.**

**For both parts**

- Commands to the Deck are exactly `ssh deck@192.168.86.52 '<command>'`. Your own driver rules hold for everything not said here.
- **Do not deploy.** The session has put today's build on. Your task gives its fingerprint. If it differs, stop and report.
- **The screen is the outside monitor**, panel window 855 by 766. On the Deck's own screen: stop and report. Write "outside monitor" in every
  evidence file.
- **No game** in part 1A. Part 1B starts one, in row HADES only.
- Before every row read `document.hasFocus()` in the Quick Access page. False: close Quick Access, open it again with the plugin, read again.
- The rig's readiness check may stop at a tunnel note from 15 November. Its program is gone. Check that nothing answers there, write it down, go on.
  Delete nothing.
- **Three Lefts go at a person's pace,** well under two seconds apart. The plugin starts its count again after two seconds.
- **Never press A** on Pull, Remove, Clear, a model row or a permission switch, unless the row says so. No PIN, no password.
- Hold the Deck awake for 480 minutes and read the end time back. Read the battery at the start. Under 20 percent: say so and stop pressing.
- **Test chat:** "In Portal 2 what does the excursion funnel do". It is still on the Deck from plan 113. Ask in no other chat. There are nine
  chats and ten is the most, so start no new one.
- **Backup:** the session saved everything at `C:\Users\still\Documents\bonsAI-private-backups\plan114\`. Do not write there.
- Evidence: `plan114-B1-<ROW>.json` in the workshop's `test-evidence` folder, a screenshot of the same name beside it. Saved walks: name
  `P114-<ROW>-before`, `checksDir` as your rules say. Scratch: `C:\Users\still\Documents\BonsAI\.scratch\p114\deck\`.
- The walk scripts of plan 113 are in the workshop's `scripts/plan113-walk/`. Use them, copy them to scratch to change them.

## Part 1A

| Row | What to do | What to write down |
|---|---|---|
| READY | The first open after the deploy: open the plugin once and read the highlight before any other press. Then the safety stop, the live screen, the fingerprint, no game, parental lock off, Text size Normal | This is row P113-FIRST-OPEN-DEPLOY too. It passes when the highlight is on the question box. Write its result in a file of its own |
| DOCK | In the test chat, scroll by D-pad to the middle of a long answer. Walk Ask, mic, mode, paperclip and back, one press at a time, twelve presses. **Before the first press** put a small recorder in the Quick Access page that notes every `focus()`, every `scrollIntoView`, and every change of the pane's `scrollTop` with a short stack. Take it out at the end | After each press: the pane's `scrollTop`, its bottom edge, its `scroll-padding-bottom` and `scroll-margin` values, the button's bottom edge, and who asked. Then once more with the pane's `scroll-padding-bottom` set to 0 in the page, eight presses, and set it back. Say whether each jump equals the button's bottom less (the pane's bottom less the padding) |
| SLIDER | Ollama tab, "Keep models loaded" slider, the ring on it, at its lowest, a middle and its highest place. Change nothing for good: put the value back | The middle of the ring and the middle of the dot, in points, all three places. The old number was 3.5 points too high |
| ACCENT-BEFORE | Settings, AI voice & personality open and Data shut, walk to Accent intensity, open its menu, ring on the last choice. At Normal, then at Large text, then text back to Normal. B closes the menu | The four rows' boxes, the top of the bottom bar, a picture each. "Wild" is expected to be hidden |
| CHATS-BEFORE | The chats menu at Normal and at Large text | The box and the words of "Save to Desktop note", what is cut, a picture each |
| UP-RETRY-BEFORE | Change to another chat and back without asking anything. From the top of the newest answer press Up once. Three times | Where the highlight lands, each time. Expected today: Retry. **No A there** |
| LOOK | `scripts/probe_deck_ui_look.py` on every tab, sections open, at Normal | Every finding with its tab. The Search tab's game buttons are a known one |
| BACK | Compare the settings file with the one you read at the start. Close sections and menus, plugin on Main | Same keys and values. Handover note in scratch |

## Part 1B

| Row | What to do | Passes when |
|---|---|---|
| P113-LEFT-RIGHT-MENU | Three tries from "N earlier", two from an answer paragraph: three Lefts to Steam's menu, then Right. If the test chat is too short to show "N earlier", say so and open an older chat **only to look**, never to ask | A count, no pass line |
| P113-PERMISSIONS-WALK | The Permissions tab with Back showing (come in through a note that links there), every switch once Down and once Up | Every switch met once each way |
| P113-SEARCH-TYPED | On Search type "man" with `deck_typeText`, then walk every row down and up | Every row reached. Up to 60 presses each way, say so if you stop |
| P113-SEARCH-ROWS-MOVE | One word button, then another that shares a match, then all matches both ways | No press is dead. More than 120 presses each way are allowed here |
| P113-SEARCH-WORD-TWICE | The lit word button again, then a note's switch, and the switch back | Where the highlight goes. A jump to the first match is expected today |
| P113-PAPERCLIP-FIRST-ROW | Read both saved permission values first. On the Permissions tab turn the switch "Read game & screenshot context" off (A on that one switch is allowed here; it also turns off game logs), open the paperclip's menu, close it. Switch back, and read both saved values again before the next row. Remove any picture a capture attached. Then the first row greyed during a capture, if you can make it | It opens on its first usable row. With both greyed, write where it lands |
| P113-RETRY-AFTER-FINISH | Ask in the test chat, Speed mode, one question about Portal 2 you word yourself. Move the highlight onto the question's text while the answer is being written, and wait | The highlight is still on the question's text after the end |
| HADES | Unload the AI, read `free -m`, launch Hades, wait until its window has been in front for 30 seconds. Strategy mode. In the test chat ask `how does the story of hades end`, then `who is waiting at the end of the game in hades`. A watcher in the page notes every change of the answer's words, with the time and whether a cover is there, and is taken out after. Write down the spoiler and streaming settings, and that Portal 2 turns came earlier in the chat | From the first frame that holds story detail, a cover is over it. Write the time of the first uncovered word if there is one. Row HADES-UNNAMED-STREAM-01, which failed on 18 September |
| BACK | Close the game, check over SSH that it is gone. Settings compared, mode back, plugin on Main | Same keys and values. Handover note |

If time or memory runs short, stop after a finished row and hand over.
