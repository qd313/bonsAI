#!/bin/sh
# Join the parts into bonsai-board-29.html, the exact file to publish.
# Nothing of the kit is copied. It is read at build time: the page, the picks and the phone files from board 2, the waiting marks from
# board 11, the drawn pieces of the plugin and the page's look from board 22, the line with "Undo" from board 25's first tab.
cd "$(dirname "$0")"
K=../mockup-board-2/src
B11=../mockup-board-11/src
B22=../mockup-board-22/src
B25=../mockup-board-25/src
B27=../mockup-board-27/src
OUT="${1:-bonsai-board-29.html}"
# The four font files, the page's own copies.
FONT_400="${FONT_400:-27b9e4d6720740e564cab4d3acdeeb2b}"
FONT_500="${FONT_500:-3894c647d1e1564a1e2cd6eac45c2a41}"
FONT_700="${FONT_700:-bd8941981600285342a4ef6a324e50ab}"
FONT_900="${FONT_900:-da57c20781943e21bbf66498cb0cda65}"
head_part() {
  sed -e 's|<title>bonsAI Density Board</title>|<title>Board 29: the answer and the offer should fit together</title><meta name="claude:search" content="A mock-up board for the bonsAI Steam Deck plugin, made to be read on a phone. One question: when somebody asks for a setting in their own words, should the offer stand in place of an answer, should the AI speak of it, or should it stay as it is? You mark what to build. Dark, Steam-style look; also called a design picks page.">|' \
      -e "s|afed639823dd49976ed4f5a166fa17c6|$FONT_400|" \
      -e "s|8f2b81fa876e9126970869a94fca9e30|$FONT_500|" \
      -e "s|708bfabe607db0959adf22b2c8a03333|$FONT_700|" \
      -e "s|e295656550c2f0dce20809b0cf9ec4a5|$FONT_900|" "$K/10-head.html"
}
keys() { sed -e 's/bonsai-density-board/bonsai-board-29/; s/bonsai-density-tab/bonsai-board-29-tab/; s/bonsai-density-zoom/bonsai-board-29-zoom/' "$1"; }
{
  echo '<!DOCTYPE html>'
  echo '<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">'
  head_part
  cat "$K/15-kit.css" "$K/16-kit2.css" "$K/17-steam.css" "$B11/68-waiting.css" "$B22/60-board.css" "$B22/61-panel.css" "$K/18-phone.css" "$B22/69-board-phone.css" "$B25/81-settings.css" "$B27/81-how-far.css" src/81-together.css
  echo '</head><body>'
  cat src/50-body.html
  echo "<script>"
  cat "$K/20-kit.js" "$K/21-kit2.js"
  keys "$K/30-core.js"
  cat "$B22/70-pieces.js"
  sed -e '/^TABS\.push/,$d' "$B25/71-settings.js"   # its pieces, without its tab
  sed -e '/^TABS\.push/,$d' "$B27/71-how-far.js"
  cat src/71-together.js "$B22/79-page.js"
  sed -e '/^const WT_SAID/,/^};/c\const WT_SAID = {};' -e 's/^const WT_BUILT.*/const WT_BUILT = new Set();/' "$B11/78-waiting.js"
  keys "$K/90-boot.js"
  cat "$K/91-phone.js"
  echo "</script></body></html>"
} > "$OUT"
wc -c "$OUT"
