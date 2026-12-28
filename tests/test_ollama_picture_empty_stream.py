"""What the answer box says when Ollama closes the stream with nothing (plan 97, lane L1).

With a picture attached, the Deck's AI can run the graphics chip out of memory while it reads the
picture and then closes the stream with no answer. The person used to read "incomplete stream",
which says nothing they can act on. With a picture in the request the box now says the picture was
too big and what to try; a question with no picture says that no answer arrived.

With the AI on a PC there is no "Close your game": the Deck's game does not use that machine's memory
(plan 118, package 23).
"""

import unittest
from unittest.mock import MagicMock, patch

from backend.ask.ollama_service import post_ollama_chat
from fake_ollama_stream import ndjson_response

PICTURE_WORDS = "The picture was too big for the AI to read."
# Picked on mock-up board 13, tab 4: one message for every picture quality, letter for letter.
PICTURE_MESSAGE = (
    "The picture was too big for the AI to read. Close your game, or set Picture quality to "
    "Save memory in Settings. Then ask again."
)
PC_PICTURE_MESSAGE = (
    "The picture was too big for the AI to read. Set Picture quality to Save memory in Settings. "
    "Then ask again."
)
NO_PICTURE_WORDS = "No answer arrived. The connection to the AI was lost."
DECK_URL = "http://127.0.0.1:11434/api/chat"
PICTURE_QUESTION = [{"role": "user", "content": "what is this?", "images": ["aGVsbG8="]}]


def _ask_and_get_empty_stream(messages: list, url: str = DECK_URL) -> dict:
    """Ask once; the fake Ollama answers with an empty stream (no text, no done line)."""
    with patch(
        "backend.ask.ollama_chat_stream.urllib.request.urlopen",
        return_value=ndjson_response([]),
    ):
        return post_ollama_chat(
            url,
            "vision:test",
            messages,
            60,
            [],
            [],
            [],
            [],
            MagicMock(),
            "speed",
            "5m",
            cancel_requested=lambda: False,
        )


class EmptyStreamWithAPictureTests(unittest.TestCase):
    def test_a_picture_question_with_an_empty_stream_says_the_picture_was_too_big(self) -> None:
        out = _ask_and_get_empty_stream(PICTURE_QUESTION)
        self.assertFalse(out.get("success"))
        text = out.get("response", "")
        self.assertEqual(text, PICTURE_MESSAGE)

    def test_every_way_of_writing_this_deck_keeps_close_your_game(self) -> None:
        for url in ("http://localhost:11434/api/chat", "http://[::1]:11434/api/chat"):
            with self.subTest(url=url):
                out = _ask_and_get_empty_stream(PICTURE_QUESTION, url)
                self.assertEqual(out.get("response", ""), PICTURE_MESSAGE)

    def test_with_the_ai_on_a_pc_it_does_not_say_to_close_the_game(self) -> None:
        out = _ask_and_get_empty_stream(PICTURE_QUESTION, "http://192.168.1.50:11434/api/chat")
        self.assertFalse(out.get("success"))
        self.assertEqual(out.get("response", ""), PC_PICTURE_MESSAGE)

    def test_a_text_only_question_does_not_name_a_picture(self) -> None:
        out = _ask_and_get_empty_stream([{"role": "user", "content": "what is this?"}])
        self.assertFalse(out.get("success"))
        text = out.get("response", "")
        self.assertIn(NO_PICTURE_WORDS, text)
        self.assertNotIn(PICTURE_WORDS, text)

    def test_an_empty_images_list_counts_as_no_picture(self) -> None:
        out = _ask_and_get_empty_stream([{"role": "user", "content": "hi", "images": []}])
        self.assertIn(NO_PICTURE_WORDS, out.get("response", ""))


if __name__ == "__main__":
    unittest.main()
