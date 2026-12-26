#!/bin/sh
# Join the parts into bonsai-board-24.html, the exact file to publish.
# Nothing of the kit is copied. It is read at build time: the page, the picks and the phone files from board 2, the waiting marks from
# board 11, the drawn pieces of the plugin and the page's look from board 22.
cd "$(dirname "$0")"
K=../mockup-board-2/src
B11=../mockup-board-11/src
B22=../mockup-board-22/src
OUT="${1:-bonsai-board-24.html}"
# This page's own copies of the four font files.
FONT_400="${FONT_400:-60639e716c814d1924f174b19b7fff93}"
FONT_500="${FONT_500:-64cc65434db8304aa376c3bd5f34adec}"
FONT_700="${FONT_700:-eae0a60620f5df7bb4cde59f7ed71a27}"
FONT_900="${FONT_900:-1b3372f7ccba1edfb3102c3838bcd049}"
head_part() {
  sed -e 's|<title>bonsAI Density Board</title>|<title>Board 24: a name and five small looks</title><meta name="claude:search" content="A mock-up board for the bonsAI Steam Deck plugin, made to be read on a phone. Tab 1 asks for one name out of three for the built-in library of notes. Tabs 2 to 6 show five small fixes, today over the new look. You mark what to build or write a note. Dark, Steam-style look; also called a design picks page.">|' \
      -e "s|afed639823dd49976ed4f5a166fa17c6|$FONT_400|" \
      -e "s|8f2b81fa876e9126970869a94fca9e30|$FONT_500|" \
      -e "s|708bfabe607db0959adf22b2c8a03333|$FONT_700|" \
      -e "s|e295656550c2f0dce20809b0cf9ec4a5|$FONT_900|" "$K/10-head.html"
}
keys() { sed -e 's/bonsai-density-board/bonsai-board-24/; s/bonsai-density-tab/bonsai-board-24-tab/; s/bonsai-density-zoom/bonsai-board-24-zoom/' "$1"; }
{
  echo '<!DOCTYPE html>'
  echo '<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">'
  head_part
  cat "$K/15-kit.css" "$K/16-kit2.css" "$K/17-steam.css" "$B11/68-waiting.css" "$B22/60-board.css" "$B22/61-panel.css" "$K/18-phone.css" "$B22/69-board-phone.css" src/80-names.css
  echo '</head><body>'
  cat src/50-body.html
  echo "<script>"
  cat "$K/20-kit.js" "$K/21-kit2.js"
  keys "$K/30-core.js"
  cat "$B22/70-pieces.js" src/74-names.js src/75-small-looks.js
  # board 22's last box, with this page's words
  sed -e 's/That was the last one\..*look at\./That was the last one./' "$B22/79-page.js"
  sed -e '/^const WT_SAID/,/^};/c\const WT_SAID = {};' -e 's/^const WT_BUILT.*/const WT_BUILT = new Set();/' "$B11/78-waiting.js"
  keys "$K/90-boot.js"
  cat "$K/91-phone.js"
  echo "</script></body></html>"
} > "$OUT"
wc -c "$OUT"
