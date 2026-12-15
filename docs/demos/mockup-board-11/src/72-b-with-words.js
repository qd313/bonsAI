/* ============================================================
   Board 11, tab 2: B in the AI models box while the words are open. Store id b11-t2.
   Today: nothing in the filter strip answers B, so it is the dialog's own Cancel (OllamaModelsHubModal.tsx, onCancel):
   the box closes, ticked models are forgotten and a changed "Open source only" switch is not saved. The one part that
   already folds on B is the open "Type a name" row (PullModelsCustomTagEntry.tsx, onCancelButton).
   ============================================================ */
function bwCard(k, why) {
  return () => {
    const said = h("p", { class: "bp-said", "aria-live": "polite" }, "The words are open and the ring is on “pictures”. Press B on the pad."), say = (t) => { said.textContent = t; };
    const panel = bxBox({ where: "deck", open: true, b: k === "A" ? "fold" : "box", say }), slow = bpSlow(), P = bpPlayer(panel, say, slow.k);
    const start = () => panel.bx.start(panel.bx.words[1]);
    const begin = () => { P.stop(); start(); say("The words are open and the ring is on “pictures”. Press B on the pad."); };
    begin();
    const steps = k === "A" ? [["B", "First B: the words fold away, and the ring goes to the button that opened them."], ["B", "Second B: the box closes."]] : [["B", "One B: the whole box closes, words and all."]];
    return [why ? bpSug(why) : null, panel, h("div", { class: "bp-ctl" }, bpBtn("▶ Show me: press B", () => P.play(start, steps), "go"), bpBtn("Start again", begin), slow.el, bpFit(panel)), said,
      k === "A" ? bpCost("one press more to leave the box, and only while the words are open.") : null];
  };
}
TABS.push({
  id: "b11-t2", n: 2, name: "B with the words open", stars: 1, wide: true,
  title: "The words are open and you press B: what should it close?",
  today: ["You open “Pick a word or type a name”, look, and press B to put the words away. The whole box closes, and models you had ticked are forgotten."],
  deciding: ["Whether the first B only puts the words away."],
  howto: "Tap a box, then press B on the pad at the bottom of the page. “Start again” opens it again.",
  options: [
    { id: "b1-today", group: "b1", today: true, label: "Today", title: "B closes the whole box", desc: "Words open or not, one B and you are back on the Ollama tab.", build: bwCard("today") },
    { id: "b1-A", group: "b1", label: "A", title: "The first B folds the words, the second closes the box", desc: "With the words already folded, one B closes the box, as today.",
      build: bwCard("A", "B steps back one thing at a time, as it already does in the open “Type a name” row of this same box.") },
  ],
});
