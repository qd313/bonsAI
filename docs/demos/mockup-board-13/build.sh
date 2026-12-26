#!/bin/sh
# Join the parts into bonsai-board-13.html, the exact file published to the live page.
# The kit (the page head, the panel styles, the D-pad engine, the boot) is the density board's, read from
# ../mockup-board-2/src at build time rather than copied, with three things changed on the way: the page title,
# the browser storage keys, and the four font files' ids. The on-screen D-pad at the page's foot is board 6's,
# read from ../mockup-board-6/src the same way (60-pad.css, 70-pad.js).
# FONT_* below are this page's own copies of the four font files (copied from board 11's page on 2026-12-22).
# Board 11's AI models box and card helpers (its 51-box.css and 52-box.js) are read the same way, with the tab ids changed.
# ONLY=3 sh build.sh check-t3.html builds a page with tab 3 alone (files 63-*.css and 73-*.js; the shared files 53 are always in): helpers check their own tab this way.
cd "$(dirname "$0")"
K=../mockup-board-2/src
PAD=../mockup-board-6/src
B11=../mockup-board-11/src
OUT="${1:-bonsai-board-13.html}"
FONT_400=458a68fd0b9622803e80b417f6512414
FONT_500=d72ce99fd3973f26fc24c3fffc81222a
FONT_700=8ec62e32bcb01bcc55a149fc3f30706a
FONT_900=5ac803ddd73bcd78eb44636b507c6291
head_part() {
  sed -e 's|<title>bonsAI Density Board</title>|<title>bonsAI Board 13: six small calls</title><meta name="claude:search" content="A board of clickable mock-ups for the bonsAI Steam Deck plugin: two menus that get cut off, a star that does nothing, and three sets of unclear words. Each tab asks one question and shows what the plugin does today beside one to three other ways, at the real size of the Deck. You drive each drawing with an on-screen D-pad and mark a card Like or Not this. Dark, Steam-style look; also called a mock-up board or a design picks page.">|' \
      -e "s|afed639823dd49976ed4f5a166fa17c6|$FONT_400|" \
      -e "s|8f2b81fa876e9126970869a94fca9e30|$FONT_500|" \
      -e "s|708bfabe607db0959adf22b2c8a03333|$FONT_700|" \
      -e "s|e295656550c2f0dce20809b0cf9ec4a5|$FONT_900|" "$K/10-head.html"
}
keys() { sed -e 's/bonsai-density-board/bonsai-board-13/; s/bonsai-density-tab/bonsai-board-13-tab/; s/bonsai-density-zoom/bonsai-board-13-zoom/' "$1"; }
{
  echo '<!DOCTYPE html>'
  echo '<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">'
  head_part
  cat "$K/15-kit.css" "$K/16-kit2.css" "$K/17-steam.css" "$K/43-tabs.css" "$PAD/60-pad.css"
  sed -e "s/tab-b11-/tab-b13-/g" "$B11/51-box.css"
  cat src/53-page.css
  for f in src/6${ONLY}*.css; do [ -f "$f" ] && cat "$f"; done
  echo '</head><body>'
  cat src/50-body.html
  echo "<script>"
  cat "$K/20-kit.js" "$K/21-kit2.js"
  keys "$K/30-core.js"
  cat "$K/42-tabs-data.js" "$PAD/70-pad.js" "$B11/52-box.js" src/53-page.js
  for f in src/7${ONLY}*.js; do [ -f "$f" ] && cat "$f"; done
  keys "$K/90-boot.js"
  echo "</script></body></html>"
} > "$OUT"
wc -c "$OUT"
