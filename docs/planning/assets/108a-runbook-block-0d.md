# Plan 108a, Deck block 0d: B against the plain page, side by side (the deciding run)

For one fresh `deck-driver` helper (Sonnet 5.5 medium). The rules of the helper file apply in full, and so do the
standing rules of [108a-runbook-block-0.md](108a-runbook-block-0.md) and the script and calls in section 0 of
[108a-lane-briefs.md](108a-lane-briefs.md) (lines 125-310; the script was revised on 2026-11-24 and ends by itself after
ten minutes with no `take()`). Written by the session on 2026-11-26 after block 0 and the second opinion's answer.

**Why this run.** In block 0, B (the script's mode `flipband`, 180 ms) was left alone by Steam on 13 of 13 page turns and
ended where today's page ends, at 76 to 86 frames a second, but had one frame gap over 50 ms in 3 of 5 takes (52 to
54 ms). The plain page with nothing drawn also had gaps over 50 ms (52.6 and 55.6 ms). The old line could not tell the
two apart, so this run compares them on the same presses.

**The pass line, approved by the maintainer on 2026-11-26 before this run ("Approve and run"). Never moved after a
reading.** B passes if all four hold:
1. B's count of page turns with a frame gap over 50 ms is **no higher** than the plain page's count;
2. B's **longest** gap is no longer than the plain page's longest, in this same run;
3. B averages **45 frames a second or more** over its drawings;
4. **no failure** on "Steam adds no move in the next 1.5 s" or "the same end place as the plain page, within 1 point",
   on any of B's page turns.

You report each of the four against its line. You do not judge go or no-go; the session does.

Evidence: `C:\Users\still\Documents\bonsAI-workshop\test-evidence\plan108a-P108A-M-PAIRED.json`, with per-page-turn
numbers in `plan108a-P108A-M-PAIRED-rows.json`. Handover: `…\bonsAI-workshop\planning\assets\108a-handover-0d.md`.

## 0d.0 Setup

As block 0's 0.0: `deck_status` (stop armed; release any old claim of this session); `deck_holdAwake` 80 minutes; the
Deck's own screen live (if not, stop); no game; nothing loaded; the bundle hash; the overlay as found; back up the
settings folder to `/home/deck/p108a-0d-settings-backup.tgz`; note "Show Developer tab" and each section's fold as
found. Turn on "Show Developer tab" if it is off. Open every section on Settings and on Developer ("Open all").

Install the script with one `deck_readPage` call (the block from the briefs, copied exactly, not retyped). **Never
reload the plugin while it is installed.** If it is gone after ten minutes with no `take()`, install it again.

## 0d.1 The paired walks

**One round** is, on Settings then on Developer, each with every section open:
- mode `record`: Down from the tab bar to the last control, `take()`; Up back to the tab bar, `take()`;
- mode `flipband` at 180 (`window.__p108a.set("flipband", 180)`): the same Down and Up, `take()` after each;
- back to `record` for the next round (`set("record")`).

Do **three rounds**, alternating as written, so the plain page and B see the same presses at the same heat. Presses one
at a time, at least a second apart, D-pad only, never two press calls in one message.

## 0d.2 The readings, the same window for both modes

For every **page-turning press** (the page moved 20 points or more), in both modes, take the frame rows from the press
to **250 ms after the page moved** (the same window for `record` and `flipband`, so the gaps are compared fairly):
- the longest gap between two frames, and whether it is over 50 ms;
- the frames a second over that window (1000 divided by the mean gap).

For `flipband` only, also: did the page's place change by 1 point or more in the 1.5 s after the jump (Steam added a
move); and the ring's top at the end of the press against the same press in the `record` walk of the same round,
within 1 point (same end place).

Then the four lines: the count of page turns with a gap over 50 ms per mode; the longest gap per mode; B's mean frames a
second over its drawings; and any failure of the two `flipband`-only readings. Also give the number of page turns per
mode and per direction (there should be about 39 per mode, at least 12 each way).

## 0d.3 Put back, and the handover

`stop()`, then `typeof window.__p108a` must read "undefined". "Show Developer tab" and every section as you found
them; the settings folder compared with the backup, no difference you cannot name; no game; nothing loaded; the hold
and any claim released. The handover: the four lines with their numbers, the page-turn counts, anything that could not
run.
