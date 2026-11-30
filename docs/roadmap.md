# bonsAI Roadmap

Open bugs, fixes waiting for a check on the Deck, planned features, and everything closed since v0.5.0. Each list is
sorted from one star to six.

- **Knowledge base and RAG:** [roadmap-kb.md](roadmap-kb.md), long notes in [roadmap-kb-details.md](roadmap-kb-details.md).
- **Parked work and watched sightings:** [roadmap-shelved.md](roadmap-shelved.md).
- **Long notes for the items below:** [roadmap-details.md](roadmap-details.md), and a second file, [roadmap-details-2.md](roadmap-details-2.md), started 2026-11-24 when the first was full.
- **Closed since v0.6.0:** [Done after v0.6.0](#done-after-v060). **Closed since v0.5.0:** [Done for v0.6.0](#done-for-v060), full record in [archive/roadmap-done-v0.5.0.md](archive/roadmap-done-v0.5.0.md).
- **Full detail of finished work:** [shipped features](archive/roadmap-completed.md) · [fixed bugs](archive/roadmap-bugs-fixed.md)
- **Maintainer decisions:** [audit/maintainer-decisions-locked.md](audit/maintainer-decisions-locked.md) · **QA rows:**
  [testing.md](testing.md), [testing-manual.md](testing-manual.md) · **Release notes:** [CHANGELOG.md](../CHANGELOG.md)
- **Checks only the maintainer can do:** [Twelve Checks Only You Can Do](https://claude.ai/code/artifact/3e5ec678-b219-439d-b952-139d75ff2db4).
  Anything a session finds that needs their eyes or fingers is added there, not left in a chat.

<!-- toc: written by scripts/docs_toc.py; do not hand-edit -->
**Contents**

- [House rules for this file](#house-rules-for-this-file)
- [Bugs](#bugs)
- [Features](#features)
- [Verify](#verify)
  - [Bugs that need verification](#bugs-that-need-verification)
  - [Features that need verification](#features-that-need-verification)
- [Knowledge base and RAG](#knowledge-base-and-rag)
- [Shelved](#shelved)
- [Done after v0.6.0](#done-after-v060)
- [Done for v0.6.0](#done-for-v060)
<!-- /toc -->

## House rules for this file

1. **An entry is at most five lines**, in plain language, saying what a user would notice. Longer notes go to
   [roadmap-details.md](roadmap-details.md) or its second file [roadmap-details-2.md](roadmap-details-2.md) (open) or [archive/](archive/)
   (finished), linked, never deleted. New long notes go to whichever of the two has room.
2. **Three lists: [Bugs](#bugs), [Features](#features), [Verify](#verify).** A new entry goes in the right list at its
   star position (ascending; within a star by tag, then title), with a tag. Knowledge base work lives in
   [roadmap-kb.md](roadmap-kb.md).
3. **Status words in Bugs and Features:** **OPEN** (nothing built) · **PARTIAL** (some built) · **ACCEPTED** (the
   maintainer chose to live with it; an accepted entry lives in its own **Accepted** list, in [roadmap-kb.md](roadmap-kb.md#accepted) for the knowledge base). Once fixed and unit-tested, an entry moves to **Verify**.
4. **When a Deck check is owed,** the entry moves to Verify in the same commit as the code (name the QA row). **When the
   check passes,** it moves to [Done](#done-after-v060) as one line and the full entry goes to the matching archive file.
   Never leave a finished item in Bugs or Features; never use a strike-through.
5. **Stars** are effort and risk: `★` easiest … `★★★★★` very high; `★★★★★★` extreme scope.
6. **Tags:** `[ask]` Ask bar · `[chat]` chat slots · `[chips]` preset chips · `[docs]` the documents · `[focus]` D-pad and
   ring · `[KB]` knowledge base · `[layout]` Main tab space · `[ollama]` models and routing · `[perms]` permissions ·
   `[platform]` build, deploy, tooling · `[QA]` testing · `[repo]` the repository and its old helper copies · `[reply]` the answer · `[tabs]` tab bar · `[ui]` everything
   else on screen · `[voice]` voice.
7. **Parked and watched items live in [roadmap-shelved.md](roadmap-shelved.md)**, not here. Move the whole block back
   when it restarts.

**Every Main-tab UI change also owes the free-play sweep** (row **QA-FREE-PLAY-01** in [testing-manual.md](testing-manual.md)):
walk the pane like a user and require every focused stop to also be visible. **Every screen-side change also owes the look check** (row **QA-LOOK-01**): run it on each tab it touches, on both screens, and look at one screenshot per tab.

**Maintainer note: pick the model before you pick up an item.** The routing table (which model plans, builds and lands
each kind of work) is in [AGENTS.md § 3](../AGENTS.md); the evidence is in [planning/33-model-routing.md](planning/33-model-routing.md).

---

## Bugs

- ★ `[chat]` **The chat counter read "chat 2 of 6" for a while after a placed chat was removed** — **OPEN, found 2026-11-20 on the Deck (plan 107).**
  The test chat's sub-line still counted the removed chat until the next answer. Pressing + also saves an empty "New chat" slot that the plugin drops later, so the count is off meanwhile. [Long notes](roadmap-details-2.md#the-chat-counter-read-chat-2-of-6-for-a-while-after-a-placed-chat-was-removed).
- ★ `[chat]` `[QA]` **Two parts of the chat on the Main tab take the D-pad ring but give no name the rig can read** — **OPEN, found 2026-11-24 (plan 108e round 2, the night runs of the evening of 2026-11-23).**
  Nothing looks wrong to a person. The rig's sweep of the Main tab stops on two parts of the chat whose name it cannot read, so it cannot say where the ring is; the night list marks them as known. Evidence: the sweep files `workshop:test-evidence/overnight-2026-11-23-192106-main-sweep.json` and `workshop:test-evidence/overnight-2026-11-23-200611-main-sweep.json`.
- ★ `[ui]` **The notes sheet lists every note, not only the ones the answer read** — **OPEN, found 2026-11-20 on the Deck (plan 107 block A2b); not known whether this is by design.**
  Opened from the "Read 1 of your notes" line, the sheet showed both test notes (one for Hades, one for Hollow Knight), though the answer read only the Hollow Knight one. Handover `workshop:planning/assets/107-handover-A2b.md`; the "Your notes (1)" chip itself named only the right note (`workshop:test-evidence/plan107-P90-NOTE-READ.json`).
- ★ `[focus]` `[ollama]` **In the typed-name row, Up or Down out of the field and back lands on the close button** — **OPEN, found 2026-11-20 on the Deck (plan 107 block C1b, row P107-P1-TYPED-NAME-01, build `07d48537d`).**
  From the model-name field, Up goes to a word chip ("gemma") and Down to "Try order for text questions", one stop each; the press back lands on the close x, not on the field. Two Lefts from the x reach the field again. Evidence `workshop:test-evidence/plan107-P107-P1-TYPED-NAME-01.json`.
- ★ `[reply]` **Three of six Pyro answers ended with the AI's own sentence telling the player to check out the bonsAI repository** — **OPEN, found 2026-11-20 on the Deck (plan 107); for the maintainer's eye.**
  Three answers ended with a sentence of the AI's own, such as "check out the bonsAI repository". It is not one of the five fixed chip lines, so the Pyro row passed, but it is the same kind of nudge. [Long notes](roadmap-details-2.md#three-of-six-pyro-answers-ended-with-the-ais-own-sentence-telling-the-player-to-check-out-the-bonsai-repository).
- ★ `[focus]` **Three small gaps left from the stopped-answer fix** — **OPEN, filed 2026-11-20 (plan 107; the fix landed as it was).**
  (1) Up from the chips skips a stopped answer that has nothing under it (seen on the Deck 2026-11-20). (2) Down from Copy is left to Steam in that state. (3) With no chips row, the press could reach the hidden dock copy of Show details. [Long notes](roadmap-details-2.md#three-small-gaps-left-from-the-stopped-answer-fix).
- ★ `[focus]` **Other size watchers made in the plugin's own window may react late on the Deck** — **OPEN, noted 2026-11-17 (plan 106).**
  In the plugin's own window a size change is not driven by the panel's frames, so a watcher could answer a moment late. Measured on the Deck 2026-11-20: nothing answered late. A yes-or-no for the maintainer. Row **P107-FW-LATE-WATCHERS-01**: not run. [Long notes](roadmap-details-2.md#other-size-watchers-made-in-the-plugins-own-window-may-react-late-on-the-deck).
- ★ `[focus]` **On the Developer tab with every section open, walking Down, the page drifts about 7 to 8 points by itself after some page turns** — **OPEN, found 2026-11-26 (plan 108a block 0d); size corrected 2026-11-27.**
  After the 5th and 8th page turn going down, in every round, the page moves a little on its own a moment later. It happens with or without the new slide, so it is today's page, not the new motion. **Size, corrected:** block 0d's reading of "1 to 3 points" counted something narrower. The Deck run of 2026-11-27 measured about 7 to 8 points on the page's place (122.7 settling to 114.7, and 108.0 settling to 100.7), the same end places as the plain page. It looks like Steam's own small glide-in when the plan leaves the row a few points outside Steam's band (the 4 to 8 point glide already described in the header of `useTabBodyFocusScroll.ts`). Evidence `workshop:test-evidence/plan108a-P108A-M-PAIRED-try2.json` (and its `-rows.json`) and `workshop:test-evidence/plan108a-P108A-GLIDE-01.json`.
- ★ `[focus]` **With "Open sections as you walk" on, a held row can lose its put-back, so that tab draws no page slides until the next held landing is put back** — **OPEN, filed 2026-11-27 (plan 108a's second opinion; not seen on the Deck).**
  In `autoFold.ts` (`applyHeldFoldStop`, around line 152) a hold can be dropped without its put-back. Nothing breaks for a person: page turns on that tab stay instant, as before the slide existed, until the next held landing is put back. No row yet.
- ★ `[tabs]` **On the Developer tab with no test chips pinned, the last row ("Frozen test chips") can sit under the Open all band at the bottom of the page** — **OPEN, found 2026-11-17 (plan 105); measured on the Deck 2026-11-19: not seen.**
  Found by tests, also with the "Open sections as you walk" switch off. On the Deck the last row cleared the band by at least 45.9 px. A yes-or-no for the maintainer. Row **P107-FT-DEV-TAIL-01**: no lane ran. [Long notes](roadmap-details-2.md#on-the-developer-tab-with-no-test-chips-pinned-the-last-row-frozen-test-chips-can-sit-under-the-open-all-band-at-the-bottom-of-the-page).
- ★ `[KB]` `[voice]` **Two small gaps left from the security read of Cancel while connecting** — **OPEN, filed 2026-11-19 (plan 107 lane D1's security read; both optional, by the reviewer's word).**
  (1) Nothing caps the connection threads left waiting after repeated Update-then-Cancel against a dead site; each can live two minutes or more. (2) The library's lookup step does not get the "give up" check, so an abandoned lookup can make one more certificate retry after a Cancel. Found by reading the code; not seen in use.
- ★ `[focus]` **The dock's own "Show details" copy can hold the ring while it is hidden** — **OPEN, found 2026-11-20 on the Deck (plan 107 block A1b, row P105-LEFT-TO-MENU-01, build `ecbfaf7bb`).**
  The copy is drawn only while the answer's own line is out of sight. After Right brought the ring back to it, it read opacity 0 and hidden while the ring sat on it, with the answer's own line back in sight. Whether that is a bug is the maintainer's call. Evidence `workshop:test-evidence/plan107-P105-LEFT-TO-MENU-01-try2.json`.
- ★ `[ui]` **The gap between the suggestion chips and the question box measures 2.7 px, where 8 px was expected** — **OPEN, found 2026-11-20 on the Deck (plan 107 block A1b, row CHIP-BUTTON-05, build `ecbfaf7bb`).**
  Measured with the decode chip style: the chip's bottom to the question box's top is 2.7 px (to the host's bottom, 5.0 px). The row asks 8 px; the maintainer's eye on the pictures decides whether it reads right. Evidence `workshop:test-evidence/plan107-CHIP-BUTTON-05.json`.
- ★ `[ui]` **On the Search tab, the game filter chips touch the edge of the panel** — **OPEN, found 2026-11-20 on the Deck (plan 107 block A1a, the look check QA-LOOK-01, build `ecbfaf7bb`).**
  The look check listed two edge findings on the game chip row (Doom 64: Retribution and God of War); the other six tabs came back clean. Pictures are for the maintainer's eye. Evidence `workshop:test-evidence/plan107-QA-LOOK-01.json`.
- ★ `[focus]` **RB and LB do nothing while the ring is on the question box** — **OPEN, found 2026-11-20 on the Deck (plan 107 block A1a); not known whether this is by design.**
  The tab-switch buttons work from the tab strip and from the content, but not while the ring is on the question box. Noted in the driver's handover `workshop:planning/assets/107-handover-A1a.md`; no evidence file of its own.
- ★ `[docs]` `[voice]` **Two documents still describe a whisper program placed in the plugin's `bin` folder** — **OPEN, found 2026-11-20 (plan 107 lane V2's report).**
  `bin/README.md` and `docs/troubleshooting.md` (line 212) still say a whisper program is placed in the plugin's `bin` folder. Found by reading; the words need changing, nothing on screen.
- ★ `[ui]` **The notes line can name fewer notes than were attached** — **OPEN, found 2026-11-20 on the Deck (plan 107 block B2, row P104-CROWDING-01).**
  Three notes were attached but the line read "Quickhacks (+1 more)". Evidence `workshop:test-evidence/plan107-P104-CROWDING-01.json`.
- ★ `[ui]` `[first-run]` **Five small things from the wipe block, for the maintainer's eye (none is a bug yet)** — **OPEN, seen 2026-11-20 on the Deck (plan 107).**
  The first-time popup says Ollama is "about 1.5 GB" while it takes 2.49 GB unpacked; after setup's OK, Quick Access stays on the tab it was on; after a wipe Steam's spinner shows for about 40 seconds; the "Plugin data cleared" message showed only on the second wipe; and the first-time card shows no line for the speech models while they download. [Long notes](roadmap-details-2.md#five-small-things-from-the-wipe-block-for-the-maintainers-eye-none-is-a-bug-yet).
- ★ `[focus]` `[ollama]` **In the AI models box, every model row that holds the ring is only 67 percent visible** — **OPEN, found 2026-11-20 on the Deck (plan 107 block B3).**
  The box's legend covers it, for every row from "Select qwen3.5:4b to pull" on (nine stops).
- ★ `[focus]` **"Choose download location" starts with the ring on "Not now"** — **OPEN, found 2026-11-20 on the Deck (plan 107 block B3).**
  Download on the library first asks where to put it; the ring starts on the button that cancels.
- ★ `[focus]` **Down on the question box sometimes needs two presses** — **OPEN, found 2026-11-20 on the Deck (plan 107 blocks B2 and B3); a note only** (`workshop:planning/assets/107-handover-B2.md`).
- ★ `[chat]` `[QA]` **The chats menu did not list a chat placed by script after the plugin loaded, until + was pressed** — **OPEN, found 2026-11-20 on the Deck (plan 107 blocks B2 and B3); the rig's doing, maybe also a refresh gap.**
  The chat was in the saved index and on disk.
- ★ `[ollama]` `[focus]` **With the AI on a PC, Down from "Start the AI with the Deck" skips the Save row and the address box, and found PCs' "Use" and "Save" are skipped going Down** — **OPEN, found 2026-11-20 (plan 107, the Ollama tab's walk test); older than this plan; not yet seen on the Deck.**
- ★ `[ollama]` **The Developer warm-up never warms the Deck's starter model** — **OPEN, found 2026-11-23 on the Deck (plan 108b, row P108B-WARMUP-01).**
  The warm-up only warms models of 3 billion parameters or fewer, and the starter model reports 4.6 billion. Open: raise the limit, or leave the warm-up as it is. Evidence `workshop:test-evidence/plan108b-P108B-WARMUP-01.json`.
- ★ `[platform]` **An unused X-sign style is left in `jobLook.ts`** — **OPEN, found 2026-11-20 (plan 107 lane X2's second opinion); a tidy-up.**
- ★★ `[reply]` **For a made-up "final boss", the whole answer sits behind a spoiler cover, so the honest "I have no notes" sentence is hidden until tapped** — **OPEN, found 2026-11-20 on the Deck (plan 107 block B2, row P104-HONEST-03); for the maintainer's eye.**
  Two of three made-up bosses got the whole answer, admission included, inside a cover. The row passes by its written rule. Evidence `workshop:test-evidence/plan107-P104-HONEST-03.json`.
- ★★ `[docs]` **Maintainer's ask: the README clips look choppy and blotchy; refilm them at 60 to 90 frames a second** — **OPEN, asked 2026-10-17.**
  Today's clips were filmed at the recorder's default setting (at most 45 frames a second, smeared colours), and the GIFs are cut further. Refilm with the full-quality setting and the AI on the PC; animated WebP looked best. Not refilmed in plans 97, 105 or 107; still owed. [Long notes](roadmap-details-2.md#maintainers-ask-the-readme-clips-look-choppy-and-blotchy-refilm-them-at-60-to-90-frames-a-second).
- ★★ `[focus]` **On the Deck's own screen, Quick Access closes itself when one of bonsAI's boxes opens, and afterwards the ring is on the tab strip** — **OPEN, found 2026-11-20 on the Deck (plan 107).**
  Seen with three of bonsAI's boxes and the notes sheet; afterwards the ring starts on the tab strip. Not yet known whether it is Steam's own behaviour on the small screen. [Long notes](roadmap-details-2.md#on-the-decks-own-screen-quick-access-closes-itself-when-one-of-bonsais-boxes-opens-and-afterwards-the-ring-is-on-the-tab-strip).
- ★★ `[reply]` **The ending cover leaves the follow-up choice outside the cover** — **OPEN, found 2026-11-20 on the Deck (plan 107 block A2, row P106-ENDING-COVER-01, build `ecbfaf7bb`); a call for the maintainer.**
  After an ending question the whole answer sits in one closed cover, but the follow-up choice ("What is your current focus ...?" with two buttons) is drawn outside it, on both tries. Does that choice count as part of the answer? Evidence `workshop:test-evidence/plan107-P106-ENDING-COVER-01.json`.

---

## Features

**Standing goal from the maintainer (2026-08-30):** buy back as much vertical room for the chat bubbles as possible; every
`[layout]` entry serves it. Items rated ★★★★★ or above carry a placeholder link to [bonsAI Issues](https://github.com/qd313/bonsAI/issues) in the archive;
replace it with a specific issue when one exists.

- ★ `[platform]` **Two small build-setup tidy-ups left, deferred on purpose in 2026-08** — **PARTIAL, carried over 2026-09-24 from plan 24.**
  Nothing a person would notice. Two others were done in plan 79. **Still open, for the first session after 0.6.0:** name the package manager's version in `package.json`, and move `packages/bonsai-mcp` off npm; both need a GitHub run to prove, which a session cannot make. [Plan § 5](../../bonsAI-workshop/archive/24-track-a-ci-baseline.md) · [Long notes](roadmap-details-2.md#two-small-build-setup-tidy-ups-left-deferred-on-purpose-in-2026-08).
- ★ `[QA]` `[platform]` **The stand-in PC: a deploy makes Decky draw an error screen, and afterwards Steam no longer acts on the rig's Guide button** — **OPEN, seen 2026-11-19 (plan 107). Controller rig and stand-in.**
  Putting a build on the stand-in PC makes Decky show an error screen for every plugin until Steam restarts, and after that restart Steam ignores the pretend controller's Guide button. So the stand-in block of plan 107 could not run; it is still owed. See also "Finish the controller test rig" and "Stand-in Decks on the maintainer's PC" below. [Long notes](roadmap-details-2.md#the-stand-in-pc-a-deploy-makes-decky-draw-an-error-screen-and-afterwards-steam-no-longer-acts-on-the-rigs-guide-button).
- ★★ `[chat]` **First-run ghost "New chat" label at the create position** — **OPEN, parked by decision.** The create position is the
  literal `[+]` (re-confirmed on board 8f; no decision heading of its own). Reopen that decision before building it.
  [Detail](roadmap-details.md#first-run-ghost-new-chat-label).
- ★★ `[platform]` **Mods for games launched through Heroic** (GOG, Epic, Amazon) — **OPEN, filed 2026-10-27; built and tested in plan 101 beside the Steam look.** Heroic keeps its own list of installed games and their folders; the look reads it to find the game, since on the Deck such a game runs as a Steam shortcut with a made-up number. Marked "suspected" until seen on a real machine. [Plan 101](planning/101-deep-mod-ai-hints.md).
- ★★ `[platform]` **Mods for games launched through Lutris** — **OPEN, filed 2026-10-27; built and tested in plan 101 beside the Steam look.** Lutris keeps a small database of its games and their folders; the look reads it the same way. Marked "suspected" until seen on a real machine. [Plan 101](planning/101-deep-mod-ai-hints.md).
- ★★ `[platform]` **Mods for games from Windows launchers** (GOG Galaxy, the Epic Games Launcher) — **OPEN, filed 2026-10-27; plan 101 attempts it on the maintainer's Windows PC if one of them is installed there, else it stays open.** Each keeps its own list of installed games and their folders. [Plan 101](planning/101-deep-mod-ai-hints.md).
- ★★ `[reply]` **Headline first: every answer opens with one line that stands alone** — **PARTIAL: built 2026-11-17 (plan 105) then switched ON as the house style the same day (the maintainer's call). Filed 2026-09-08.**
  The model opens each answer with one short sentence that carries the point and gives nothing away. With it on, more than twice as many first sentences stood alone, but on ending questions the opening line sometimes gave a little away. On the Deck 2026-11-17 two questions passed and the ending question was unclear. Row **P105-HEADLINE-01** in [testing.md](testing.md) stays open. [Long notes](roadmap-details-2.md#headline-first-every-answer-opens-with-one-line-that-stands-alone).
- ★★ `[reply]` **The folded reasoning line in the character's own voice** — **OPEN, optional, filed 2026-09-16 ([D106](audit/maintainer-decisions-locked.md#d106--locked-2026-09-16--after-the-fourth-feature-session-the-plain-reasoning-fold-first-the-session-as-a-tab-the-cards-six-rows-a-read-aloud-button-and-one-call-left-open)).**
  The plain folded line has shipped (Reasoning display, closed 2026-09-18), so this can be picked up. The mockup showed the line written in a character's voice, for example "See the booyakasha · 41 s" for Ali G.
  Not decided: a fixed phrase per character, or the model asked once each time. It must fall back to the plain line when the character is off or the phrase is missing. [Mockup page](https://claude.ai/artifact/2De58qirE34754PEZVPmdb).
- ★★ `[voice]` **Spoilers by voice** — **OPEN, filed 2026-09-08; waits on Voice follow-ups.**
  When a spoken answer reaches a hidden spoiler it says so and waits; "go on" unhides and reads it, anything else skips it. It needed the spoken answers of Read aloud, which were removed on 2026-10-16, so it waits for a call on whether it stands. [Plan](../../bonsAI-workshop/planning/49-steam-frame-features.md) · [Long notes](roadmap-details-2.md#spoilers-by-voice).
- ★★ `[voice]` **Voice follow-ups** — **OPEN, filed 2026-09-08; Read answers aloud shipped 2026-09-12.**
  For a few seconds after a spoken answer ends, the mic listens for four words: again, go on, stop, next. Read aloud and the setting this hung off were removed on 2026-10-16, so it waits for a call on a new home or a retirement. [Plan](../../bonsAI-workshop/planning/49-steam-frame-features.md) · [Second look § 3](../../bonsAI-workshop/planning/52-frame-features-second-look.md#3-voice-follow-ups-a-sound-a-short-listen-a-few-words) · [Long notes](roadmap-details-2.md#voice-follow-ups).
- ★★★ `[ask]` **A spoiler-chance rating for the chat's own summary** — **OPEN, planned 2026-11-19, [Plan 108c](planning/108c-spoiler-chance-for-the-chat-summary.md) ([D118](audit/maintainer-decisions-locked.md#d118--locked-2026-09-24-raised-2026-09-24--plan-68-the-chat-sums-itself-up-the-calls-from-discovery) call 14).**
  The chat now sums itself up on its own (done, see the archive entry below); rating how likely that summary swept up a spoiler is a later plan of its own.
  [Detail](archive/roadmap-completed.md#the-chat-sums-itself-up-instead-of-being-cleared-closed-2026-09-26).
- ★★★ `[ollama]` **How fast is this model on this Deck** — **OPEN, planned 2026-09-06, six calls open ([D75](audit/maintainer-decisions-locked.md#d75--open-raised-2026-09-06--the-model-speed-readout-six-calls-before-anything-is-built)).**
  Next to each installed model: how fast it answered on this Deck last time, and a button to time it now with one fixed question. A last-ten record per model, a badge in the picker, a plain line under Show details; nothing is reordered. [Plan](../../bonsAI-workshop/planning/43-model-speed-readout.md).
- ★★★ `[ollama]` **Per-mode latency timeouts** — **OPEN, weighed and deliberately not built 2026-09-05.** Separate warning and
  give-up values per Ask mode. Dropped on purpose: the two values already run through sixteen files each and going per mode
  triples them, and it changes when a warning shows rather than what the plugin can do.
- ★★★ `[ollama]` `[ui]` **The memory bar shows what is using the memory** — **OPEN, filed 2026-11-24 by the maintainer; nothing built.**
  The bar would mark what is bonsAI's AI, what is the game, what is Steam and the Deck, and what is free, so you see exactly what takes the memory and can decide to give more to bonsAI. Sketched on board 7, tab 2. The bar itself was built in [plan 108b](planning/108b-keep-alive-and-smart-unload.md). Limits: bonsAI cannot take memory from a running game (so "more" means closing it or a smaller model, see Auto mode); reading a game's memory use is a new read of the Deck's process list, so the security reviewer reads it first.
  [Full note](roadmap-details.md#the-memory-bar-shows-what-is-using-the-memory)
- ★★★ `[ollama]` **What bonsAI costs a running game** — **OPEN, asked for and measured 2026-09-20.**
  Writing an answer takes about a third of the frame rate in God of War, and the answer itself slows to about a third of its speed. Memory is the other half: an idle AI beside a light game left 1,476 MB free on 2026-11-23, and starting a game now lets the AI go. The real questions: what to reserve, and whether to say plainly what a question costs. Pairs with keep-alive. [Long notes](roadmap-details-2.md#what-bonsai-costs-a-running-game).
- ★★★ `[platform]` **bonsAI's own icon in the Quick Access Menu** — **OPEN, re-planned 2026-09-23, was ★★★★★★.**
  The free plugin Quick Tab already pins any Decky plugin as its own menu icon, so the wait on Decky's team is over. Left: a Deck test, then small fixes.
  Read from the code, not yet seen: in its own tab the reply-ready notice pops up while you look at the answer, and tapping it opens Decky instead. [Plan 66](planning/66-quick-tab-own-menu-icon.md).
- ★★★ `[reply]` **The Spy opens as somebody else** — **OPEN, split off 2026-09-15 ([D105](audit/maintainer-decisions-locked.md#d105--locked-2026-09-15--the-fourth-feature-session-two-features-drawn-instead-of-built-the-spys-reveal-the-lighter-clear-and-the-wipe)).**
  On a random chance his first message introduces him as a different character from the list and he keeps it up. A character has no first message today, so this needs a greeting feature first.
  Decide before building: how often, whether the picker still shows Spy, and how the reveal reads.
- ★★★ `[ui]` **Search density** — **OPEN.** Tighter, more scannable results with highlighted match tokens.
  [Detail](roadmap-details.md#focus--deck-ui-items-with-short-entries-as-filed).
- ★★★ `[ui]` **SteamOS Share path** — **OPEN, being built as plan 108f round 4 (go 2026-11-29), [Plan 108f](planning/108f-steamos-share-path.md).** A faster way from Steam's Share and capture screens into attaching a screenshot, where Steam's own tools allow it. The offer "Attach the screenshot you just took" is built in the suggestion chips' place (the maintainer's pick, card C on board 7); a screenshot counts as just taken for two minutes. Step 0, the test on the Deck, is still owed. Rows in [testing-plan-108f.md](testing-plan-108f.md).
- ★★ `[ui]` **A notice after a Steam screenshot: "Ask bonsAI about this screenshot"** — **OPEN, an idea, filed 2026-11-29 from plan 108f's call f4; nothing built.**
  The maintainer liked the drawing of it. By [plan 108f](planning/108f-steamos-share-path.md) section 8 it becomes a small plan of its own, and it waits on step 0 showing that Steam's "screenshot written" signal arrives on the Deck (row P108F-S0-NOTIFY). Whether its Settings switch starts off or on is asked then, with a drawing.
- ★★★ `[voice]` **Headset mode** — **OPEN, filed 2026-09-08; waits on Wake-word listening and the Frame.**
  One switch turns on the wake word, reads every new answer aloud, and asks the model to answer for the ear. Read aloud was removed on 2026-10-16, so it waits for a call on whether it stands; no headset is being bought for now. [Plan](../../bonsAI-workshop/planning/49-steam-frame-features.md) · [Long notes](roadmap-details-2.md#headset-mode).
- ★★★★ `[ask]` `[ollama]` **Auto mode: bonsAI picks the mode and the model for you** — **OPEN, filed 2026-11-24 by the maintainer; nothing built; needs a plan and drawings first.**
  A fourth choice beside Speed, Strategy and Expert for people who do not want to tinker. The low-memory warning offers "Switch to Auto"; bonsAI then goes down to a Speed model when memory is short, and up to Strategy or Expert for strategy-like questions or when the Speed model keeps getting things wrong. Known catch: the Deck has one model today, so a smaller Speed model must be downloaded first.
  The plan must bring sensible features and some outside-the-box ones (the maintainer's call for ideas), each drawn before it is asked. Drawn as an idea on board 7, tab 2. Related: Dynamic keep-alive / smart unload (Verify) and "The memory bar shows what is using the memory" below.
  [Full notes and the starting ideas](roadmap-details.md#auto-mode-bonsai-picks-the-mode-and-the-model-for-you) · [the direction set 2026-11-24](roadmap-details.md#the-direction-the-maintainer-set-2026-11-24): fourth mode or separate setting is open; models and modes come apart if it works.
- ★★★★ `[ask]` **Connection doctor** — **OPEN, planned 2026-09-05, calls locked; the look picked on the mock-up board 2026-10-11.**
  When an Ask fails, the answer says what went wrong in one plain line and offers **Fix it for me**: a sheet runs the checks, lists each step it takes with a Stop button, then asks again. It also holds **Save a report**, a read-only report of the setup written to the Desktop. **Pass condition for every Deck check:** Stop must end the run at any step and change nothing after it. [Plan](../../bonsAI-workshop/planning/39-connection-doctor.md) · [Long notes](roadmap-details-2.md#connection-doctor).
- ★★★★ `[ask]` **Session context and user stash** — **PARTIAL; the notes half is BUILT 2026-10-12 (phase 1 complete): [plan 90](../../bonsAI-workshop/planning/90-search-tab-and-your-notes.md), built under [plan 92](../../bonsAI-workshop/planning/92-feature-night-search-notes-models-tabs.md). The live half (phase 2, the session bundle) stays on the backlog.**
  Short notes in your own words that Ask reads, like "I'm on a Steel Soul run", kept from a small card under an answer or by typing "remember …"; every note lives on the Search tab. An answer that read your notes says so in one line. The live half today is the Session context strip, with a turn count and a Clear button. [Long notes](roadmap-details-2.md#session-context-and-user-stash).
- ★★★★ `[layout]` `[tabs]` **Give the reclaimed height to the transcript** — **PARTIAL, steps 2 to 7 built and checked on the Deck's own screen 2026-10-09 ([plan 84](../../bonsAI-workshop/planning/84-more-room-for-the-answer.md)).**
  On the Deck's own screen the answer now has 295 points of height instead of 204. Still owed: the touch check of the tab bar (failed by hand 2026-10-18, row **P84-TABS-02**), the chats menu's actions and a reduced-motion look on the Deck, every row on the TV, and step 9 (reading mode, its own short plan). Rows: [testing-manual.md](testing-manual.md#plan-84--more-room-for-the-answer-plan-84). [Long notes](roadmap-details-2.md#give-the-reclaimed-height-to-the-transcript).
- ★★★★ `[ollama]` **LAN custom model pull** — **OPEN, blocked on a choice among four ways to pull a model onto another computer on your network. No decision recorded.**
  The picker for typing a custom model name on the Deck itself already shipped. This is the same for a remote Ollama host. The four ways are written out in [the long notes](roadmap-details.md#ask--reply-items-with-short-entries-as-filed).
- ★★★★ `[perms]` **Web permission** — **OPEN, discovery written, nothing built.**
  An opt-in so Ask can fetch live answers about current patches and news. With it off, Ask and the local knowledge base work offline as today. The Kids lock forces it off. No decision recorded.
  [Discovery](planning/web-permission-discovery.md) · [Detail](roadmap-details.md#permissions--safety-items-as-filed).
- ★★★★ `[platform]` **Llama.cpp provider spike** — **OPEN, research only; stays closed ([D99](audit/maintainer-decisions-locked.md#d99--locked-2026-09-12--after-the-frame-bench-two-not-yet-reading-aloud-goes-with-a-three-way-setting-and-a-clear-button-in-the-session-context-strip) call 1).**
  A go or no-go on running models through llama.cpp instead of Ollama on the Deck. Prior study: [llama-cpp-provider.md](../../bonsAI-workshop/archive/spikes/llama-cpp-provider.md) · [Detail](roadmap-details.md#platform--upstream-items-as-filed).
- ★★★★ `[platform]` **Steam Input layout parse** — **OPEN, planned 2026-11-19, [Plan 108d](planning/108d-steam-input-layout-parse.md).** Read the controller layout files so Ask knows what each button does in the running game.
  Not in scope: writing or changing controller layouts.
- ★★★★ `[QA]` `[platform]` **Finish the controller test rig** — **PRIORITY 1 (maintainer, 2026-09-24). PARTIAL: built and driving every Deck session; the rest planned 2026-11-19, [Plan 108e](planning/108e-finish-the-controller-test-rig.md).**
  Left: a second evening of the night run (the first passed 2026-11-23; row **OVERNIGHT-RUN-01** stays open), the maintainer's cold read of the morning page and the safety-stop check by hand, posting the drafted asks, the heavier night steps (each with a backup and a checked put-back), and the scheduled start after ten good nights. The ring read from a picture is parked ([shelved](roadmap-shelved.md)). [Plan 19](planning/19-controller-macro-test-rig.md) · [Program](../../bonsAI-workshop/planning/21-ai-owned-testing-program.md) · [Long notes](roadmap-details-2.md#finish-the-controller-test-rig).
- ★★★★ `[reply]` **A note pinned in space** — **OPEN, filed 2026-09-08; needs the floating panel first.**
  In a headset, park the answer on a wall or table so it stays there while you play. The pretend headset can show it fixed in the room; a real headset judges whether it reads. No headset is being bought for now ([D97](audit/maintainer-decisions-locked.md#d97--locked-2026-09-12-raised-2026-09-11--the-frame-features-four-calls-the-tips-go-the-voice-shape-and-the-anti-cheat-rule) call 3); this waits for the Frame. [Plan](../../bonsAI-workshop/planning/49-steam-frame-features.md).
- ★★★★ `[reply]` **A wrist panel** — **OPEN, filed 2026-09-08; needs the floating panel first.**
  In a headset, a small panel rides on one controller: turn your wrist, read, drop your hand and it is gone. Only testable with a real headset and tracked controllers. This waits for the Frame ([D97](audit/maintainer-decisions-locked.md#d97--locked-2026-09-12-raised-2026-09-11--the-frame-features-four-calls-the-tips-go-the-voice-shape-and-the-anti-cheat-rule) call 3). [Plan](../../bonsAI-workshop/planning/49-steam-frame-features.md).
- ★★★★ `[ui]` **SteamOS spin hint card** — **OPEN, not started.** Notice a locked-down SteamOS variant and show a card that links to the right troubleshooting.
- ★★★★★ `[ollama]` **On-Deck model benchmark** — **OPEN, cut down on 2026-09-06; the call to retire it is open.**
  The idea: rank installed models by measured speed and offer that as the try order. If timings do not hold still it shrinks to a one-time readout, which is now its own three-star entry, [plan 43](../../bonsAI-workshop/planning/43-model-speed-readout.md). Desk study of this quarter's models: [plan 41](../../bonsAI-workshop/planning/41-deck-model-survey.md). [Long notes](roadmap-details-2.md#on-deck-model-benchmark).
- ★★★★★ `[platform]` **Steam Controller copilot (Ibex gen-2)** — **OPEN, not started.** Answers worded for the new controller and its Steam Input layouts.
  [Detail](roadmap-details.md#the-five-star-and-six-star-platform-items-as-filed).
- ★★★★★ `[platform]` **The floating panel inside SteamVR** — **OPEN, filed 2026-09-08; the bench works, nothing is built.**
  bonsAI's panel floating over any VR game, drawn by a small PC program, not a Decky plugin. **Locked rule:** it goes only through SteamVR's own panel door and never touches the game, to avoid an anti-cheat ban. On the bench a sample answer appeared in the headset view; pointing at it needs a real headset. [Findings](../../bonsAI-workshop/planning/53-steamvr-bench-findings.md) · [Long notes](roadmap-details-2.md#the-floating-panel-inside-steamvr).
- ★★★★★ `[QA]` `[platform]` **Stand-in Decks on the maintainer's PC** — **PARTIAL, planned 2026-09-23: one stand-in works, the rest is not built.**
  Up to four virtual Decks so several AI sessions can test at once instead of queuing for the one Deck. One stand-in works (this PC, since 2026-10-10); a stand-in's result never counts as a Deck pass. The rest comes after the controller test rig. [Plan 67](planning/67-stand-in-decks.md) · [Long notes](roadmap-details-2.md#stand-in-decks-on-the-maintainers-pc).
- ★★★★★ `[voice]` **Wake-word listening** — **OPEN, beta; planned 2026-11-19, [Plan 108g](planning/108g-wake-word-listening.md); conditional go, tests first.**
  Opt-in, always listening on the Deck for the word "bonsAI", then it hears your question and asks quietly. [Feasibility](../../bonsAI-workshop/planning/10-wake-word-listening-feasibility.md).
- ★★★★★★ `[platform]` **Deep mod AI hints** — **OPEN; planned in [plan 101](planning/101-deep-mod-ai-hints.md) (2026-10-27), nothing built.** Spot which mod tools a game uses, so answers can be mod-aware: the full look (the manager's own lists, the load order, the loaders' logs, the game's own settings), a Mods screen on the Search tab, a mods icon on the game tag, on SteamOS and on Windows.
  [Feasibility (August study)](../../bonsAI-workshop/planning/12-deep-mod-ai-hints-feasibility.md) · [Plan 101](planning/101-deep-mod-ai-hints.md).
- ★★★★★★ `[platform]` **One decision for three items: the SteamVR panel, leaving Decky, and reopening llama.cpp** — **OPEN, filed 2026-09-08. Not yet (2026-09-12): nothing is built until the maintainer says.**
  The question: does bonsAI grow a second way to run? Today the Python side has no network door, so a PC panel would have a screen and no brain. The Python side already runs on a Windows PC; still missing: a starter program and a way for a panel to reach it. [Long notes](roadmap-details-2.md#one-decision-for-three-items-the-steamvr-panel-leaving-decky-and-reopening-llamacpp).
- ★★★★★★ `[platform]` **Remote Play diagnostics layer** — **OPEN, not started.** When you stream a game, answers weigh encoding delay and whether the fix belongs on the host or the client.
  Noted in [09-steam-frame-companion-feasibility.md](../../bonsAI-workshop/archive/09-steam-frame-companion-feasibility.md) § B8.
- ★★★★★★ `[reply]` **In-game answer surface** — **OPEN, research only.** Read an answer without leaving the game. The full overlay waits on Valve's side.
  The toast slice has shipped (the answer's first lines in the popup, passed on the Deck 2026-09-28, [archive](archive/roadmap-completed.md#the-answers-first-lines-in-the-reply-ready-toast-closed-2026-09-28)).
  The same surface in a headset is **The floating panel inside SteamVR**; see [plan 49](../../bonsAI-workshop/planning/49-steam-frame-features.md).

---

## Verify

Fixed, unit-tested and shipped, but not yet confirmed on the Deck. Owed QA row named in each entry; full evidence in
[testing.md](testing.md) / [testing-manual.md](testing-manual.md). Once a Deck run confirms one, move it in the same commit: a line into
[Done](#done-after-v060), the full entry into the matching archive file, drop it from here.

### Bugs that need verification
- ★ `[ask]` **If only the screen side reloads, the last answer's note offer can show again** — **VERIFY, fixed 2026-10-14 (plan 93).**
  If only the screen side of the plugin reloads, the last answer's offer to keep a note could come back. Fixed and proven by tests; owes row **P93-B6-NOTE-OFFER** on the Deck. [Long notes](roadmap-details-2.md#if-only-the-screen-side-reloads-the-last-answers-note-offer-can-show-again).
- ★ `[ask]` **Two double presses did the thing twice: Paste clipboard pasted twice, and "Ask anyway" armed and asked twice** — **VERIFY, fixed 2026-11-19 (cancel and slow controls round, `7f852eb6a`, `c35f98734`).**
  Now each acts once. Proven by tests only; no Deck row, because the rig cannot press fast enough to count on.
- ★ `[chat]` **Chat controls that did not react or failed silently** — **VERIFY, fixed 2026-11-19 (cancel and slow controls round).**
  A double press on + made two chats, "Sum up this chat" and Delete chat showed no sign of work, and a failure closed with no message. Now each reacts at the press and a failure says so; part passed on the Deck 2026-11-19. **Still owed:** a true double press on + (tests only) and "Sum up this chat" turning busy at the press (could not run again on 2026-11-20). [Long notes](roadmap-details-2.md#chat-controls-that-did-not-react-or-failed-silently).
- ★ `[KB]` **Remove on the knowledge library showed nothing until the answer was back** — **VERIFY, fixed 2026-11-19 (cancel and slow controls round).**
  Now "Removing the library…" shows at once and a second Remove is ignored. On the Deck 2026-11-20 the first half was unclear and the second could not run. Still owed: **CANCEL1118-LIB-REMOVE, by hand** (it removes the library). [Long notes](roadmap-details-2.md#remove-on-the-knowledge-library-showed-nothing-until-the-answer-was-back).
- ★ `[focus]` **A press that never opens its box (parental lock on) can leave a stale "return the ring here" note behind** — **VERIFY, fixed for all buttons 2026-09-29 (plan 77).**
  A press that opens no box no longer leaves a note that throws the ring back later. The box half passed on the Deck 2026-09-29. Still owed: the parental-lock half, which needs a child account with a PIN (row **P77-OLLAMA-NOBOX-NOTE** in [testing.md](testing.md)). [Long notes](roadmap-details-2.md#a-press-that-never-opens-its-box-parental-lock-on-can-leave-a-stale-return-the-ring-here-note-behind).
- ★ `[ollama]` **On Main the download bar shows "Cancel X", but X does nothing there and the D-pad cannot reach the bar** — **VERIFY, fixed 2026-11-17 (plan 106): the hint is dropped on Main.**
  Since 2026-11-20 the pad reaches the bar's Cancel on every tab and X stops nothing anywhere. On the Deck 2026-11-20 no "Cancel X" hint was drawn; the library half of the job card could not run. Still owed: row **P105-JOB-CARD-ELSEWHERE-01**. [Long notes](roadmap-details-2.md#on-main-the-download-bar-shows-cancel-x-but-x-does-nothing-there-and-the-d-pad-cannot-reach-the-bar).
- ★ `[ollama]` **The "2 jobs" chip on the download bar has no hand-over if it vanishes under the ring** — **VERIFY, fixed 2026-11-17 (plan 106).**
  When the chip goes away under the ring, the ring now moves on; the bar's Cancel also waits half a second after its job changes, so it cannot stop the wrong download. Tests only: on 2026-11-20 the Deck could not make two jobs overlap. Owes row **P105-JOB-CARD-ELSEWHERE-01** (row **P107-TWO-JOBS-CHIP-01** stays on the stand-in and tests). [Long notes](roadmap-details-2.md#the-2-jobs-chip-on-the-download-bar-has-no-hand-over-if-it-vanishes-under-the-ring).
- ★ `[ollama]` **A made-up model name can pass "open source only", two release months in the models list are not real, and the chat-placing test script can lose a chat** — **VERIFY, fixed 2026-11-17 (plan 106).**
  A typed name with a part before the slash no longer counts as open source, two models show their right release months, and the test script that places a chat no longer drops one. **Tests only; no Deck row filed.** [Long notes](roadmap-details-2.md#a-made-up-model-name-can-pass-open-source-only-two-release-months-in-the-models-list-are-not-real-and-the-chat-placing-test-script-can-lose-a-chat).
- ★ `[ui]` **Clear all data looked frozen while it wiped (the box stayed up for minutes with nothing changing)** — **VERIFY, fixed 2026-11-19 (cancel and slow controls round).**
  Now the button reads "Clearing…"; on the Deck 2026-11-20 it showed and the first-time popup opened after the wipe. **Still owed: that it shows from the press**, row **CANCEL1118-CLEAR-ALL**, by hand. [Long notes](roadmap-details-2.md#clear-all-data-looked-frozen-while-it-wiped-the-box-stayed-up-for-minutes-with-nothing-changing).
- ★ `[ui]` **Maintainer's ask: sweep every tab for buttons that are lopsided, pressed against an edge or too small for their words** — **VERIFY, fixed 2026-10-18 (plan 96).**
  The buttons found pressed against an edge or too small for their words were fixed. Owes the look check **QA-LOOK-01** on the new build, on every tab and both screens. [Long notes](roadmap-details-2.md#maintainers-ask-sweep-every-tab-for-buttons-that-are-lopsided-pressed-against-an-edge-or-too-small-for-their-words).
- ★ `[ui]` **The notes list's switch and Remove, and Keep on a note card, changed only after the Deck answered** — **VERIFY, fixed 2026-11-19 (cancel and slow controls round).**
  Now the switch flips at the press, Remove dims the row at once, and Keep reads "Saving…". Remove passed on the Deck 2026-11-20; Keep and the switch were unclear and are still owed (row **CANCEL1118-NOTES**; Remove and Keep by hand, since they are the maintainer's notes). [Long notes](roadmap-details-2.md#the-notes-lists-switch-and-remove-and-keep-on-a-note-card-changed-only-after-the-deck-answered).
- ★ `[ask]` **"Ask anyway" shows no sign it was pressed until the question starts** — **VERIFY, fixed 2026-11-19 (plan 107).**
  Now the button reads "Asking…" from the press and ignores a second press. Passed in part on the Deck 2026-11-20, on the outside screen. **Still owed:** the Deck's own screen, row **P107-A1-ASKING-01** in [the plan 107 test list](testing-plan-107.md). [Long notes](roadmap-details-2.md#ask-anyway-shows-no-sign-it-was-pressed-until-the-question-starts).
- ★ `[ask]` **Stop in the middle of an answer closes the reply from another thread, which could wait on a stalled stream** — **VERIFY, fixed 2026-11-19 (plan 107).**
  Not seen in use. With a server that goes quiet, Stop now returns at once instead of after several seconds. The stalled case is proven by tests only; on the Deck a normal Stop was measured ending at once, not as a strict pass. Owes row **P107-A3-STOP-STALL-01** in [the plan 107 test list](testing-plan-107.md). [Long notes](roadmap-details-2.md#stop-in-the-middle-of-an-answer-closes-the-reply-from-another-thread-which-could-wait-on-a-stalled-stream).
- ★ `[chat]` **Picking a chat from the "new chat" spot, when that chat cannot be read, returns to the chat underneath, not to the new-chat spot** — **VERIFY, fixed 2026-11-19 (plan 107).**
  Now the header stays on "New chat" and the message reads "You are still on a new chat." The message, the header and the ring passed on the Deck 2026-11-20. Still owed: the route with LT, row **P107-A4-CHAT-UNREADABLE-01** in [the plan 107 test list](testing-plan-107.md). [Long notes](roadmap-details-2.md#picking-a-chat-from-the-new-chat-spot-when-that-chat-cannot-be-read-returns-to-the-chat-underneath-not-to-the-new-chat-spot).
- ★ `[KB]` `[voice]` **A Cancel pressed while a download is still connecting to its site waits for the connection (up to two minutes on a dead network)** — **VERIFY, fixed 2026-11-19 (plan 107).**
  Cancel while connecting now ends within a second, for the knowledge library and the speech model's second-choice download. Partly proven by tests only; on 2026-11-20 the Deck could not run it (the library installs in about 1.5 s). Two optional follow-ups are in Bugs. Owes row **P107-D1-CANCEL-CONNECT-01** in [the plan 107 test list](testing-plan-107.md). [Long notes](roadmap-details-2.md#a-cancel-pressed-while-a-download-is-still-connecting-to-its-site-waits-for-the-connection-up-to-two-minutes-on-a-dead-network).
- ★ `[KB]` **After Remove on the library succeeds, the "Removing…" line goes a moment before the Update and Remove buttons do** — **VERIFY, fixed 2026-11-19 (plan 107).**
  Now the buttons change in the same update as the line, and the done-line reads "Library ready.". The removal half passed on the Deck 2026-11-20. Still owed: the same-frame half, row **P107-D2-LIBRARY-REMOVE-01** in [the plan 107 test list](testing-plan-107.md). [Long notes](roadmap-details-2.md#after-remove-on-the-library-succeeds-the-removing-line-goes-a-moment-before-the-update-and-remove-buttons-do).
- ★ `[chat]` **The "summed itself up before this answer" row sits under its answer** — **VERIFY, fixed 2026-11-20 (plan 107).**
  The row now sits right above the answer it speaks of, and the D-pad stops on it going Down and Up. Unit-tested only: on 2026-11-20 the Deck could not run it, because it needs a real long chat (the maintainer's). Owes row **P107-T1-SUMMARY-ROW-01** in [the plan 107 test list](testing-plan-107.md). [Long notes](roadmap-details-2.md#the-summed-itself-up-before-this-answer-row-sits-under-its-answer).
- ★ `[ui]` **The download card's one line of site names is cut off with "…"** — **VERIFY, fixed 2026-11-20 (plan 107).**
  The line above the site names now reads "Keep the Deck awake and online until done.", short enough to fit, and the site names were seen whole on the Deck. The new words were read on the Deck, but the clipping and the card's height were not measured. Owes row **P107-C1-CARD-LINE-01** in [the plan 107 test list](testing-plan-107.md). [Long notes](roadmap-details-2.md#the-download-cards-one-line-of-site-names-is-cut-off-with-).
- ★ `[ollama]` **On Main, the download bar's Cancel can only be reached by touch** — **VERIFY, fixed 2026-11-20 (plan 107).**
  Down from any button under the question box now lands on the bar's Cancel, and Up goes back. The route from the question box passed on the Deck 2026-11-20. Still owed: Down from Clear, the mic and the mode button, and A on Cancel; row **P107-M3-BAR-CANCEL-01** in [the plan 107 test list](testing-plan-107.md). [Long notes](roadmap-details-2.md#on-main-the-download-bars-cancel-can-only-be-reached-by-touch).
- ★ `[ollama]` **The model licence rule now counts community copies as "unknown" under "Open source only"** — **VERIFY, built 2026-11-20 (plan 107).**
  A model name with a slash can now be typed from a few named sites; such a model is tagged "Community copy", asks first, and is never used at "Open source only". **For the maintainer, not changed:** a copy counts as a known family when its name only starts like one. Unit-tested only. Owes row **P107-M1-COMMUNITY-COPY-01** in [the plan 107 test list](testing-plan-107.md), by a person's hand (the rig cannot type into the name box). [Long notes](roadmap-details-2.md#the-model-licence-rule-now-counts-community-copies-as-unknown-under-open-source-only).
- ★ `[chat]` **After +, a chat that cannot be opened says "You are back in the chat you were in.", not "You are still on a new chat."** — **VERIFY, fixed 2026-11-20 (plan 107).**
  A chat made with + now says "You are still on a new chat." too; the + route passed on the Deck 2026-11-20. Still owed: the route with LT from a new-chat spot, row **P107-A4-CHAT-UNREADABLE-01**. [Long notes](roadmap-details-2.md#after--a-chat-that-cannot-be-opened-says-you-are-back-in-the-chat-you-were-in-not-you-are-still-on-a-new-chat).
- ★ `[voice]` `[ollama]` **Reinstall on a ready voice engine still shows the download notice, and "✓ Library updated." can read wrong after a reload** — **VERIFY, fixed 2026-11-20 (plan 107).**
  Reinstall now asks first, really removes the engine and its speech model, then installs again; a Cancel at any moment leaves something Install can finish. Both halves passed on the Deck 2026-11-20. Still owed: the size line, row **P107-R1-REINSTALL-01**. **For the maintainer:** a cancelled Reinstall leaves no engine and no speech model until Install is pressed. [Long notes](roadmap-details-2.md#reinstall-on-a-ready-voice-engine-still-shows-the-download-notice-and--library-updated-can-read-wrong-after-a-reload).
- ★ `[ollama]` `[ui]` **AI model downloads are handed on to a storage site (`*.r2.cloudflarestorage.com`) that no download box names** — **VERIFY, fixed in code 2026-11-20 (plan 107).**
  Every model download box now names `cloudflarestorage.com`. The Deck saw it in two of them on 2026-11-20; the others are still owed, row **P107-N1-SHORT-BOX-01** in [the plan 107 test list](testing-plan-107.md). [Long notes](roadmap-details-2.md#ai-model-downloads-are-handed-on-to-a-storage-site-r2cloudflarestoragecom-that-no-download-box-names).
- ★ `[ollama]` `[ui]` **The first-time setup card's small print left out `githubusercontent.com`** — **VERIFY, fixed 2026-11-20 (plan 107).**
  The card now takes its list of sites from the first-time popup, so the two name the same sites. Unit-tested only. Owes row **P107-O3-SETUP-CARD-SITES-01** in [the plan 107 test list](testing-plan-107.md) (needs another first-time setup). [Long notes](roadmap-details-2.md#the-first-time-setup-cards-small-print-left-out-githubusercontentcom).
- ★ `[focus]` `[ollama]` **On Search, Permissions and About, the D-pad could not reach the download bar's Cancel** — **VERIFY, fixed 2026-11-20 (plan 107).**
  Down from each tab's last control lands on the bar's Cancel; Up or B goes back. All three tabs passed on the Deck 2026-11-20. Still not measured: a few other shapes and places, row **P107-X2-CANCEL-ROUTES-01**. **Unproven, for the maintainer:** Permissions under parental controls. [Long notes](roadmap-details-2.md#on-search-permissions-and-about-the-d-pad-could-not-reach-the-download-bars-cancel).
- ★ `[voice]` `[ollama]` **Security leftovers from plan 106's reading of the download and voice-build code** — **VERIFY: all nine fixed since 2026-11-20 (plan 106).**
  The last one, X stopping a long voice build without asking, ended when X stopped stopping anything. The other eight were fixed by three lanes of plan 107, each with its own Verify entry. [Long notes](roadmap-details-2.md#security-leftovers-from-plan-106s-reading-of-the-download-and-voice-build-code).
- ★★ `[KB]` **Cancel on the knowledge library download waited on the network (up to two minutes when stalled, and for the whole "Looking up the newest library" step)** — **VERIFY, fixed 2026-11-19 (cancel and slow controls round).**
  Now the lookup is dropped at once and a stalled read is woken. Still open: the wait while a connection is still being opened (see Bugs). On 2026-11-20 the Deck could not run it (the library downloads too fast). Owes **CANCEL1118-LIB-CANCEL, by hand**. [Long notes](roadmap-details-2.md#cancel-on-the-knowledge-library-download-waited-on-the-network-up-to-two-minutes-when-stalled-and-for-the-whole-looking-up-the-newest-library-step).
- ★★ `[focus]` `[chat]` **Show details: on some chats the D-pad cannot reach the "This answer / Session" tab strip, so "Sum up this chat" cannot be pressed** — **VERIFY, fixed 2026-11-10 (plan 103); PASSED on the Deck 2026-11-10 with the page in focus; the out-of-focus half rests on tests.**
  The strip and the chip grid now have their own D-pad stops. On the Deck the strip was always reachable, so the old sighting did not happen again. [Long notes](roadmap-details-2.md#show-details-on-some-chats-the-d-pad-cannot-reach-the-this-answer--session-tab-strip-so-sum-up-this-chat-cannot-be-pressed).
- ★★ `[ollama]` **Cancel on a model download was only heard when Ollama printed a line, and three short setup steps did not hear it at all** — **VERIFY, fixed 2026-11-19 (cancel and slow controls round).**
  Now a watcher ends a download whether or not it prints, and waking Ollama and the keys warm-up hear a Cancel; two slow steps are left uninterrupted on purpose. A Cancel part way and an early Cancel both passed on the Deck. Still owed, by hand: a Cancel during the setup steps before the download (row **CANCEL1118-PULL-EARLY**). [Long notes](roadmap-details-2.md#cancel-on-a-model-download-was-only-heard-when-ollama-printed-a-line-and-three-short-setup-steps-did-not-hear-it-at-all).
- ★★ `[ollama]` **The first popup says the download is about 4.6 GB; the real total is about 6.1 GB (about 6.9 GB with the speech models and the voice engine)** — **VERIFY, fixed 2026-11-17 (plan 105).**
  The popup now gives the real totals. The whole first-time setup passed on the Deck 2026-11-20; row **P105-FIRST-RUN-STEPS-01** keeps a few other parts owed. [Long notes](roadmap-details-2.md#the-first-popup-says-the-download-is-about-46-gb-the-real-total-is-about-61-gb-about-69-gb-with-the-speech-models-and-the-voice-engine).
- ★★ `[ollama]` `[ui]` **In Browse models, "Type a model name by hand": the D-pad cannot reach the text field** — **VERIFY, fixed 2026-11-19 (plan 107).**
  Now Left from the close X steps to Pull and then to the field; the walk passed on the Deck 2026-11-20. Up or Down out of the field and back still fails (in Bugs) and the typed-name halves could not run, so row **P107-P1-TYPED-NAME-01** stays open. [Long notes](roadmap-details-2.md#in-browse-models-type-a-model-name-by-hand-the-d-pad-cannot-reach-the-text-field).
- ★★ `[ui]` **After you stop an answer, leave that chat and come back, Down from the answer loops and never reaches the question box** — **VERIFY, fixed 2026-11-20 (plan 107).**
  Down from a stopped answer now goes on to the chips and the question box, never back up to Retry; three small gaps are in Bugs. Row **P107-FL-STOPPED-DOWN-01** in [the plan 107 test list](testing-plan-107.md): passed on the Deck 2026-11-20 by the session's reading, with the driver's "unclear" note kept. [Long notes](roadmap-details-2.md#after-you-stop-an-answer-leave-that-chat-and-come-back-down-from-the-answer-loops-and-never-reaches-the-question-box).
- ★★ `[ollama]` **A Cancel that fails leaves the card on "Stopping" for good, and turning Internet downloads off does not stop a download already running** — **VERIFY, fixed 2026-11-17 (plan 106).**
  Turning downloads off part way ended the run in about 3 s on the Deck 2026-11-17 (row **P106-OLLAMA-CANCEL-01**); the failed-Cancel half is tests only. [Long notes](roadmap-details-2.md#a-cancel-that-fails-leaves-the-card-on-stopping-for-good-and-turning-internet-downloads-off-does-not-stop-a-download-already-running).
- ★★ `[ui]` `[first-run]` **On a fresh install, the starter-models box is taller than the Deck's screen: its title and the line saying where Ollama downloads from are hidden** — **VERIFY, fixed 2026-11-09 (plan 103), shortened 2026-11-20 (plan 107).**
  With downloads off the box fit on the Deck 2026-11-20 with nothing to scroll, though its body is 102 words against 95 expected (a point for the maintainer). **Still owed:** the downloads-on form and the ring's return after Cancel; rows **P103-STARTER-BOX-01** and **P107-N1-SHORT-BOX-01**. [Long notes](roadmap-details-2.md#on-a-fresh-install-the-starter-models-box-is-taller-than-the-decks-screen-its-title-and-the-line-saying-where-ollama-downloads-from-are-hidden).
- ★★ `[voice]` **The voice engine's build fetches its compiler without a check, and the download sites named are not complete** — **VERIFY, fixed 2026-11-17 (plan 106).**
  The build now refuses unsigned package sources and checks what it made before the first run, and the cards name the two Ubuntu sites. A real install and its Cancel passed on the Deck 2026-11-17, and the starter set with the voice engine passed from a wipe on 2026-11-20. Owed: row **P105-JOB-CARD-ELSEWHERE-01**. [Long notes](roadmap-details-2.md#the-voice-engines-build-fetches-its-compiler-without-a-check-and-the-download-sites-named-are-not-complete).
- ★★★ `[ask]` `[ollama]` **A question asked while a heavy game runs can use all the Deck's memory and freeze it** — **VERIFY, a warning now stands in front of a load into too little memory (plan 104); this is not proof the freeze is fixed.**
  With God of War running on 2026-11-20, the warning showed and the ring part passed; asking anyway waited three minutes and ended with "Ollama did not finish" (no answer, no freeze). **Open call for the maintainer:** is a three-minute wait ending in a failure acceptable; it needs a drawing first. **Still owed:** the Deck's own screen half. [Long notes](roadmap-details-2.md#a-question-asked-while-a-heavy-game-runs-can-use-all-the-decks-memory-and-freeze-it).
- ★★★ `[tabs]` **A faded ghost of the tab bar is left drawn over the chip row after touching the screen** — **VERIFY as a guard only, built 2026-10-22 (plan 97).**
  Not a root fix: a watcher hides Steam's own tab row if it ever shows, and writes one log line when it does. The cause is not known. **Still owed: the maintainer's touch check** (row **TAB-BAR-GHOST-01** in [testing-manual.md](testing-manual.md), now a one-minute check). [Long notes](roadmap-details-2.md#a-faded-ghost-of-the-tab-bar-is-left-drawn-over-the-chip-row-after-touching-the-screen).

### Features that need verification

- ★ `[ask]` `[ui]` **"Ask anyway" sits inside the warning's own bubble** — **VERIFY, built 2026-11-20 (plan 107).**
  "Ask anyway" and "Open the Ollama tab" sit at the foot of the warning's bubble, and "Asking…" shows from the press. Passed in part on the Deck 2026-11-20. **Owed:** the Deck's own screen, the maintainer's eye on the picture and four smaller checks; row **P107-L1-ASK-ANYWAY-LOOK-01** in [the plan 107 test list](testing-plan-107.md). **To file:** Left from Copy on a warning goes to the words, not back to the button. [Long notes](roadmap-details-2.md#ask-anyway-sits-inside-the-warnings-own-bubble).
- ★★ `[chat]` **At ten chats with no chat open, Ask shows the "pick a chat to delete" list first** — **VERIFY, built 2026-11-17 (plan 105).**
  With ten chats saved and none open, Ask now opens the delete list; on Cancel or B the question stays in the box (the maintainer's pick of 2026-11-19; the call is closed). Owed on the Deck: row **P105-TEN-CHATS-ASK-01**, which could not run on 2026-11-20 (the ten-chat state needs a plugin reload). [Long notes](roadmap-details-2.md#at-ten-chats-with-no-chat-open-ask-shows-the-pick-a-chat-to-delete-list-first).
- ★★ `[reply]` **An ending question's whole answer sits inside one spoiler cover** — **VERIFY, built 2026-11-17 (plan 106); passed on the Deck in part.**
  The cover and its opening passed. **Still owed:** the "Spoiler hidden until complete" chip was not seen, and the follow-up choice drawn outside the cover is a call for the maintainer (in Bugs). Row **P106-ENDING-COVER-01**. [Long notes](roadmap-details-2.md#an-ending-questions-whole-answer-sits-inside-one-spoiler-cover).
- ★★ `[chips]` **Make the preset chips look more like chips** — **VERIFY, shipped 2026-09-17 under plan 60.**
  Chips look raised, sit closer together, and the chip the controller is on shows a soft blue fill (the maintainer's pick, 2026-10-02). Rows 02 to 09 passed on the Deck by 2026-10-02. [Plan](../../bonsAI-workshop/archive/60-chip-button-restyle.md) · [Long notes](roadmap-details-2.md#make-the-preset-chips-look-more-like-chips).
- ★★ `[reply]` **A long answer is cut into sections while it writes, so nothing changes when it finishes (its newest line also follows into view while it writes)** — **VERIFY, the follow built 2026-11-17 (plan 105); the cutting passed on the Deck 2026-10-14.**
  The newest line now follows into view while a long answer writes, even with the ring on the answer. Case A passed on the Deck 2026-11-17 (row **P105-ANSWER-FOLLOW-01**); case B stays put by design. A related Bugs entry covers the page stopping 147 px short at the end. [Plan 69](../../bonsAI-workshop/planning/69-streamed-answers-scramble.md) · [Long notes](roadmap-details-2.md#a-long-answer-is-cut-into-sections-while-it-writes-so-nothing-changes-when-it-finishes-its-newest-line-also-follows-into-view-while-it-writes).
- ★★ `[reply]` **The streamed answer's own redraws were costing most of the panel's frame rate** — **VERIFY, fixed 2026-09-25.**
  With no game running the panel now draws 56–58 frames a second while an answer streams (44–50 with the scramble on), against about 19–24 before; the maintainer's floor was 45. Owed: the maintainer's eye on the look, and a run in a real fight. Rows **SCR-09**, **SCR-10** in [testing.md](testing.md). [Long notes](roadmap-details-2.md#the-streamed-answers-own-redraws-were-costing-most-of-the-panels-frame-rate).
- ★★ `[ollama]` **A on Update opens a box first: "Update Ollama?"** — **VERIFY, built 2026-11-20 (plan 107).**
  The box names the size and the sites and starts with the ring on Cancel. Row **P107-X1-UPDATE-ASK-X-01** (first half) in [the plan 107 test list](testing-plan-107.md): the first half passed on the Deck 2026-11-20. [Long notes](roadmap-details-2.md#a-on-update-opens-a-box-first-update-ollama).
- ★★ `[ollama]` `[focus]` **X on a long job's controls stopped the job without asking: now X stops nothing, and only A on a Cancel stops a job** — **VERIFY, built 2026-11-20 (plan 107).**
  The small X sign beside Cancel is gone everywhere. On the Deck 2026-11-20 X stopped nothing on Permissions and A on Cancel stopped a download; other places were not tried. Owes rows **P107-X1-UPDATE-ASK-X-01** (second half) and **P107-X2-CANCEL-ROUTES-01** in [the plan 107 test list](testing-plan-107.md). [Long notes](roadmap-details-2.md#x-on-a-long-jobs-controls-stopped-the-job-without-asking-now-x-stops-nothing-and-only-a-on-a-cancel-stops-a-job).
- ★★ `[ui]` `[ollama]` **The Ollama tab's first section is "AI & models" and holds the one AI models button** — **VERIFY, built 2026-11-20 (plan 107).**
  The tab has four sections; the first holds the AI models button whether the AI runs on this Deck or on a PC. This also ended the old bug where "AI models" took two presses. The AI-on-this-Deck state passed on the Deck 2026-11-20; the PC state and the picture are owed, row **P107-M2-AI-MODELS-01** in [the plan 107 test list](testing-plan-107.md). [Long notes](roadmap-details-2.md#the-ollama-tabs-first-section-is-ai--models-and-holds-the-one-ai-models-button).
- ★★ `[ui]` **The box before the first downloads is short: 59 to 95 words, nothing to scroll** — **VERIFY, built 2026-11-20 (plan 107).**
  The same words in a third of the length, in its four forms. Seen in part on the Deck (the downloads-off form fits; its body is 102 words); the downloads-on form is still owed (see the starter-box entry above). Owes row **P107-N1-SHORT-BOX-01** in [the plan 107 test list](testing-plan-107.md). [Long notes](roadmap-details-2.md#the-box-before-the-first-downloads-is-short-59-to-95-words-nothing-to-scroll).
- ★★★ `[focus]` `[tabs]` **Developer option: sections open and close by themselves as the D-pad walks through them** — **VERIFY, built 2026-11-17 (plans 105 and 106); the landings passed on the Deck, the tab-end case is still owed.**
  A switch on the Developer tab, "Open sections as you walk", off by default: walking Down or Up opens the next section and closes the one left behind. Five landings passed on the Deck 2026-11-17 (row **P105-SECTIONS-AUTO-01**); a section opening above the ring was not produced, so it is on the maintainer's yes-or-no list. [Long notes](roadmap-details-2.md#developer-option-sections-open-and-close-by-themselves-as-the-d-pad-walks-through-them).
- ★★★ `[focus]` **Smoother D-pad scrolling: the page slides to its new place instead of jumping** — **VERIFY, built 2026-11-27 ([Plan 108a](planning/108a-smoother-dpad-scrolling.md)); every Deck row passed the same day.**
  Reported 2026-10-13. On the six plain tabs a D-pad page turn is now drawn as a short hop and then a 180 ms slide (the maintainer's pick B, call a2); the page ends in the same place at the same press. It is held while a game runs and with Reduce Motion on. Passed on the Deck: rows **P108A-GLIDE-01** to **-05** ([testing-plan-108a.md](testing-plan-108a.md)). **Still owed: the maintainer's two hand checks, P108A-EYE-01 and P108A-REDUCED-01** ([testing-manual.md](testing-manual.md)); the look check's outside-screen half could not run. [Round report](planning/108a-smoother-dpad-scrolling.md#10-round-report-2026-11-27-what-was-built-what-the-deck-showed-and-how-it-was-done).
- ★★★ `[ollama]` **Dynamic keep-alive / smart unload** — **VERIFY, built 2026-11-23 ([Plan 108b](planning/108b-keep-alive-and-smart-unload.md), round 1).**
  Starting a game now frees the AI's memory, "Ask anyway" lets the AI go when its answer ends, and a memory bar on the Ollama tab shows and frees the AI's memory. Holding the AI longer beside a game was a no-go, so the one-minute rule stays. Five rows passed on the Deck 2026-11-23. **Still owed:** P108B-HAND-01, the maintainer's evening feel. [Rows](testing-plan-108b.md) · [Long notes](roadmap-details-2.md#dynamic-keep-alive--smart-unload).
- ★★★ `[ollama]` **First-time setup: bring back the starter set and make it simpler** — **VERIFY, built 2026-11-17 (plan 105).**
  The starter set comes first, as one checklist with tick boxes. The whole first-time setup passed on the Deck 2026-11-20 (row **P105-FIRST-RUN-STEPS-01**). **Still owed:** a run with something unticked and the offer it should show later, the second language, and a press count to beat. [Long notes](roadmap-details-2.md#first-time-setup-bring-back-the-starter-set-and-make-it-simpler).
- ★★★ `[ollama]` `[ui]` **The Ollama tab looks dated: fold Cancel into the buttons and modernise the look** — **VERIFY, built 2026-11-17 (plan 105); the second half built in plan 106.**
  Update and Install now turn into one job card with its own Cancel, Test connection is one live status line, and a download bar shows at the panel's foot while the card is out of sight. [Long notes](roadmap-details-2.md#the-ollama-tab-looks-dated-fold-cancel-into-the-buttons-and-modernise-the-look).
- ★★★ `[perms]` **Kids master lock** — **VERIFY.** Shipped 2026-08-09.
  When Steam says parental controls are locked, bonsAI turns the high-impact permissions off and greys their switches. With no lock set it passed on the Deck 2026-09-17 (**KIDS-REGRESS-01**). Still owed, needs a child account: **KIDS-LOCK-01**, **KIDS-FOCUS-01**, **KIDS-LOCK-02** and the live Steam check (the maintainer skipped them on 2026-10-18 for that reason). [Long notes](roadmap-details-2.md#kids-master-lock).
- ★★★★ `[chat]` `[tabs]` **Search in bonsAI: a Search tab that also holds your notes** — **BUILT 2026-10-12, passed on the Deck except the checks listed as owed: [plan 90](../../bonsAI-workshop/planning/90-search-tab-and-your-notes.md), built under [plan 92](../../bonsAI-workshop/planning/92-feature-night-search-notes-models-tabs.md).**
  A Search tab left of Main finds words in your chats, the settings bonsAI can open, your notes and the game notes, with word buttons so the D-pad needs no typing. Before a word is picked it lists every note you have kept, with on and off switches. What plan 92 built and which checks passed are linked from the long notes. [Long notes](roadmap-details-2.md#search-in-bonsai-a-search-tab-that-also-holds-your-notes).

---

## Knowledge base and RAG

Moved to its own file: [roadmap-kb.md](roadmap-kb.md) — bugs, owed checks, next steps and the calls waiting on the
maintainer. Long notes: [roadmap-kb-details.md](roadmap-kb-details.md).

---

## Shelved

Parked work and watched sightings: [roadmap-shelved.md](roadmap-shelved.md).

---

<a id="done-after-v060"></a>

## Done after v0.6.0

Everything closed since v0.6.0 shipped (2026-10-24), one line each, newest first. When this section grows past the
size limit, its older blocks move to an archive file the way the v0.6.0 ones did.

**Nothing else is listed here just now.** Every older Closed block is in the archive, copied line for line; where each block went is written [there](archive/roadmap-done-v0.5.0.md#moved-from-roadmapmd-2026-11-24-plan-108-bookkeeping-size-trim-the-done-after-v060-paragraph). The next close is added above this line, newest first.

## Done for v0.6.0

Shipped as v0.6.0 on 2026-10-24; this section is now the record of that release. Everything closed since v0.5.0 (2026-07-15), one line each. Full record: [archive/roadmap-done-v0.5.0.md](archive/roadmap-done-v0.5.0.md).

How its Closed blocks were moved to that archive, sweep by sweep, is recorded [there](archive/roadmap-done-v0.5.0.md#moved-from-roadmapmd-2026-11-19-plan-108-bookkeeping-second-part).
