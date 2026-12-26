#!/bin/sh
# Join the parts into bonsai-board-21.html, the exact file to publish.
# Nothing of the kit is copied. It is read at build time: the page, the picks and the phone files from board 2, the waiting
# marks from board 11. Changed on the way: the page title, the browser storage keys and the list of finished calls (emptied).
cd "$(dirname "$0")"
K=../mockup-board-2/src
B11=../mockup-board-11/src
OUT="${1:-bonsai-board-21.html}"
# This page's own copies of the four font files.
FONT_400="${FONT_400:-8a0cbd2766268722830ed04740a27141}"
FONT_500="${FONT_500:-68bc4f853571b4dea27e8107b4141e94}"
FONT_700="${FONT_700:-d568c268d1433041cfbef1f38b225b8d}"
FONT_900="${FONT_900:-74def141bb7d8c1b6fcba820a25e72e7}"
head_part() {
  sed -e 's|<title>bonsAI Density Board</title>|<title>bonsAI Board 21: six small questions</title><meta name="claude:search" content="A board of mock-ups for the bonsAI Steam Deck plugin, made to be read on a phone. Six small questions, one per tab: where Up goes while you read a long answer, how you learn that an answer was not saved, which picture the round arrow sends, what the connection line says while the AI starts, plain words for Tier 2, and what the Clear box says. Each tab shows today beside other ways. You mark a card Like or Not this, or leave a comment. Dark, Steam-style look; also called a mock-up board or a design picks page.">|' \
      -e "s|afed639823dd49976ed4f5a166fa17c6|$FONT_400|" \
      -e "s|8f2b81fa876e9126970869a94fca9e30|$FONT_500|" \
      -e "s|708bfabe607db0959adf22b2c8a03333|$FONT_700|" \
      -e "s|e295656550c2f0dce20809b0cf9ec4a5|$FONT_900|" "$K/10-head.html"
}
keys() { sed -e 's/bonsai-density-board/bonsai-board-21/; s/bonsai-density-tab/bonsai-board-21-tab/; s/bonsai-density-zoom/bonsai-board-21-zoom/' "$1"; }
{
  echo '<!DOCTYPE html>'
  echo '<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">'
  head_part
  cat "$B11/68-waiting.css" src/60-board.css "$K/18-phone.css" src/69-board-phone.css
  echo '</head><body>'
  cat src/50-body.html
  echo "<script>"
  cat "$K/20-kit.js"
  keys "$K/30-core.js"
  # The photo from the Deck goes into the page itself, as a data address.
  printf 'const T21_PHOTO = "data:image/webp;base64,%s";\n' "$(base64 -w0 src/photos/starting.webp)"
  cat src/71-reading.js src/72-not-saved.js src/73-round-arrow.js src/74-words.js
  # Tab 2 was answered in words, on 24 December: too rare to build anything for.
  sed -e '/^const WT_SAID/,/^};/c\const WT_SAID = { "b21-t2/a2": "Not built" };' -e 's/^const WT_BUILT.*/const WT_BUILT = new Set();/' "$B11/78-waiting.js"
  keys "$K/90-boot.js"
  cat "$K/91-phone.js"
  echo "</script></body></html>"
} > "$OUT"
wc -c "$OUT"
