"""Cut the pictures of the 0.7.0 look-through out of the Deck's own screenshots.

Used for: build.py. Run this first. It writes <out>/img/v070-*.webp, twice the Deck's size so they stay sharp on a phone.
Every cut starts under the chat's name and leaves out the About section, whose QR code leads to a payment page.
To add a picture for a card that waits: add one line to CUTS with the name the card names in cards.py, run this, then build.py.

  python pictures.py <evidence folder> <drawings folder> <out folder>
"""
import sys
from pathlib import Path

from PIL import Image

L, R = 1534, 1919  # the bonsAI panel's left and right edge on a 1920 x 1080 screenshot

# picture name: list of (screenshot, left, top, right, bottom). Several are put under one another.
CUTS = {
    "v070-menu": [("plan117-N-MENU-3", 832, 440, 1280, 739)],
    "v070-more": [("plan117-C4-MORE-4", L, 176, R, 428)],
    "v070-ask": [("plan117-C4-PERM-WHOLE", L, 680, R, 1040)],
    "v070-ask-list": [("plan117-B4-PERM-DOUBLE", L, 630, R, 945)],
    "v070-ask-save": [("plan117-B4-PERM-DOUBLE-6", 575, 425, 1345, 600)],
    "v070-missing-name": [("plan117-C4-PERM-WHOLE", L, 933, R, 1040)],
    "v070-missing-list": [("plan117-B3-ACH-LIST", L, 112, R, 540)],
    "v070-missing-hidden": [("plan117-B3-ACH-HIDDEN-3", L, 458, R, 806)],
    "v070-tabs-settings": [("plan117-C4-TABS-LANGUAGE-2", L, 48, R, 511)],
    "v070-tabs-open": [("plan117-C4-NAMES-LOOK-3", L, 48, R, 975)],
    "v070-tabs-ai": [("plan117-C4-NAMES-LOOK", L, 48, R, 672)],
    "v070-chips-row": [("plan117-B4-CHIPS-ONE", L, 112, R, 345)],
    "v070-chips-two": [("plan117-B4-CHIPS-LIVE", L, 893, R, 1040)],
    "v070-chips-one": [("plan117-B4-CHIPS-LIVE-4", L, 893, R, 1040)],
    "v070-chips-off": [("plan117-B4-CHIPS-LIVE-3", L, 893, R, 1040)],
    "v070-wait-time": [("plan117-B4-PERM-DOUBLE-2", L, 122, R, 230)],
    "v070-wait-first": [("plan117-B4-PERM-NO-GAME", L, 168, R, 302)],
    "v070-caveman-answer": [("plan117-B4-CAVEMAN-3", L, 176, R, 490)],
    "v070-caveman-box": [("plan117-B4-CAVEMAN-3", L, 893, R, 1040)],
    "v070-caveman-pick": [("plan117-B4-CAVEMAN-2", 770, 350, 1340, 705)],
    "v070-long-folded": [("plan117-C5-WORK-LONG", L, 176, R, 560)],
    "v070-long-open": [("plan117-C5-WORK-LONG-3", L, 154, R, 636)],
    "v070-worked-buttons": [("plan117-C5-WORK-ASKS", L, 713, R, 1040)],
    "v070-green-line": [("plan117-C5-WORK-BEAT", L, 518, R, 933)],
    "v070-which-step": [("plan117-C4-STILL-STUCK-2", L, 612, R, 898)],
    "v070-cover-shut": [("plan117-C5-CV-COVERS-2", L, 172, R, 382)],
}
# The drawings they picked, from mock-up board 22 at three times a phone's size (../mockup-board-22/shoot.mjs).
DRAWN = {
    "v070-drawn-missing": ("missing", 43, 232, 385, 524),
    "v070-drawn-fold": ("fold", 43, 268, 385, 722),
    "v070-drawn-pair": ("pair", 43, 322, 385, 640),
    "v070-drawn-which": ("which", 43, 256, 385, 640),
}


def main() -> None:
    evidence, drawings, out = (Path(a) for a in sys.argv[1:4])
    img = out / "img"
    img.mkdir(parents=True, exist_ok=True)
    for name, parts in CUTS.items():
        cut = [Image.open(evidence / f"{f}.png").convert("RGB").crop(box) for f, *box in parts]
        page = Image.new("RGB", (max(c.width for c in cut), sum(c.height for c in cut)))
        y = 0
        for c in cut:
            page.paste(c, (0, y))
            y += c.height
        page.resize((page.width * 2, page.height * 2), Image.LANCZOS).save(img / f"{name}.webp", quality=88)
    for name, (shot, *box) in DRAWN.items():
        Image.open(drawings / f"{shot}.png").convert("RGB").crop([3 * n for n in box]).save(img / f"{name}.webp", quality=88)
    print(len(CUTS) + len(DRAWN), "pictures")


main()
