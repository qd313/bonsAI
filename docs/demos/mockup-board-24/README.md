# Mock-up board 24: a name and five small looks

Made on 2026-12-25 for plan 117, to be read on a phone. Six short tabs. **Picked 2026-12-25:** tab 1 is B ("Knowledge base", built), tabs 2 to 6 are "build it" (plan 118 builds them; "ready 5 min" confirmed in chat: "yes, move ready 5 min to a second line"). The page, private to the maintainer:
https://claude.ai/artifact/6755AW55Xi6sJhhPcrY67j (slug `2956aa4d-ccaf-446f-ac14-859b05bb5282`)

| Tab | Question | Pick ids | Suggested |
|---|---|---|---|
| 1 | What is the library called? A "Notes library", B "Knowledge base" (the old name), C "Game notes" stays | `b24-t1-a1-A`, `-B`, `-C` | A |
| 2 | "Open Permissions" gray, not always white | `b24-t2-a2-A` | build |
| 3 | After "Show thinking" the highlight stands on the chosen level | `b24-t3-a3-A` | build |
| 4 | The chosen Speech model gray, not blue-green | `b24-t4-a4-A` | build |
| 5 | "Open source only" without "(recommended)", which moves to a new help line | `b24-t5-a5-A` | build |
| 6 | "ready 5 min" on a second line when it has no room | `b24-t6-a6-A` | build |

"Like" reads **Build this**. The store has the collections `picks` and `comments`. A note about a whole tab has the key `b24-t1-overall` and so on. The
button at the end of tab 6 takes the star wherever nothing is picked.

## What is real and what is not

- **The numbers** on tab 1 were counted in a library file: 932 notes, 38 games, 185 tips, 180 of them with no game. "One in six" is 180 of 1,117.
- **Tab 1.** The gray line takes the number of games over from the line above it. Search already says "Your notes" and "Game and help notes".
- **Tab 2.** The white button is the one shared by Voice input, the screenshot list, the question box and the save box (`PermissionDenyAction.tsx`); the microphone hint has
  its own copy. The Developer tab's button is gray and turns white only under the highlight (`workshop:test-evidence/plan117-B4-TUNING-3.png`, `plan117-B4-TABS-JUMP-6.png`).
- **Tab 3.** The highlight is handed to the row's first button, and that is Auto (`developerRowsTuning.tsx`). Seen on the Deck (`plan117-B4-TUNING-3.png`).
- **Tab 4.** The Developer tab's chosen buttons are blue-green too (`DeveloperOptionRow.tsx`). The board says so and leaves them.
- **Tab 5.** The words have 163 points at Normal and 155 at Large, measured on this page. Needed today: 176 and 202. "Also try open-weight models" needs 170 at
  Large, so the board shortens it to "Also open-weight models". The button has no help line today.
- **Tab 6.** The line leaves a value out when it cannot have 56 points (`foldedTabs.ts`). The drawing uses the same rules and loses the value by itself.

`sh build.sh` joins the parts into `bonsai-board-24.html` (git-ignored). It reads the kit from board 2, the waiting marks from board 11 and the drawn pieces from board
22, so those folders must stay. The four font ids in `build.sh` are this page's own copies. Pictures at a phone's size: `../mockup-board-22/shoot.mjs`.
