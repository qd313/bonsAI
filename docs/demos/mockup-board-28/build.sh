#!/bin/sh
# Join the parts into bonsai-board-28.html, the exact file to publish.
# Nothing of the kit is copied. It is read at build time: the page, the picks and the phone files from board 2, the waiting marks from
# board 11, the drawn pieces of the plugin and the page's look from board 22, the look of the AI tab from board 25's second tab.
cd "$(dirname "$0")"
K=../mockup-board-2/src
B11=../mockup-board-11/src
B22=../mockup-board-22/src
B25=../mockup-board-25/src
OUT="${1:-bonsai-board-28.html}"
# The four font files, the page's own copies.
FONT_400="${FONT_400:-1099ebf72296350055605eaece9eb863}"
FONT_500="${FONT_500:-614506f8379bf26cf86b93bc93b10762}"
FONT_700="${FONT_700:-2396d2491131e5cedeaa1e26e9134d44}"
FONT_900="${FONT_900:-77f6848b0768dd5b78b730593418b2f3}"
head_part() {
  sed -e 's|<title>bonsAI Density Board</title>|<title>Board 28: three small calls</title><meta name="claude:search" content="A mock-up board for the bonsAI Steam Deck plugin, made to be read on a phone. Three small questions, one per tab: what Cancel should do in the box about the starter models, what stands under your question while the AI thinks, and what the Search tab says when the search did not work. Each way is drawn step by step. You mark what to build. Dark, Steam-style look; also called a design picks page.">|' \
      -e "s|afed639823dd49976ed4f5a166fa17c6|$FONT_400|" \
      -e "s|8f2b81fa876e9126970869a94fca9e30|$FONT_500|" \
      -e "s|708bfabe607db0959adf22b2c8a03333|$FONT_700|" \
      -e "s|e295656550c2f0dce20809b0cf9ec4a5|$FONT_900|" "$K/10-head.html"
}
keys() { sed -e 's/bonsai-density-board/bonsai-board-28/; s/bonsai-density-tab/bonsai-board-28-tab/; s/bonsai-density-zoom/bonsai-board-28-zoom/' "$1"; }
{
  echo '<!DOCTYPE html>'
  echo '<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">'
  head_part
  cat "$K/15-kit.css" "$K/16-kit2.css" "$K/17-steam.css" "$B11/68-waiting.css" "$B22/60-board.css" "$B22/61-panel.css" "$K/18-phone.css" "$B22/69-board-phone.css" "$B25/82-no-answer.css" src/81-three-calls.css
  echo '</head><body>'
  cat src/50-body.html
  echo "<script>"
  cat "$K/20-kit.js" "$K/21-kit2.js"
  keys "$K/30-core.js"
  cat "$B22/70-pieces.js" src/70-steps.js src/71-cancel.js src/72-thinking.js src/73-search.js
  # board 22's last box, with this page's words
  sed -e 's/That was the last one\..*look at\./That was the last one./' "$B22/79-page.js"
  sed -e '/^const WT_SAID/,/^};/c\const WT_SAID = {};' -e 's/^const WT_BUILT.*/const WT_BUILT = new Set();/' "$B11/78-waiting.js"
  keys "$K/90-boot.js"
  cat "$K/91-phone.js"
  echo "</script></body></html>"
} > "$OUT"
wc -c "$OUT"
