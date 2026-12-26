# Plan 117: where the session stands

Written 2026-12-24, about 23:45, for a pause of an hour. For whoever goes on with [plan 117](../117-nine-features-and-0-7-0.md),
this chat or a new one. The working notes with every detail are on the PC only, in `.scratch/p117/STATE.md` (read its end first).

**25 December:** since this was written, Deep and the second part are out, test build 3 (`096f64791`) ran part one of Deck block 4, and test build 4 (`4a00d3574`) is the release candidate. The text below is as it stood on 24 December. What passed and what is owed is in [testing-plan-117.md](../../testing-plan-117.md), and the new finds are in [the roadmap](../../roadmap.md).

## What is where

- Everything finished is on the branch `refactor/p117-all`. `experimental` has not moved since `6e3f1a089`, and nothing is pushed.
- The last full check that was green is the fifth, at `1b1360c50`: 729 screen test files, 6,120 back-end tests. Test build 2 is that commit.
- Joined after it: the last cover shapes, the corrected permission cards, the page jump at an answer's end, a button's words after Stop, the plain names on
  the screen and in the messages, the guide pages, and the second paperwork sweep.

## What the maintainer decided tonight

- **Only Auto and Quick** (mock-up board 23, way A). Deep goes. "Tell me more" under a Quick answer asks again as Auto.
  Thinking can be switched on only on the Developer tab.

## Still open with the maintainer

1. Is it all right to leave three things out of 0.7.0: a short answer first in Auto, the steps for a boss at once, titles that
   fold? All three missed their tests. Until there is an answer they stay out.
2. The old working copies: pack the notes of the second group, then remove 486 copies for good (about 48 GB). Nothing is
   removed without a clear yes.
3. The words that stand on no drawing (lanes 4e, 3c, 8d and 8e list them): one page to read, not made yet.
4. Before the release, each needs a yes of its own: removing the notes library once, three made-up Steam entries, the new notes library under 0.6.0.

## What is left, in this order

1. Done before the pause: the corrections of second opinion 7 (covers, permission cards) are joined. The cards came in after the sixth full check
   began, so the next full check is the first one that sees them.
2. Lane 4f, not begun (copy `p117-4f`, cut from `61a4a89ee`): Deep out, "Tell me more", "Too short" under Quick, and choice buttons
   that keep the way the answer above them was asked. A second opinion reads it.
3. Then the tidy-up lane: the unfinished second part of an answer (`more`, `record_second_part`, `AnswerSecondPart`, `short_first`, `steps`).
4. A full check, test build 3, the rest of the Deck's list (`.scratch/p117/deck/runbook-block-4.md`), and the rows for build 3 that the working notes name.
5. The highlight that is missing after opening beside a game: measure, then cure. In a chat with an answer the permission card's last line is hidden
   behind the suggestion strip.
6. The release candidate and its steps ([117-release.md](117-release.md)). The changelog's part for 0.7.0 is too long for the release page and names old
   modes: write it anew. New pictures: `knowledge-library.png` shows two home-network addresses.
7. After the candidate: the smaller bugs of [plan 116](../116-bugs-and-verify-toward-zero-seventh-sweep.md) as far as time allows.

## The Deck

Test build 2 is on it, and it was put back whole at 23:45: settings, eight chats, no game, claim released. Of the block for build 2 ten rows are done and
none failed. The rest of part one and all of part two wait for test build 3.

## To start again after the pause

Nobody holds the Deck or the graphics card. Write to the helper of 4f, or start a new one with the lines above. Start the Deck's driver again only when nobody plays on the Steam account.
