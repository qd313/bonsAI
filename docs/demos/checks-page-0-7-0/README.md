# The round "0.7.0" on the maintainer's checks page

A look-through of what is new in 0.7.0, made on 25 December 2026 to be read on a phone. It is one round of the private page
https://claude.ai/artifact/8hhevjkTdcGhq8gzDHZ419 (slug `3e5ec678-b219-439d-b952-139d75ff2db4`). Nothing on it waits for an answer.

| File | What it holds |
|---|---|
| `cards.py` | Every word on the page, the ids and the names of the pictures |
| `pictures.py` | Where each picture is cut from a Deck screenshot. Private things are left outside the cut |
| `build.py` | Checks every word against the code and release 0.6.0, then puts the round into the live page |

Marks and notes are in the collection `results`, under the ids in `cards.py`: `state` is `pass`, `fail` or empty, `note` is the text.

**Add a picture to a card that waits.** Its name is already in `cards.py`. Since 25 December, evening, no card waits.

1. Add a line with that name to `CUTS` in `pictures.py`. Look at the cut at full size before it goes anywhere.
2. Save the live page's `index.html`, then run `python pictures.py <evidence> <drawings> <out>` and `python build.py <live index.html> <out>`.
   `<out>` also needs the pictures made before (`img/v070-*.webp`, from the live page), or their cards read as waiting. The drawings are phone pictures of mock-up board 22.
3. Publish `index.html` and the new picture to the slug with `publish_files`, and nothing in `remove`. The other pictures stay.

The pictures themselves are not in the repo. The screenshots are in the workshop's `test-evidence`.
