"""Title: The plugin's own words for an answer the AI wrote no sentences in

Purpose: The plugin also puts fixed lines under some answers (a safety line, a line about its notes), and
those are cut before the AI is shown what it said. And now and then the AI writes no sentences: nothing at all, only a set of choices bonsAI could not
read, or only a checklist. The answer then holds one of the plugin's own fixed sentences. This file keeps
those sentences and says whether a saved answer is one of them.
Used for: ollama_service.post_ollama_chat (which sentence an answer gets), and every place that shows the
AI what was said before: the chat's memory and its summary (chat_memory_service), the previous answer of
a bare follow-up (kb_followup_memory) and the refine chips (reply_followup_blocks).
Solves: "No response text." said nothing had come back when a set of choices had and denied the checklist drawn right under it, and it was handed back to the
AI as if the AI had said it. The low-memory warning is the same kind of text: the plugin's sentence where an
answer would be. On the Deck, "Ask anyway" after it got an answer about free memory, because the
warning had gone to the AI as its own earlier answer.
Does not: Decide anything about "Request cancelled.", a stopped answer's own words (chat_memory_service), or drop
the question of a turn the plugin answered (chats/plugin_worded_turns.py does that, for the chat's history).

How it works: the saved answer is the sentence, alone or with the plugin's own notes under it after a
blank line (the notes line, an attachment error). `said_to_the_ai()` gives "" for such an answer. A
checklist alone is different: where the screen draws the checklist it draws no answer, so its sentence is a
mark for the chat's file and stands alone, with nothing under it. The steps themselves are not in the chat's
file (they never were, for any answer), and the AI is told only that its answer was a checklist.

Gotcha: the screen knows these words too (src/features/answer/transcript/noWordsAnswer.ts). Both sides are
checked against tests/contracts/no-words-answers.json.
"""

from __future__ import annotations

import re

# The lines the plugin puts under an answer (or above one that sits whole inside a cover): the safety
# line of destructive_advice_guard, in its old words too, and the three notes lines of
# kb_not_in_notes_notice. The tests build them with the real functions, so a change there is caught.
_NOTES_LINE = r"\*(?:Not in my notes(?: —|\.)|No close match in my notes,|No notes for this game —)[^\n]*\*"
_PLUGIN_LINES = re.compile(
    r"\n\n—\n\*\*bonsAI safety check:\*\*[^\n]*"
    rf"|\n\n—\n{_NOTES_LINE}"
    rf"|\A{_NOTES_LINE}\n\n"
)

NO_RESPONSE_TEXT = "No response text."
UNREAD_CHOICES_TEXT = (
    "The AI wrote only a list of choices, and bonsAI could not read it. "
    "Press the round arrow on your question to ask again."
)
# The screen draws the checklist and no answer. Where the list is not drawn it shows this, without the brackets.
CHECKLIST_ALONE_TEXT = "(The answer is a checklist, with no other words.)"
_CHECKLIST_FOR_THE_AI = "(a checklist of steps, shown on the person's screen)"
# The low-memory warning (ollama_memory_guard.LOW_MEMORY_MESSAGE, which a test holds equal to this) and how it began
# in a chat saved by an older version, which went on with numbers and tips. The screen finds it the same way (lowMemoryNotice.ts).
_LOW_MEMORY_WARNING_STARTS = (
    "Not enough free memory to start the AI, and asking anyway may freeze the Deck.",
    "Not enough free memory to start the AI.",
)


def _holds_only(answer: str, words: str) -> bool:
    text = (answer or "").strip()
    return text == words or text.startswith(words + "\n\n")


def is_unread_choices_answer(answer: str) -> bool:
    """True when ``answer`` is the sentence about choices that could not be read, whole, with nothing after it."""
    return (answer or "").strip() == UNREAD_CHOICES_TEXT


def is_checklist_alone_answer(answer: str) -> bool:
    """True when ``answer`` marks a turn whose whole answer is the checklist drawn under it."""
    return (answer or "").strip() == CHECKLIST_ALONE_TEXT


def is_low_memory_warning(answer: str) -> bool:
    """True when ``answer`` is the low-memory warning, today's wording or the longer one an older chat saved."""
    return (answer or "").lstrip().startswith(_LOW_MEMORY_WARNING_STARTS)


def said_to_the_ai(answer: str) -> str:
    """``answer`` as the AI may be told it: the plugin's own lines cut off, and "" when all its words
    are the plugin's and not the AI's."""
    if _holds_only(answer, NO_RESPONSE_TEXT) or _holds_only(answer, UNREAD_CHOICES_TEXT) or is_low_memory_warning(answer):
        return ""
    if is_checklist_alone_answer(answer):
        return _CHECKLIST_FOR_THE_AI
    return _PLUGIN_LINES.sub("", answer or "")
