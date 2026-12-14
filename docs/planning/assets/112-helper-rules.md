# Plan 112 — the rules every helper reads

For the helpers of [plan 112](../112-clean-up-round-four.md), clean-up round four. The one running the session
puts this page's path in every task. It is short on purpose: read all of it before you touch anything.

**Read first:** [docs/agents/clean-up-helpers.md](../../agents/clean-up-helpers.md), "Rules for every helper",
rules 1 to 11. Every one applies here (your own copy of the repo, absolute paths, install nothing, light checks
only, one change per commit, your files only, something is allowed to stay, check every claim, never edit the
roadmap or testing documents, plain commit messages, a short report). This page adds what plan 112 changes.

## 1. The one promise

**Nothing a player can see or press changes.** No label, no setting, no default, no D-pad route, no timing, no
word the AI is told. If the only way to do your job would change one of those, stop and report. A clean-up
commit that changes behaviour is the one way this plan can hurt the plugin.

## 2. One kind of change per commit, and the proof for each kind

Say the kind in the commit title's first word. Run the proof before you commit. A proof that fails is a stop,
not a thing to work around.

| Kind (title starts with) | What may change | The proof you run |
|---|---|---|
| `Docs:` | Only the documents your task names | `python scripts/docs_toc.py --check`; every link you wrote opens a real file; your fact list (rule 4) is complete |
| `Comments:` | Only comments and docstrings in your files | `python scripts/comment_only_check.py <your base commit> HEAD` reports code unchanged; `npx tsc --noEmit`; `python scripts/check_headers.py --level full` |
| `Move:` | Only where a file or a block lives, and the paths that name it | `python scripts/check_move_commit.py HEAD` for a whole-file move; the type check; the moved files' own tests |
| `Tests:` | Only test files and the shared test helpers your task names | Your test files by name pass (`npx vitest run <files> --maxWorkers=2`, or the Python modules you touched); the list of test names is the same before and after, except the names your report lists |
| `Remove:` | Deleting code your task's list names as unused | Search every tracked file for each name first, scripts and documents included; the type check; your own tests; `npx knip` shows no new unused export |
| `Share:` or `Change:` | A real code change your task describes | The type check; your own tests; `node scripts/check-focus-patterns.mjs` when `src/` changed; `python scripts/ratchet.py check`; `python scripts/growth_limit.py`; the header check |

Never the full test sets and never `python scripts/verify.py --quick`: the session runs those once, at landing.
End every test process you start.

## 3. Comments: what the code does now, and why

The explanations in this code stay. They are there on purpose, about three lines in ten. Your job is to make
each one useful to a person reading the code today.

- **Say what the code does now and why it has to.** Not the story of how it got here.
- **Take out the references:** plan numbers, dates, lane names, test-row names, decision numbers, commit hashes,
  "the first fix", "used to". The story is in the commit history and the workshop repo.
- **Keep the reason.** "Plan 96 block D found the ring sticks here" becomes "The ring sticks here unless ...".
  If a comment is a reference wrapped round a real reason, keep the reason in plain words.
- **Keep a pointer only when a reader needs the proof of a measured value** (a number that looks wrong without
  it). One pointer, at the value.
- **Never invent a reason.** If the old comment does not say why and the code does not show it, keep the old
  words minus the reference and list the place in your report under "Reason not stated". A confident guess is
  worse than a gap.
- **Do not shorten a good explanation to save lines.** No size number constrains a comment.
- **Never touch code in a `Comments:` commit,** not even to tidy a blank line. The proof compares the code with
  the comments taken out, character by character.

## 4. Documents: write from a fact list

Before you rewrite a section, list its facts and rules, one line each. After the rewrite, mark every line:
**kept** (where), **moved to history** (which workshop file), or **dropped on purpose** (why: out of date, said
elsewhere, and where). Hand the list back with your report; the auditor reads it against the old text.

- Never change a number, a name, a path, a command or a setting's wording without checking it in the code.
- A dated story is cut down to **what to do**, plus **one sentence of why**. The full story moves to the
  workshop; it is not deleted.
- Plain everyday language. Short sentences. What a person would notice comes before any term of art.
- A rule said in two documents stays in one, and the other links to it. Your task says which one keeps it.

## 5. Tests: nothing stops running

A merged test file runs every test its parts ran. Before you start, save the list of test names in your files;
after, save it again; your report gives both counts and names every test you removed, renamed or added, with the
reason. A stand-in shared by many files must behave the same as each copy it replaces: when a copy differs, keep
that file's own stand-in and say so. A test that cannot fail is a finding (rule 7), not something to delete
quietly.

## 6. Haiku helpers

Your task names exact files and line ranges. Read nothing else. Never read a file over 400 lines whole; send
long output to a file and read its end. Never edit a document. Stop and report after about ten files or forty
tool calls, or when a check would run longer than a few minutes: the session passes the rest to a Sonnet helper
with your notes.

## 7. When you find something wrong

A bug a player would meet, a test that cannot fail, a document that the code contradicts, a check that passes
on everything: **do not fix it inside a clean-up commit.** Write it in your report under **Found**: what it is,
where (file and line), how you know, and how sure you are. The session puts it on the roadmap, gives it a
helper of its own, and asks for a second opinion before anything hard is set aside.

## 8. Your report

In plain language, short:

1. Commits (hash and title), in order.
2. The proof for each (the command and its last line).
3. Kept on purpose, and why.
4. Reason not stated (comments) or the fact list (documents) or the test-name counts (tests).
5. Found (rule 7).
6. Anything outside your file list that needs a change, which you did not make.
7. What a person reading these files tomorrow would notice is better.

## 9. For the auditor (Fable 5.2, high)

You check helpers' finished work before it lands. You read; you never edit, land, or write to the maintainer.
Each task gives you a batch: the branches, the commit each was cut from, each helper's brief and its report.

For each branch, answer in this order, and stop at the first "no":

1. **Did it stay inside its file list?** (`git diff --stat <base>..<branch>`)
2. **Does each commit's proof really pass?** Run the proof from rule 2 yourself. Do not take the report's word.
3. **Is the promise kept** (rule 1)? A `Comments:` commit is settled by its proof. For every other kind, read
   the change for anything a player could notice, and for a `Remove:` search for each removed name yourself.
4. **Is the work true?**
   - Comments: read one changed comment in five against the code. Does the code do what the comment now says?
     Was a reason invented? Was a reason lost?
   - Documents: read the fact list against the OLD text. Is a fact gone that the list does not name? Check one
     kept fact in five against the code.
   - Tests: compare the two lists of test names. Open three merged files and check that a shared stand-in did
     not hide a difference between the files it replaced.
5. **Is it better for a reader?** One sentence.

Give one verdict per branch: **LAND**, **FIX FIRST** (the exact list), or **STOP** (why). Keep it short. About
forty tool calls per batch.

## 10. For the second opinion (Fable 5.2, max)

[docs/agents/advisor.md](../../agents/advisor.md) says how a consult works: one bounded question, one
recommendation, the reason, and what would change your mind. The plan's § 5 lists when the session must ask.
Every consult is logged in the plan's run log.
