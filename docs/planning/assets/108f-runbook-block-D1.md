# Plan 108f, Deck block D1: the checks of the screenshot offer that landed

For one fresh `deck-driver` helper (Sonnet 5.5 medium). The rules of the helper file apply in full. Written by the
session on 2026-11-29 from the plan's § 6, the rows in [testing-plan-108f.md](../../testing-plan-108f.md), and the
second opinion's four Deck readings. Runs after block S0 and after lanes A and C have landed and been deployed.

**What landed, in plain words.** For two minutes after a screenshot, the row above the question box on Main shows one
chip **in place of the two suggestion chips** (and of the Show details line): a small copy of the picture, then
"Attach the screenshot you just took". The panel opens with the ring on the question box as before. **Up** reaches
the chip; **A** attaches the picture (the picture's row appears under the box, the paperclip shows "1", "Screenshot
attached" shows), the suggestion chips come back, and the ring is on the question box. An offer that arrives while the
ring is on the row waits until the ring leaves the row. If the two minutes run out while the ring is on the chip, the
chip stays until the ring leaves it, and A still attaches. With "Read game & screenshot context" off, nothing is
looked for or offered. After bonsAI's own "Close menu & take screenshot", the notice says "Open bonsAI again: it is
offered by the question box.", and reopening shows the offer (it is not attached by itself). A picture attached, or
passed over by sending a question, is never offered again.

**The session deploys before you start** and gives you the build hash. You do not deploy. If the bundle's hash on the
Deck (`sha256sum ~/homebrew/plugins/bonsAI/dist/index.js | cut -c1-12`) is not the one you were given, stop and say
so. The first plugin open after a deploy may fail once.

Evidence: `C:\Users\still\Documents\bonsAI-workshop\test-evidence\plan108f-<ROW>.json` (never overwrite; `-try2`),
pictures beside them. Handover: `C:\Users\still\Documents\bonsAI-workshop\planning\assets\108f-handover-D1.md`,
written as you go. Every Deck command is exactly `ssh deck@192.168.86.52 '<command>'`. Never clear the safety stop.
Never print a settings value. **Never write the Steam user's folder number: write `<user>`.** Never reload the plugin
under a running game; unload the Deck's AI before a game; the game is Deep Rock Galactic: Survivor (never God of War).

**Placing a picture** (allowed by the maintainer's standing word: test pictures placed in the Deck's screenshot folder
and removed at the end): `python scripts/deck_place_picture.py --host deck@192.168.86.52 --app <app id> <picture>`,
the way its header says, with the app id of Deep Rock Galactic: Survivor (from the launch tool's game list) and any
picture from the workshop's screenshots folder. A placed picture counts as just taken from the moment it is copied.
Note the copy time; the two minutes run from it. End with `--remove`.

**Reading the row** (one `deck_readPage` each time, on the Quick Access page): whether the offer chip is in the page
(its `aria-label` is "Attach the screenshot you just took") and its box; whether the suggestion chips are in the page;
the element holding the ring (`.gpfocus`) and `document.activeElement`; `document.hasFocus()`; the chat pane's
`scrollTop`; whether Steam's on-screen keyboard is open (a screenshot, if no page read shows it).

## D1.0 Setup (row P108F-D1-SETUP)

`deck_status` (stop armed; release any old claim); `deck_holdAwake` 100 minutes; the Deck's own screen live (if an
outside screen is live, write it and go on: the look check runs on both); the bundle hash; no game; nothing loaded.
Back up the settings folder to `/home/deck/p108f-d1-settings-backup.tgz`. Read "Read game & screenshot context"
(true or false only); turn it on if it is off, and note it. A test chat for this block, made with the plugin's own
"+" (write its name; delete it at the end).

## D1.0b The game for this block (new, after block S0)

In block S0 the launch tool could not find Deep Rock Galactic: Survivor on the Recent Games row or in the Library it
walked. Use `deck_listGames` to find an installed game and launch it **by its app id**: Deep Rock Galactic: Survivor
if it is listed; otherwise the lightest-looking installed game (never God of War). Write which game and its app id.
Use the same app id when placing pictures.

## D1.0c P108F-S0-PICKER-try2: the picker timed from inside the page (new; decides lane B)

Block S0 could not time the picker finely: the rig's calls run one after another, so the poll started after the
pictures were already there. This time a read-only recorder in the page notes the moment the picker opens and the
moment its first picture appears. Install it with one `deck_readPage` on the Quick Access page:

```js
(() => { if (window.__p108fPick) { return window.__p108fPick.arm(); }
  const name = /^(\d{14}_\d+|\d{8}-\d{6}|bonsai-)/;
  const S = { tries: [], cur: null, mo: null };
  const look = () => {
    if (!S.cur) return;
    const now = performance.now();
    if (S.cur.open === null && document.querySelector('[aria-label="Paste from clipboard into Ask field"]')) S.cur.open = now;
    if (S.cur.open !== null) {
      const t = [...document.querySelectorAll('img')].filter(i => name.test(i.alt || '') && (i.src || '').length > 0);
      if (t.length) { S.cur.tiles = t.length; S.cur.ms = Math.round(now - S.cur.open); S.tries.push(S.cur); S.cur = null; }
    }
  };
  S.arm = () => { S.cur = { open: null, tiles: 0, ms: null }; return "armed"; };
  S.stop = () => { S.mo.disconnect(); delete window.__p108fPick; return "clean"; };
  S.mo = new MutationObserver(look);
  S.mo.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["src", "alt"] });
  window.__p108fPick = S; return S.arm(); })()
```

Three tries, no game running, the panel on Main: `window.__p108fPick.arm()` (one read), then Left, A, Down, A on
"Attach recent screenshot", wait two seconds, read `window.__p108fPick.tries`, B to close. After the third:
`window.__p108fPick.stop()` and check `typeof window.__p108fPick` reads "undefined". Record each try's `ms` and
`tiles`, and the middle time. **The plan's line, written before anything was run: a middle time of 1.0 s or more
means lane B is built; under 1.0 s, lane B is dropped.** If the recorder never sees the picker open (the label
changed), write COULD NOT RUN and the error.

## D1.1 P108F-OFFER-01, and the arrival time (the second opinion's reading 3)

Place one picture. Close the Quick Access menu and open it on bonsAI's Main tab. Read the row at once, then every
0.25 s until the offer shows (at most 5 s): **write how long the offer took to arrive after the panel opened.** Then:
the offer in the chips' place, the chips gone, the ring on the question box. **Up:** the ring on the offer, its box
wholly visible. **A:** read the row 0.5 s later and a second later: the picture's row under the box with the placed
picture's name, "Screenshot attached", the chips back, the ring and `document.activeElement` both on the question box,
no keyboard opened, the chat pane did not move, and the next Down and Up work. **Pass** when all hold, in two presses.

## D1.2 The arrival race (the second opinion's reading 2)

Remove the attachment with its X. Place a new picture. Close and open the panel, and **press Up at once** (before the
offer arrives): the ring is on a suggestion chip (or the Show details line). Wait 3 s and read: the chips are still
there under the ring and no offer shows. **Down** (the ring leaves the row): within a second the offer shows in the
chips' place, and the ring is on the question box. Write what you saw at each step.

## D1.3 The clock with the ring on the offer (the second opinion's reading 1)

Place a new picture, open the panel, **Up** onto the offer, note the time, and leave the ring there until **two
minutes and 15 seconds** after the copy time. Read: the chip is still there and the ring still on it. Then **A**: the
picture attaches as in D1.1 (a chip kept past two minutes still attaches). Remove it with X. Once more: place, open,
Up onto the offer, wait past two minutes and 15 seconds, then **Down**: the chip is gone, the chips are back, the ring
is on the question box, the chat pane did not move.

## D1.4 P108F-OFFER-04: never offered twice

After D1.3's attach (picture X), close and open the panel: no offer for that picture. Then place a new picture, open
the panel, do **not** attach it, and send one short question in the test chat by the box ("What is a good first
upgrade in Deep Rock Galactic Survivor?"); wait for the answer to end. Close and open the panel: no offer. **Pass**
when neither picture is offered again.

## D1.5 P108F-OFFER-03: the permission off

Turn "Read game & screenshot context" off in the Permissions tab. Place a new picture. Open the panel on Main: no
offer, the chips as before. (The back end writes no line for a listing call, so "did not look" is proved by the unit
tests, not here; write that.) Turn it back on.

## D1.6 P108F-OFFER-02: no fresh picture

Remove every placed picture (`--remove`). Wait until the newest picture in Steam's folders is older than two minutes
(list it with its time; write `<user>`). Open the panel: no offer, the chips as before. Open the paperclip's menu: its
two lines as before ("Close menu & take screenshot", "Attach recent screenshot"); B closes it.

## D1.7 P108F-OWN-01, with a game running (and the second opinion's reading 4)

Unload the Deck's AI. Launch the game by its app id (D1.0b); stop on a menu. **First, row P108F-S0-NEWEST-try2** (block S0's game half): run block S0's probe:
`ssh deck@192.168.86.52 'python3 -' < C:\Users\still\AppData\Local\Temp\claude\f5989fa9be82e801\f0fbc521-f805-4008-96b0-db60ead5daa1\scratchpad\s0f-driver\newest_probe.py`.
Record the file count, the five times and the middle one. **The line: the middle time with a game running is 300 ms
or less.** (Block S0 read 16.0 ms with no game, over 830 files.)

Then open the panel; read `document.hasFocus()`.
Left to the paperclip, A, A on "Close menu & take screenshot": the panel closes. Write the notice's words if you can
read them (a screenshot). Reopen the panel: the offer shows (not attached by itself). Up, A: attached, the ring and
`document.activeElement` on the question box, no keyboard. Note the captured picture's file name. Remove the
attachment with X. Exit the game with the exit tool and confirm it is gone.

## D1.8 QA-FREE-PLAY-01 and QA-LOOK-01 on Main, with the offer showing

Place a picture, open the panel. Walk the dock up and down the way row QA-FREE-PLAY-01 says in `docs/testing-manual.md`:
every stop the ring lands on wholly visible, no stop twice. Then `scripts/probe_deck_ui_look.py` on Main the way its
header says, the offer showing; exit code 0 means no finding. One screenshot of the tab with the offer. If an outside
screen is live, the same there; if not, that half is COULD NOT RUN.

## D1.9 Put back, and the handover

Every placed picture removed (`--remove`); the picture bonsAI captured in D1.7 removed (that one file, by its noted
name, nothing else); the test chat deleted through the plugin's own Delete chat box; "Read game & screenshot context"
as found; no game; nothing loaded; the settings folder compared with the backup, no difference you cannot name; the
hold and any claim released; the safety stop armed. The handover: each row's verdict with its readings, the arrival
time, the three second-opinion readings, anything that could not run.
