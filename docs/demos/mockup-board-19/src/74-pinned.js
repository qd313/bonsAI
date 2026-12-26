/* ============================================================
   Tab 4: one or two pinned test questions pin nothing. Store id b19-t4.
   presets.ts, frozenTestChipsActive(): fewer than three counts as off. developerRowsLogging.tsx draws the row, "1 pinned",
   the list and the Clear button from one question on, and developerTabFolds.ts, frozenPinned(count), then says that the
   buttons show these questions. So today's words are wrong for one and for two. The folded tab is board 13's.
   New words: A (from the brief) and B.
   ============================================================ */
const T9F_LIST = ["How do I beat the Mantis Lords?", "Where is the City of Tears?", "Which charm should I buy first?"];
const T9F_USUAL = ["How do I fix stuttering?", "What can you do?"];
let t9fN = 1;
const t9fCards = [];
const t9fOn = (n) => `${n} pinned. The chips show these questions, in order, and stay put. No chips come from the game's notes until you clear the list.`;
const t9fValue = (way, n) => (way === "B" && n < 3 ? `${n} of 3 pinned` : `${n} pinned`);
const t9fHelp = (way, n) => (n >= 3 || way === "today" ? t9fOn(n) : way === "A" ? `${n} pinned, too few. The chips are picked as usual.` : `A list works from 3 questions on, and this one has ${n}. Until then the chips are picked as usual. Add more from a PC.`);
function t9fCard(way, why, facts) {
  return () => {
    const [said, say] = pgSaid(), slot = h("div", { class: "deck-swap" }), glass = h("div", { class: "t9-glass words" }), chips = h("div", { class: "t9-glass t7 dn t9-chips" });
    const start = () => {
      const n = t9fN, on = n >= 3;
      const force = pgSwitch("Force session RAG chips", false, true), info = h("button", { type: "button", class: "pg-info", "data-stop": "" }, h("b", {}, "Frozen test chips"), h("span", {}, t9fValue(way, n)));
      const clear = h("button", { type: "button", "data-stop": "" }, "Clear frozen test chips");
      const root = pgPage({ cur: 5, dev: true, height: 454, all: "⊟ Close all", secs: [pgSec("Knowledge base", "Hybrid retrieval (meaning search)"), pgSec("Diagnostics", "On-screen debug HUD off"), pgSec("Navigation", "Tab to open on: B · Resume"),
        pgSec("Logging & exports", "App activity logging", 260, pgSwitch("Auto-save chat to Desktop notes"), pgSwitch("Verbose Ask logging to Desktop notes"), force, info,
          h("ol", { style: "margin:0 0 6px;padding-left:18px;font-size:11px;line-height:1.4;color:#c8d8ea" }, ...T9F_LIST.slice(0, n).map((x) => h("li", {}, x))), h("div", { class: "pg-btns", style: "padding-bottom:8px" }, clear))] });
      const at = (el) => {
        if (el === clear) root.pg.help("Clear frozen test chips", ""); else if (el === force) root.pg.help("Force session RAG chips", "Every suggestion chip comes from the game's notes. Normally about 3 in 10 do. The chips change at once. Needs Use local knowledge base on, and a running game that has notes.");
        else root.pg.help("Frozen test chips", t9fHelp(way, n));
        root.pg.place(el, root.pg.dock.offsetHeight + (el === info ? 10 + 16 * n : 6));
      };
      root.addEventListener("ringmove", (e) => { at(e.detail.el); say(`The highlight is on ${e.detail.el === info ? "Frozen test chips" : e.detail.el === clear ? "the button that clears the list" : "the switch above it"}.${e.detail.el === info ? " The strip at the bottom explains it." : ""}`); });
      root.addEventListener("click", (e) => { if (e.target.closest("[data-stop]") === clear) say("On the Deck this empties the list."); });
      slot.replaceChildren(root); Deck.setRing(root, info, { scroll: false }); bpShown(slot, () => at(info));
      glass.replaceChildren(h("div", { class: "t9-two" }, h("b", {}, "Frozen test chips · " + t9fValue(way, n)), h("span", {}, t9fHelp(way, n))));
      const row = h("div", { class: "k2-chips" }, ...(on ? T9F_LIST.slice(0, 2) : T9F_USUAL).map((x) => { const c = t7Chip({ text: x }); c.removeAttribute("data-stop"); if (on) c.prepend(h("b", {}, "Test")); return c; }));
      chips.replaceChildren(row);
      say(on ? "Three are pinned, so the list works. All three cards then do the same." : `The list has ${n === 1 ? "one question" : "two questions"}. That is too few, so nothing is pinned.`);
    };
    t9fCards.push(start); start();
    return [why ? t7Sug(why) : t7Even(), h("figure", { class: "t9-big" }, h("figcaption", {}, "The words, larger"), glass),
      h("figure", { class: "t9-big" }, h("figcaption", {}, "What the two buttons above the question box show meanwhile"), chips), slot, said, t7Facts(facts)];
  };
}
TABS.push({
  id: "b19-t4", n: 4, name: "Too few pinned questions", stars: 1, title: "The Developer tab says your test questions are pinned, and they are not",
  today: ["For testing you can pin your own questions as the suggestion buttons. The list is set from a PC. It only works from three questions on.", "With one or two in the list the tab says “1 pinned” and that the buttons show these questions. They do not. The buttons are picked as usual."],
  deciding: ["What the row and the strip at the bottom say when the list is too short."],
  howto: "Choose how many are pinned with the buttons below. All three cards change together. From three on, nothing changes on any card.",
  controls: () => h("div", { class: "t7-top" }, t7Choice("In the list", ["1 question", "2 questions", "3 questions"], (i) => { t9fN = i + 1; t9fCards.forEach((f) => f()); })),
  options: [
    { id: "d1-today", group: "d1", groupTitle: "What does it say with one or two in the list?", today: true, label: "Today", title: "“1 pinned”, as if it worked", desc: "The strip says that the buttons show these questions.",
      build: t9fCard("today", null, [["The catch", "It is not true. A test can fail and you look in the wrong place."]]) },
    { id: "d1-A", group: "d1", label: "A", title: "“Too few”", desc: "Two short sentences in the strip.",
      build: t9fCard("A", null, [["Good for", "The shortest."], ["The catch", "It does not say how many it takes. Without the highlight on it, the row still says “1 pinned”."]]) },
    { id: "d1-B", group: "d1", label: "B", title: "“1 of 3 pinned”", desc: "The row itself says it, and the strip says what to do.",
      build: t9fCard("B", "you see it without walking to the row, and you know how many are missing.", [["Good for", "Knowing what to do next."], ["The catch", "Three sentences in place of two."]]) },
  ],
});
