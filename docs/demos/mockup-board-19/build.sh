#!/bin/sh
# Join the parts into bonsai-board-19.html, the exact file to publish.
# Nothing of the kit is copied. It is read at build time from the boards that own it: the kit from board 2, the D-pad from
# board 6, the AI models box and the waiting marks from board 11, the panel pieces from board 12, the folded tab and the
# pop-up from board 13, the chat from board 16, the suggestion buttons and the small card helpers from board 17.
# Changed on the way: the page title, the browser storage keys, the tab ids and the list of finished calls (emptied).
# FONT_* below are this page's own copies of the four font files.
cd "$(dirname "$0")"
K=../mockup-board-2/src
PAD=../mockup-board-6/src
B11=../mockup-board-11/src
B12=../mockup-board-12/src
B13=../mockup-board-13/src
B16=../mockup-board-16/src
B17=../mockup-board-17/src
OUT="${1:-bonsai-board-19.html}"
FONT_400=7e07dd223a0ca103a6bd80062586f086
FONT_500=0306a4df1443bd6b7c096583ea91d71f
FONT_700=dc1916976c0b8823f9d5d16fd4d1e900
FONT_900=0403567428ca4c9841b1cfbe7bc81c3e
head_part() {
  sed -e 's|<title>bonsAI Density Board</title>|<title>bonsAI Board 19: four times the plugin says the wrong thing, or nothing</title><meta name="claude:search" content="A board of clickable mock-ups for the bonsAI Steam Deck plugin. Four small questions, one per tab: the AI models box that says no models are installed when the AI did not answer, summing up a chat without a word on screen, a message that hides why a community copy was not used, and a test list on the Developer tab that is too short to work. Each tab shows today beside other ways, at the real size of the Deck. You drive each drawing with an on-screen D-pad and mark a card Like or Not this. Dark, Steam-style look; also called a mock-up board or a design picks page.">|' \
      -e "s|afed639823dd49976ed4f5a166fa17c6|$FONT_400|" \
      -e "s|8f2b81fa876e9126970869a94fca9e30|$FONT_500|" \
      -e "s|708bfabe607db0959adf22b2c8a03333|$FONT_700|" \
      -e "s|e295656550c2f0dce20809b0cf9ec4a5|$FONT_900|" "$K/10-head.html"
}
keys() { sed -e 's/bonsai-density-board/bonsai-board-19/; s/bonsai-density-tab/bonsai-board-19-tab/; s/bonsai-density-zoom/bonsai-board-19-zoom/' "$1"; }
{
  echo '<!DOCTYPE html>'
  echo '<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">'
  head_part
  cat "$K/15-kit.css" "$K/16-kit2.css" "$K/17-steam.css" "$K/43-tabs.css" "$PAD/60-pad.css"
  sed -e 's/tab-b11-/tab-b19-/g' "$B11/51-box.css"
  cat "$B12/61-ideas.css" "$B11/68-waiting.css" "$B13/53-page.css" "$B13/63-star.css" "$B16/61-down.css"
  sed -e 's/tab-b17-/tab-b19-/g' "$B17/61-small.css"
  for f in src/6*.css; do [ -f "$f" ] && cat "$f"; done
  cat "$K/18-phone.css"
  echo '</head><body>'
  cat src/50-body.html
  echo "<script>"
  cat "$K/20-kit.js" "$K/21-kit2.js"
  keys "$K/30-core.js"
  cat "$K/42-tabs-data.js" "$PAD/70-pad.js" "$B11/52-box.js" "$B13/53-page.js" "$B12/70-pieces.js" "$B17/70-shared.js"
  for f in src/7*.js; do [ -f "$f" ] && cat "$f"; done
  sed -e '/^const WT_SAID/,/^};/c\const WT_SAID = {};' -e 's/^const WT_BUILT.*/const WT_BUILT = new Set();/' "$B11/78-waiting.js"
  keys "$K/90-boot.js"
  cat "$K/91-phone.js"
  echo "</script></body></html>"
} > "$OUT"
wc -c "$OUT"
