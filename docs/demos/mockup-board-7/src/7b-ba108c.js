/* ============================================================
   Board 7, tab 9 (plan 108c, end of the round): what the spoiler-chance line changed, as a person notices it.
   Drawn 2026-12-01, the day it landed on the Deck. Nothing to pick; a comment box on each card (store id ba108c).

   The maintainer picked tab 8's look A (a line in the card's foot), meaning (a) (it rates what reached the
   summary), yes to the other six questions, and on Part 4 "Name the summary": the line reads
   "Summary's spoiler chance: <level>", then " · " and one reason at medium and high.
   Card 1 reuses, without copying:
     - tab 8's panel and card: b7t8Panel("today", ...) for Before and b7t8Panel("A", ...) with
       B7T8_PAIR_WORDS.b for Now, the answer's own chip above the box (st.chip), its level switch (b7t8Seg) and
       its four reasons (B7T8_REASONS, the plugin's own sentences, chatSumUpModel.ts SPOILER_CHANCE_REASONS);
     - tab 5's dark stage that keeps two panels side by side on a phone (b7t5Stage, b7t5Cell, b7t5FitAll) and its
       Before / Now tags and lines (b7t5Tag, b7t5Line);
     - tab 7's picture frame (.b7t7-fig, .b7t7-pics, .b7t7-side, .b7t7-two in 69-ba108f.css).
   The pictures are the Deck's own, cropped by the session to the panel (450 by 680 pixels = 300 by 453 points) and
   placed in media/ beside the page: the before picture is block M's (30 November, the old build, the ring on the
   card; no picture of the old foot at the text's end exists), the two now pictures are block C's (1 December, the
   foot in view at the text's end). The numbers on card 3 are block C's readings (108c-handover-C.md).
   Every name here starts with b7t9 or B7T9 so it cannot clash with another tab's file; the look is 6b-ba108c.css.
   ============================================================ */

const B7T9_MEDIA = {
  before: "media/b7t9-before-card.png",
  high: "media/b7t9-now-high.png",
  low: "media/b7t9-now-low.png",
};
const B7T9_CHECKED = "checked on your Deck, 1 December";
const B7T9_WORDS = B7T8_PAIR_WORDS.b;
const B7T9_START = {
  before: "Show details is open on the Session box. The ring is on Sum up again.",
  now: "The same chat, with this update. The ring is on Sum up again.",
};

/* which reasons can follow which level (chat_summary_spoiler_chance.py: ending and boss are the high ones; the line
   shows the first saved reason in this order, so a high line never shows a medium reason) */
const B7T9_REASONS_AT = { low: [], medium: ["consent", "uncovered"], high: ["ending", "boss"] };

const b7t9Fig = (src, alt, ...caption) => h("figure", { class: "b7t7-fig b7t9-fig" },
  h("img", { src, alt, width: "300", height: "453", loading: "lazy" }), h("figcaption", {}, ...caption));

/* Down onto the card, then Down until its text stops: where the new line shows on a long summary. The chips' row is
   brought back to the pane's top afterwards, as tab 8's Part 4 does (this frame is a little shorter than the Deck). */
function b7t9ToLine(panel, say, done) {
  const a = panel.b7t8;
  a.reset();
  const keys = ["Down"];
  const step = () => {
    const t = panel.querySelector(".b7t8-card .b7t8-text");
    const atEnd = !t || t.scrollTop >= t.scrollHeight - t.clientHeight - 1;
    if (keys.length > 1 && atEnd) {
      setTimeout(() => {
        const sc = panel.querySelector(".scroll"), row = panel.querySelector(".b7t8-chiprow");
        const off = (row.getBoundingClientRect().top - sc.getBoundingClientRect().top) / b7t8Zoom();
        if (off < 0) sc.scrollTop = Math.max(0, sc.scrollTop + off - 2);
        if (done) done();
      }, 450);
      return;
    }
    say(a.press("Down"));
    keys.push("Down");
    if (keys.length > 6) { if (done) done(); return; }
    setTimeout(step, B7T8_STEP_MS);
  };
  say(B7T9_START.now);
  setTimeout(step, 400);
}

/* ---------- card 1: what you'll notice ---------- */
function b7t9NoticeCard() {
  return () => {
    const pics = h("div", { class: "b7t7-pics" },
      h("div", { class: "b7t7-side" },
        b7t5Tag(false),
        b7t9Fig(B7T9_MEDIA.before, "Before, on 30 November: the summary card What the AI remembers, 30 turns, with More below at the foot of its text",
          h("b", {}, "Before "), "(30 November, the old build): at the end of the card's text the foot said only “Plus the newest 2 turns, word for word”. Nothing said whether the summary may spoil the game.")),
      h("div", { class: "b7t7-side now" },
        b7t5Tag(true),
        h("div", { class: "b7t7-two" },
          b7t9Fig(B7T9_MEDIA.high, "Now: the card's foot starts with Summary's spoiler chance: high, in red, then An ending was answered in the open.",
            h("b", {}, "Now, a risky chat: "), "the foot starts with “", h("b", { class: "b7t9-lv high" }, B7T9_WORDS("high")), " · ", B7T8_REASONS.ending, "”"),
          b7t9Fig(B7T9_MEDIA.low, "Now: the card's foot starts with Summary's spoiler chance: low, in green, with nothing after it",
            h("b", {}, "Now, a chat with no story in it: "), "“", h("b", { class: "b7t9-lv low" }, B7T9_WORDS("low")), "” and nothing more."))));

    const lines = {};
    const hear = (side) => (t) => { if (lines[side] && t) lines[side].textContent = t; };
    const stB = { level: "low", reason: "ending", open: false, cover: 0, chip: "Spoilers: low" };
    const stN = { level: "high", reason: "ending", open: false, cover: 0, chip: "Spoilers: low", words: B7T9_WORDS };
    const before = b7t8Panel("today", stB, hear("before"));
    const now = b7t8Panel("A", stN, hear("now"));
    const cellB = b7t5Cell(false, before, B7T9_START.before);
    const cellN = b7t5Cell(true, now, B7T9_START.now);
    lines.before = $(".b7t5-watch", cellB);
    lines.now = $(".b7t5-watch", cellN);
    for (const l of [lines.before, lines.now]) l.setAttribute("aria-live", "polite");
    const stage = b7t5Stage([cellB, cellN]);
    stage.classList.add("b7t9-stage");

    const said = h("span", { class: "b7t8-said", "aria-live": "polite" }, "Both panels start on Sum up again.");
    const show = h("button", { type: "button", class: "b7t6-show" }, "▶ Show me both: Down to the end of the card");
    show.addEventListener("click", () => {
      said.textContent = "Both press Down onto the card, then Down until its text stops. Watch the foot.";
      b7t9ToLine(before, hear("before"));
      b7t9ToLine(now, hear("now"), () => {
        said.textContent = stN.level === "low"
          ? "Now: the foot starts with the green line, and nothing after it. Before: the same foot, with no line."
          : "Now: the foot starts with the line and its one reason. Before: the same foot, with no line. Nothing else moved.";
      });
    });
    const again = h("button", { type: "button" }, "Start again");
    again.addEventListener("click", () => {
      before.b7t8.reset(); now.b7t8.reset();
      lines.before.textContent = B7T9_START.before; lines.now.textContent = B7T9_START.now;
      said.textContent = "Back on Sum up again.";
    });
    /* only the pairs the plugin can show: an ending or a boss makes it high; spoilers okay or nothing covered, medium */
    const fits = (r, lv) => B7T9_REASONS_AT[lv].includes(r);
    let reason = null;
    const fitReasons = () => {
      if (!fits(stN.reason, stN.level) && stN.level !== "low") stN.reason = B7T9_REASONS_AT[stN.level][0];
      for (const b of reason.btns) {
        const k = B7T8_REASON_KEYS[reason.btns.indexOf(b)];
        b.disabled = !fits(k, stN.level);
        b.setAttribute("aria-pressed", String(k === stN.reason && !b.disabled));
      }
    };
    const level = b7t8Seg("Now reads", [["low", "Low"], ["medium", "Medium"], ["high", "High"]], stN.level, (lv) => {
      stN.level = lv;
      fitReasons();
      now.b7t8.redraw();
      said.textContent = `Now's card reads “${B7T9_WORDS(lv)}${lv === "low" ? "" : " · " + B7T8_REASONS[stN.reason]}”. Press Show me to scroll down to it.`;
    });
    reason = b7t8Seg("Reason", B7T8_REASON_KEYS.map((k) => [k, B7T8_REASON_SHORT[k]]), stN.reason, (r) => {
      stN.reason = r;
      now.b7t8.redraw();
      said.textContent = `The reason now reads “${B7T8_REASONS[r]}”.`;
    });
    fitReasons();

    return [
      h("p", { class: "b7t8-story" }, "A long chat has been summed up. You open Show details, then the Session chip, and scroll the card “What the AI remembers” to its end."),
      pics,
      h("p", { class: "b7t7-h" }, "Try it on two drawn panels"),
      h("p", { class: "b7t5-note" }, "The same chat, Before and Now. Press “Show me both” and watch the card's foot as its text scrolls to the end. Or tap a panel and use the pad at the bottom of the page. The chip “Spoilers: low” above the box is the newest answer's own; the new line is about the summary. The card's bottom edge tucks under the question box here, because this drawing is a little shorter than the Deck; on the Deck it sits above it (card 3)."),
      stage,
      h("div", { class: "b7t6-ctl" }, show, again, said),
      level, reason,
    ];
  };
}

/* ---------- card 2: how it decides ---------- */
function b7t9DecideCard() {
  const lv = (level) => h("b", { class: "b7t9-lv " + level }, level === "medium" ? "Medium" : level[0].toUpperCase() + level.slice(1));
  return () => [
    h("ul", { class: "b7t5-lines" },
      b7t5Line("", lv("high"), ": the summary holds an ending you asked about and got in the open, or it names a boss you never typed."),
      b7t5Line("", lv("medium"), ": some answers were given with spoilers okay, or two or more risky answers had nothing covered."),
      b7t5Line("", lv("low"), ": none of that. The line ends there, with no reason."),
      b7t5Line("", h("b", {}, "One reason, never the spoiler itself."), " At medium and high the line names the first that applies, in the order above. It is always one of four fixed sentences; it never names a boss or a place.")),
    h("ul", { class: "b7t5-lines" },
      b7t5Line("", h("b", {}, "bonsAI counts it itself,"), " from what it already keeps about each answer. The AI is not asked, so summing up takes no longer."),
      b7t5Line("", h("b", {}, "It never goes down by itself."), " A chat summed up again keeps the highest it has reached. A new chat starts clean."),
      b7t5Line("", h("b", {}, "A chat summed up before this update shows no line"), " until you sum it up again. Then the whole chat is counted, so an ending from long ago still counts."),
      b7t5Line("", h("b", {}, "Nothing else on the card changed."), " A still does nothing on it; Down and Up still move its text, then leave it. There is no new setting.")),
  ];
}

/* ---------- card 3: checked on the Deck today ---------- */
/* B7T9_READ is filled in from block C's handover (108c-handover-C.md) once the block ends. */
const B7T9_READ = {
  lines: [
    ["The line shows at the end of the card's text.", " On a risky chat it read “Summary's spoiler chance: high · An ending was answered in the open.” in red. On a chat with no story in it, “Summary's spoiler chance: low” in green, with nothing after it."],
    ["It never named the spoiler.", " The reason was the fixed sentence, nothing more."],
    ["The card is the same height as before,", " and its bottom stays above the question box, with about 8 points to spare on the tightest screen."],
    ["Summing up took about 9 seconds,", " and the button said “Summing up” from the press."],
    ["The D-pad is unchanged.", " Down onto the card, Down until its text ends, Down again to the first turn row; Up comes back the same way. A on the card still does nothing. Every stop sat above the question box, at the same places as before."],
    ["Stop works while summing up.", " Pressed during a fresh chat's first summary, it saved nothing: no summary and no rating. Pressing “Sum up this chat” again then finished, with the line."],
    ["A chat summed up before this update shows no line,", " and its card looks exactly as it did."],
    ["A walk over the whole Session view", " found 83 stops: none hidden under the question box, and no loops."],
  ],
  odd: [
    ["Right after a summary, “Sum up again” stays greyed", " (“This chat is already summed up. Ask more, then you can sum up again.”) until the chat has grown past what the AI can hold at once. Two more questions were not enough. So summing up the old chat again, to see it get a rating, could not be done on the Deck; that part is proven by its tests. Stop was checked on a fresh chat's first summary instead."],
  ],
};
function b7t9CheckedCard() {
  return () => [
    h("p", { class: "b7t5-note" }, h("span", { class: "b7t5-meas" }, B7T9_CHECKED)),
    h("ul", { class: "b7t5-lines" }, ...B7T9_READ.lines.map(([bold, rest]) => b7t5Line("", h("b", {}, bold), rest))),
    B7T9_READ.odd.length ? h("p", { class: "b7t5-h" }, "Worth knowing") : null,
    B7T9_READ.odd.length ? h("ul", { class: "b7t5-lines" }, ...B7T9_READ.odd.map(([bold, rest]) => b7t5Line("same", h("b", {}, bold), rest))) : null,
  ];
}

/* ---------- card 4: still to check ---------- */
const B7T9_LEFT_EXTRA = [];
function b7t9LeftCard() {
  return () => [
    h("p", { class: "b7t5-h" }, "Yours to check"),
    h("ul", { class: "b7t5-lines" },
      b7t5Line("num", h("b", {}, "On a long chat of your own, press Sum up this chat."), " Does the line's level match what you remember of that chat?"),
      b7t5Line("num", h("b", {}, "Look at the line on the Deck's own screen."), " Is it easy to read, is its colour clear, and is it fine that on a long summary you see it only after scrolling down?"),
      ...B7T9_LEFT_EXTRA.map(([bold, rest]) => b7t5Line("num", h("b", {}, bold), rest))),
    h("p", { class: "b7t5-left" }, "These checks are what is left before this is finished."),
  ];
}

TABS.push({
  id: "ba108c", n: 9, name: "108c: before and after", stars: 1, wide: true,
  title: "108c: before and after",
  onShow: () => setTimeout(b7t5FitAll, 0),
  today: [
    "The line you picked is on the Deck. After a chat is summed up, the card's foot starts with “Summary's spoiler chance: low”, “medium” or “high”, coloured green, amber or red.",
    "At medium and high one short reason follows. It never names the spoiler.",
    "Nothing else on the card changed.",
  ],
  deciding: [
    "Nothing to pick on this tab: it shows what changed. If something looks wrong or should change, leave a comment on that card.",
    "Two checks are yours to do by hand (card 4).",
  ],
  howto: "Card 1 starts with three real pictures from the Deck. Under them are two drawn panels of the same chat: press “Show me both” and watch the card's foot as its text scrolls to the end. Switch Now between Low, Medium and High, and pick a reason. Or tap a panel and use the pad at the bottom of the page. On a phone, turn it sideways for bigger panels.",
  options: [
    { id: "notice", label: "1", title: "1. What you'll notice",
      desc: "Before: the card's foot says nothing about spoilers. Now: it starts with the summary's spoiler chance.",
      build: b7t9NoticeCard() },
    { id: "decide", label: "2", title: "2. How it decides",
      desc: "High for an ending or a boss you never typed; medium for spoilers okay or uncovered risky answers; low otherwise.",
      build: b7t9DecideCard() },
    { id: "checked", label: "3", title: "3. Checked on the Deck today",
      desc: "What the Deck showed, on three test chats.",
      build: b7t9CheckedCard() },
    { id: "left", label: "4", title: "4. Still to check",
      desc: "Two checks by hand.",
      build: b7t9LeftCard() },
  ],
});
