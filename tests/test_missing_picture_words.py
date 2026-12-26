"""Title: What an answer says when its picture is gone

Purpose: Ask with a picture whose file has been deleted, through the real reading of the file and the real answer
path, and check the text a person is sent: one plain sentence, with no file path and no bracketed error label.
Used for: backend/media/screenshot_media.py (the words) and format_ai_response in backend/prompts/ollama_prompts.py
(how they are added).
Solves: plan 116 lane RA: a question asked again after its picture was deleted ended with "[Attachment errors:
Attachment file not found: /home/...]".
Does not: Draw the answer.
"""

import os
import tempfile
import unittest

from backend.media.screenshot_media import prepare_attachment_images
from fake_ollama_stream import ask_with_fake_pieces

SENTENCE = "The picture could not be found, so it was not sent."


class MissingPictureWordsTests(unittest.TestCase):
    def test_the_answer_ends_with_one_plain_sentence_and_no_path(self) -> None:
        with tempfile.TemporaryDirectory() as folder:
            gone = os.path.join(folder, "deleted-screenshot.jpg")
            images, _warnings, errors = prepare_attachment_images([{"path": gone}], "low")
            out = ask_with_fake_pieces("God of War.", mode="speed", attachment_errors=errors)
        self.assertEqual(images, [], "nothing is sent in its place")
        self.assertEqual(out["response"], f"God of War.\n\n{SENTENCE}")


if __name__ == "__main__":
    unittest.main()
