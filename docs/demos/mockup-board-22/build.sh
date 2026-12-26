#!/bin/sh
# Join the parts into bonsai-board-22.html, the exact file to publish.
# Nothing of the kit is copied. It is read at build time: the page, the picks, the tab bar and the phone files from board 2, the waiting
# marks from board 11. Changed on the way: the page title, the browser storage keys and the list of finished calls (emptied).
cd "$(dirname "$0")"
K=../mockup-board-2/src
B11=../mockup-board-11/src
OUT="${1:-bonsai-board-22.html}"
# This page's own copies of the four font files.
FONT_400="${FONT_400:-67643678128f4920af2b6c0b05598b33}"
FONT_500="${FONT_500:-e0c44cb3a9482e917ecc38a76120f075}"
FONT_700="${FONT_700:-7a902fb9093209cc2f5c8716c3c3c4c9}"
FONT_900="${FONT_900:-0e094d6e326d3f27019439823ca8a3e7}"
head_part() {
  sed -e 's|<title>bonsAI Density Board</title>|<title>bonsAI Board 22: your new features</title><meta name="claude:search" content="A board of mock-ups for the bonsAI Steam Deck plugin, made to be read on a phone. Nine tabs, from easy to complex: switching suggestions off, what a wait is for, asking for a permission in the chat, one control for answers, Did it work, answers that fold into headings, an achievement list, four tabs with plainer names, and short answers first in Auto. You try each drawing by tap and mark the card to build. Dark, Steam-style look; also called a mock-up board or a design picks page.">|' \
      -e "s|afed639823dd49976ed4f5a166fa17c6|$FONT_400|" \
      -e "s|8f2b81fa876e9126970869a94fca9e30|$FONT_500|" \
      -e "s|708bfabe607db0959adf22b2c8a03333|$FONT_700|" \
      -e "s|e295656550c2f0dce20809b0cf9ec4a5|$FONT_900|" "$K/10-head.html"
}
keys() { sed -e 's/bonsai-density-board/bonsai-board-22/; s/bonsai-density-tab/bonsai-board-22-tab/; s/bonsai-density-zoom/bonsai-board-22-zoom/' "$1"; }
{
  echo '<!DOCTYPE html>'
  echo '<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">'
  head_part
  cat "$K/15-kit.css" "$K/16-kit2.css" "$K/17-steam.css" "$B11/68-waiting.css" src/60-board.css src/61-panel.css "$K/18-phone.css" src/69-board-phone.css
  echo '</head><body>'
  cat src/50-body.html
  echo "<script>"
  cat "$K/20-kit.js" "$K/21-kit2.js"
  keys "$K/30-core.js"
  cat src/7*.js
  sed -e '/^const WT_SAID/,/^};/c\const WT_SAID = {};' -e 's/^const WT_BUILT.*/const WT_BUILT = new Set();/' "$B11/78-waiting.js"
  keys "$K/90-boot.js"
  cat "$K/91-phone.js"
  echo "</script></body></html>"
} > "$OUT"
wc -c "$OUT"
