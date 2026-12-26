/* ============================================================
   Board 11, tab 4: with the AI on a PC, where the box says that Pull and Remove act on this Deck. Store id b11-t4.
   Today (PullModelsTryOrder.tsx, endNote(), since 34575111f): "Pull and Remove act on this Deck." and the line about
   hidden models come after the last model. On the walk with the D-pad they never come into view with the AI on a PC:
   the list goes to its end only when the ring leaves the last row's star or X, and a PC row's last stop is its ▼
   (the Deck: plan111-D2-B-on-done.png and plan111-P111-MR-OWN-PC.json, "NOT in view"). The drawing walks the same way.
   A: new words beside "Try order for", on the same two lines. The line about hidden models stays at the list's end.
   ============================================================ */
const PN_A = "Places are for the PC; Pull and Remove act on this Deck. " + BX_SAVED;
function pnLine(words, large) {
  const el = h("div", { class: "bx", style: "width:186px;padding:5px 6px" }, h("div", { class: "bx-note" }, words));
  bxVars(el, large);
  return el;
}
const pnStrip = () => bpAbove(h("section", { class: "bp-zoom" }, h("p", {}, h("b", {}, "Look closer. "), "The words beside “Try order for”, bigger than on the Deck. In the box they take two lines."),
  h("div", { class: "bp-pair" }, bpFig("Today", pnLine(BX_PCSAVED), 1.6), bpFig("A", pnLine(PN_A), 1.6))));
function pnCard(k, why) {
  return () => {
    const said = h("p", { class: "bp-said", "aria-live": "polite" }), say = (t) => { said.textContent = t; };
    const panel = bxBox({ where: "pc", note: k === "A" ? PN_A : null, say }), B = panel.bx, slow = bpSlow(), P = bpPlayer(panel, say, slow.k);
    const opening = "The AI runs on a PC. The box has just opened; the ring is on Advanced.";
    B.start(); say(opening);
    const big = h("p", { class: "bp-big" }, "…");
    const count = () => { const [top, low] = B.inView(); big.replaceChildren(h("b", {}, `${top} models`), " in view at the top, never fewer than ", h("b", {}, String(low)), `. The words beside “Try order for” take ${B.noteLines() === 1 ? "one line" : B.noteLines() + " lines"}.`); };
    bpShown(panel, count);
    const sizes = ["Normal", "Large"].map((n) => bpBtn("Text " + n, () => { B.size(n === "Large"); sizes.forEach((b) => b.setAttribute("aria-pressed", String(b.textContent === "Text " + n))); count(); }));
    sizes.forEach((b, i) => b.setAttribute("aria-pressed", String(i === 0)));
    const near = () => { B.start(); Deck.setRing(panel, B.rows[B.rows.length - 2].first, { scroll: false }); };
    const toDone = [["Down", "Down: the last model."], ["Down", "Down: its ▼ button."], ["Down", k === "A" ? "Down: Done. You read “Pull and Remove act on this Deck” as the box opened." : "Down: Done. The list did not move on, so the lines under the last model never showed."]];
    return [why ? bpSug(why) : null, panel, big,
      h("div", { class: "bp-ctl" }, bpBtn("▶ Show me: the end of the list", () => P.play(near, toDone), "go"),
        bpBtn(k === "A" ? "Show the line under the last model" : "Show the two lines under the last model", () => { P.stop(); B.list.scrollTop = B.list.scrollHeight; say("This is the list moved by hand, with a finger. The D-pad does not bring you here."); }),
        bpBtn("Start again", () => { P.stop(); B.start(); say(opening); }), ...sizes, slow.el, bpFit(panel)), said,
      k === "A" ? bpCost("no model row: the words are shorter, so the new part fits on the same two lines, at Large too.") : null];
  };
}
TABS.push({
  id: "b11-t4", n: 4, name: "The AI on a PC", stars: 1, wide: true,
  title: "With the AI on a PC: where does the box say that Pull and Remove act on this Deck?",
  today: ["With the AI on a PC, “Pull” and “Remove” still work on this Deck. The box says so only under the very last model.",
    "Walking there with the D-pad you never see it. The list stops at the last model and the ring goes on to Done. That part is a fault, found while drawing this; the Deck's own picture shows it too."],
  deciding: ["Whether that sentence moves up, beside “Try order for”, where you see it as the box opens."],
  howto: "Read the words beside “Try order for” in each box. “Show me” walks past the last model. “Text Large” shows that the words still fit.",
  options: [
    { id: "d1-today", group: "d1", today: true, label: "Today", title: "Only under the last model", desc: "The second line there, about models the filters hide, sits in the same place.", build: () => [...pnCard("today")(), pnStrip()] },
    { id: "d1-A", group: "d1", label: "A", title: "Beside “Try order for”, in shorter words", desc: "The same two lines of room. The line about hidden models stays under the last model.",
      build: pnCard("A", "you read it before you press Pull, and it takes no room from the list.") },
  ],
});
