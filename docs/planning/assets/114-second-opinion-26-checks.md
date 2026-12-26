# Plan 114: the second opinion on the 26 hard checks (S1)

Written 2026-12-23 by the second opinion (Opus 5.6, max) for [plan 114](../114-bugs-and-verify-toward-zero-sixth-sweep.md), section 6. Kept word for word.
The Deck lists built on it: [block 2](114-runbook-block-2.md). Nothing here had run when it was written.

**Recommendation:** Run 23 of the 26 and give no Deck time to numbers 12, 14 and 18. Replace the idea for 1, 2, 3, 9, 10, 22 and 25, because as written those tries cannot show what the row asks.

**Why**
- **3 and 14:** a model download never goes to the AI address. The plugin runs `ollama pull` against 127.0.0.1:11434 (`local_ollama_setup_service.py:122` and `:746`). A stand-in on 11500 is never asked.
- **22:** the star goes by the model's name and never reads the memory test file (`nextAskModel.ts:50`).
- **10:** the Deck's library is 2026.11.10. The mod rules joined the library on 15 November.
- **1 and 2:** the plugin now takes the lost focus back itself, so the state hides.
- **24:** a second model would nearly fill the graphics memory.

**Risk if I am wrong:** a driver spends an hour on a setup that does not make its case. Nothing is lost if the put-backs are followed.

**What would settle it:** three short reads before the blocks.
1. Does `typeof DeckyPluginLoader.importPlugin` say "function"? (8)
2. Does the library have a `load_order_rules` table? (10)
3. How long does the Deck take to delete 100,000 small files? (25)

**Confidence:** high where I name code or a file. Medium for 1, 2, 8 and 25. I ran nothing, and the scripts below are untested.

Evidence names are files in `C:\Users\still\Documents\bonsAI-workshop\test-evidence\`. Code is under `C:\Users\still\Documents\BonsAI\`. "Recorder" means the script at the end.

## Order for the driver

1. **No game, no download:** 26, 19, 17, 15, then 22 with 11, 9, 13 (first ten rounds), and 8 last because it can blank the panel. 16 fits anywhere once lane LC has landed.
2. **Stand-in on 11500, one setup:** 21, 20, 5, 6, 4, then 7 with lane SM's check. Run 13's second ten rounds beside them.
   - Finish block 1's walks first. This adds about 28 turns to the only test chat.
   - The chat may say it could not sum itself up. That is the stand-in, not a fault.
3. **Ollama stopped:** 3.
4. **Light game:** 1 and 2 (Deep Rock), then 23 (Doom 64 with the stand-in).
5. **Library:** 25, then 10.
6. **Heavy game:** 24.

**Already proven or pointless**

| # | Why | File |
|---|---|---|
| 12 | The month is on no screen | `pullModelCatalog.ts:433` |
| 14 | Both sides of the wait were seen | `plan111-P111-2-BAR-CANCEL-WAIT.json` |
| 15 | Passed on this monitor on 20 November | `plan107-P107-A1-ASKING-01.json` |
| 17 | 18 presses by the file's own lists | `plan111-P111-SD-SESSION-LIST-01.json` |
| 18 | No second language exists | `src/shared/i18n/keys.ts:24-36` |
| 19 | Passes by the row's older rule | `plan111-P111-N8-SECTION-ABOVE-RING.json` |
| 23 | The saved turn is done | `plan111-STRAT-SPOIL-NAME-01-d1f.json` |
| 24 | The press was made on the own screen | `plan111-P107-ASK-ANYWAY-HEAVY-01.json` |

## The 26

**1. Down from Hide details**
- **Asks:** with the panel on screen but not active, does Down still move?
- **Try:** replace. The plugin asks for the focus back at every reopen (`useAskBarInitialRingClaim.ts:93-120`). Switch that off.
  - Before: Deep Rock up 11 minutes, AI unloaded, newest answer has notes, Show details open.
  - In the Quick Access page: `window.__f=window.focus;window.focus=()=>{}`
  - Close and reopen, up to 8 times, reading `document.hasFocus()`. Then "Delete chat" and B, 4 times. Then "Close menu & take screenshot", 4 times.
  - At false: DOWN, DOWN, RIGHT, one per call, three runs.
  - Put back: `window.focus=window.__f`, reopen, remove the pictures made.
- **Pass:** false at every read; notes line, strip, Session, 3 of 3. **Fail:** a press that moves nothing.
- **If not:** use the pretend state at the end. It proves the plugin's handlers on Steam's real ring, not Steam.

**2. Down after Undo**
- **Asks:** the same, after taking back a thumbs-down.
- **Try:** keep, in number 1's state.
  - Before the game, copy `rag_demote.json`. On an answer with notes press Not really, Wrong tip, Undo. Open Show details.
  - At false: four DOWNs, 1.2 seconds apart, three runs.
  - Put back: compare `rag_demote.json` with the copy.
- **Pass:** every press changes the ring or the scroll while focus reads false, and the log gains `dpad.lostFocusHop` lines. **Fail:** a dead press.
- **If not:** as number 1.

**3. Cancel early in a download**
- **Asks:** does Cancel work while Ollama is still being woken? The first second itself passed (`plan107-CANCEL1118-PULL-EARLY.json`).
- **Try:** replace.
  - Tick qwen2.5:1.5b in the AI models box and put the ring on "Pull selected".
  - Over SSH, put the slow starter (at the end) in place. Then A.
  - Walk to "Cancel local Ollama setup", read the ring, A. The waking step waits about 45 seconds.
- **Pass:** "Cancelled." within 2,000 ms, no `ollama pull` line in the log, model list and stored bytes as before. **Fail:** the card runs on or a pull starts.
- **If not:** the missing-keys step stays tests only either way.

**4. A looping answer**
- **Asks:** does an answer stuck on one line end by itself?
- **Try:** keep. Expert mode, script `loop`, one question.
- **Pass:**
  - The stand-in's log says the other side closed the connection within 25 seconds of the question.
  - It shows only one question.
  - The plugin log says "answer ends in a loop".
  - "pays for weapons rather than for your dwarf" stands twice in the answer (items 3 and 10), with no item 11.
- **Fail:** a second question in the log, or item 11 kept.
- **Limit:** it proves the cut, not that a real model loops.

**5. Only choices bonsAI cannot read**
- **Asks:** does the person get a sentence instead of nothing?
- **Try:** keep. Strategy mode, scripts `unread-choices` and `unread-choices-cut`.
- **Pass:** the bubble reads "The AI wrote only a list of choices, and bonsAI could not read it. Press the round arrow on your question to ask again." A notes line under it is allowed.
- **Fail:** raw brackets, "No response text." or an empty bubble.

**6. Only a checklist**
- **Asks:** does the list stand alone?
- **Try:** keep. Strategy mode, script `checklist-only`, a picture.
- **Pass:** "Reach the City of Tears" with its two steps, no bubble above, no Copy icon, and `checklist_parsed=True` in the log.
- **Fail:** a bubble, a Copy icon or raw text. The look is for the maintainer's eye.

**7. A broken hidden mark**
- **Asks:** do the words survive, with no mark and no spoiler showing?
- **Try:** keep, after lane SM lands. Recorder on the newest bubble. All 14 `mark-` scripts, one question each. Then `mark-never-closed` and `mark-broken-opener-open` with `--then stall`, and press Stop.
- **Pass, on every recorded text:**
  - No `<bons`, no `bonsai-status`, no three backticks.
  - "your father" never uncovered.
  - "Hit the weak point on the head twice" stands at the end, and after Stop also in the chat file. `mark-on-cover-line` and `mark-on-choice-line` do not send that sentence.
- **Fail:** any one of these.

**8. A note offer after the screen part restarts**
- **Asks:** does a dismissed offer stay away?
- **Try:** keep. It was written out for plan 107 (`C:\Users\still\Documents\bonsAI-workshop\planning\assets\107-runbook-B.md`, lines 350 to 378), and I found no result file.
  - In `SharedJSContext`, read that `importPlugin` is a function, and the plugin's name and version.
  - Ask "I am doing a Steel Soul run in Hollow Knight, how do I beat the Mantis Lords".
  - Run `importPlugin(name, version)`. The card must come back.
  - Press Not now. Run it again.
- **Pass:** no card, same back-end process number. **Fail:** the card returns.
- **If not:** if the card is not back after the first call, the case cannot show. If the panel is blank, reload the plugin.

**9. The honest opening**
- **Asks:** does the reply open with "I have no notes" when the notes only loosely match?
- **Try:** replace. Made-up bosses take another path, which already worked before this fix (`ollama_prompts.py:401-414`).
  - Real AI, Strategy, no game: "How does the main story end in Cyberpunk 2077?" and two rewordings.
  - After each, read `system_prompt` in `SharedJSContext` with `DeckyBackend.call('loader/call_plugin_method','bonsAI','get_input_transparency')`.
  - Control: a real Deep Rock boss.
- **Pass:** "NOTES GAP:" and "--- Local knowledge base" are there and "HEADLINE FIRST:" is not. The control has the headline and no gap line. **Fail:** both orders together.
- **If not:** none of the three is marked. The AI's own opening is only counted (3 of 6 on the PC).

**10. "Load order" gets the right tips**
- **Asks:** does a question about one mod get that mod's rule?
- **Try:** better it. It needs the test library as well as the test build with `MOD_RULE_BLOCK_ON = True`.
  - First count the rows in `load_order_rules`.
  - Ask "skyrim load order for Alternate Start - Live Another Life" on the normal build, then on the test build.
  - Put back the build, the library and its version setting.
- **Pass:** the log says "mod load-order block attached for 1 mod(s)" and Show details lists no tip. The normal build shows the general tip. **Fail:** the general tip still comes along.
- **If not:** no such table means could not run.

**11. A made-up model name**
- **Asks:** is `someone/mistral:7b` kept from counting as open source?
- **Try:** better it, with number 22.
  - The rig cannot type in that box. Open "Type a name" and set the field by script in the Big Picture page.
  - Then `~/.local/bin/ollama cp gemma4:e2b-it-qat someone/mistral:7b` (no download), and reopen the box.
- **Pass:** the line under the field starts "Community copy." and says "Open source only" passes it over. The row is tagged "Community copy", dimmed, not "FOSS". **Fail:** "FOSS" anywhere on it.
- **Limit:** it does not prove Steam's keyboard.

**12. Two release months**
- **Asks:** nothing a person can see. The month only sorts the list, and July or August puts Gemma 3 270M in the same place.
- **Try:** none.
- **If it cannot work:** close it as "nothing to see, a test holds it". The roadmap's "two models show their right release months" should go.

**13. The chat-placing tool**
- **Asks:** does our own tool ever lose a chat?
- **Try:** better it. Copy the chat folder first.
  - Ten rounds of place and remove with the plugin idle, then ten while the stand-in answers in the test chat.
  - After each round compare the nine chat names and the fingerprints of the eight other chats.
- **Pass:** 20 of 20, and every question asked is in the test chat's file. The tool stopping with "the list changed" counts as good. **Fail:** a chat or turn missing.
- **Watch:** removing does not look a second time before it writes (`deck_place_chat.py:425-438`), so the busy half may find a real fault in the tool.

**14. The pause on the bar's Cancel**
- **Asks:** does a Cancel right after the bar changes job stop the wrong one?
- **Try:** none. A Cancel 178 ms after the change stopped nothing, and one after 713 ms stopped the job. The wait in the code is 500 ms (`runningJobs.ts:120`). The file says unclear only because its step list asked for 80 to 150 ms.
- **Pass:** already met, by script clicks. The auditor should confirm that reading.

**15. Where "Asking…" stands**
- **Asks:** does the button stay put when its words change?
- **Try:** better it. A recorder gives numbers, a film does not.
  - Unload the AI, put 64000 in `ask_memory_limit_mb`, ask, ring on "Ask anyway", recorder on.
  - Freeze the back end for 3 seconds from an SSH window that stays open: `kill -STOP <pid>; sleep 3; kill -CONT <pid>`. Press A, take a picture.
  - Delete the test file.
- **Pass:** top and left within 1 point, one ask in the log. **Fail:** more than 1 point.
- **If not:** the 20 November reading stands.

**16. The game buttons on Search**
- **Asks:** is the row's cut edge accepted as meant?
- **Try:** keep, after lane LC. Run the look check on Search. Then push one ordinary button 40 points to the right by script, run it again, and take that back.
- **Pass:** no findings, then exactly one. This morning it had three: God of War, Doom 64: Retribution, Half-Life 2. **Fail:** any game button named, or the pushed button missed.

**17. The long Session list**
- **Asks:** is the way from the Session chip to the question box shorter than 29 presses?
- **Try:** keep, one count. A chat with 21 or more questions that summed itself up, look only. Show details, ring on the Session chip, DOWN one per call to the question box.
- **Pass:** under 29. The file gives 16 to the last chip, then Hide details, then the box: 18. **Fail:** 29 or more, or a stop twice. Presses that scroll the memory card do not count as repeats.

**18. The first popup in a second language**
- **Asks:** does the popup fit in another language?
- **Try:** none. Only twelve short texts can change language, and none is the popup's. A Japanese Steam would show the same English popup, and Steam's language would have to be put back.
- **If it cannot work:** close it as "there is no second language". The English popup's fit has passed several times.

**19. Sections that open as you walk**
- **Asks:** does the row you are on jump when a section opens above it?
- **Try:** keep. Developer tab and "Open sections as you walk" on, recorder on. Settings tab: DOWN to "Open all", then UP four times, 2 seconds apart. Repeat on the Ollama tab. Put both switches back.
- **Pass:** a section opened above, and from the first frame on the new row its top stays within 2 points for 1.5 seconds. The step from one row to the next does not count. **Fail:** the same row moves more.
- **Watch:** if the page is shorter than the tall monitor it cannot scroll, so the row may really jump. File that.

**20. Down after a stopped answer**
- **Asks:** does Down reach the question box, with everything whole on the way?
- **Try:** better it. Script file `p114-tall.json` with `--then stall`: one paragraph of about 1,000 letters, all sentences different, then a short one. The answer waits for Stop.
  - Ask, DOWN, ring on "Stop generation", A.
  - + for a new chat, pick the test chat from the menu, 12 DOWNs from the chat's name.
- **Pass:** the tall part whole at its first landing, no stop twice, never Retry. **Fail:** any of these.
- **If not:** the part is still taller than the view.

**21. A stray star**
- **Asks:** does half an answer end clean?
- **Try:** keep. Scripts `stop-in-bold` and `stop-lone-bold`. When the log says "now saying nothing", DOWN, ring on "Stop generation", A, within 20 seconds.
- **Pass:** the screen and the chat file end "Then use the Mothwing Cl", then "back off and heal." with no star. **Fail:** a star at the end or a lost word.

**22. A star on a model bonsAI passes over**
- **Asks:** does the star say why it will not be used?
- **Try:** replace. Note both try orders. Then `~/.local/bin/ollama cp gemma4:e2b-it-qat gemma3:4b`, and the same to `qwen2.5:32b`. The Deck's settings already fit: "Open source only", big models off. Press each star and take a picture within 2 seconds.
- **Put back:** both orders, then `ollama rm` for every copy, number 11's too. Stored bytes as before.
- **Pass:** "Your licence setting would not use this one." and "Skipped: too big". **Fail:** "Now used for Ask", or silence.

**23. A spoiler box on a game with no number**
- **Decision:** a shortcut's own number counts as no number. The code looks numbers up in two short lists of Steam games and otherwise goes by the name (`spoilerTitleProfiles.ts:143-159`). The saved turn with an empty number passed on 15 December. A live answer was never seen.
- **Try:** Doom 64: Retribution running, stand-in with `p114-box.json`, Strategy, recorder on. Ask "How do I get past the second gate?", then a second question. Open the first answer again, then leave the chat and return.
- **Pass:** "The Mother Demon throws fire in a ring." is plain from its first word. Never "Spoiler hidden until complete" or "tap to show". **Fail:** either one.
- **Control:** the same script with no game and "in Hades" in the question must draw a shut cover.

**24. A heavy game and the memory**
- **Asks:** what happens when you ask anyway? Seen on 16 December: an answer in 63.6 seconds, no freeze.
- **Try:** not with a second model. One model took graphics memory to 5,907 of 8,192 MB, and the small second one takes about 2,120 more. In block 10 repeat it once with the same model, since the game is up anyway.
- **Pass:** a measurement: seconds, lowest free memory, no freeze. The answer should be about the game, because the fix for answers about memory was only checked without a game. **Fail:** a freeze, or an answer about memory.

**25. "Removing…" and the buttons**
- **Asks:** do the line and the buttons change together?
- **Try:** better it. Thousands of files go too fast.
  - Time the deleting of 100,000 empty files. Make enough for about 6 seconds, never over 12. At 15 the plugin says "Remove failed".
  - Put them in one folder inside `~/.bonsai/rag` that `os.scandir` lists before `corpus.db`. Otherwise the buttons change first.
  - Back up the library, recorder on, Remove. When the panel is back, press Remove again.
- **Pass:** the line shows beside Update and Remove, the second press opens no box, and no frame has the line gone while the old buttons stand. The line may outlast them by 50 ms. **Fail:** the opposite.
- **Put back:** library files and version setting.

**26. "Are you sure?" and a fast press**
- **Asks:** can a hurried A confirm the box?
- **Try:** keep, on "Clear cache…" with words typed in the question box.
  - Adapt `C:\Users\still\Documents\BonsAI\.scratch\p111\drv\s4_press.py`: A at 0, LEFT at 230, A at 330 ms, 50 ms each. The runbook must allow this A.
  - Recorder in both pages.
  - Twice, then once with the last A at 1,100 ms.
- **Pass:** at the last A the ring is on "Clear" and the box is under 500 ms old. The box stays and the typed words stay. The late A clears them. **Fail:** the fast A clears.
- **If not:** the ring was on Cancel. Use 260 and 380.

## Exact texts

**Recorder** (put in EXPR and MS, read `window.__rec` afterwards):
```
(()=>{const F=()=>JSON.stringify(EXPR),K=['vgp_onbuttondown','click'],L=window.__rec=[],t0=Date.now();let p;const on=e=>L.push([Date.now(),e.type+((e.detail||{}).button??'')]);K.forEach(k=>document.addEventListener(k,on,true));const f=()=>{const s=F();if(s!==p)L.push([Date.now(),p=s]);if(Date.now()-t0<MS)requestAnimationFrame(f);else K.forEach(k=>document.removeEventListener(k,on,true))};f();return 'on'})()
```
- **7, 23:** `([...document.querySelectorAll('.bonsai-chat-ai-bubble')].pop()||{}).innerText`
- **15:** `(b=>b&&[b.innerText,b.getBoundingClientRect().top,b.getBoundingClientRect().left])(document.querySelector('.bonsai-answer-foot button'))`
- **19:** the ring's label and top; `scrollTop` and the most it can scroll, from `ring.closest('[class*="TabContentsScroll"]')`; and `data-open` of every `.bonsai-fold-line`
- **25:** whether the line, Update, Remove and "Download knowledge base" are each drawn
- **26, Big Picture page:** `[!!document.querySelector('.bonsai-prose'),(document.querySelector('.gpfocus')||{}).innerText]`

**Slow starter (3).** Note the file's fingerprint first. Then run `systemctl --user stop bonsai-ollama-autostart.service; pkill -x ollama`, and `mv ~/.local/bin/ollama ~/.local/bin/ollama.p114`. Write this to `~/.local/bin/ollama` and make it executable:
```
#!/bin/sh
[ "$1" = serve ] && sleep 60
exec "$HOME/.local/bin/ollama.p114" "$@"
```
Put back: stop both again, `mv -f ~/.local/bin/ollama.p114 ~/.local/bin/ollama`, start the service. Read version, model list and fingerprint.

**`/tmp/p114-box.json` (23):**
```
{"chat":{"words":"Shoot from range and keep moving.\n\n```bonsai-spoiler\nThe Mother Demon throws fire in a ring.\n```\n\nSave the big ammo for the second wave.","size":6,"pause":0.15}}
```

**Pretend state (1 and 2, only if the real one never comes):**
- With number 1's switch-off still in place, set `document.hasFocus=()=>false`.
- Add capture listeners on `window` for `focus` and `focusin` that call `stopImmediatePropagation()`.
- First check that a plain `.focus()` leaves the ring behind.
- Undo: `delete document.hasFocus`, remove the listeners, put `window.focus` back.

**One extra:** with the real Ollama stopped and the stand-in on port 11434 (script `pull-hold`), a download bar should stay up as long as needed with nothing downloaded. That could serve the owed "Cancel on the download bar" check (V3) without its download of over 1 GB. Try one `ollama pull` against it over SSH first.
