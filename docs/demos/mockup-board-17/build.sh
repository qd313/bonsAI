#!/bin/sh
# Join the parts into bonsai-board-17.html, the exact file published to the live page.
# The kit (the page head, the panel styles, the D-pad engine, the boot) is the density board's, read from
# ../mockup-board-2/src at build time rather than copied: changed on the way: the page title,
# the browser storage keys, the four font files' ids. The on-screen D-pad at the page's foot is board 6's,
# read from ../mockup-board-6/src the same way (60-pad.css, 70-pad.js).
# FONT_* below are board 16's four font files. Give the page its own copies when it is published.
# Read from other boards the same way: board 12 (61-ideas.css, 70-pieces.js), board 11 (the AI models box: 51-box.css,
# 52-box.js; the waiting marks: 68-waiting.css, 78-waiting.js, with its list of finished calls emptied), board 13 (the
# dimmed star: 63-star.css) and board 16 (the chat with a stopped question: 61-down.css).
cd "$(dirname "$0")"
K=../mockup-board-2/src
PAD=../mockup-board-6/src
B11=../mockup-board-11/src
B12=../mockup-board-12/src
B13=../mockup-board-13/src
B16=../mockup-board-16/src
OUT="${1:-bonsai-board-17.html}"
FONT_400=fee0bfb0bf6bd966f91641db8929226f
FONT_500=c5aa533235da69129175852be5f8ae84
FONT_700=79d5e5d978b053edb7cc93b81c8c9c26
FONT_900=636f19637db0c17d698e3f181cc84bc7
head_part() {
  sed -e 's|<title>bonsAI Density Board</title>|<title>bonsAI Board 17: three small questions</title><meta name="claude:search" content="A board of clickable mock-ups for the bonsAI Steam Deck plugin. Three small questions, one per tab: which suggestion buttons show after a question about the story, how a question looks when you stopped it before any words came, and the words on a dimmed star when no PC address is typed in. Each tab shows today beside two other ways, at the real size of the Deck. You drive each drawing with an on-screen D-pad and mark a card Like or Not this. Dark, Steam-style look; also called a mock-up board or a design picks page.">|' \
      -e "s|afed639823dd49976ed4f5a166fa17c6|$FONT_400|" \
      -e "s|8f2b81fa876e9126970869a94fca9e30|$FONT_500|" \
      -e "s|708bfabe607db0959adf22b2c8a03333|$FONT_700|" \
      -e "s|e295656550c2f0dce20809b0cf9ec4a5|$FONT_900|" "$K/10-head.html"
}
keys() { sed -e 's/bonsai-density-board/bonsai-board-17/; s/bonsai-density-tab/bonsai-board-17-tab/; s/bonsai-density-zoom/bonsai-board-17-zoom/' "$1"; }
{
  echo '<!DOCTYPE html>'
  echo '<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">'
  head_part
  cat "$K/15-kit.css" "$K/16-kit2.css" "$K/17-steam.css" "$K/43-tabs.css" "$PAD/60-pad.css"
  sed -e 's/tab-b11-/tab-b17-/g' "$B11/51-box.css"
  cat "$B12/61-ideas.css" "$B11/68-waiting.css" "$B13/63-star.css" "$B16/61-down.css"
  for f in src/6*.css; do [ -f "$f" ] && cat "$f"; done
  echo '</head><body>'
  cat src/50-body.html
  echo "<script>"
  cat "$K/20-kit.js" "$K/21-kit2.js"
  keys "$K/30-core.js"
  cat "$K/42-tabs-data.js" "$PAD/70-pad.js" "$B11/52-box.js" "$B12/70-pieces.js"
  for f in src/7*.js; do [ -f "$f" ] && cat "$f"; done
  sed -e '/^const WT_SAID/,/^};/c\const WT_SAID = {};' -e 's/^const WT_BUILT.*/const WT_BUILT = new Set();/' "$B11/78-waiting.js"
  keys "$K/90-boot.js"
  echo "</script></body></html>"
} > "$OUT"
wc -c "$OUT"
