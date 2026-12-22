/* ============================================================
   Board 13, tab 3: a star on a model the PC does not have. Store id b13-t3.
   nextAskModel.ts answers "missing" for a model that is not in the PC's list, and PullModelsModal.tsx gives "missing" no
   words, so no pop-up shows and the star never fills. The list is empty while it loads and when the PC is off, so both read
   as "missing" too. The press is saved all the same (usePullModelPinForAsk.ts). qwen3.5:0.8b on the Deck is an example.
   New words: M3_POP, M3_UNDER.
   ============================================================ */
const M3_TAG = "qwen3.5:0.8b";
const M3_POP = ["The PC does not have this model.", "Could not check the PC. It may be off.", "Still checking which models the PC has."];
const M3_UNDER = ["Not on the PC", "PC did not answer", "Checking the PC…"];
const M3_NOTE = [null, "Could not list models. The PC did not answer.", "Checking which models can answer…"];
const popUp = (title, body) => h("div", { class: "pop", role: "status" }, h("b", {}, title), h("span", {}, body));
function m3Card(k, why, cost) {
  return () => {
    const [said, say] = pgSaid(), slot = h("div", { class: "deck-swap" });
    let root, star, state = 0, t = null, pt = null;
    function draw() {
      root = bxBox({ where: "pc", note: M3_NOTE[state] || "Places are for the PC. Pull and Remove act on this Deck. A place change is saved at once. Cancel does not undo it.", say });
      root.classList.add("m3");
      const B = root.bx, r = B.rows[4], first = B.rows[0];
      star = r.first; r.classList.add("inst"); star.className = "bx-slot m3-off"; star.textContent = "☆";
      star.setAttribute("aria-label", "the star of " + M3_TAG);
      $(".bx-c.d", r).append(h("button", { type: "button", class: "bx-x", tabindex: "-1" }, "X"));
      const n = $(".bx-count2 b", root); n.textContent = "(3) · 5.5 GB";
      if (state) {
        first.first.className = "bx-slot m3-off"; first.first.textContent = "☆";
        const g = $$(".bx-group", root)[1]; let e = g; while (e && !e.classList.contains("bx-end")) { const x = e.nextElementSibling; e.remove(); e = x; } if (e) e.remove();
        B.rows.splice(B.rows.findIndex((x) => x.last2), 99);
        $$(".bx-count2 div:first-child span", root)[1].remove();
      }
      if (k === "B") for (const x of state ? [first, r] : [r]) { x.classList.add("m3-dim"); $(".bx-tag", x).append(h("small", { class: "m3-under" }, M3_UNDER[state])); }
      root.addEventListener("click", (e) => {
        const b = e.target.closest(".bx-slot");
        if (!b || (b !== star && !(state && b === first.first))) return;
        e.stopImmediatePropagation(); e.preventDefault();
        const tag = b === star ? M3_TAG : "gemma4:e2b-it-qat";
        if (k === "today") say("You pressed the star. Nothing changes and nothing is said.");
        else if (k === "B") say("The star is dimmed, so A does nothing. The words under the name say why.");
        else {
          clearTimeout(pt); $$(".pop", root).forEach((p) => p.remove());
          $(".bx-modal", root).append(popUp(tag, M3_POP[state])); pt = setTimeout(() => $$(".pop", root).forEach((p) => p.remove()), 5000);
          say("The star stays empty, and a pop-up says why. It goes away after five seconds.");
        }
      }, true);
      slot.replaceChildren(h("div", { class: "deck-scale" }, root));
    }
    const start = () => { clearTimeout(t); clearTimeout(pt); $$(".pop", root).forEach((p) => p.remove()); root.bx.start(root.bx.rows[3].first); say(["The AI runs on the PC. The ring is just above a model that only this Deck has.", "The AI runs on the PC, but the PC is off.", "The AI runs on the PC. The box has just opened and is still asking the PC what it has."][state]); };
    draw(); bpShown(slot, start);
    const play = () => { Deck.activate(root); start(); t = setTimeout(() => { Deck.press(root, "Down"); t = setTimeout(() => Deck.press(root, "A"), 1500); }, 1200); };
    const fit = h("span", { class: "bp-ctl" }); const box = bpFit(slot); fit.append(box);
    return [why ? bpSug(why) : null, slot, h("div", { class: "bp-ctl" }, bpBtn("▶ Show me: press the star", play, "go"), bpBtn("Start again", start), box), said,
      pgChoice("The PC:", ["Is on, without this model", "Is off", "Is still being asked"], (i) => { state = i; draw(); start(); }), bpCost(cost)];
  };
}
TABS.push({
  id: "b13-t3", n: 3, name: "A star that does nothing", stars: 1, wide: true,
  title: "The AI runs on a PC. You star a model that only this Deck has",
  today: ["A star means: use this model for my questions. With the AI on a PC, a model that only the Deck has cannot be used.", "You press its star. It stays empty and nothing says why. The same happens while the PC is off, and in the first moments while the box asks the PC what it has."],
  deciding: ["How the box tells you. When the PC is off or still being asked, it must not claim that the PC lacks the model."],
  howto: "Press “Show me” on each card. The buttons under each box switch between a PC without the model, a PC that is off and a PC still being asked. Worked out from the code. This case has not been seen on the Deck.",
  options: [
    { id: "c1-today", group: "c1", today: true, label: "Today", title: "Nothing happens", desc: "No pop-up and no filled star.", build: m3Card("today", null, "you press again, or think the box is broken.") },
    { id: "c1-A", group: "c1", label: "A", title: "A short pop-up says why", desc: "The same kind of pop-up the box already shows for other stars it will not use.", build: m3Card("A", "it speaks only when you press, and it takes no room in the list.", "you find out after the press, not before.") },
    { id: "c1-B", group: "c1", label: "B", title: "The star is dimmed, with the reason under the name", desc: "The ring can still land on it. A does nothing.", build: m3Card("B", null, "a second line in the row. While the PC is off, every star is dimmed, so you cannot choose ahead for when it is back.") },
  ],
});
