# Testing: plan 113 rows (the Deck checks owed after the new D-pad tests)

Written 2026-12-22 by the bookkeeper for [plan 113](planning/113-one-dpad-helper-and-a-lighter-main-screen.md). Every row is owed.

A Deck round running now (`workshop:test-evidence/plan113-B1-*`) may already answer P113-ARROW-RIGHT-ORDER, P113-LEFT-RIGHT-MENU, P113-KEYBOARD-Y and P113-PERMISSIONS-WALK. That evidence has not been read or judged here.

| Row | What to do | Passes when | Status |
|-----|------------|-------------|--------|
| P113-ARROW-RIGHT-ORDER | On Main, stand on Decky's back arrow and press Right three times. | The highlight goes to the +, then the chat's name, then the delete icon (what the D-pad guide expects). | OWED |
| P113-FIRST-OPEN-DEPLOY | Deploy, then open the plugin for the first time. | The highlight is on the question box. | OWED |
| P113-LEFT-RIGHT-MENU | Press Left three times to reach Steam's menu, then Right to come back. Ten tries: 4 from the paperclip, 3 from an answer paragraph, 3 from "N earlier". | A count, with no pass line set: record how many come back to the same control. | OWED |
| P113-PAPERCLIP-FIRST-ROW | Open the paperclip's menu three ways: normally, with both rows greyed (screenshot permission off), and with the first row greyed during a capture. | It opens on its first usable row each time. | OWED |
| P113-KEYBOARD-Y | With Steam's on-screen keyboard open, press Y. | Nothing happens. | OWED |
| P113-SEARCH-TYPED | On Search, type "man" in the find box, then walk with the D-pad. | Every row is still reached. | OWED |
| P113-SEARCH-ROWS-MOVE | Press one word, then another word that shares a match. Walk all matches both ways. | No press is dead. | OWED |
| P113-SEARCH-WORD-TWICE | Press the lit word again, then turn a note's switch. | The highlight stays where it was. Today it is expected to jump to the first match (a bug on the roadmap). | OWED |
| P113-PERMISSIONS-WALK | Walk every switch once Down and once Up, with and without Back. A third part, under the parental lock, needs a child account, so only the maintainer can do it. | Every switch is reached each way. | OWED |
| P113-UPDATE-BOX-YES | Say yes on "Update Ollama?", read the highlight at 0.5 and 3 seconds, then press Cancel. This starts a real download of about 1.5 GB. | The highlight is on Cancel at both readings. | OWED |
| P113-RETRY-AFTER-FINISH | Leave the highlight on the question's text while an answer finishes. | The highlight stays there. | OWED |
