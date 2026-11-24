# Plan 108e, Deck block DN2: the planted fault, a second night, and fresh walks saved per tab

For one fresh `deck-driver` helper (Sonnet 5.5 medium). The rules of the helper file and the standing rules of
[108e-runbook-block-DN1.md](108e-runbook-block-DN1.md) apply (read its top section on what the night command is and
the two things that can stop it that are not faults). Written by the session on 2026-11-24 from section DN of
[108e-lane-briefs.md](108e-lane-briefs.md), steps 3, 5 and 6. Never clear the safety stop. Never print a settings value.

Evidence: `C:\Users\still\Documents\bonsAI-workshop\test-evidence\plan108e-<ROW>-try2.json` where a DN1 file of that
name exists, otherwise `plan108e-<ROW>.json`. Handover: `…\bonsAI-workshop\planning\assets\108e-handover-DN2.md`.

**Since DN1** the night list can mark known findings: the Search tab's two buttons pressed against the panel's edge
("Doom 64: Retribution", "God of War") and the Main tab's two nameless stops are listed as known, so a night with only
those reads "Clean night". **The planted fault** is a second copy of the repo,
`C:\Users\still\Documents\BonsAI\.claude\worktrees\p108e-fault`, whose night list has the "God of War" entry taken off.
Nothing else differs. Never commit or change anything in either copy.

**Before every night run:** `deck_releaseMachine`, then `deck_status` shows no lease. If a night still refuses with
"Another session is driving the Deck" while no lease is shown, a tunnel this chat's rig tools left open is the cause
(DN1 found it): find the one `ssh` process on this PC that forwards to the Deck's debug port, end that one process
only, say which in the handover, and run again. Never end any other process.

## DN2.0 Reads first

`deck_status` (stop armed). Which screen is live. No game. Nothing loaded. The two hashes of DN1.0 (settings folder;
chat list and contents) and `systemd-inhibit --list --no-pager`.

## DN2.1 The planted fault (row P108E-NIGHT-CATCHES), red

From the fault copy: `node C:\Users\still\Documents\BonsAI\.claude\worktrees\p108e-fault\scripts\deck_overnight_run.mjs --no-install`,
in a background shell, its output to a log in your scratch folder. Nobody presses until it ends. **Pass when:** the
exit code is 1, and the first line of the stamped report names "God of War" on the Search tab (the report goes to the
evidence folder as usual; copy its first ten lines).

## DN2.2 The same night with the list as it is (rows P108E-NIGHT-CATCHES green; P108E-NIGHT-RUN second run)

From the shared checkout: `node scripts/deck_overnight_run.mjs --no-install`, the same way. **Pass when:** the exit
code is 0 and the first line reads "Clean night: 6 tabs walked, nothing hidden, nothing moved." (If something new is
found, it is exit 1: copy the line; that is a finding for the session, not a failure of this row.) Copy the first ten
lines and the Search and bonsAI blocks.

## DN2.3 The put-back after both nights (row P108E-NIGHT-PUTBACK, second time)

The DN2.0 reads again: both hashes identical; no bonsai or night lock; nothing loaded; no game.

## DN2.4 Fresh walks, one per tab (DN step 3)

For each of the six tabs on the night list (Search, bonsAI, Ollama, Settings, Permissions, About): reach the tab with
single RB or LB presses (one per call; the order is Search, bonsAI, Ollama, Settings, Permissions, About), put the ring
on the tab's first stop (Up until it stops moving), run `deck_sweep` Down with a return trip (the same options the night
list gives each tab: budget 80, stall limit 2), then save it with `deck_saveCheck` named `p108e-night-<tab>` (the
tab ids are search, main, ollama, settings, permissions, about). Read back that each saved file presses only
directions (the night refuses any other). Copy the six names and their stop counts into the handover. The session adds
them to the night list afterwards.

## DN2.5 Put back, and the handover

bonsAI as you found it; no game; nothing loaded; no lease; no hold. The handover: both nights' exit codes and first
lines; the put-back hashes; the six saved walk names with their stop counts; anything that stopped a night that was not
a fault, with the exact words.
