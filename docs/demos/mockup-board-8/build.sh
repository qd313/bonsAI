#!/bin/sh
# Join the parts into bonsai-board-8.html, the exact file published to the live page.
# The kit (the page head, the panel styles, the D-pad engine, the boot) is the density board's, read from
# ../mockup-board-2/src at build time rather than copied, with three things changed on the way: the page title,
# the browser storage keys, and the four font files' ids. The on-screen D-pad at the page's foot is board 6's,
# read from ../mockup-board-6/src the same way (60-pad.css, 70-pad.js).
# FONT_* below are this page's own copies of the four font files (copied from board 7's page on 2026-12-01).
cd "$(dirname "$0")"
K=../mockup-board-2/src
PAD=../mockup-board-6/src
OUT="${1:-bonsai-board-8.html}"
FONT_400=00394f5e1f821cb220c813bc5b0e1ef6
FONT_500=9514971ad2824fd15e3cf564cf8777cb
FONT_700=1dd75b7c0d7958b03e5e511197c81432
FONT_900=59ef10c65c2d90559e7a074bf0f2a053
head_part() {
  sed -e 's|<title>bonsAI Density Board</title>|<title>bonsAI Board 8: plan 109, drawn</title>|' \
      -e "s|afed639823dd49976ed4f5a166fa17c6|$FONT_400|" \
      -e "s|8f2b81fa876e9126970869a94fca9e30|$FONT_500|" \
      -e "s|708bfabe607db0959adf22b2c8a03333|$FONT_700|" \
      -e "s|e295656550c2f0dce20809b0cf9ec4a5|$FONT_900|" "$K/10-head.html"
}
keys() { sed -e 's/bonsai-density-board/bonsai-board-8/; s/bonsai-density-tab/bonsai-board-8-tab/; s/bonsai-density-zoom/bonsai-board-8-zoom/' "$1"; }
{
  echo '<!DOCTYPE html>'
  echo '<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">'
  head_part
  cat "$K/15-kit.css" "$K/16-kit2.css" "$K/17-steam.css" "$K/43-tabs.css" "$PAD/60-pad.css"
  for f in src/6*.css; do [ -f "$f" ] && cat "$f"; done
  echo '</head><body>'
  cat src/50-body.html
  echo "<script>"
  cat "$K/20-kit.js" "$K/21-kit2.js"
  keys "$K/30-core.js"
  cat "$K/42-tabs-data.js" "$PAD/70-pad.js"
  for f in src/7*.js; do [ -f "$f" ] && cat "$f"; done
  keys "$K/90-boot.js"
  echo "</script></body></html>"
} > "$OUT"
wc -c "$OUT"
