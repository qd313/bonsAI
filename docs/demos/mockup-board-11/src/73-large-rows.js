/* ============================================================
   Board 11, tab 3: the AI models box at Large text. Store id b11-t3.
   Today: a row is 34.7 points and a line of a two-line cell 12 points on every Text size (CELL_LINE_PX,
   pullModelsBoxRoom.ts); Large letters are 1.15 times bigger (chatTextSize.ts). The list is 210 points, 25.7 of them
   the column names.
     A  everything in the row 1.15 times taller: 39.9 points. 184.3 / 39.9 = 4.6, so four whole rows at the top.
     B  the row stays 34.7 and only the two lines spread, 13 points each in place of 12: 26 of the 34 inside the row. They
        lean into the row's own padding, as the "Skipped: too big" cell already does (margin -4px). The air between two
        lines is then Normal's (13 / 10.9 = 1.19; Normal 1.15). A row of 36.7 was tried first and left out: five still
        show at the top, but with the AI on a PC a step beside the group titles falls to three.
   The maintainer's bar (plan 111, section 4): five whole at the top, four at every step. Counts are measured here.
   ============================================================ */
const LR = { today: { rowH: 34.7, lineH: 12 }, A: { rowH: 39.9, lineH: 13.8 }, B: { rowH: 34.7, lineH: 13 } };
/* Two rows cut down to the columns that hold two lines, for the magnified strip */
function lrCut(large, v) {
  const row = (pill, words, dim) => h("div", { class: "bx-row data" + (dim ? " dim" : ""), style: "grid-template-columns:48px 128px;gap:4px;width:186px" }, bxPill(pill), h("div", { class: "bx-c m" }, words));
  const el = h("div", { class: "bx", style: "width:186px" }, row("F", BX_ALL), row("R", BX_ALL), row("O", "Chat · Pictures"));
  bxVars(el, large, v.rowH, v.lineH);
  return el;
}
const lrStrip = () => bpAbove(h("section", { class: "bp-zoom" },
  h("p", {}, h("b", {}, "Look closer. "), "The same three rows, close to twice as big as on the Deck. The differences are small, so look at the space between the two lines, and above and below them."),
  h("div", { class: "bp-pair", style: "grid-template-columns:repeat(auto-fit,minmax(min(100%,420px),1fr))" }, bpFig("Normal text, for comparison", lrCut(false, LR.today), 1.6), bpFig("Large, today", lrCut(true, LR.today), 1.6), bpFig("Large, A: rows grow with the letters", lrCut(true, LR.A), 1.6), bpFig("Large, B: same row, the lines spread", lrCut(true, LR.B), 1.6))));
function lrCard(k, why, cost) {
  return () => {
    const said = h("p", { class: "bp-said", "aria-live": "polite" }, "Text size Large. The ring is on the first model."), say = (t) => { said.textContent = t; };
    const panel = bxBox({ where: "deck", large: true, ...LR[k], say }), slow = bpSlow(), P = bpPlayer(panel, say, slow.k);
    const start = () => panel.bx.start(panel.bx.rows[0].first);
    start(); say("Text size Large. The ring is on the first model.");
    const big = h("p", { class: "bp-big" }, "…");
    bpShown(panel, () => {
      const [top, low] = panel.bx.inView();
      big.replaceChildren(h("b", {}, `${top} models`), " in view at the top of the list, ", h("b", {}, `never fewer than ${low}`), " as you walk down.");
    });
    return [why ? bpSug(why) : null, panel, big, h("div", { class: "bp-ctl" }, bpBtn("▶ Show me: walk down", () => P.play(start, Array.from({ length: 9 }, () => ["Down", ""])), "go"), bpBtn("Start again", () => { P.stop(); start(); }), slow.el, bpFit(panel)), said,
      cost ? bpCost(cost) : null, k === "today" ? lrStrip() : null];
  };
}
TABS.push({
  id: "b11-t3", n: 3, name: "Large text", stars: 1, wide: true,
  title: "Text size Large: the letters sit tight in the model rows",
  today: ["The rows keep one height on every Text size, so that five models stay in view on the Deck. With Text size on Large the letters grow and the row does not, so two lines sit tight."],
  deciding: ["How much air Large letters get, against how many models you see. You asked for five models in view at the top and never fewer than four."],
  howto: "First look at the four close-ups. Then tap a box and walk it with the pad at the bottom of the page. Only Large changes; Tiny, Small and Normal stay as they are.",
  options: [
    { id: "c1-today", group: "c1", today: true, label: "Today", title: "Rows keep one height", desc: "Large letters in a row made for Normal ones.", build: lrCard("today") },
    { id: "c1-A", group: "c1", label: "A", title: "Rows grow as much as the letters do", desc: "The most air.", build: lrCard("A", null, "it goes under what you asked for: four models at the top, where you wanted five. With the AI on a PC it drops to three near the group titles, where you wanted four.") },
    { id: "c1-B", group: "c1", label: "B", title: "The row stays, and only its two lines spread apart", desc: "The lines use the empty space above and below them. They get the same air between them as Normal letters have.",
      build: lrCard("B", "the tight lines loosen and you lose no model anywhere.") },
  ],
});
