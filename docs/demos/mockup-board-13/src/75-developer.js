/* ============================================================
   Board 13, tab 5: test talk on the Developer tab. Store id b13-t5. Today's words are DEVELOPER_ROW_HELP in
   developerTabFolds.ts (forceChips, frozenNone, frozenPinned), shown in the strip at the foot. New words: M5.A.
   The rows' names stay as they are.
   ============================================================ */
const M5 = {
  today: ["Always fill preset carousel slots from the knowledge base instead of a 30% chance each, and reseed the chips immediately. For verifying SESSION-RAG-CHIPS-01 without waiting on the roll. Needs Use local knowledge base on and a covered game running.",
    "None pinned — the carousel is sampling normally. A pinned batch replaces the carousel with exact questions in order and stops it reseeding, so a QA row is one press per case instead of typing the sentence. Set the list from the host while preparing a run.",
    "3 pinned. The carousel is showing these and will not reseed. Session RAG chips are suppressed while a batch is active, so corpus-chip checks cannot pass until you clear it."],
  A: ["Every suggestion chip comes from the game's notes. Normally about 3 in 10 do. The chips change at once. Needs Use local knowledge base on, and a running game that has notes.",
    "No list is pinned, so the chips are picked as usual. A pinned list shows its own questions, in order, and they stay put. The list is set from a PC, for testing.",
    "3 pinned. The chips show these questions, in order, and stay put. No chips come from the game's notes until you clear the list."],
};
const M5_LIST = ["How do I beat the Mantis Lords?", "Where is the City of Tears?", "Which charm should I buy first?"];
function m5Card(k, why, cost) {
  return () => {
    const [said, say] = pgSaid(), slot = h("div", { class: "deck-swap" });
    let root, state = 0, t = null, tall = 0;
    function draw() {
      const pinned = state === 2;
      const force = pgSwitch("Force session RAG chips", false, true), info = h("button", { type: "button", class: "pg-info", "data-stop": "" }, h("b", {}, "Frozen test chips"), h("span", {}, pinned ? "3 pinned" : "None pinned"));
      root = pgPage({ cur: 5, dev: true, height: tall ? 766 : 454, all: "⊟ Close all", secs: [pgSec("Knowledge base", "Hybrid retrieval (meaning search)"), pgSec("Diagnostics", "On-screen debug HUD off"), pgSec("Navigation", "Tab to open on: B · Resume"),
        pgSec("Logging & exports", "App activity logging", 260, h("div", { style: "font-size:13px;font-weight:600;color:#d9d9d9;line-height:19px" }, "App activity logging to Desktop"), h("div", { class: "pg-btns" }, ...["Off", "Default", "Verbose"].map((x, i) => h("button", { type: "button", tabindex: "-1", class: i ? "" : "on" }, x))),
          pgSwitch("Auto-save chat to Desktop notes"), pgSwitch("Verbose Ask logging to Desktop notes"), force, info,
          pinned ? h("ol", { style: "margin:0 0 6px;padding-left:18px;font-size:11px;line-height:1.4;color:#c8d8ea" }, ...M5_LIST.map((x) => h("li", {}, x))) : null, pinned ? h("div", { class: "pg-btns", style: "padding-bottom:8px" }, h("button", { type: "button", tabindex: "-1" }, "Clear frozen test chips")) : null)] });
      force.addEventListener("click", () => { force.classList.toggle("on"); });
      root.addEventListener("ringmove", (e) => {
        const f = e.detail.el === force;
        root.pg.help(f ? "Force session RAG chips" : "Frozen test chips", M5[k][f ? 0 : pinned ? 2 : 1]);
        root.pg.place(e.detail.el, root.pg.dock.offsetHeight + 6);
        say(`The ring is on ${f ? "Force session RAG chips" : "Frozen test chips"}. The strip at the bottom explains it.`);
      });
      slot.replaceChildren(root); Deck.setRing(root, state ? info : force, { scroll: false });
    }
    draw(); bpShown(slot, draw);
    const ch = pgChoice("Show:", ["The switch", "No list pinned", "A list pinned"], (i) => { clearTimeout(t); state = i; draw(); }), bs = $$("button", ch);
    return [why ? bpSug(why) : null, slot, h("div", { class: "bp-ctl" }, bpBtn("▶ Show me: all three", () => { bs[0].click(); t = setTimeout(() => { bs[1].click(); t = setTimeout(() => bs[2].click(), 3500); }, 3500); }, "go")), ch, said,
      pgChoice("Screen:", ["The Deck's own", "Monitor"], (i) => { tall = i; draw(); }), bpCost(cost)];
  };
}
TABS.push({
  id: "b13-t5", n: 5, name: "Test talk on a tab", stars: 1,
  title: "The Developer tab explains two rows in words only a tester knows",
  today: ["Turn the Developer tab on and walk to Force session RAG chips. The strip at the bottom ends with “For verifying SESSION-RAG-CHIPS-01 without waiting on the roll”.", "The row under it, Frozen test chips, talks about a “QA row” and “corpus-chip checks”."],
  deciding: ["Whether the three explanations go into everyday words."],
  howto: "Read the strip at the bottom of each panel. The buttons switch between the switch, no list pinned and a list pinned. Only the explanations change. The names of the rows stay.",
  options: [
    { id: "e1-today", group: "e1", today: true, label: "Today", title: "Test talk", desc: "Three explanations with the name of a test and words like “reseed”.", build: m5Card("today", null, "you cannot tell what the switch does.") },
    { id: "e1-A", group: "e1", label: "A", title: "The same in everyday words", desc: "It says what the switch does and what it needs.", build: m5Card("A", "you can tell what each row does, and the strip gets shorter.", "nothing is lost. The test's name stays in the test list.") },
  ],
});
