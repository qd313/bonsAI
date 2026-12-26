/* ============================================================
   Board 11, tab 1: the AI models box on a Deck with no AI model yet. Store id b11-t1.
   Today (PullModelsFiltersStrip.tsx, since 34575111f): the words, "Type a name", "Install the starter set" and the
   suggested model are folded behind "Pick a word or type a name"; the line beside "Try order for" says where the button
   is (useTryOrderPlaces.ts, 2b7489d66). The one suggested model on an empty Deck is worked out by the code:
   recommendPullModelsForGaps(no models, limit 4) gives qwen2.5vl:3b alone (run 2026-12-15).
   New words: the lines beside the button on A and B. New place: B's button, in the "Try order for" row, which has
   nothing to order while no model is installed.
   ============================================================ */
const FR = {
  today: { box: {}, note: 'No installed models. Pull an answering model below (or Install the starter set, under "Pick a word or type a name").',
    walk: [["Down", "Down: Fits this Deck."], ["Right", "Right: Open source only."], ["Right", "Right: Pick a word or type a name."], ["A", "A opens the words. Only now does “Install the starter set” show."], ["Down", "Down: Type a name."], ["Right", "Right: Install the starter set. Six presses."]] },
  A: { box: { open: true }, note: "No installed models. Pull an answering model below, or install the starter set.",
    walk: [["Down", "Down: Fits this Deck."], ["Down", "Down: the words."], ["Down", "Down: Type a name."], ["Right", "Right: Install the starter set. Four presses."]] },
  B: { box: { starter: "row" }, note: "No AI model is installed yet. This downloads one that can chat, read screenshots and plan.",
    walk: [["Down", "Down: Fits this Deck."], ["Down", "Down: Install the starter set. Two presses."]] },
};
function frCard(k, why, cost) {
  return () => {
    const X = FR[k], said = h("p", { class: "bp-said", "aria-live": "polite" }, "The box has just opened on a Deck with no AI model. The ring is on Advanced."), say = (t) => { said.textContent = t; };
    const panel = bxBox({ where: "fresh", note: X.note, say, ...X.box }), slow = bpSlow(), P = bpPlayer(panel, say, slow.k);
    const big = h("p", { class: "bp-big" }, "…");
    panel.bx.start();
    bpShown(panel, () => {
      const [top] = panel.bx.inView();
      big.replaceChildren(h("b", {}, `${X.walk.length} presses`), " from opening the box to “Install the starter set”. ", h("b", {}, `${top} models`), " in view.");
    });
    const begin = () => { P.stop(); panel.bx.start(); say("The box has just opened. The ring is on Advanced."); };
    return [why ? bpSug(why) : null, panel, big, h("div", { class: "bp-ctl" }, bpBtn("▶ Show me: to the starter set", () => P.play(() => panel.bx.start(), X.walk), "go"), bpBtn("Start again", begin), slow.el, bpFit(panel)), said, cost ? bpCost(cost) : null];
  };
}
TABS.push({
  id: "b11-t1", n: 1, name: "No AI model yet", stars: 1, wide: true,
  title: "A Deck with no AI model yet: how easily do you find the starter set?",
  today: ["You open “AI models” on a Deck that has none. “Install the starter set” is the one-press way to get going, but since yesterday it is folded away. Only a small line of words says where it is."],
  deciding: ["Whether that button should show by itself while no model is installed. Once one is, all three cards look the same: folded, as you picked."],
  howto: "Tap a box, then use the pad at the bottom of the page. “Show me” walks to the button for you.",
  options: [
    { id: "a1-today", group: "a1", today: true, label: "Today", title: "The button is folded away", desc: "You have to open “Pick a word or type a name” to see it.", build: frCard("today") },
    { id: "a1-A", group: "a1", label: "A", title: "The fold opens by itself while no model is installed", desc: "The words, the button and the suggested model all show from the start. The fold closes again once a model is installed.",
      build: frCard("A", null, "two fewer models in view, and a newcomer meets 13 more buttons at once.") },
    { id: "a1-B", group: "a1", label: "B", title: "Only the starter-set button stands outside the fold", desc: "It takes the place of the “Try order for” buttons, which have nothing to put in order yet. They come back with the first model.",
      build: frCard("B", "a newcomer sees one clear button first, and no model drops out of view.") },
  ],
});
