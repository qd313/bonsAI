#!/bin/sh
# Join the parts into bonsai-board-12.html, the exact file published to the live page.
# The kit (the page head, the panel styles, the D-pad engine, the boot) is the density board's, read from
# ../mockup-board-2/src at build time rather than copied: changed on the way: the page title,
# the browser storage keys, the four font files' ids, and two labels ("Idea" in place of "Option"). The on-screen D-pad at the page's foot is board 6's,
# read from ../mockup-board-6/src the same way (60-pad.css, 70-pad.js).
# FONT_* below are this page's own copies of the four font files (copied from board 11's page on 2026-12-22).
# Every idea is its own card; the four tabs are files 71 to 74.
cd "$(dirname "$0")"
K=../mockup-board-2/src
PAD=../mockup-board-6/src
OUT="${1:-bonsai-board-12.html}"
FONT_400=c0864aafe299012273ec851dff34e342
FONT_500=b7591b68a3d6de55ebd3a4fff5fde1bf
FONT_700=362c3cb3592bc0242ea685fc7a82ea16
FONT_900=8d1436e6116e2bba342e58fac7bbb3d2
head_part() {
  sed -e 's|<title>bonsAI Density Board</title>|<title>bonsAI Board 12: ideas</title><meta name="claude:search" content="A board of clickable mock-ups of new ideas for the bonsAI Steam Deck plugin: smarter answers, easier reading, a simpler app and a few outside the box. Each idea is one card with a small working panel at the real size of the Deck, and most can be flipped to show the plugin as it is today. You drive the panels by tap or with an on-screen D-pad and mark a card Like or Not this. Dark, Steam-style look; also called a mock-up board or a brainstorm page.">|' \
      -e "s|afed639823dd49976ed4f5a166fa17c6|$FONT_400|" \
      -e "s|8f2b81fa876e9126970869a94fca9e30|$FONT_500|" \
      -e "s|708bfabe607db0959adf22b2c8a03333|$FONT_700|" \
      -e "s|e295656550c2f0dce20809b0cf9ec4a5|$FONT_900|" "$K/10-head.html"
}
keys() { sed -e 's/bonsai-density-board/bonsai-board-12/; s/bonsai-density-tab/bonsai-board-12-tab/; s/bonsai-density-zoom/bonsai-board-12-zoom/' "$1"; }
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
  keys "$K/90-boot.js" | sed -e 's/`Option ${o.label}`/`Idea ${o.label}`/' -e 's/What we.re deciding/What the ideas try to do/'
  echo "</script></body></html>"
} > "$OUT"
wc -c "$OUT"
