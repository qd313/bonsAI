# Plan 114, Deck block 7: every fix on the real build

Written 2026-12-23 by the one running plan 114. Two drivers, one after the other: part 7A Opus 5.6 medium (the hard ones), part 7B Sonnet 5.6 medium (the written list).
The build is deployed by the session, never by the driver, with no game running. Its fingerprint is in the task text.
"For both parts" at the top of docs/planning/assets/114-runbook-block-1.md holds. Outside monitor. Evidence plan114-B7-<ROW>.json with pictures.
**The way to lose the page's focus:** highlight on the question box, A (keyboard), GUIDE+A, GUIDE+A. After KY this may no longer work: say so, and find out whether it still can be lost.

## Part 7A
| Row | What to do | Passes when |
|---|---|---|
| FIRST-OPEN | The first open after the deploy, read before any press | The highlight is on the question box, wholly visible. Every tab ends at the page's bottom (766), tab bar at the top |
| KEYBOARD-REAL (KY + DK) | Chat 2, part-way up the long answer, highlight on the box. A. Read. One line typed, then nine. B. Three times. Then: Enter with a short question (test chat). Another tab touched with the keyboard open, then B. Quick Access closed under the keyboard and opened. 3 of each | Panel ends at 566 to 567 with the keyboard, tab bar at 0, box and Ask row whole with one and nine lines. scrollTop the same at opening, typing and closing. Back to 766 every time. Read document.hasFocus() after the last kind |
| KEYBOARD-OTHER | Search's find box, the PC address on Ollama, "Type a name" in the AI models box, the chat's rename box, each with the keyboard | The field is visible while typing, and everything is back after |
| DOCK-REAL (DK) | Chat 2, middle of the answer: Down to Ask, L L L R R R L L L R R R. Both small menus. Then at Large text | scrollTop changes by 0 on every press, the mic too |
| DOCK-LEAVE (DK, LO) | Up out of the dock, 5 times from different buttons, with and without the page's focus | The landed line is wholly above the dock |
| DETAILS-LOST (LO) | Page focus lost, Show details open: Down and Up through notes line, chips row, panel | Every stop met both ways |
| MENU-BACK (WA) | From an answer's first part and a middle part: three quick Lefts, Right. Then L x3, Right, LB, RB. 3 each | Right: the same part, the same scroll. After LB and RB no jump to the old part |
| DOWN-WHOLE (WA) | Highlight on the whole answer (LB, RB), Down. The same with the page's focus lost | A part on screen. With lost focus at most one press does nothing |
| QUESTION-TOP (WA) | Test chat, Speed: the long Portal 2 "list every test element" question, highlight on the question's text while it writes | Its top never above about y 70, the first line readable |
| FIRST-UP (UR) | Chat changed and back, Up from the box to the answer's top, Up once. 5 times. After a new answer 3 times | "Your question", never Retry. Left reaches Retry, Right comes back, with lost focus too |
| STOPPED (PB) | Ask, Stop at once. Then after a chat change, after closing and opening the panel, after a plugin reload (no game) | "Stopped.", the round arrow, no bubble. Left and A ask the same words. Up from the box: suggestions, question, chat's name, never the arrow. One question only: Down from the name goes to the box |

## Part 7B
| Row | What to do | Passes when |
|---|---|---|
| ACCENT (MN) | Accent intensity at Normal and Large: A, Down x3, B. Then the row brought to the pane's top by scrolling, A | All four choices whole, "Wild" about 7 above the button. "Light" whole and ringed in the last case |
| CHATS (MN) | Chats menu at Normal and Large | "Save to Desktop" whole. A opens the save box, B returns to the chat's name |
| STAR (ST, PA) | AI on a PC: no address, a dead address, a PC with its list if there is one. Large text too | "No PC address", "PC did not answer", "Not on the PC". A on the star does nothing and saves nothing |
| STORY-BUTTONS (PA) | A light game running (Portal 2 if installed): "Who is Wheatley?" with game notes off and on. Then "why is it so hot", "how do I save battery" | Two game buttons, then "How well does this game run on Deck?". The other two keep their own |
| THERMAL (TH) | "In Portal 2 what is the thermal discouragement beam", then "My Deck runs hot in Portal 2" | No power notes, buttons or wattage for the first. Power help for the second |
| SLIDER-END (KS2) | Keep models loaded at lowest and highest, Normal and Large. The two other sliders | The ring inside the card's border at both ends |
| TEST-WORDS (KS2) | AI on a PC at 127.0.0.1:1, Test. Address back | "Could not reach Ollama", never "was started" |
| REFUSED (RD, LF) | Update AI & models, Left, A, Cancel. Downloads off. Update again, Cancel, wait 10 seconds. Downloads on from Permissions | The Failed line stays, then goes once downloads are on |
| NOTES-TOP (FN) | "From the notes" opened five times, from different places | Its header is in view each time |
| SEARCH-TWO (FN) | Search: rows of two games. One user note kept first, with its switch: P113-SEARCH-WORD-TWICE's missing half | The highlight stays where it was after the second press and after the list changes |
| PAPERCLIP (FN, WC) | Permission off: menu rows faded, highlight bright. A screenshot taken: menu opened after | Seen, and the highlight stays on a usable row |
| PICKER-END (WC) | The picker's last picture | The ring whole |
| WORDS (WD) | The changed words: broken-off pop-up, Developer tab's two rows, picture hint | As picked |
| COVER-LATE (CS) | A spoiler cover opened right after the answer ends, 5 times | It stays open, highlight on it |
| WALKS (UC, DC) | Main, Ollama and the models box, compared with this morning's walks | The same stops |
| LOOK (LC) | The look check on every tab, Normal and Large. Then one ordinary button pushed 40 right by script | No finding, then exactly one |
| SPY (SM) | AI voice on, the Spy at the two heaviest accents, two questions | No list of lies and no mark in the answer. Show details lists them. Voice back off |
| BACK | Settings compared, test turns noted | |
