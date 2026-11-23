#!/bin/sh
# Join the parts into bonsai-board-7.html, the exact file published to the live page.
# The kit (the page head, the panel styles, the D-pad engine, the boot) is the density board's, read from
# ../mockup-board-2/src at build time rather than copied, with three things changed on the way: the page title,
# the browser storage keys, and the four font files' ids. The on-screen D-pad at the page's foot is board 6's,
# read from ../mockup-board-6/src the same way (60-pad.css, 70-pad.js).
# FONT_* below are still board 6's ids: the session replaces them with this page's own copies when it publishes.
cd "$(dirname "$0")"
K=../mockup-board-2/src
PAD=../mockup-board-6/src
OUT="${1:-bonsai-board-7.html}"
FONT_400=7040c011d7673353907ca5870a184404
FONT_500=f4d9c6e9090318fc0eca7ec08997f3c4
FONT_700=c4f88c929fb2dbb45debdc790836adba
FONT_900=447aca9a74c65b9f872b83ac15fb8252
head_part() {
  sed -e 's|<title>bonsAI Density Board</title>|<title>bonsAI Board 7: plan 108, drawn</title>|' \
      -e "s|afed639823dd49976ed4f5a166fa17c6|$FONT_400|" \
      -e "s|8f2b81fa876e9126970869a94fca9e30|$FONT_500|" \
      -e "s|708bfabe607db0959adf22b2c8a03333|$FONT_700|" \
      -e "s|e295656550c2f0dce20809b0cf9ec4a5|$FONT_900|" "$K/10-head.html"
}
keys() { sed -e 's/bonsai-density-board/bonsai-board-7/; s/bonsai-density-tab/bonsai-board-7-tab/; s/bonsai-density-zoom/bonsai-board-7-zoom/' "$1"; }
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
