# Plan 113, Deck block 1: the "before" walks

Written 2026-12-22 by the session running [plan 113](../113-one-dpad-helper-and-a-lighter-main-screen.md). Steps 3 and 4 of the plan move the
code behind every D-pad stop. This block writes down, stop by stop, where the ring goes today. The same walks are done again after each step,
and any difference sends that step back. **Nothing is judged for looks here. The record is the point.**

- **The Deck:** commands exactly `ssh deck@192.168.86.52 '<command>'`. **No deploy.** The build's `dist/index.js` fingerprint starts with
  `09f81fb38ab9`. If it differs, stop and report.
- **The screen is the outside monitor**, panel window 855 by 766. If the Deck is on its own screen, stop and report.
- **No game.** If one runs, stop and report.
- **Before every row** read `document.hasFocus()` in the Quick Access page. False: close Quick Access, open it again with the plugin, read
  again. A walk without it is worthless.
- **Never press A** on a Pull, Remove or Clear button, on a model row, on a row of the paperclip's menu, or on a permission switch. No PIN, no password.
- **The test chat:** make one in row READY. Its name goes into the handover note. Ask in no other chat. If there are already ten chats, stop
  and report.
- **Backup:** the session saved the settings file before this block (`C:\Users\still\Documents\bonsAI-private-backups\plan113\settings-before.json`).
- Evidence: `plan113-B1-<ROW>.json` in the workshop's `test-evidence` folder, with a screenshot of the same name. Every walk is also saved with
  `deck_saveCheck`, name `P113-<ROW>-before`, `checksDir` as your rules say.

**How a walk is written down.** One press at a time. After each press wait one second, then note the control's words, its place, and whether
it can be seen. Down from the tab bar until the last stop, one more Down, then Up all the way back to the tab bar. At every stop with something
beside it, Right to the end of the row and Left back. Never a third Left in a row, except in row LEFT-RIGHT. Stop a walk at 120 presses and say so.

| Row | What to do | Passes when |
|---|---|---|
| READY | Safety stop armed, live screen, fingerprint, no game, parental lock off, Text size Normal. Hold the Deck awake 480 minutes and note the end. Make the test chat, mode Speed, ask `In Portal 2 what does the excursion funnel do`, then in Strategy `Give me three steps to get better at the crossbow in Half-Life 2`. Mode back to Speed | All as said, both answers whole |
| WALK-MAIN | Main with the newest answer on screen, Show details closed. Then the same with Show details open | Both walks written, Up meets what Down met |
| WALK-TITLE | The title bar: from the chat's name Left to +, Right to delete. On each of the three: Up, Down, LB, RB, coming back in between | Each does the same from all three |
| WALK-SEARCH | Search as it opens. Then A on the first word button, and the walk with matches on screen. Clear at the end | Both walks written |
| WALK-OLLAMA | Every section shut, then every section open. Close all at the end | Both walks written |
| WALK-SETTINGS | The same | Both walks written |
| WALK-PERMISSIONS | The tab as it opens | Written, every switch met once each way |
| WALK-ABOUT | The tab as it opens | Written |
| WALK-DEVELOPER | Settings, Data, "Show Developer tab" on. Shut, then open. Then the switch off again | Both walks written, the switch off |
| WALK-MODELS-BOX | The AI models box from the Ollama tab, one press at a time. B at the end | Written, the ring back on the AI models button |
| MENUS | The mode, paperclip and chats menus: A, Down to the last row, Down once more, Up past the first row, A again, B | Written. The paperclip's menu opens on its first row that can be used |
| ARROW-RIGHT | From the chat's name go Left past the + onto Decky's back arrow, then Right once. Five times | Right lands where a person expects, on the title bar. Write down which control, all five |
| LEFT-RIGHT | On the paperclip press Left three times, slowly, so the ring goes to Steam's menu. Then Right once. Ten times | The count of times it came back to the paperclip. No fixed pass. It was 9 of 10 |
| KEYBOARD-Y | On the Search tab's find box press A, so Steam's keyboard opens. Press Y. Close the keyboard with B. Then press Down | Y does nothing in the plugin. Write down whether Down still moves. If the D-pad is dead, close and reopen the panel, and say so |
| BACK | Compare the settings file with the backup, close every section and menu, plugin on Main | Same keys and values. Keep the test chat. Keep the awake hold |

If time or memory runs short, stop after a finished row and hand over.
