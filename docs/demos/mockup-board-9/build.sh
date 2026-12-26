#!/bin/sh
# Join the parts into bonsai-board-9.html, the exact file published to the live page.
# The kit (the page head, the panel styles, the D-pad engine, the boot) is the density board's, read from
# ../mockup-board-2/src at build time rather than copied, with three things changed on the way: the page title,
# the browser storage keys, and the four font files' ids. The on-screen D-pad at the page's foot is board 6's,
# read from ../mockup-board-6/src the same way (60-pad.css, 70-pad.js).
# FONT_* below are this page's own copies of the four font files (copied from board 8's page on 2026-12-05).
# ONLY=3 sh build.sh check-t3.html builds a page with tab 3 alone (files 63-*.css and 73-*.js): helpers check their own tab this way.
cd "$(dirname "$0")"
K=../mockup-board-2/src
PAD=../mockup-board-6/src
OUT="${1:-bonsai-board-9.html}"
FONT_400=97bed293b28d2b304cbae34e5e2ce6c2
FONT_500=933ae94590393c3bad15a6828b1f1918
FONT_700=3a7854648f4bb76576a0d647b7b252e4
FONT_900=3bdf0cd01994d8cc63132594ac6e80b5
head_part() {
  sed -e 's|<title>bonsAI Density Board</title>|<title>bonsAI Board 9: plan 110, drawn</title>|' \
      -e "s|afed639823dd49976ed4f5a166fa17c6|$FONT_400|" \
      -e "s|8f2b81fa876e9126970869a94fca9e30|$FONT_500|" \
      -e "s|708bfabe607db0959adf22b2c8a03333|$FONT_700|" \
      -e "s|e295656550c2f0dce20809b0cf9ec4a5|$FONT_900|" "$K/10-head.html"
}
keys() { sed -e 's/bonsai-density-board/bonsai-board-9/; s/bonsai-density-tab/bonsai-board-9-tab/; s/bonsai-density-zoom/bonsai-board-9-zoom/' "$1"; }
{
  echo '<!DOCTYPE html>'
  echo '<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">'
  head_part
  cat "$K/15-kit.css" "$K/16-kit2.css" "$K/17-steam.css" "$K/43-tabs.css" "$PAD/60-pad.css"
  for f in src/6${ONLY}*.css; do [ -f "$f" ] && cat "$f"; done
  echo '</head><body>'
  cat src/50-body.html
  echo "<script>"
  cat "$K/20-kit.js" "$K/21-kit2.js"
  keys "$K/30-core.js"
  cat "$K/42-tabs-data.js" "$PAD/70-pad.js"
  for f in src/7${ONLY}*.js; do [ -f "$f" ] && cat "$f"; done
  keys "$K/90-boot.js"
  echo "</script></body></html>"
} > "$OUT"
wc -c "$OUT"
