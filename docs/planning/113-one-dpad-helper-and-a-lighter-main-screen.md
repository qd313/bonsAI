# Plan 113 — One D-pad helper, and a main screen that hands down less

**Status: DRAFT, written 2026-12-20 at the end of [plan 112](112-clean-up-round-four.md). Nothing starts before the maintainer's go.**
Plan 112 left these two knots alone on purpose (its call 1): both touch every D-pad route, so every step needs a
measurement on the Deck before and after it.

**What a player notices: nothing.** The gain is for whoever works on the plugin next: a D-pad fault has one place to
look, and a change to one tab no longer passes through the main screen.

## 1. The numbers on 2026-12-20

| What | Now | Aim |
|---|---|---|
| Files whose whole job is remembering D-pad stops | 8 (7 in `src/shared/dpad/`, 1 in `src/features/permissions/`) | 1 or 2 |
| Loose memories of a control elsewhere in the screen code | 35 in 26 files (a search by name, so a floor and not an exact count) | under 10, each with a reason |
| Things the main screen hands to its tabs | 201 at plan 112's start (Main 105, Ollama 31, Settings 28, Developer 26, About 6, Permissions 5), not counted again since | to be set after step 2 |
| Longest screen files | the transcript 1,709 lines, the ask flow 1,210, the main screen 1,168 | none of the three grows |
| The back end's question function | 573 lines (980 before plan 112) | named steps of about 150 lines at most |
| D-pad behaviours no test holds | 10 (section 2) | 0 |

## 2. First: tests for what nothing holds

A helper that moves D-pad code can only be trusted where a test goes red. These ten have none. Each is described in
full in [the D-pad guide](../focus-graph.md):

1. Right from Decky's back arrow reaches the chat's name.
2. The fourth and fifth stop of Down into the chat (`takeFirstChatStop.ts`).
3. Up, Down, LB and RB on the + and the delete icon in the title bar.
4. The paperclip's menu opens on its first usable row.
5. The Permissions tab's stops and their order. Only its last switch is held.
6. Y while Steam's on-screen keyboard is open.
7. The Search tab while a person types.
8. The Ollama update box: Yes puts the highlight on Cancel, through a real rebuild of the tab.
9. Where the highlight starts: the one-second attempt, and the exception right after a deploy.
10. Right from Steam's menu comes back to the same control. On the Deck it did so 9 times out of 10.

Two more from plan 112's auditor: the highlight going back to an answer's header line when the answer finishes
(`useLiveTurnHeaderRingRestore.ts`), and the tests on the roadmap that leave something behind for the next one.

## 3. The steps

1. **Measure.** Every tab walked on the Deck, stop by stop, as plan 112's block 1c does. This is the "before".
2. **The twelve tests of section 2.** Each is seen to fail once on purpose.
3. **One helper for D-pad stops.** The eight files become one, a family at a time. After each family: its tests, and its
   walk on the Deck compared with step 1. A family whose walk differs goes back.
4. **The main screen hands down less,** one tab at a time, the smallest first (Permissions, About, Developer), Main last.
   Each tab reads what it needs itself, through one shared place.
5. **The rest of the question function.** Its middle is still long. The recording made in plan 112 (29 questions) shows
   whether an answer, the log or a saved chat changes.

Steps 3 and 4 never run at the same time: both touch the same files.

## 4. The rules that come with it

- The promises and proofs of plan 112 hold: one kind of change per commit, the auditor reads everything before it lands, and a
  landing goes through a trial copy first.
- The outside monitor and the Deck's own screen give different records. Pick one for the whole plan.
- Before any walk, read whether the panel has the window's focus. Without it half the presses do nothing, and the walk is
  worthless.
- No timing measurement while a full check runs on the same PC.

## 5. Calls for the maintainer

1. **Do it at all?** A recommendation: step 2 in any case, because those tests protect what players use now. Steps 3 and 4 only
   before the next big change to the D-pad, since they cost about six Deck rounds and bring nothing a player sees.
2. **Which screen for the records:** the outside monitor, as in plan 112, or the Deck's own.
