# Knowledge base

For people who build or change the library or the search that reads it. The setup a player follows is
[troubleshooting.md](troubleshooting.md), "Knowledge base". The test rows are in [testing.md](testing.md). What is
planned, open or owed is in [roadmap-kb.md](roadmap-kb.md). How the guide used to read, phase by phase, is in the
workshop: `workshop:archive/knowledge-base-history-2026-12.md`.

If this guide and the code disagree, the code is right. Every number below names the constant and its file.

<!-- toc: written by scripts/docs_toc.py; do not hand-edit -->
**Contents**

- [What the library holds](#what-the-library-holds)
- [How a question finds its notes](#how-a-question-finds-its-notes)
  - [Honest lines when the notes do not cover the question](#honest-lines-when-the-notes-do-not-cover-the-question)
  - [The switches in code](#the-switches-in-code)
- [What the screen and the Ask path read from the library](#what-the-screen-and-the-ask-path-read-from-the-library)
- [How notes are written](#how-notes-are-written)
  - [Trust tiers](#trust-tiers)
  - [Note kinds (`section_type`)](#note-kinds-section_type)
  - [Licences and sources](#licences-and-sources)
- [Source attribution](#source-attribution)
- [Building, checking and publishing](#building-checking-and-publishing)
- [Download and install on the Deck](#download-and-install-on-the-deck)
- [How answers are measured](#how-answers-are-measured)
  - [Comparing search models fairly (2026-12-06)](#comparing-search-models-fairly-2026-12-06)
- [Time budget for a game question (2026-09-07)](#time-budget-for-a-game-question-2026-09-07)
- [What is known to be weak](#what-is-known-to-be-weak)
- [Related docs](#related-docs)
<!-- /toc -->

## What the library holds

The library is a download the player can choose. It is one SQLite file, `corpus.db`, built on the maintainer's PC
and never committed to git. It holds game notes and troubleshooting tips. The plugin zip carries none of it.

| Table | What it holds |
|---|---|
| `games`, `aliases` | Each game's title, its Steam id or its own id for a game Steam never numbered, its genres, and other names for it ("soh" for the Ship of Harkinian build of Ocarina of Time). |
| `sections` (+ `sections_fts`, `section_vectors`) | The notes. One row per note: its kind, name, text, source page, licence, wiki revision and capture date. |
| `compat_patterns` (+ `compat_patterns_fts`, `compat_pattern_vectors`) | The troubleshooting tips. One row per tip: topic, platforms, text, source, and an optional game key for a tip that belongs to one game. |
| `genre_patterns` | One general card for a genre. Used only as a last resort (step 11 of "How a question finds its notes"). |
| `glossary_terms` | The underlined words in an answer. See "What the screen and the Ask path read from the library". |
| `load_order_sources`, `load_order_rules` | LOOT's published load-order rules for Fallout 4 and Skyrim Special Edition. Present only when the build had rules to write. |

Tables that a library built earlier lacks (the glossary, load order, the tip's game key) are read as "none". The plugin
never rewrites an installed library. `CORPUS_SCHEMA_VERSION` is 4 in `knowledge_base_schema.py`. The glossary and
load-order tables were added without changing it.

**How much it holds** (the source counted on 2026-12-31, the published library on 2026-12-19):

- **The source folder `data/kb/`:** 48 games with notes, 1,177 notes, 148 aliases, 185 tips in 28 topics, 351 glossary
  words. A game holds between 11 and 64 notes. Notes by kind: item 360, enemy 292, mechanic 236, boss 152, area 50,
  starting_out 38, versus 29, quest 11, callout 6, and one each of dungeon, survival and realism.
- **The published library** (public since 2026-12-26, with 0.7.0): version `2026.12.25`, 38 games, 932 notes, 185 tips,
  351 glossary words, 4,034,698 bytes to download and 7,217,152 bytes unpacked, every note and tip with its
  meaning vector. Against the one before (`2026.11.10`): 42 notes added, one taken out, 216 changed. A player gets it
  by pressing Update.

**Two names, one feature.** Everything a player reads says "knowledge base" (the strings, this file,
`KnowledgeBaseSection.tsx`, `knowledge_base_service.py`). Everything machine-facing says `rag_corpus`: every method
below, the settings `rag_corpus_path` and `rag_corpus_version`, and the install folder. The setting
`use_local_knowledge_base` (default off) and the method `get_session_rag_chip_candidates` break the pattern. Search
for both words.

## How a question finds its notes

One Ask, step by step. The call site is `run_game_ai_request` in `py_modules/backend/ask/game_ai_request.py`.
The search is `retrieve_knowledge_context` in `py_modules/backend/knowledge/knowledge_base_service.py`, with its
helpers in the files named in each step. "Service" below means `knowledge_base_service.py`. The code calls one note or one
tip a "card". "Cosine" is how close the meaning numbers of two texts are, from 0 up to about 1. Higher is closer. The chosen notes are written into the prompt before the AI is asked (`early_context_suffix`). The AI has
no tool to call the library itself.

1. **Should this Ask search at all?** `should_retrieve_knowledge` (service). Nothing runs when `use_local_knowledge_base`
   is off. Strategy mode with a game running goes to the notes. A troubleshooting-shaped question goes to the tips
   (step 1a). Any other Ask while a game runs goes to the notes. With no game running, a game the question itself names
   goes to the notes. A thank-you or an off-topic phrase (`is_courtesy_or_junk_phrase`, `kb_followup_memory.py`) never
   searches.
   - **1a. The two gates for tips.** The older phrase check (`question_matches_troubleshooting_log_context`, in
     `ollama_prompts.py`) needs the word "deck" or "proton". The topic router (`compat_topic_router.py`) matches any of
     the 28 topics the tip sheet covers. The router is separate on purpose. The phrase check also decides Proton log
     attachment, the prompt's framing, stream tags and a permission hint, so widening it would change four other
     things. "deck", "linux" and "crash" are weak: they route alone only with no game in context, and "deck" never does.
     Terms match at a word boundary. The rules lean toward firing on purpose. A missed topic is silent, because the person
     gets no tip and no sign one existed. A wrong guess is caught later, because the search still has to clear its floor and
     a question with no real match attaches nothing. A test (`tests/test_compat_topic_router.py`) fails when a topic in
     `compat_patterns.json` has no routing rule.
2. **Which game?** `_resolve_game_id` (`knowledge_base_game_match.py`), first match wins. (a) The running game's Steam id
   against `games.app_id`. (b) Its name or the shortcut's name, normalised, against `aliases` and then the canonical
   title. (c) Only when nothing is running: a title the question names (`resolve_title_from_question`, longest alias
   wins, at least 3 characters, whole words only). (d) Still nothing: the chat's own game, read back from the last 12
   turns (`chat_own_game_title.py`), unless the question names another well-known game the library lacks
   (`kb_other_game_named.py`). A running game always beats a game named in the question. A search never leaves its
   game: an unscoped search for a game the library lacks would hand back another game's note.
3. **The search words.** `_expand_query` adds the American spelling beside a British one ("armour"). `_fts_match_query`
   (`knowledge_base_search.py`) drops function words, keeps at most `_FTS_MAX_TOKENS` = 24 words and ORs them. A question
   of function words only searches nothing. A game's own name is taken out of the words when the game is already known
   (it sits in every title, so it only floats generic notes), except when the question asks how to start.
   `_with_note_name_spellings` adds a note's spelling beside a word that is one slip from it ("vortigant"). A bare
   follow-up in Strategy or Expert gets the remembered subject added to its words only (`kb_followup_memory.py`). What
   the person sees and what the AI is asked never change.
4. **A game's own tip.** `_reroute_to_game_tip_if_it_fits` (`knowledge_base_game_tip.py`) checks the few games that ship
   a tip of their own on every question. The tip wins when its word score is at least `GAME_TIP_REROUTE_FLOOR` = 4.0, or
   when the question means what the tip says: cosine at least `GAME_TIP_MEANING_FLOOR` = 0.64 (not in Speed mode, not
   when meaning search is off, not on a turn already routed to tips).
5. **The word search.** `_search_sections` (notes) or `_search_compat_patterns` (tips), in SQLite FTS5 with the porter
   stemmer, ranked by BM25. A note's name counts 10 times its text (`bm25(sections_fts, 10.0, 1.0)`). A tip's topic
   counts 5, its platforms 2, its text 1. A hit must reach `BM25_RELEVANCE_FLOOR` = 1.0. An Ask the player did not
   declare to be about the game (anything but Strategy or Expert) must reach `IMPLICIT_ROUTE_RELEVANCE_FLOOR` = 4.0 in
   the service. The notes search reads `HYBRID_FTS_SHORTLIST_K` = 30 hits whenever a game is resolved. The tips search reads 30
   only when the meaning search is ready, and otherwise only as many as the mode attaches.
6. **Rescues for what no word found.** On the declared route only, `_sections_of_type` adds up to `TYPE_RECALL_K` = 3 of
   the game's notes of a kind the question names in general words ("the boss", "this level", "how do I start": the table
   `_TYPE_WORDS`). A kind the word search already found something of is left alone. A tip topic the router matched adds up to
   `COMPAT_TOPIC_RECALL_K` = 6 tips of that topic, and a resolved game's own tips join them.
7. **The meaning search**, when it can run. It needs: `rag_hybrid_retrieval_enabled` on (default on), vectors in the
   library, a library whose `embedding_variant` and model match today's (`corpus_embedding_compatible`), not Speed mode,
   and `nomic-embed-text` installed on the same Ollama host that answers the Ask. The question is embedded once
   (3-second limit) and the same vector serves the tip check, this step and the chips. On the declared route, with a
   resolved game, the vector half searches for itself (`_vector_recall_sections`): it scores all of that game's notes,
   and a note the word search never found enters the pool when its cosine is at least `VECTOR_RECALL_FLOOR` = 0.515,
   at most `VECTOR_RECALL_K` = 3 of them. When the game has `VECTOR_RECALL_MARGIN_MIN_POOL` = 4 or more vectored notes,
   the pass runs only if the best note either stands out from the game's average by `VECTOR_RECALL_POOL_MARGIN` =
   0.0395 or clears the floor by that much. A stored vector of a different size than the question's raises
   `EmbeddingDimensionMismatch`, and that request falls back to words only. Tips get no recall pass of their own: reaching them already needs a
   matched topic.
8. **"None of these fit."** The strongest cosine in the pool is compared with `STRATEGY_MEANING_FLOOR` = 0.523 for notes
   and `COMPAT_MEANING_FLOOR` = 0.5050 for tips. Below it the whole pool is dropped, nothing attaches, and the
   fallbacks are skipped too. These floors are the highest values that lose no note the tuning questions got right.
   They do not catch every made-up question (see "What is known to be weak").
9. **The blend.** `_fuse_cards_by_rrf` (service): reciprocal rank fusion, each list adding `weight / (RRF_K + rank)` with
   `RRF_K` = 60 and `RRF_W_FTS` = `RRF_W_VEC` = 1.0. Equal weights stay: the held-back questions could not separate the blend
   from keyword alone, and weights are not tuned from a later look at them. A note without a rank in one list takes the rank one past that
   list's end. Textbook RRF would drop it, and that would put a note with a vector above the best word hit with none.
   Tips on the routed topic get `RRF_W_TOPIC` = 0.30 as a flat bonus (`knowledge_base_search.py`). That is a preference,
   not a filter. Then four things happen in this order. A game-mode note (versus, callout, survival, realism) is kept from
   leading a question that never asked for the mode (`_lead_with_the_note_the_question_names`). The last seat. The
   person's thumbs-downs. The cut to the mode's size.
   - **The last seat** (`CROWDING_LAST_SEAT_ON`, on): the note closest in meaning may take the last seat that attaches
     (third in Strategy, fifth in Expert). It must be a note and not a tip, at cosine at least
     `LAST_SEAT_TRUSTED_MEANING` = 0.65 and at least `LAST_SEAT_MEANING_LEAD` = 0.05 closer than the note it unseats.
     It never unseats a strong word match (a score at least `LAST_SEAT_STRONG_WORD_SHARE` = 0.8 of the best, and at
     least 4.0) or a note whose whole title the question spells out. A "Starting out" note needs a question about
     starting. Earlier seats never change.
   - **Thumbs-downs** (`kb_demote_store.py`, file `rag_demote.json` beside the settings). A note or tip with one or two
     marks moves behind every unmarked one in the final cut. With `EXCLUDE_AT_DOWNS` = 3 it is left out. Reasons:
     `wrong_tip`, `outdated`, `wrong_edition`. The store keys by kind and number, because a note's number and a tip's
     overlap.
10. **How many notes attach, and the size limit.** `_budget_for_mode` (service):

    | Ask mode | Notes or tips | Byte limit for the block |
    |---|---|---|
    | Speed | 1 | 2,048 |
    | Strategy | 3 | 6,144 |
    | Expert | 5 | 10,240 |

    Speed never runs the meaning search. `_format_block` (`knowledge_base_cards.py`) keeps whole cards only. A card that
    does not fit is left out with a note saying how many, the end line stays, and the credits list only what the AI
    saw. The block's reported trust tier is the weakest one inside it. The block and any Proton log share 100 KiB
    (`stack_context_blocks`, `knowledge_base_chips.py`).
11. **Fallbacks.** With nothing attached, and the floor not having refused, a tips turn tries the best single tip
    (`_compat_fallback`). A notes turn on the declared route may attach the genre card (`_genre_fallback`), only for a
    game with a genre on file that a card is tagged for. No game gets another genre's card.
12. **The block.** It starts `--- Local knowledge base (bonsAI; offline corpus; may be truncated) ---` and ends
    `--- End local knowledge base ---`. A note reads `[Game / kind: Name] (trust: tier)`, a tip `[Tip: Name] (trust: tier)`.
    The system prompt (`ollama_prompts.py`, `build_system_prompt`) then tells the AI to ground answers in the cards and
    to put spoilery walkthrough detail in a ```` ```bonsai-spoiler ```` block unless the player has opted in. A card with
    labelled lines (Summary, Weak points, Uses, Phases, Looks like) is kept as bullets.
13. **What the screen is told.** `kb_retrieval_detail_label` (`transparency_service.py`) gives "Keyword + meaning"
    (hybrid ran), "Keyword search" (no vectors, or Speed), "Keyword search (embed unavailable)" (the model failed or timed
    out, or the library's vectors do not match today's model, format or size) and "Keyword search (hybrid disabled)"
    (the Developer tab's "Hybrid retrieval (meaning search)" switch is off). The last is a different string on purpose: a choice must not read as a fault. The
    chip shows plain "Keyword search" for every non-hybrid case.

### Honest lines when the notes do not cover the question

Three fixed lines are added under a finished reply (`kb_notes_footers.py`, wording and rules in `kb_not_in_notes_notice.py`).
The wording was approved by the maintainer. Do not reword.

| Line | Shows when |
|---|---|
| "Not in my notes — this answer is from the model's own knowledge." | Strategy or Expert, the library holds notes for the game, nothing attached. |
| "No close match in my notes, this answer leans on the model's own knowledge." | Strategy or Expert, a note attached but a thing the question names is in none of the attached notes, or the word search did not support the note and its meaning score is under `_THIN_MATCH_MEANING_CEILING` = 0.65. |
| "No notes for this game — this answer is from the model's own knowledge." | Any mode, the library holds no notes for the game (or the question names a well-known game it lacks). Never on a tips turn. |

Before the AI is asked, `kb_notes_turn_flags.py` works out the same facts so the prompt can ask for an honest opening
(`HONEST_UNKNOWN_ON`, on). `NOTES_LEFT_OUT_ON` (on) sends the AI no notes at all when the question names a thing no
found note names. On a turn only the scores doubt, the notes stay. The switches table lists what is off.

### The switches in code

| Constant (file) | Value | What it does |
|---|---|---|
| `CROWDING_LAST_SEAT_ON` (service) | on | The last seat (step 9). |
| `CROWDING_CAP_ON`, `CROWDING_FIRST_PICK_ON`, `DEMOTE_STARTING_OUT_NOTES` (service) | off | Three earlier tries at the same problem. Each was measured, lost some question its right note, and stays off. |
| `HONEST_UNKNOWN_ON`, `NOTES_LEFT_OUT_ON`, `HEADLINE_ASIDE_ON_EVERY_MARKED_TURN` (`ollama_prompts.py`) | on | The honest opening and the notes held back. |
| `HONEST_UNKNOWN_IN_SPEED_ON`, `NOTES_FENCED_ON` (`ollama_prompts.py`) | off | The honest opening for Speed turns, which measured no better. A second wording of the notes-held-back fix, kept for measuring. |
| `HELD_BACK_CARRY_ON` (`kb_followup_memory.py`) | off | Carry "no notes" to the bare follow-up after it. A narrower rule exists. Turning it on is the maintainer's call. |
| `MOD_RULE_BLOCK_ON` (`kb_mod_rule_block.py`) | off | A mod's load-order rule for a Fallout 4 or Skyrim mod the question names. |
| `PICTURE_GUESS_ON` (`ask/picture_guess.py`) | off | A short first look at an attached picture, to find the game and boss for the note search. |
| `BONSAI_KB_FOLLOWUP_SEND_PREV_QA` (environment) | on | The previous question and a trimmed answer go with a bare follow-up. |

## What the screen and the Ask path read from the library

- **Chips.** `suggest_chip_candidates` (`knowledge_base_chips.py`) offers up to `_GAME_CHIP_POOL_SIZE` = 10 of the game's
  notes, one kind after another so one kind cannot fill the row, plus at most 2 troubleshooting chips. After an Ask,
  the notes closest to the last question come first (up to 4, only when clearly nearer than the rest). Kinds the
  spoiler rules hold back come forward only when the question named them.
- **The words a game's answers can underline.** The table `glossary_terms` has one row per word per game: the word,
  other forms, a short peek and the full text. `glossary_for_turn` (`knowledge_base_glossary.py`) picks the game the same
  way notes do. Switching the library off turns the words off. The source is `data/kb/glossary_terms.json` plus every
  file in `data/kb/glossary/`. Adding words needs a rebuild and no plugin change.
- **The Search tab.** `search_rag_corpus_notes` (`knowledge_base_notes_search.py`) is a plain word search, up to
  `MAX_NOTES` = 12 notes, with a flag for whether the word is in the note's name.
- **"From the notes".** `kb_attached_notes.py` reads the sent block back into one entry per note for Show details.
  A thumbs-down calls `demote_rag_corpus_note`. "Suggest as a tip" (`suggest_rag_corpus_tip`) writes a proposed note to
  the Desktop and needs the "Save files to Desktop" permission.
- **Methods** (all in `rag_corpus_rpc.py`, registered in `main.py`): `get_rag_corpus_status`, `start_rag_corpus_download`,
  `cancel_rag_corpus_download`, `update_rag_corpus`, `remove_rag_corpus`, `install_rag_corpus_local`,
  `get_session_rag_chip_candidates`, `search_rag_corpus_notes`, `get_rag_corpus_glossary`, `demote_rag_corpus_note`,
  `suggest_rag_corpus_tip`, `list_rag_corpus_demotes`, `clear_rag_corpus_demotes`. The screen is
  `src/features/knowledge-library/KnowledgeBaseSection.tsx`, shown by `OllamaTab.tsx`.

## How notes are written

A note is one object in `data/kb/strategy_seed.json` or in one of the files in `data/kb/notes/`. A notes file is an
object with optional `games`, `aliases` and `sections` lists, added after the seed's own. A `<name>.sources.json` file
beside it is the writer's record of where each row came from, and the build skips it.

```json
{ "section_id": 3900, "game_id": 36, "section_type": "enemy", "name": "Looter",
  "card": "Summary: ...\nTips: ...", "source_url": "https://...", "source_license": "CC-BY-SA-4.0",
  "source_version": "8787", "crawled_at": "2026-11-10" }
```

- A card is short labelled lines (`Summary:`, `Weak points:`, `Uses:`, `Phases:`, `Tips:`, `Looks like:`) written for a
  player on a Deck, mid-fight. The system prompt asks the AI to keep those labels as bullets. A change to the labels
  needs a change in `_STRUCTURED_CARD_LABELS` in `ollama_prompts.py` too.
- `section_id` and `game_id` must be unique across the seed and every notes file. `source_version` is the wiki revision
  the text was read at. It is what makes a note `wiki_verified`.
- **Wiki notes are written from a bare list of facts, not from the page's sentences** (since November 2026). Trimmed page
  text lost facts and carried the game's own words along. Every sentence is then read against its page by somebody who did
  not write it, and the text that lands is the text that was read. The older trimming tool,
  `scripts/kb/extract_wiki_notes.py`, still exists.
- **A new game is one file.** Its `games` row, its other names and its notes stand together in `data/kb/notes/<game>.json`. It
  also needs a place on the story or no-story list (`spoiler_title_profiles.py` and its screen twin) and, for a story game, an
  entry in `boss_list_unnoted.py`. A game Steam never numbered carries a made-up key in `igdb_id`.
- **Tips** (`data/kb/compat_patterns.json`) have a topic, platforms, text, and may name one game by its key. The 28
  topics are the ones the router knows. A new topic needs a routing rule in `compat_topic_router.py`.
- **A "Starting out in X" name needs the `starting_out` kind.** The build refuses otherwise.
- **`"comes_late": true` holds a note's suggestion button back until the player says its name**, as for a boss. It is for a
  note stored as an ordinary rule or item whose *name* alone tells a player something they would rather find out: it
  opens after the ending, or is a late place or power. Judge the button, not the text. In doubt, leave it out. Search and
  answers do not read it. The rule is `chip_name_rule.py`.

### Trust tiers

Each card carries a tier (`knowledge_base_cards.py`). `wiki_verified`: it has a `source_url` and a `source_version`.
`wiki_no_patch`: it has a `source_url` and no version. `fallback_no_source`: it has no source page, which is every note
written for bonsAI. A tip with a source page is `wiki_no_patch`. Both wiki tiers need a wiki: a version alone does not
count. Each card line in the block shows its own tier, and the tier reported for the whole block is the weakest one inside it.

### Note kinds (`section_type`)

`section_type` is any string the build accepts. Five places in the code read it, so pick a kind from this table. "In the
source" says whether `data/kb/` holds a note of that kind today.

| Kind | Holds | Spoiler risk | The chip asks | In the source |
|---|---|---|---|---|
| `starting_out` | How to begin, named "Starting out in X" | low | How do I get started in X? | yes |
| `boss` | A boss fight | high | How do I beat X? | yes |
| `dungeon` | A dungeon or temple | high | How do I get through X? | yes |
| `area` | A level, map or region | high | Tips for X in this game? | yes |
| `quest` | A quest or mission | high | Tips for X in this game? | yes |
| `encounter` | One fight that is not a boss | neither | Tips for X in this game? | no |
| `enemy` | An enemy type | neither | How do I deal with X? | yes |
| `item` | An item, weapon or pickup | neither | How do I use X? | yes |
| `mechanic` | A game system or rule | low | What should I know about X? | yes |
| `versus` | One side of a team-versus game: a role or a mode | low | How do I play as the Smoker in versus? (a note named "Playing as the Smoker"), else Versus tips for X? | yes |
| `coop` | Playing together on one side | low | Co-op tips for X? | no |
| `callout` | A named spot or position | low | What are the callouts for X? | yes |
| `survival` | A survival mode | low | Survival tips for X? | yes |
| `realism` | A realism mode | low | Realism tips for X? | yes |

When the note's own name already says the mode, the chip reads "Tips for X?". The code also names `tip`, `compat`, `control`
(low) and `story`, `ending`, `puzzle`, `secret` (high) on the spoiler lists, and no note uses them. The five places:

- **Spoiler risk** (`spoiler_risk_service.py`): a high kind raises the "Spoiler risk" chip, and a low kind lowers it when no
  high kind is attached. A kind on neither list does neither.
- **Chip wording** (`_curtail_section_to_chip`, `knowledge_base_chips.py`).
- **Kind words** (`_TYPE_WORDS`, `knowledge_base_search.py`): only `boss`, `area`, `dungeon`, `quest`, `encounter`,
  `mechanic` and `starting_out` have generic words that pull a game's notes of that kind in. The game-mode kinds have none.
  Their words would pull in the first notes written, not the best.
- **Spoiler fence** (`_BOSS_LIKE_KINDS`, `strategy_spoiler_policy.py`): only attached `boss` and `enemy` notes are fenced as
  protected names. No other kind is.
- **Suggestion buttons** (`HELD_BACK_KINDS`, `chip_name_rule.py`): with spoiler covers on, in a story game or on Hide more, a
  `boss`, `enemy` or high-risk note gets no chip until the player has said its name in the chat.

### Licences and sources

The published library is one work under CC BY-SA 4.0. Each note's own `source_license` still governs reuse of that note.
Allowed in a published library (`ALLOWED_SOURCE_LICENSES`, `scripts/kb/publish_corpus.py`): CC-BY-4.0, CC-BY-SA-2.5,
CC-BY-SA-3.0, CC-BY-SA-4.0, CC0-1.0 and `bonsAI-maintainer`. **GFDL and NonCommercial sources are excluded**, because they
do not mix with CC BY-SA. A bare "CC BY-SA" with no version fails the publish check. `data/kb/NOTICE.md` lists the wikis
and their licences.

## Source attribution

The rule, pinned by `tests/test_source_attribution.py`:

- A note that claims a third-party licence must carry a `source_url`.
- A note with a `source_url` must declare a `source_license`.
- A note written for bonsAI carries neither and is not made to invent a citation.
- A note with a `source_url` must carry `crawled_at`, the day the text was read. The build refuses without it. Guessing
  that date is a licensing error, and stamping build time on maintainer rows made every build different.

The notes chip's colour must not reuse the model licence colour (`tier_class`).

**Read the licence from the snapshot, not from the archive.org item.** They can disagree. The Hades
wiki's item said CC BY-SA 3.0 and its own `siteinfo.json` said CC BY-NC-SA 3.0, which the library cannot carry.
`scripts/kb/fetch_wiki_dump_pages.py` prints both and keeps the snapshot's.

**The credit on a reply.** `_format_block` builds one source record per note that survived the size limit. A credit for
text the AI never saw is worse than none. `build_attribution_entries` (`transparency_service.py`) groups them into one
credit per source and licence, keeps the note titles, and reports the **oldest** capture date in a group. Some sources are
archive.org snapshots that are years old, so the date matters. A note with no source page is credited as bonsAI's own.

**The credit on the download.** The build writes `ATTRIBUTIONS.md` from the database and stores the same text in the
manifest, which is what a player's copy writes. `publish_corpus.py` fails if the two differ. The plugin's `NOTICE` says the
plugin ships no corpus. `scripts/plugin_zip_corpus_guard.py` (run by `verify-decky-plugin-zip.sh`) fails a release that
bundles `corpus.db` or its files.

## Building, checking and publishing

**Before the next publish:** the library with the ten new games is published only after a plugin version that holds
`ed09971b9` is public. The new games' spoiler lists live in plugin code. With 0.7.1 and the new library, 1 of 42 answers
named late Elden Ring bosses openly. README.md and docs/guide.md say 38 games until then: change both to 48
with the publish.

```bash
python scripts/kb/build_rag_db.py --seed --out ./build/knowledge-base
python scripts/kb/publish_corpus.py --build-dir ./build/knowledge-base --check
python scripts/kb/publish_corpus.py --build-dir ./build/knowledge-base --hf-clone-dir ../bonsai-knowledge-base --push-hf --push-github
```

`--seed` is the flag that loads `data/kb/` into the library, and the published library is built with it. Without it the
build writes an empty scaffold. Output goes to `build/`, not `dist/`, because `npm run build` clears `dist/`. The build
writes `corpus.db`, `corpus.db.zlib`, `corpus-manifest.json` and `ATTRIBUTIONS.md`. It needs Ollama on the PC
(`127.0.0.1:11434`) with `nomic-embed-text` installed.

**The build** (`scripts/kb/build_rag_db.py`):

- Reads the seed, every notes file, `compat_patterns.json`, the glossary files and `data/kb/load_order/*.json`.
- **It refuses and writes nothing** in four cases. A `game_id` or `section_id` repeats. A note cites a source and has no
  `crawled_at`. A "Starting out in" note is not typed `starting_out`. A glossary or load-order row is bad. It also refuses
  when any note or tip would ship without its meaning vector. `--allow-missing-embeddings` overrides that last one, and the
  publish check still refuses the result.
- Embeds 16 rows to a request (`EMBED_BATCH_SIZE`): a note as `name + "\n" + card`, a tip as `topic + "\n" + card`, with the
  model's document wording from `ollama_embed_service.py`. Vectors have 768 numbers (`DEFAULT_EMBEDDING_DIM`).
- Rebuilds the full-text indexes, folds the write-ahead file back in and runs `VACUUM`, so the download is one
  self-contained file (the Deck opens it with locking off, and an SD card's lock files cannot be trusted). Then it writes
  `ATTRIBUTIONS.md`, compresses with zlib, hashes both files and writes `corpus-manifest.json`. The version is the
  UTC build date, `YYYY.MM.DD`. Two builds on one day share a version, and the update check compares the version only.
- **Reproducible on one machine:** two builds give the same `db_sha256` (`tests/test_build_rag_reproducible.py`).
  Vectors come from Ollama, so the same result on another machine is not shown.

**The manifest** records: `version`, `schema_version`, `embedding_model`, `embedding_dim`, `embedding_variant`
(`nomic-prefixed-v1`), the counts of vectors and of rows, `glossary_term_count`, `load_order_rule_count`, both hashes
and sizes, the two download addresses and the attributions text.

**The publish check** (`validate_build`, `publish_corpus.py`) fails when vectors are missing or short of the totals, when a
licence is not on the allowed list or has no version, when the attributions do not match, when a chunk is missing or bad,
when a hash does not match what a player's copy will compute, or when the download addresses are wrong. Pushing goes to the Hugging Face dataset
`qd313/bonsai-knowledge-base` (primary, by `git`) and to the GitHub release `knowledge-base-v1` (mirror, by `gh`). Both
addresses are constants in `knowledge_base_schema.py`, and the release tag does not change between versions. A point
release replaces the files under it. After a publish, read both channels back and compare the hash with the build.
`scripts/deck_kb_readback.py` reads a Deck's answer and notes line over SSH for Deck checks.

**Changing the search model is a rebuild, and no migration.** Vectors made with another model, another dimension or
another wording are refused: the search runs on words only and the label says "embed unavailable".

## Download and install on the Deck

`rag_corpus_download_service.py` does the work. The screen's buttons call the methods above.

1. The manifest comes from Hugging Face, then from the GitHub mirror if the first does not answer
   (`MANIFEST_FETCH_TIMEOUT_S` = 60 each, `MANIFEST_MIRROR_COUNT` = 2). The screen's own deadline for an Update check
   (`RAG_UPDATE_RPC_TIMEOUT_MS` in `KnowledgeBaseSection.tsx`) must stay above that. `tests/test_rag_update_deadline.py`
   checks it.
2. A library whose `schema_version` is newer than the plugin's `CORPUS_SCHEMA_VERSION` is refused before anything
   downloads, with a message asking for a plugin update.
3. Free space is checked first. Each piece is downloaded, hashed, unpacked and hashed again. A piece already on disk with
   the right hash is skipped. Cancel stops at once and leaves no partial file.
4. The default folder is `~/.bonsai/rag/`. A mounted SD card offers `<card>/.bonsai/rag`. An install folder must be inside the
   home folder or inside a card's own folder, never the home folder or a card's root, because Remove deletes the folder
   (`is_allowed_corpus_install_path`). The files are `corpus.db`, `corpus-manifest.json` and `ATTRIBUTIONS.md`.
5. Downloading needs the "Internet downloads" permission. Update compares versions as dates and says one of: up to date,
   installed newer, download started, download not started, check failed.
6. The Deck opens the file read-only and immutable (`mode=ro&immutable=1`), with one connection per thread. One shared
   connection once crashed the whole back end inside SQLite.
7. Remove deletes the folder and clears `rag_corpus_path`, `rag_corpus_version` and `use_local_knowledge_base`. A
   Developer-tab install from a local folder (`install_rag_corpus_local`) skips the network.
8. When the library has vectors and the search model is missing on the Ask host, the screen shows a hint. It offers a
   one-press pull only when Ask runs on this Deck's own Ollama. A pull is never silent.
   The search model's availability on a host is remembered for `_AVAILABILITY_TTL_SECONDS` = 30.

## How answers are measured

- **The search test.** `tests/fixtures/kb_eval_v2.json` plus every file in `tests/fixtures/kb_eval/`, read through
  `scripts/lib/kb_eval_fixture.py`: 1,640 questions (1,528 about games, 112 about tips), 256 for tuning and 1,384 held back
  to judge. `scripts/kb/eval_kb_embed_models.py` runs it. It compares four arms: keyword only, meaning only, the blend
  without the recall pass, and the blend that ships (`rrf`). It can sweep other search models and RRF weights. Tune on
  the tuning rows only. Look at the held-back rows once, to judge. Numbers from before a change in the question set are a
  new series and are not compared with later ones.
- **The answer test.** `scripts/kb/eval_kb_answers.py` with `tests/fixtures/kb_answer_eval.json` (71 questions, 14
  follow-up pairs) runs the real Ask with the Deck's model and scores four checks without a judge model: facts kept,
  nothing the note contradicts, a spoiler fence only where allowed, and a branch menu on a first Strategy turn. It runs each
  question several times because the AI is not repeatable.
- **The floors.** `scripts/measure_kb_floor_holdout.py` and `scripts/measure_kb_thin_match.py` check the two meaning floors
  and the "No close match" rule on rows the tuner may not read. A floor changes only against a fresh run of its own.
- **Pictures.** `scripts/kb/eval_screenshot_reading.py` (with `--picture-search`) and `eval_screenshot_marks.py`, with the
  labels in `tests/fixtures/screenshot_eval_v1.json`.
- **On the Deck.** `scripts/kb/probe_deck_kb_retrieval.py` reports how many notes attach per mode and the search time.

### Comparing search models fairly (2026-12-06)

A search model turns the question and every note into numbers, and two sets of numbers can only be compared when the
same model made both. From 2026-08-18 to 2026-12-06 the comparison script (`scripts/kb/eval_kb_embed_models.py`) broke
that rule for game questions: the recall pass read the numbers stored in the library, which are always
`nomic-embed-text`'s, whatever model was being tested. Every other model was ranked by noise. The script now gives the
recall pass the run's own numbers (`_recall_reads_run_vectors`), and `RecallReadsRunVectorsTests` in
`tests/test_eval_kb_arms.py` fails if that is undone. `format_embed_query` and `format_embed_document`
(`ollama_embed_service.py`) now also give any `embeddinggemma` model Google's search wording.

**Measured 2026-12-06** with the repaired script, on 1,537 questions (932 notes, 185 tips), with each model's own question
and note wording:

| Model | Right note in the first three | Right note first | First three, before the repair |
|---|---|---|---|
| `embeddinggemma-2:270m` | 93.6% | 79.4% | 71.7% |
| `nomic-embed-text` (ships today) | 92.3% | 76.8% | 92.3% |
| `embeddinggemma` | 91.1% | 78.1% | 69.1% |
| `qwen3-embedding:0.6b` | 89.9% | 75.7% | 8.5% (most questions failed outright) |

The `embeddinggemma` row comes from a one-off script that made the same correction the same day. The other three were run
again with the repaired script and gave the same figures.

- **`nomic-embed-text` stays.** The best rival leads by 1.3 points, and a switch needs 5 (`WINNER_MARGIN_TOP3`). A switch
  would also mean rebuilding the library and a new model download for every player.
- **The shipped search never had this fault,** and no figure for `nomic-embed-text` moves.
- **Do not quote the rival models' figures in the 2026-09-05 report**
  (`workshop:archive/research/kb-embed-bakeoff-2026-09-05.md`), nor where the workshop's plan 41 repeats them. It is the
  only saved report that compared rivals while the fault was there. The 2026-07-31 report is older than the fault and
  stands.

## Time budget for a game question (2026-09-07)

Two numbers are written down, so the next slowdown fails a check. Both are for a game running.

**Searching the notes.** The budget is **1.0 second** in Strategy and Expert, where the meaning search runs, and **zero**
in Speed, which must not run it (`SEARCH_BUDGET_MS`, `scripts/kb/probe_deck_kb_retrieval.py`). The Deck has been
measured on three occasions, all with Deep Rock Galactic: Survivor running and the same three questions. First evening:
1,078.87, 1,094.34 and 1,090.17 ms (`workshop:archive/34-feature-verification-round.md`). Next evening: 1,103.03, 1,230.22
and 1,193.75 ms (`workshop:test-evidence/plan46-R2-strategy-half.json`). On 2026-10-24: 839 ms (cold), 52 and 47
(`workshop:test-evidence/plan98-P98-KB-TIME-BUDGET.json`). The first reading, on 2026-08-18, was 793 to 900 ms for the
recall pass's embed round trip. A player feels about a one-second beat before an answer starts. On the maintainer's PC the first search after a quiet spell is slow and the rest are fast. The Deck's
2026-09 readings did not behave like that, so the Deck pays the cost on every search.

**A fast reading without a real question before it proves nothing.** A real question always has the chat model finish the
previous answer first, and the probe did not, so it read 23 to 38 ms and printed PASS while a real question took 1,067 ms.
`--with-chat-before-search` runs one short throwaway reply first. Without it the probe cannot print a bare PASS: it prints
NOT VERIFIED. An OVER BUDGET reading is never touched.

**Time to the first word.** There is no clean figure. The budget is a stand-in: the 60 seconds of the app's own slow-reply
warning (`FIRST_WORD_BUDGET_MS`, `DEFAULT_LATENCY_WARNING_SECONDS`). Measured 2026-10-24 with the game on its title screen
and the graphics chip at 99 percent: first word after 24.5 s against 13.1 s with nothing running, the whole answer about 41
seconds, six asks between 38 and 101 s, about 6 tokens a second against 14. The slowdown comes from the game taking the
graphics chip, not from the plugin (`workshop:test-evidence/plan98-P98-GAME-ANSWER-TIME.json`).

## What is known to be weak

- **Cosine cannot tell a right note from a lucky one.** The right note scored 0.519 to 0.738 and the best note for an
  off-topic question 0.435 to 0.593. The ranges overlap, so no floor separates them. Precision comes from the route (only
  an Ask declared to be about the game gets the recall pass), the pool margin and the honest lines. The notes floor alone
  does not catch four made-up questions measured on a Deck ("how do I tame a horse" in Black Mesa among them). Their best
  note scored inside the range of right notes, and a floor high enough to reject them would cost 20 or more right notes.
- **The AI can still invent.** When no note covers a made-up name, the AI sometimes writes detail anyway. The honest opening
  and the held-back notes cut it a great deal on the test set and do not stop it.
- **Coverage is uneven.** A game has 11 to 64 notes. Many questions about a thinly covered game find nothing.
  Hades has 15 older notes written for bonsAI, not in the labelled-line shape. A game the library lacks gets no notes, and the
  third honest line says so.
- **Some wording is unreachable.** "gunner or scout" for Deep Rock Galactic: Survivor's classes has no permitted source that
  names the classes, so its note cannot hold the words. Two Left 4 Dead 2 test questions are accepted misses.
- **Tips are reached only through a matched topic.** A question that only describes the symptom may reach no tip. A game
  that is not running and not named gets no notes.
- **Speed mode is words only.** It never runs the meaning search, and its honest lines never show except "No notes for this game".
- **The bare follow-up** after "I have no notes on X" can still be handed loose notes. The fix exists with its switch off.
- **Not built:** a search index for catalog scale (the brute-force pass scans one game's notes and is fast enough), add-on
  packs or delta updates, translating a question before searching, and the catalog corpus (top Steam, Deck and emulated
  titles). Their entries are in [roadmap-kb.md](roadmap-kb.md).
- **The picture's own guess** (`PICTURE_GUESS_ON`) is built and off. The labelled set holds four pictures with a note and
  none with a boss, too few to decide. Measure again when it holds at least 15.

## Related docs

- [troubleshooting.md](troubleshooting.md): what a player does to download, update or remove the library.
- [development.md](development.md): the contributor index.
- [roadmap-kb.md](roadmap-kb.md): bugs, owed Deck checks and plans for the library.
- [lessons-learned.md](lessons-learned.md): traps already hit in this area.
- [code-clarity.md](code-clarity.md): how comments and headers are written in the files named above.
- [audit/maintainer-decisions-locked.md](audit/maintainer-decisions-locked.md): the maintainer's recorded calls.
- `workshop:archive/research/rag-sources-research.md`: source research behind the library.
