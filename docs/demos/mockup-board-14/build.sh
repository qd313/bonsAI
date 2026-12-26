#!/bin/sh
# Join the parts into bonsai-board-14.html, the exact file published to the live page.
# The kit (the page head, the panel styles, the D-pad engine, the boot) is the density board's, read from
# ../mockup-board-2/src at build time rather than copied: changed on the way: the page title,
# the browser storage keys, the four font files' ids. The on-screen D-pad at the page's foot is board 6's,
# read from ../mockup-board-6/src the same way (60-pad.css, 70-pad.js).
# FONT_* below are this page's own copies of the four font files (copied from board 12's page on 2026-12-22).
# Read from other boards the same way: board 12's idea pieces (61-ideas.css, 70-pieces.js), board 13's folded rows
# (53-page.css) and board 11's waiting marks (68-waiting.css, 78-waiting.js, with its list of finished calls emptied).
cd "$(dirname "$0")"
K=../mockup-board-2/src
PAD=../mockup-board-6/src
B11=../mockup-board-11/src
B12=../mockup-board-12/src
B13=../mockup-board-13/src
OUT="${1:-bonsai-board-14.html}"
FONT_400=affacaeddebb20f1f1512b84e5591440
FONT_500=ab5945ee5840d9c178c448517a028e8b
FONT_700=25552dfe9637f6fe20348483c5d53c96
FONT_900=fd4895f43bf6b5cee386c55eb0529238
head_part() {
  sed -e 's|<title>bonsAI Density Board</title>|<title>bonsAI Board 14: the simpler app</title><meta name="claude:search" content="A board of clickable mock-ups for making the bonsAI Steam Deck plugin simpler: one control for answers, asking for a permission in the chat, and fewer tabs with plainer names. Each question shows the plugin as it is today beside two or three other ways, at the real size of the Deck. You drive each drawing by tap or with an on-screen D-pad and mark a card Like or Not this. Dark, Steam-style look; also called a mock-up board or a design picks page.">|' \
      -e "s|afed639823dd49976ed4f5a166fa17c6|$FONT_400|" \
      -e "s|8f2b81fa876e9126970869a94fca9e30|$FONT_500|" \
      -e "s|708bfabe607db0959adf22b2c8a03333|$FONT_700|" \
      -e "s|e295656550c2f0dce20809b0cf9ec4a5|$FONT_900|" "$K/10-head.html"
}
keys() { sed -e 's/bonsai-density-board/bonsai-board-14/; s/bonsai-density-tab/bonsai-board-14-tab/; s/bonsai-density-zoom/bonsai-board-14-zoom/' "$1"; }
{
  echo '<!DOCTYPE html>'
  echo '<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">'
  head_part
  cat "$K/15-kit.css" "$K/16-kit2.css" "$K/17-steam.css" "$K/43-tabs.css" "$PAD/60-pad.css"
  cat "$B12/61-ideas.css" "$B13/53-page.css" "$B11/68-waiting.css"
  for f in src/6*.css; do [ -f "$f" ] && cat "$f"; done
  echo '</head><body>'
  cat src/50-body.html
  echo "<script>"
  cat "$K/20-kit.js" "$K/21-kit2.js"
  keys "$K/30-core.js"
  cat "$K/42-tabs-data.js" "$PAD/70-pad.js"
  sed -e 's/"start here"/"suggested"/' "$B12/70-pieces.js"
  for f in src/7*.js; do [ -f "$f" ] && cat "$f"; done
  sed -e '/^const WT_SAID/,/^};/c\const WT_SAID = {};' -e 's/^const WT_BUILT.*/const WT_BUILT = new Set();/' "$B11/78-waiting.js"
  keys "$K/90-boot.js"
  echo "</script></body></html>"
} > "$OUT"
wc -c "$OUT"
