# Plan 108e, Deck block T3: ways to wake a sleeping Deck (step 0, the third test)

For one fresh `deck-driver` helper (Sonnet 5.5 medium). The rules of the helper file apply in full. Written by the
session on 2026-11-23 from section D0, test T3, of [108e-lane-briefs.md](108e-lane-briefs.md). **The maintainer is near
the Deck for this block** and pressed the power button to wake it just before you start. The line was set before
anything is measured and is never moved: **a way counts when it wakes the Deck 3 times out of 3 within 60 seconds,
with the ring where it was.**

Evidence: `C:\Users\still\Documents\bonsAI-workshop\test-evidence\plan108e-P108E-WAKE-ROUTES.json` (one file, every
try in it). Handover: `C:\Users\still\Documents\bonsAI-workshop\planning\assets\108e-handover-T3.md`. Scratch folder:
the one in your task. Every Deck command is exactly `ssh deck@192.168.86.52 '<command>'`. Any run file a rig tool
writes goes to your scratch folder; if one lands in the repo's `runs` folder, move it out. Never clear the safety
stop. No game in this block. No deploy.

## T3.0 Setup

1. `deck_status`: the Deck answers, the stop switch armed. An old lease from this session's earlier driver may show
   as expired; that is fine. If another chat holds a live lease, stop.
2. Which screen is live. Open the plugin on the Main tab if it is not open, and read where the ring is (its label).
   This is "the ring before".

## T3.1 Reads only, no presses

- Each network socket with its state and hardware address:
  `for i in /sys/class/net/*; do echo "$(basename $i) $(cat $i/operstate) $(cat $i/address)"; done`
- Which one carries the address SSH uses: `ip -4 -o addr show`
- The wake permission of each USB device that has one, by name:
  `for d in /sys/bus/usb/devices/*; do [ -f $d/power/wakeup ] && echo "$(basename $d) $(cat $d/product 2>/dev/null) $(cat $d/power/wakeup)"; done`
- For the wired socket (the one whose name starts `en` or `eth`): `cat /sys/class/net/<name>/device/power/wakeup` if
  the file exists, and `ethtool <name> 2>&1 | grep -i wake` if `ethtool` is there (if it asks for more rights or is
  missing, write that and move on; never ask for rights).
- `cat /sys/class/rtc/rtc0/wakealarm` (empty is normal).

**If no wired socket is up** (no `en…`/`eth…` reading `up`), the network wake cannot be tried: do T3.2 only, write
"no wired link" for T3.3, and say so in the handover.

## T3.2 The baseline: the timer brings it back

`deck_sleepAndWake { seconds: 120 }` once (release any keep-awake hold first; the tool refuses while one is held).
It must come back by its own timer. Record when it went to sleep and when SSH answered again. **If it does not come
back within 4 minutes, stop the block:** tell the session at once, the maintainer presses the power button, and
nothing else is tried.

## T3.3 The network wake, three times

For each of three tries:

1. Start the watcher in a background shell on the PC (it waits until the Deck stops answering pings, waits 30 seconds,
   sends a wake packet to the wired socket's hardware address, then times the return):
   `powershell -NoProfile -ExecutionPolicy Bypass -File "C:\Users\still\AppData\Local\Temp\claude\f5989fa9be82e801\f0fbc521-f805-4008-96b0-db60ead5daa1\scratchpad\p108e\wol-watch.ps1" -Mac <wired address> -Log "<your scratch folder>\wol-try<N>.log"`
2. Then `deck_sleepAndWake { seconds: 300 }`. The 300-second timer is the way back if the packet does nothing.
3. When the tool returns, read the watcher's log. Record: when it stopped answering, when the packet went, how many
   seconds after the packet it answered, and whether that was well before the 300-second timer (under 60 seconds
   after the packet counts; at or near 300 seconds after sleep means the timer woke it, not the packet).
4. Open the plugin if needed and read where the ring is ("the ring after"). Compare with the ring before.

If the first try is clearly the timer (no wake from the packet), do the other two anyway, unless the maintainer or the
session says stop.

## T3.4 Put back, and the handover

No hold left; nothing loaded; the plugin on Main; the Deck awake. In the handover, write: the socket readings, the
baseline, each of the three tries against the line, the ring before and after each, and one plain sentence: "the
network wake counts" or "it does not count, because …". Do not judge anything beyond the line.
