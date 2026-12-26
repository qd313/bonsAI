/* ============================================================
   Tab 3: the note on a dimmed star with no PC address typed in (nextAskModel.ts whyStarIsOff, on refactor/p114-st).
   useTryOrderPlaces.ts sets the PC's list to "refused" when the address is empty, so the star says "PC did not answer". The
   line beside "Try order for" is that file's own for this case, word for word. The box is board 11's, the dimmed star is
   board 13's. Name column: 176.6 of the box's 605 points, 48 of them the licence mark and 4 the gap.
   ============================================================ */
const T7C_NOTE = "No Ollama host. Enter a PC address on the Ollama tab first, or turn on Run AI on this Deck.";
const T7C_TAG = "qwen3.5:0.8b";
const T7C_WORDS = { today: "PC did not answer", A: "No PC address", B: "Add the PC address" };
const t7cBoxes = [];
const t7cStar = (r, words) => { r.classList.add("m3-dim"); $(".bx-tag", r).append(h("small", { class: "m3-under" }, words)); r.first.className = "bx-slot m3-off"; r.first.textContent = "☆"; };
function t7cBox(way, say) {
  const root = bxBox({ where: "pc", note: T7C_NOTE, lineH: 13, say });
  root.classList.add("m3");
  const B = root.bx, mine = B.rows[4];
  mine.classList.add("inst");
  $(".bx-c.d", mine).append(h("button", { type: "button", class: "bx-x", tabindex: "-1", "aria-label": "Remove " + T7C_TAG }, "X"));
  $(".bx-count2 b", root).textContent = "(3) · 5.5 GB";
  $$(".bx-count2 div:first-child span", root)[1].remove();
  $(".bx-n", root).textContent = "31 models";
  let e = $$(".bx-group", root)[1];   // no PC list came, so its part of the list is not there
  while (e) { const last = e.classList.contains("bx-end"), x = e.nextElementSibling; e.remove(); if (last) break; e = x; }
  B.rows.splice(B.rows.findIndex((x) => x.last2), 99);
  for (const r of [B.rows[0], mine]) {
    t7cStar(r, T7C_WORDS[way]);
    r.first.setAttribute("aria-label", "the star of " + $(".bx-tag", r).firstChild.textContent);
    r.first.addEventListener("click", (ev) => { ev.stopImmediatePropagation(); say(`The star is dimmed, so A does nothing. Under the name it says “${T7C_WORDS[way]}”.`); }, true);
  }
  root.mine = mine;
  return root;
}
function t7cCut(way, large) {
  const el = h("div", { class: "bx m3 t7-cut" }), first = h("button", { type: "button", class: "bx-slot", tabindex: "-1", "aria-hidden": "true" });
  const r = h("div", { class: "bx-row data inst" }, h("div", { class: "bx-c p" }, first), h("div", { class: "bx-c" }, h("span", { class: "bx-ml" }, h("span", { class: "bx-tag" }, "gemma4:e2b-it-qat"), bxPill("F"))));
  r.first = first; t7cStar(r, T7C_WORDS[way]);
  el.append(h("div", { class: "bx-modal", style: "width:auto;height:auto;border:0" }, r));
  bxVars(el, large, null, 13);
  return el;
}
const t7cStrip = () => bpAbove(h("section", { class: "bp-zoom" }, h("p", {}, h("b", {}, "Look closer. "), "The same row, bigger than on the Deck. Only the small words under the name differ. All of them fit, at Large too."),
  h("div", { class: "bp-pair" }, ...[false, true].flatMap((large) => ["today", "A", "B"].map((w) => bpFig(`${w === "today" ? "Today" : w}, ${large ? "Large" : "Normal"} text`, t7cCut(w, large), 1.4))))));
function t7cCard(way, why, facts) {
  return () => {
    const said = h("p", { class: "bp-said", "aria-live": "polite" }), say = (t) => { said.textContent = t; };
    const root = t7cBox(way, say), P = bpPlayer(root, say);
    const start = () => { P.stop(); root.bx.start(root.bx.rows[3].first); say("The AI is set to run on a PC, but no address is typed in. The highlight is just above a model that is on this Deck."); };
    bpShown(root, start);
    root.addEventListener("pointerdown", () => P.stop());
    t7cBoxes.push(root);
    return [why ? t7Sug(why) : null, root, h("div", { class: "bp-ctl" }, bpBtn("▶ Show me: press a dimmed star", () => P.play(start, [["Down"], ["A"]]), "go"), bpBtn("Start again", start), bpFit(root)), said, t7Facts(facts),
      way === "today" ? t7cStrip() : null];
  };
}
TABS.push({
  id: "b17-t3", n: 3, name: "“PC did not answer”", stars: 1, wide: true, title: "The box says the PC did not answer, but nobody asked it",
  today: ["You set the AI to run on a PC, and have not typed its address yet. You open the list of AI models.", "Each model on this Deck has a dimmed star, because it cannot be used now. The small words under its name say “PC did not answer”.", "No PC was asked. The line at the top of the same box does say that an address is missing."],
  deciding: ["Which words stand under the name when no address is typed in. Nothing else changes.", "“PC did not answer” stays for a PC that was asked and stayed silent."],
  howto: "Look at the close-ups first. The buttons below switch the text size in all three boxes. On a phone the boxes are shrunk to fit, and a tick shows them at full size.",
  controls: () => h("div", { class: "t7-top" }, t7Choice("Text size", ["Normal text", "Large text"], (i) => t7cBoxes.forEach((b) => b.bx.size(!!i)))),
  options: [
    { id: "c1-today", group: "c1", groupTitle: "Which words stand under the name?", today: true, label: "Today", title: "“PC did not answer”", desc: "The same words as for a PC that is off.",
      build: t7cCard("today", null, [["The catch", "It sends you to look at the PC, while the fault is an empty address."]]) },
    { id: "c1-A", group: "c1", label: "A", title: "“No PC address”", desc: "New words. They say what is missing.",
      build: t7cCard("A", "it is true, it is shorter than today, and the line at the top already says what to do.", [["Good for", "It says how things are, like the other notes under a name: “Not on the PC” and “Checking the PC…”."]]) },
    { id: "c1-B", group: "c1", label: "B", title: "“Add the PC address”", desc: "New words. They say what to do.",
      build: t7cCard("B", null, [["Good for", "It names the next step."], ["The catch", "You cannot do it here. The address is typed on the Ollama tab, outside this box. It also repeats the line at the top."]]) },
  ],
});
