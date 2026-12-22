/* Board 12, tab 1: smarter answers. Store id b12-t1. The Dreadnought case is real: the library holds both notes. */
const S_Q = "How do I beat Soul Master?";
const sNote = () => h("div", { class: "n-card note", "data-stop": "", "data-start": "" }, h("h5", {}, "From your game notes: Soul Master"), h("p", {}, BD_NOTE), h("small", {}, "hollowknight.wiki"));
function sFirst(say) {
  const r = bdDeck();
  const wait = () => bdTurn(qBubble2(S_Q), sNote(), bdWait("The AI is writing the full answer…"));
  r.put(wait());
  r.play = () => { r.put(bdTurn(qBubble2(S_Q), bdWait("Looking in your game notes…")));
    return bdPlay(say, 24.5, [[1, () => r.put(wait())], [24.4, () => r.put(bdTurn(qBubble2(S_Q), aBubble2(BD_SM), bdLine("Soul Master · From hollowknight.wiki", BD_NOTE), ...rateRow()))]]); };
  return r;
}
function sFirstToday(say) {
  const r = bdDeck();
  const wait = (n) => bdTurn(qBubble2(S_Q), bdWait("Thinking…"), n ? bdLine("Soul Master · From hollowknight.wiki", BD_NOTE) : null);
  r.put(wait(true));
  r.play = () => { r.put(wait(false));
    return bdPlay(say, 24.5, [[1, () => r.put(wait(true))], [24.4, () => r.put(bdTurn(qBubble2(S_Q), aBubble2(BD_SM), bdLine("Soul Master · From hollowknight.wiki", BD_NOTE), ...rateRow()))]]); };
  return r;
}
const S_DQ = "How do I beat the Dreadnought?";
const sDrg = () => bdDeck({ chat: "Dreadnought help", game: "Deep Rock Galactic: Survivor", chips: ["Which weapon first?", "What should I upgrade?"] });
function sWhich() {
  const r = sDrg();
  const back = (picked, ans) => () => r.put(bdTurn(qBubble2(S_DQ), h("p", { class: "n-wait" }, "You picked: " + picked), aBubble2(ans), ...rateRow()));
  return r.put(bdTurn(qBubble2(S_DQ), h("div", { class: "n-card" }, h("h5", {}, "I have notes on two of these. Which one?"),
    bdCol(bdBtn("Glyphid Dreadnought", back("Glyphid Dreadnought", ["Keep moving around it between waves.", "Shoot the armour plates as they open. Save your strongest shots for when the armour breaks."]), { small: "One big one", start: true }),
      bdBtn("Dreadnought Twins", back("Dreadnought Twins", ["<b>Split your fire evenly between the two.</b> If their health drifts apart, both turn immune and heal until they match.", "The Lacerator chases and leaps. The Arbalest hangs back and throws fireballs."]), { small: "Two smaller ones at once" }),
      bdBtn("Not sure, just answer", back("Just answer", ["<b>One big one:</b> shoot the armour plates as they open.", "<b>Two at once:</b> keep their health even, or they heal."]))))));
}
function sWhichToday() {
  return sDrg().put(bdTurn(qBubble2(S_DQ), aBubble2(["Keep moving and shoot the armour plates as they open.", "Keep both health bars even, or they turn immune and heal."]), bdLine("Glyphid Dreadnought (+1 more)"), ...rateRow()));
}
function sMarks() {
  const r = bdDeck();
  const part = (cls, html, quote, open) => {
    const q = h("div", { class: "n-quote", hidden: !open }, quote);
    const p = h("p", { class: cls, "data-stop": "", "data-start": open ? "" : null, html });
    p.addEventListener("click", () => { q.hidden = !q.hidden; });
    return [p, q];
  };
  const ab = h("div", { class: "k2-answer" },
    ...part("m-note", BD_SM[0], "The note says: “Hit him from below while he is conjuring orbs; that is the open window.”", true),
    ...part("m-note", BD_SM[1], "The note says: “a homing soul orb that will not hit you if you stand right beside him”"),
    ...part("m-ai", "Bring charms that help you heal faster.", "No note says this. It is the AI's own advice, so treat it as a guess."));
  return r.put(bdTurn(qBubble2(S_Q), ab, h("div", { class: "n-key" }, h("span", {}, h("i"), "from a note"), h("span", {}, h("i", { class: "ai" }), "the AI's own words")), ...rateRow()));
}
function sAgain() {
  const r = bdDeck();
  return r.put(bdTurn(qBubble2("soul master tips"), h("p", { class: "n-wait" }, "You marked this answer Helpful on 3 December."), aBubble2([h("p", { "data-start": "", html: BD_SM[0] }), ...BD_SM.slice(1)]),
    h("div", { style: "margin:0 8px" }, bdBtns(bdBtn("Ask the AI again", () => r.put(bdTurn(qBubble2("soul master tips"), bdWait("The AI is writing a new answer…"))))))));
}
const sPic = (...k) => () => h("div", { class: "bd-pic" }, ...k);
const S_FACT = (a, b, c) => [["Size", a], ["What you gain", b], ["The catch", c]];
TABS.push({
  id: "b12-t1", n: 1, name: "Smarter answers", stars: 3, title: "Better use of the game notes",
  today: ["With a game running, the first word of an answer takes about 25 seconds. The right note is found in about one.", "The AI can still mix two notes up, or add things no note says. You cannot tell which part is which."],
  deciding: ["Put the notes in front of you sooner, and stop the AI from guessing when it could ask or check."],
  howto: "The first card has a green Play button. Play the idea, then press Today and play that. The other cards already show the idea.",
  options: [
    { id: "note-first", group: "n", label: "1", title: "Show the note first, the answer after", desc: "The best note opens in about a second, while the AI is still getting ready. When the answer comes, the note folds away.",
      build: bdIdea({ sug: "it takes the sting out of the long wait, and most of what it needs is there.", states: [["The idea", sFirst], ["Today", sFirstToday]],
        facts: S_FACT("Small. The note already arrives early, but as one closed line.", "Something useful to read after 1 second, not 25.", "If the wrong note was found, you see the wrong note first. Spoiler notes stay covered.") }) },
    { id: "which-one", group: "n", label: "2", title: "“Which one did you mean?”", desc: "Two notes fit your question. One press picks, and the AI only reads that note.",
      build: bdIdea({ states: [["The idea", sWhich], ["Today (an example)", sWhichToday]],
        facts: S_FACT("Medium", "No more answers that mix two bosses into one.", "One more press. It must only ask when two notes are truly close, or it gets annoying.") }) },
    { id: "marks", group: "n", label: "3", title: "See which parts come from a note", desc: "A green line means a note backs it up. A dotted line means the AI said it by itself. Press A on a part to read the note's own words.",
      build: bdIdea({ states: [["The idea", sMarks]],
        facts: S_FACT("Medium to big", "You know what to trust.", "bonsAI compares the answer with the note after it is written. That matching has to be tested first. A wrong green line is worse than none.") }) },
    { id: "used-before", group: "n", label: "4", title: "Bring back an answer you liked", desc: "Ask nearly the same thing again and your Helpful answer comes back at once. No AI needed.",
      build: bdIdea({ states: [["The idea", sAgain]],
        facts: S_FACT("Small to medium", "An answer at once, even while a heavy game runs.", "It must be sure the two questions really mean the same thing.") }) },
    { id: "questions-on-back", group: "n", label: "5", title: "Questions written on the back of every note", desc: "You never see this one. Before a library update goes out, the PC writes down the ways a player might ask for each note.",
      build: bdIdea({ states: [["", sPic(
        h("div", { class: "side" }, h("b", { class: "cap" }, "You type"), h("span", { class: "ask" }, "“wizard guy keeps teleporting on me”")),
        h("div", { class: "side" }, h("b", { class: "cap" }, "The note today"), "Soul Master. Top of the Soul Sanctum. He teleports between every attack…"),
        h("div", { class: "side new" }, h("b", { class: "cap" }, "The same note, with questions on its back"), h("ul", {}, h("li", {}, "wizard boss that teleports and throws orbs"), h("li", {}, "how do I dodge the ring of orbs"), h("li", {}, "he fakes the floor slam"))))]],
        facts: S_FACT("Medium, all on the PC", "Your own words find the right note more often.", "The practice questions must be written apart from the test questions, or the test scores will lie.") }) },
    { id: "yes-no-check", group: "n", label: "6", title: "A quick “does this note answer it?” check", desc: "A tiny AI says yes or no to each note before the big one reads it. New small models made for this came out this month.",
      build: bdIdea({ states: [["", sPic(
        h("div", { class: "side" }, h("b", { class: "cap" }, "You ask"), h("span", { class: "ask" }, "“How do I get more notches?”")),
        h("div", { class: "side new" }, h("b", { class: "cap" }, "The check (made-up results)"),
          h("div", { class: "verdict" }, h("span", {}, "Charms and notches"), h("span", { class: "yes" }, "✓ Yes, use it")),
          h("div", { class: "verdict" }, h("span", {}, "Nail upgrades and Pale Ore"), h("span", { class: "no" }, "✗ No, leave out")),
          h("div", { class: "verdict" }, h("span", {}, "Movement abilities"), h("span", { class: "no" }, "✗ No, leave out"))))]],
        facts: S_FACT("A test first, then medium", "Fewer answers built on a note that does not fit.", "One more download of about 2.6 GB, and memory is already tight beside a game. It may cost more time than it saves.") }) },
  ],
});
