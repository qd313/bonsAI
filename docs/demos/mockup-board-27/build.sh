#!/bin/sh
# Join the parts into bonsai-board-27.html, the exact file to publish.
# Nothing of the kit is copied. It is read at build time: the page, the picks and the phone files from board 2, the waiting marks from
# board 11, the drawn pieces of the plugin and the page's look from board 22, the line with "Undo" from board 25's first tab.
cd "$(dirname "$0")"
K=../mockup-board-2/src
B11=../mockup-board-11/src
B22=../mockup-board-22/src
B25=../mockup-board-25/src
OUT="${1:-bonsai-board-27.html}"
# The four font files. These ids are board 25's: the page needs its own copies once it is published. Put their ids here then.
FONT_400="${FONT_400:-a5b4134645b044001e004eabbc8210ff}"
FONT_500="${FONT_500:-eb00fa8e9f95fb5f21f841ac82564cb8}"
FONT_700="${FONT_700:-560c0698db0a854d2b974a71e4379151}"
FONT_900="${FONT_900:-446e322eb01e046b669ea8676b0abf4c}"
head_part() {
  sed -e 's|<title>bonsAI Density Board</title>|<title>Board 27: settings by asking, how should it go on?</title><meta name="claude:search" content="A mock-up board for the bonsAI Steam Deck plugin, made to be read on a phone. One question: how far should changing a setting by asking for it go? Four ways are drawn step by step: short orders only, an offer under the normal answer, both, or not in this version. You mark what to build. Dark, Steam-style look; also called a design picks page.">|' \
      -e "s|afed639823dd49976ed4f5a166fa17c6|$FONT_400|" \
      -e "s|8f2b81fa876e9126970869a94fca9e30|$FONT_500|" \
      -e "s|708bfabe607db0959adf22b2c8a03333|$FONT_700|" \
      -e "s|e295656550c2f0dce20809b0cf9ec4a5|$FONT_900|" "$K/10-head.html"
}
keys() { sed -e 's/bonsai-density-board/bonsai-board-27/; s/bonsai-density-tab/bonsai-board-27-tab/; s/bonsai-density-zoom/bonsai-board-27-zoom/' "$1"; }
{
  echo '<!DOCTYPE html>'
  echo '<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">'
  head_part
  cat "$K/15-kit.css" "$K/16-kit2.css" "$K/17-steam.css" "$B11/68-waiting.css" "$B22/60-board.css" "$B22/61-panel.css" "$K/18-phone.css" "$B22/69-board-phone.css" "$B25/81-settings.css" src/81-how-far.css
  echo '</head><body>'
  cat src/50-body.html
  echo "<script>"
  cat "$K/20-kit.js" "$K/21-kit2.js"
  keys "$K/30-core.js"
  cat "$B22/70-pieces.js"
  sed -e '/^TABS\.push/,$d' "$B25/71-settings.js"   # its pieces, without its tab
  cat src/71-how-far.js "$B22/79-page.js"
  sed -e '/^const WT_SAID/,/^};/c\const WT_SAID = {};' -e 's/^const WT_BUILT.*/const WT_BUILT = new Set();/' "$B11/78-waiting.js"
  keys "$K/90-boot.js"
  cat "$K/91-phone.js"
  echo "</script></body></html>"
} > "$OUT"
wc -c "$OUT"
