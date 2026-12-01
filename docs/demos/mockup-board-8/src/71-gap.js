/* ============================================================
   Board 8, tab 1 (plan 109): the gap between the suggestion chips and the question box.
   A test row expected 8 points; the Deck measured 2.7; the plugin's own number is 2
   (src/shared/constants.ts DOCK_ROW_GAP_PX = 2, set as polish in plan 72; the row is styled in
   src/styles/sections/section-4.ts, .bonsai-preset-row-host). So the plugin is as designed, unless
   the maintainer wants more air. Three stills: 2 (today), 5, 8.
   Words on the panels: the chips are two of the plugin's own (preset-carousel/presets.ts,
   TEMP_CAROUSEL_FROZEN_TEXTS), the box's words are the Strategy hint (ask/bar/askModeHints.ts line 22).
   The answer is the kit's sample answer. Store id p109-t1. Every name starts with b8t1 / B8T1.
   ============================================================ */

const B8T1_CHIPS = ["What are the best settings for 60fps?", "How do I fix stuttering?"];
const B8T1_HINT = "Describe the level, boss, or puzzle you're stuck on.";

/* One Main tab, scrolled to the end of the answer, with the dock's gap set to px */
function b8t1Panel(px) {
  const turn = h("div", { class: "b8t1-turn" }, qBubble2(SAMPLE.q), aBubble2(SAMPLE.a), ...rateRow(), detailsLine());
  const body = mainTab2({ transcript: [turn], dockEl: dock2({ chips: B8T1_CHIPS, placeholder: B8T1_HINT }) });
  const root = deckFrame({ body, header: false });
  root.classList.add("b8t1", "b8t1-g" + px);
  return root;
}

/* The close-up: the foot of a chip, the gap, the top of the question box, four times bigger */
function b8t1Zoom(px) {
  return h("div", { class: "b8t1-zoom" },
    h("p", { class: "b8t1-zcap" }, "Close-up, four times bigger: the bottom of a chip, the space, the top of the question box."),
    h("div", { class: "b8t1-zframe", "aria-hidden": "true" },
      h("div", { class: "b8t1-zchip" }),
      h("div", { class: "b8t1-zgap", style: `height:${px * 4}px` }, h("span", { class: "b8t1-zlab" }, `${px} points`)),
      h("div", { class: "b8t1-zbox" })));
}

function b8t1Card(px, cost, isNew) {
  return () => [
    b8t1Panel(px),
    b8t1Zoom(px),
    h("p", { class: "b8t1-cost" }, ...cost, isNew ? h("span", { class: "b8t1-new" }, "new") : null),
  ];
}

/* The panels are hidden until the tab shows, so they can only be scrolled to the answer's end then */
function b8t1ToEnd() {
  for (const sc of $$("#tab-p109-t1 .k2-scroll")) sc.scrollTop = sc.scrollHeight;
}

TABS.push({
  id: "p109-t1", n: 1, name: "The gap under the chips", stars: 1, wide: true,
  title: "The space between the suggestion chips and the question box",
  onShow: () => { b8t1ToEnd(); setTimeout(b8t1ToEnd, 120); },
  today: [
    "On the Main tab there are 2 points of space between the two suggestion chips and the question box under them. That was set on purpose, as polish, in an earlier round.",
    "A test on the Deck measured 2.7 points. The test expected 8, so it reported a fault.",
  ],
  deciding: [
    "The plugin is doing what it was built to do; the test's number is out of date. Keep 2 points, or give the chips more air?",
    "More space under the chips takes the same height away from the answer above, because the panel cannot grow.",
  ],
  howto: "These are pictures: nothing to press. Look at the thin space just above the question box at the bottom of each panel, and at the close-up under it. The answer is a sample; the chip and box words are the plugin's own.",
  options: [
    { id: "t1-today", label: "Today", today: true, title: "2 points, as built",
      desc: "What the plugin does now. The chips sit just above the box; the Deck measured 2.7 points.",
      build: b8t1Card(2, [h("b", {}, "Answer height: "), "the same as today (nothing lost)."]) },
    { id: "t1-A", label: "A", title: "5 points",
      desc: "A little more air between the chips and the box. The answer area is 3 points shorter.",
      build: b8t1Card(5, [h("b", {}, "Answer height: "), "3 points less than today."], true) },
    { id: "t1-B", label: "B", title: "8 points, what the test expected",
      desc: "A clear gap, as the test expected. The answer area is 6 points shorter, a little under half a line of text.",
      build: b8t1Card(8, [h("b", {}, "Answer height: "), "6 points less than today."], true) },
  ],
});
