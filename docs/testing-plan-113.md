# Testing: plan 113 rows (the Deck checks owed after the new D-pad tests)

Written 2026-12-22 by the bookkeeper for [plan 113](planning/113-one-dpad-helper-and-a-lighter-main-screen.md). Rows without a result are owed.

**Plan 113 closed on 2026-12-22. The nine rows still owed or partial are run by [plan 114](planning/114-bugs-and-verify-toward-zero-sixth-sweep.md)** (its [group G](planning/assets/114-owed-checks.md#g-left-over-from-plan-113-9-rows)). Results are written here.

Deck block 1 (2026-12-22, outside monitor, build `09f81fb38ab9`, before any of plan 113's code) answered some of them. The session read that evidence itself.

| Row | What to do | Passes when | Status |
|-----|------------|-------------|--------|
| P113-ARROW-RIGHT-ORDER | On Main, stand on Decky's back arrow and press Right three times. | The highlight goes to the +, then the chat's name, then the delete icon (what the D-pad guide expects). | **PASS 2026-12-22**: the + 5 times of 5 (`workshop:test-evidence/plan113-B1-ARROW-RIGHT.json`), then the name and the delete icon (`workshop:test-evidence/plan113-B1-WALK-TITLE.json`) |
| P113-FIRST-OPEN-DEPLOY | Deploy, then open the plugin for the first time. | The highlight is on the question box. | **PASS 2026-12-23**, once, outside monitor (`workshop:test-evidence/plan114-B1-P113-FIRST-OPEN-DEPLOY.json`) |
| P113-LEFT-RIGHT-MENU | Press Left three times to reach Steam's menu, then Right to come back. Ten tries: 4 from the paperclip, 3 from an answer paragraph, 3 from "N earlier". | A count, with no pass line set: record how many come back to the same control. | **PARTIAL 2026-12-22**: paperclip 5 of 5 back to the same control. Answer, one try: back on the whole answer, not the paragraph. "N earlier" not tried (`workshop:test-evidence/plan113-B1-LEFT-RIGHT-try2.json`). The first try left over two seconds between Lefts, so the count kept starting again |
| P113-PAPERCLIP-FIRST-ROW | Open the paperclip's menu three ways: normally, with both rows greyed (screenshot permission off), and with the first row greyed during a capture. | It opens on its first usable row each time. | **PARTIAL 2026-12-22**: normally, PASS (`workshop:test-evidence/plan113-B1-MENUS.json`). The two greyed cases are OWED |
| P113-KEYBOARD-Y | With Steam's on-screen keyboard open, press Y. | Nothing happens. | **PASS 2026-12-22**, on the Search box: Y typed a space, as it does on Steam's keyboard, and the D-pad still worked after it closed (`workshop:test-evidence/plan113-B1-KEYBOARD-Y.json`) |
| P113-SEARCH-TYPED | On Search, type "man" in the find box, then walk with the D-pad. | Every row is still reached. | OWED |
| P113-SEARCH-ROWS-MOVE | Press one word, then another word that shares a match. Walk all matches both ways. | No press is dead. | OWED |
| P113-SEARCH-WORD-TWICE | Press the lit word again, then turn a note's switch. | The highlight stays where it was. Today it is expected to jump to the first match (a bug on the roadmap). | OWED |
| P113-PERMISSIONS-WALK | Walk every switch once Down and once Up, with and without Back. A third part, under the parental lock, needs a child account, so only the maintainer can do it. | Every switch is reached each way. | **PARTIAL 2026-12-22**: without Back, PASS (`workshop:test-evidence/plan113-B1-WALK-PERMISSIONS.json`). With Back is OWED, and the parental lock is the maintainer's |
| P113-UPDATE-BOX-YES | Say yes on "Update Ollama?", read the highlight at 0.5 and 3 seconds, then press Cancel. This starts a real download of about 1.5 GB. | The highlight is on Cancel at both readings. | OWED |
| P113-RETRY-AFTER-FINISH | Leave the highlight on the question's text while an answer finishes. | The highlight stays there. | OWED |
