# Plan 108e, Deck block D0: what a recording costs, and the ring read from a picture (step 0, tests T1 and T2)

For one fresh `deck-driver` helper (Sonnet 5.5 medium). The rules of the helper file apply in full. Written by the
session on 2026-11-24 from section D0 of [108e-lane-briefs.md](108e-lane-briefs.md); test T3 (waking) ran on
2026-11-23. **The lines were set before anything is measured and are never moved after a reading.** You report the
numbers against them; the session decides. Never clear the safety stop. Never print a settings value. Every Deck
command is exactly `ssh deck@192.168.86.52 '<command>'`. Any run file a rig tool writes goes to your scratch folder.

Evidence: `C:\Users\still\Documents\bonsAI-workshop\test-evidence\plan108e-P108E-REC-COST.json` and
`…\plan108e-P108E-RING-READ.json`, pictures beside them. Handover:
`C:\Users\still\Documents\bonsAI-workshop\planning\assets\108e-handover-D0.md`.

## D0.0 Setup

`deck_status` (stop armed; release any old claim of this session with `deck_releaseMachine`); `deck_holdAwake` 90
minutes; which screen is live (**T2 needs the Deck's own screen**; if an outside screen is live, run T1 only and say
so); the bundle hash; nothing loaded; no game; how Steam's performance overlay is set (put it back as found at the
end).

## D0.1 T1, what a recording costs (row P108E-REC-COST)

**Line:** during a recording the game keeps at least 90 percent of its frame rate (the mean of before and after), and
bonsAI's panel stays at 30 frames a second or better while an answer arrives during a recording.

1. Unload the Deck's AI. Launch Deep Rock Galactic: Survivor with the launch tool; get into a mission the way
   `workshop:test-evidence/plan79-SCR-10-MISSION.json` did. Set Steam's performance overlay to the level that shows
   frames a second (it may already be on).
2. **Before:** three screenshots ten seconds apart; read the game's frames a second from each.
3. Start `bash scripts/record-deck.sh --mode game --seconds 60` from the shared checkout in a background shell. Wait
   until `ssh deck@192.168.86.52 'pgrep -x gst-launch-1.0'` answers, never a fixed delay. While it runs, read the
   Deck's process table once (`top -b -n 1 | head -20`) and keep the recorder's line.
4. **During** is read from the film itself: when it is on this PC (it lands in the checkout's `recordings/` folder),
   grab frames at 15, 30 and 45 seconds (`ffmpeg -ss <t> -i <film> -frames:v 1 <out>.png`, if `ffmpeg` is on this PC;
   otherwise say so) and read the overlay's number in each. Move the film to your scratch folder afterwards, not the
   evidence folder.
5. **After:** three screenshots ten seconds apart once the recorder has ended.
6. **The panel half:** with the game still up, open bonsAI; start a second 60-second recording the same way; when it
   is running, ask one question ("What is the best way to spend gold early in Deep Rock Galactic Survivor?") and
   measure the panel's frames a second while the answer arrives, with the page-side frame counter described in
   `workshop:planning/69-streamed-answers-scramble.md` (about lines 335 to 345). Then the same with no recording
   (question: "Which artifacts are worth picking in Deep Rock Galactic Survivor?"). Report both medians.
7. Record the nine game readings, the recorder's process line, the two panel medians, the encoder the recorder's own
   log names, the film's size, and which screen was live. Exit the game with the exit tool and confirm it is gone.
   Delete the block's test chat through the plugin's own Delete chat box if a new one was made. Overlay back as found.

## D0.2 T2, the ring read from a picture (row P108E-RING-READ). The Deck's own screen, no game

**Line:** the ring is found at 95 percent or more of the stops the page calls visible; "no ring" at 95 percent or more
of the controls (the same box in the picture before, where the ring was elsewhere); and two runs agree on 95 percent
or more of the stops both judged. At least 40 stops over two tabs, the whole walk done twice.

The reading script is `C:\Users\still\Documents\bonsAI-workshop\archive\research\plan108e-ring-reader\ring_reader.py`
(read its header and `--help` first; it uses Pillow and numpy, already on this PC; run it with `python -I`).

For each of two runs (one folder per run in your scratch folder, `run-a` and `run-b`):

1. Open bonsAI on the Settings tab, ring on its first stop. Take one full-screen screenshot (1280 by 800, not
   cropped) and save it as `stop-0.png`.
2. For each Down press, one at a time: **wait 1.8 seconds**; read the page once: the focused stop's label, its box in
   the Quick Access page's points, whether the page calls it fully visible, and the page's inner size and pixel ratio;
   take the full-screen screenshot and save it as `stop-<n>.png`; read the focused stop's box again straight after
   and keep it as `box_after`. Stop at the tab's last stop; then do the same on the Ollama tab (RB), continuing the
   numbering, with the tab change's own first picture as the control for its first stop.
3. Once per run, read the Big Picture window's inner size (854 by 534 on the Deck's own screen) and write `stops.json`
   in the shape the script's header gives: `window` (that inner size and the pixel ratio), `visible_region` with
   bottom 454, `page_origin` (the script's default for the Deck's own screen is about x 506.5, y 42; if the header
   says how to check it, check it once), and the stops list.
4. At least 40 stops over the two tabs in each run.

Then run the script on both runs together (`--run run-a --run run-b --out <scratch>/ring-out`) and copy the three totals
and the count of stops it could not judge (and why) into the evidence file, with the output folder's path.

## D0.3 Put back

No game; nothing loaded; bonsAI on Main; the overlay as found; the hold released; any claim released.
