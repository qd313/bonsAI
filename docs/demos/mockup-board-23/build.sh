#!/bin/sh
# Join the parts into bonsai-board-23.html, the exact file to publish.
# Nothing of the kit is copied. It is read at build time: the page, the picks and the phone files from board 2, the waiting marks from
# board 11, the drawn pieces of the plugin and the page's look from board 22.
cd "$(dirname "$0")"
K=../mockup-board-2/src
B11=../mockup-board-11/src
B22=../mockup-board-22/src
OUT="${1:-bonsai-board-23.html}"
# This page's own copies of the four font files.
FONT_400="${FONT_400:-9049bdd734e3f6b1ff5484c90fed3cae}"
FONT_500="${FONT_500:-caab415e1e0b74ad88c1010b6407b658}"
FONT_700="${FONT_700:-c578e6279e924b9b8eb4b8201633117e}"
FONT_900="${FONT_900:-a5264ffbcbea8ef083e29dc01cfc8de5}"
head_part() {
  sed -e 's|<title>bonsAI Density Board</title>|<title>bonsAI Board 23: should Deep stay?</title><meta name="claude:search" content="A mock-up board with one question for the bonsAI Steam Deck plugin, made to be read on a phone. Should the long, slow answers called Deep stay? A small table of test results, then three ways side by side, each with its menu and the start of a real answer. You tap the drawings and mark the way to build. Dark, Steam-style look; also called a design picks page.">|' \
      -e "s|afed639823dd49976ed4f5a166fa17c6|$FONT_400|" \
      -e "s|8f2b81fa876e9126970869a94fca9e30|$FONT_500|" \
      -e "s|708bfabe607db0959adf22b2c8a03333|$FONT_700|" \
      -e "s|e295656550c2f0dce20809b0cf9ec4a5|$FONT_900|" "$K/10-head.html"
}
keys() { sed -e 's/bonsai-density-board/bonsai-board-23/; s/bonsai-density-tab/bonsai-board-23-tab/; s/bonsai-density-zoom/bonsai-board-23-zoom/' "$1"; }
{
  echo '<!DOCTYPE html>'
  echo '<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">'
  head_part
  cat "$K/15-kit.css" "$K/16-kit2.css" "$K/17-steam.css" "$B11/68-waiting.css" "$B22/60-board.css" "$B22/61-panel.css" "$K/18-phone.css" "$B22/69-board-phone.css" src/80-one-question.css
  echo '</head><body>'
  cat src/50-body.html
  echo "<script>"
  cat "$K/20-kit.js" "$K/21-kit2.js"
  keys "$K/30-core.js"
  cat "$B22/70-pieces.js" src/74-deep.js
  # board 22's last box ("take the star everywhere") makes no sense with one question
  sed -e 's/^    else panel.append(t22End());$//' "$B22/79-page.js"
  sed -e '/^const WT_SAID/,/^};/c\const WT_SAID = {};' -e 's/^const WT_BUILT.*/const WT_BUILT = new Set();/' "$B11/78-waiting.js"
  keys "$K/90-boot.js"
  cat "$K/91-phone.js"
  echo "</script></body></html>"
} > "$OUT"
wc -c "$OUT"
