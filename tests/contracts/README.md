# Cross-language contracts

Fixtures that **both** the TypeScript and Python sides assert against, so a shape that is
currently kept in sync by hand cannot drift silently.

Each fixture is checked by one test per language, each in its own runner. There is no
cross-runtime plumbing: neither test shells out to the other toolchain.

| Fixture | Python assertion | TypeScript assertion |
|---|---|---|
| `settings-defaults.json` | `tests/test_settings_contract.py` | `src/features/settings/bonsaiSettingsContract.test.ts` |
| `settings-hostile-inputs.json` | `tests/test_settings_hostile_contract.py` | `src/features/settings/bonsaiSettingsHostileContract.test.ts` |
| `spoiler-title-profiles.json` | `tests/test_spoiler_title_profiles_contract.py` | `src/features/spoilers/spoilerTitleProfilesContract.test.ts` |
| `ending-cover-answers.json` | `tests/test_ending_question_cover.py` | `src/features/answer/transcript/MainTabChatTranscript.spoilerCover.test.tsx` |
| `no-words-answers.json` | `tests/test_no_words_answers.py` | `src/features/answer/transcript/MainTabChatTranscript.answerHints.test.tsx` |
| `pull-tag-shape.json` | `tests/test_pull_tag_shape_contract.py` | `src/features/models/pull-box/pullTagShapeContract.test.ts` |
| `community-copy-levels.json` | `tests/test_community_copy_levels_contract.py` | `src/features/models/pull-box/communityCopyLevelsContract.test.ts` |
| `passed-over-messages.json` | `tests/test_passed_over_message.py` | `src/features/answer/transcript/MainTabChatTranscript.noAiRow.test.tsx` |
| `power-questions.json` | `tests/test_power_words_need_company.py` | `src/features/preset-carousel/presets.test.ts` |
| `covers-beside-broken-marks.json` | `tests/test_covers_beside_broken_marks.py` | `src/features/spoilers/coversBesideBrokenMarks.test.tsx` |
| `protected-name-spellings.json` | `tests/test_protected_name_spellings.py` | `src/features/spoilers/protectedNameSpellings.test.tsx` |

## `settings-defaults.json`

The settings payload produced from **empty input** — what a fresh install gets before the
user saves anything. Python's `sanitize_settings({})` and TypeScript's
`normalizeSettings({})` must each equal it exactly, key for key and value for value.

Verified equal on 2026-08-03 (40 keys, zero differences) before the fixture was written, so
it records real behavior rather than an aspiration.

The lines of the plain on/off switches are not written by hand. `scripts/settings_list.py`
sets them from `scripts/settings_list.json`, the same list both sides build their rows from, and
`python scripts/settings_list.py --check` (part of the quick check) fails when one of those lines
disagrees with the list. Every other line is written by hand.

### When a test here fails

**You added or changed a setting.** That is the point.

- **A plain on/off switch** (off unless saved as `true`, or on unless saved as `false`): do not edit
  this file. Add or change the switch's row in `scripts/settings_list.json` and run
  `python scripts/settings_list.py write`. That writes both sides' rows and this file's line for it.
- **Any other setting:** update the fixture *and* confirm both sides produce the new value. A failure
  on one side only means the two languages disagree, which is the bug this exists to catch. Do not
  update the fixture to match whichever side you happened to edit; work out which one is right first.
  Adding such a setting still touches both languages. This fixture does not reduce that cost. It
  makes an incomplete edit fail loudly instead of shipping a frontend and backend that disagree
  about a default.

## `settings-hostile-inputs.json`

Cases of `{name, input, expected}`, where `expected` holds only the keys the case is about, so
a failure names the rule that broke rather than dumping a 40-key diff. Both languages must
produce every expected value.

**Why it exists.** `settings-defaults.json` found nothing, because both languages agreed on
the fresh-install payload — and it could not have found anything else, since it exercises one
input. Reading the two rule sets side by side (**D13**) turned up **five settings that
disagreed once the value was not the default**. This fixture is those inputs, plus the
migrations and clamps most likely to drift next.

**Python is authoritative** where the two disagree, because `save_settings` decides what
reaches disk: a frontend that reads a value the backend will not store is the broken
combination.

**A new case is asked for** only when a setting that is not a plain on/off switch is added from now
on. A plain switch gets none: both sides read its name and starting value from one list, and its
rule is one of two that both sides share ("off unless exactly true", "on unless exactly false").
Older settings without a case are not asked for one.

**Removed settings are not read.** The chip animation and answer scramble settings went in plan 105
(chips always decode, answers always scramble). `settings-old-animation-keys.json` is a saved file that
still carries all six old keys; both languages load it with no error and drop them
(`tests/test_settings_service.py`, `src/features/settings/settingsContracts.test.ts`).

## `spoiler-title-profiles.json`

The built-in spoiler sensitivity tables from the constitution runtime — which AppIDs are
`low_narrative`, which are `protect_progression`, and what a given AppID plus title name
resolves to. `resolve_title_spoiler_profile` (Python) and `resolveTitleSpoilerProfile`
(TypeScript) must agree on every case.

**Why it exists.** The two tables are hand-maintained copies of the same ten AppIDs, held in
sync by a comment. The Python side steers the prompt; the TypeScript side decides display
unwrap. A title added to one and not the other produces the worst possible split — a backend
that answers openly and a frontend that keeps the answer masked, or the reverse — with no
type, no test, and no build step catching it.

`cases` pins the resolution rules, not just the tables: AppID beats title-name fallback, the
AppID is trimmed, and the name fallback is case- and whitespace-insensitive. Adding a title
means adding it to both tables *and* the fixture.

## `pull-tag-shape.json`

What a typed model name may look like (plan 107, lane M1): the patterns, the length, the two sites a name may
point at (`hf.co`, `huggingface.co`), the words shown for each way a name is refused, and one list of good and hostile
names with the reason each is refused. `pull_tag_problem` (Python) and `pullTagProblem` (TypeScript) must give every
case the same answer. **Why it exists:** a name with a slash is a community copy, downloaded from the site in front of
it, and the screen's check and the back end's check are the only things between a typed name and `ollama pull`.
Add a hostile shape here first, then make both sides refuse it.

## `community-copy-levels.json`

Which licence levels use a community copy (a name with a part before the slash): the two family lists
`model_policy.py` reads and one list of names with the answer at each of the three levels. The Pull Models
list tags a copy and dims it when its level passes it over, using its own copy of the two lists
(`communityCopy.ts`); each side checks the lists and every case. Add a family to the back end and to this file
first; the screen's test then fails until it has the family too.

## `passed-over-messages.json`

The answer when the AI is there but none of its models may be used (`no_installed_routing_models_message` in
`ollama_routing.py`): which model was passed over and why, or that none can chat. The screen knows these answers by
their words (`noAiSetUpNotice.ts`) and draws a button to the AI tab under them, so a change of wording must change both.

## `power-questions.json`

Questions about the Deck's power, heat or performance, and game questions that only sound like one ("thermal
discouragement beam"), each marked with which it is. The word rules live twice, in `tdp_intent.py` (what the AI is told)
and `presets.ts` (the suggestion buttons). **Why it exists:** a word added on one side only gives a person the notes
without the buttons, or the other way round. Add a missed question here first, then change both sides.

## `ending-cover-answers.json`

Answers to an ending question ("How does Hollow Knight end?") as the back end writes them: the finished
text, with the whole answer inside one hidden block, and what the screen is sent while it streams. The
Python test proves the back end writes exactly these strings; the screen test draws them and proves
nothing of the answer is in plain view until the cover is opened, from the first word on. Change a string
here only after changing what the back end writes (`py_modules/backend/spoilers/ending_question_cover.py`).

`notes_lines` is the same cover on a turn that earns one of the plugin's three fixed lines about the notes: the
line stands above the cover (`put_notes_line_above_cover`). `tests/test_notes_line_above_ending_cover.py` proves
the back end writes them; the screen knows the line by these exact words (`notesLineAboveCover.ts`), so a change
of wording must change both.

## `no-words-answers.json`

The plugin's own words in an answer the AI wrote no sentences in (`py_modules/backend/answer/no_words_answers.py`).
The screen knows such an answer by these exact words (`noWordsAnswer.ts`), so a change of wording must change both. `checklist_alone` is
the saved mark; the screen shows it without its brackets where the checklist is not drawn.

### Known asymmetry, deliberately not in the fixture

The title-name fallback (`State of Emergency`) is reachable in Python but not in TypeScript:
[unwrapAskedEntitySpoilerFences.ts](../../src/features/spoilers/unwrapAskedEntitySpoilerFences.ts) never
passes an `app_name`, so at display time only the AppID arm runs. The two `resolve*` functions
themselves agree — which is what this fixture checks — but the *callers* do not yet. Thread
`app_name` through the answer bubble and this note goes away.
