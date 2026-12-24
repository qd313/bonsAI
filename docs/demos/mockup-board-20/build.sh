#!/bin/sh
# Join the parts into bonsai-board-20.html, the exact file to publish.
# Nothing of the kit is copied. It is read at build time: the page, the picks and the phone files from board 2, the waiting
# marks from board 11. Changed on the way: the page title, the browser storage keys and the list of finished calls (emptied).
cd "$(dirname "$0")"
K=../mockup-board-2/src
B11=../mockup-board-11/src
OUT="${1:-bonsai-board-20.html}"
# The four photos from the Deck go into the page itself, as data addresses.
photos() {
  printf 'const T10_PHOTOS = {'
  for n in normal-line deck-line normal-top deck-top; do printf ' "%s": "data:image/webp;base64,%s",' "$n" "$(base64 -w0 "src/photos/$n.webp")"; done
  echo ' };'
}
# This page's own copies of the four font files.
FONT_400="${FONT_400:-1b2f59a612d4190ccc987bc226d622eb}"
FONT_500="${FONT_500:-2dc19537bfac8a087a8052a306c7fecb}"
FONT_700="${FONT_700:-2fbd1113e3c012be17870a05f1f9d1d7}"
FONT_900="${FONT_900:-b5d79c915f7f8675a33b1f30ef2550bd}"
head_part() {
  sed -e 's|<title>bonsAI Density Board</title>|<title>bonsAI Board 20: three small questions</title><meta name="claude:search" content="A board of mock-ups for the bonsAI Steam Deck plugin, made to be read on a phone. Three small questions, one per tab: what the AI models box should say when the AI on the Deck is off, where the hint under the PC address should stand, and how to allow a model bonsAI does not know. Each tab shows today beside other ways. You mark a card Like or Not this, or leave a comment. Dark, Steam-style look; also called a mock-up board or a design picks page.">|' \
      -e "s|afed639823dd49976ed4f5a166fa17c6|$FONT_400|" \
      -e "s|8f2b81fa876e9126970869a94fca9e30|$FONT_500|" \
      -e "s|708bfabe607db0959adf22b2c8a03333|$FONT_700|" \
      -e "s|e295656550c2f0dce20809b0cf9ec4a5|$FONT_900|" "$K/10-head.html"
}
keys() { sed -e 's/bonsai-density-board/bonsai-board-20/; s/bonsai-density-tab/bonsai-board-20-tab/; s/bonsai-density-zoom/bonsai-board-20-zoom/' "$1"; }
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
  photos
  cat src/71-box-says.js src/72-address-hint.js src/73-own-model.js
  sed -e '/^const WT_SAID/,/^};/c\const WT_SAID = {};' -e 's/^const WT_BUILT.*/const WT_BUILT = new Set();/' "$B11/78-waiting.js"
  keys "$K/90-boot.js"
  cat "$K/91-phone.js"
  echo "</script></body></html>"
} > "$OUT"
wc -c "$OUT"
