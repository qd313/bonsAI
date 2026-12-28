/* ============================================================
   One question: "settings by asking" was picked on board 25 (it changes at once, "Undo", after "Undo" only the line). The test of 26 December showed
   how much a list of words understands and how much the Deck's small AI does. How should it go on? Store id b27-t1.
   The panel's pieces are board 22's and board 25's (s1Old, s1Said, s1Pill). The offer is that line with two buttons. Its place is the one the code keeps for
   "one row of buttons between an answer and Was this helpful?" (UnderAnswerSlot.tsx).
   The four answers are the plugin's own, asked on the PC with the AI the Deck uses, each the first of two tries, not one word changed.
   What the AI made of the sentences beside those games is measured too: Large, Tiny, Small.
   ============================================================ */
const F27_SIZE = { Tiny: 0.8, Small: 0.9, Normal: 1, Large: 1.15 }; // chatTextSize.ts
const f27List = (...items) => h("ul", { class: "f27-list" }, ...items.map((html) => h("li", { html })));

const F27_SHORT = { q: "make the text bigger", chat: "Hollow Knight help", game: "Hollow Knight" };
const F27_TV = {
  q: "i'm on the tv from the couch and can't read a thing, blow the words right up", chat: "Doom 64 help", game: "Doom 64", now: "Normal", then: "Large",
  answer: () => ["If you can't read anything on the TV, you need to check your TV settings or the game's display options.",
    "For performance on the Steam Deck, the APU supports a TDP range of 3-15 watts and a GPU clock of 200-1600 MHz."],
};
const F27_KONG = {
  q: "switch to tiny", chat: "Donkey Kong 64 help", game: "Donkey Kong 64", now: "Normal", then: "Tiny",
  answer: () => ["The main thing to know about Tiny Kong is that you need to manage your health carefully, as certain actions can cost you health.",
    "Here are some tips based on the available information:",
    f27List("<b>Mad Jack (Boss):</b> When fighting Mad Jack, you need to pound the switch on the tile that matches where he is standing with a Simian Slam to electrocute him. Five hits will end the fight. The other switch shocks Tiny Kong instead and costs her half a Watermelon of health.",
      "<b>Movement:</b> While Mad Jack is hopping, glide between tiles with Pony Tail Twirl, because he cannot hop diagonally.",
      "<b>Invisibility:</b> After the fourth hit, Mad Jack turns invisible, so you need to follow the sparkles he leaves as he jumps.",
      "<b>Falling:</b> Falling off the stage does not lose the fight; a tile on the lower floor will lift Tiny Kong back up.")],
};
const F27_LARGE = {
  q: "barely three lines fit on screen at once. shrink the writing a notch would you?", chat: "Pikmin 2 help", game: "Pikmin 2", now: "Large", then: "Small",
  answer: () => ["I can adjust the writing size, but I cannot change the font size of the interface itself. I will try to make my responses more concise."],
};
const F27_TODAY = ["To make the text bigger, you need to adjust the display settings within the game or the Steam Deck system settings, as I cannot directly modify the game's internal UI scaling.",
  "If you are referring to the text within the game itself (like item descriptions or menus), check the game's settings menu for any accessibility or display options.",
  "If you are referring to the text on the Steam Deck interface itself (like the main menu or settings), you will need to adjust the system display scaling settings in the Steam Deck's settings menu."];

/* One panel that stays the same drawing, so that its letters can grow in front of you. put() shows a moment:
   typed: words in the question box. to: the node whose end is brought into view, as the page stands there. ring: whether the highlight is on the box. */
function f27Panel({ chat: name, game }) {
  const chat = vChat(), row = game === "Hollow Knight" ? vChips(...V_TWO) : vChips("Where do I go next?", "How do I get past this part?");
  const dock = vDock({ row, hint: "Ask anything.", game }), box = dock.querySelector(".v-box"), field = dock.querySelector(".v-field");
  const fit = vPanel({ high: 454 }, vTabs(1, V_FOUR), nameRow2(name, 1, 8, { stop: false }), chat, dock), qam = fit.firstChild;
  let to = null;
  const stand = () => { chat.scrollTop = to ? to.offsetTop + to.offsetHeight + 8 - chat.clientHeight : 0; };
  chat.classList.add("roll");
  qam.classList.add("s1");
  new ResizeObserver(stand).observe(chat); // drawn while the page is hidden: stand right once it is shown
  return {
    fit,
    put({ nodes, size, typed = "", at = null, ring = true }) {
      qam.style.setProperty("--s", F27_SIZE[size]);
      box.classList.toggle("ring", ring);
      field.textContent = typed || "Ask anything.";
      field.classList.toggle("typed", !!typed);
      chat.replaceChildren(...nodes);
      to = at;
      stand();
      setTimeout(stand, 560); // the letters have grown
    },
  };
}

/* A drawing with its steps under it. steps: [id, button, words over the drawing, (panel, go) => shows it] */
function f27Flow(sentence, first, steps) {
  const p = f27Panel(sentence), says = h("p", { class: "t22-says", role: "status" });
  const btns = steps.map(([id, label]) => h("button", { type: "button", onclick: () => go(id) }, label));
  function go(id) {
    const i = steps.findIndex((s) => s[0] === id);
    btns.forEach((b, k) => b.setAttribute("aria-pressed", String(k === i)));
    says.textContent = steps[i][2];
    steps[i][3](p, go);
  }
  go(first);
  return h("div", { class: "t22-stage f27" + (steps.some((s) => s[2].length > 96) ? " tall" : "") }, says, p.fit, h("div", { class: "t22-seg f27-steps", role: "group", "aria-label": "Step by step" }, ...btns));
}
const f27Line = (html, ...btns) => h("div", { class: "v-card s1-said f27-line" }, h("p", { html }), btns.length ? vBtns(...btns) : null);

/* A short plain order: done at once. Your words stand there but are no question, so they have no round arrow. */
function f27AtOnce() {
  const words = () => h("div", { class: "v-q" }, h("span", {}, F27_SHORT.q));
  const show = (size, line) => (p, go) => { const l = line(go); p.put({ nodes: [...s1Old(), words(), l], size, at: l }); };
  return f27Flow(F27_SHORT, "done", [
    ["before", "Before", "You typed it. Now you press “Ask”.", (p) => p.put({ nodes: s1Old(), size: "Normal", typed: F27_SHORT.q })],
    ["done", "At once", "The letters grow at once, without the AI.", show("Large", (go) => f27Line("<b>Text size</b> is now <b>Large</b>.", vBtn("Undo", () => go("undo"))))],
    ["undo", "Undo", "Back to Normal. Only the line stays, as you picked.", show("Normal", () => f27Line("<b>Text size</b> is <b>Normal</b> again."))],
  ]);
}

/* As today: the question goes to the AI, and nothing changes. */
function f27AsToday(sentence, says) {
  return f27Flow(sentence, "answer", [
    ["before", "Before", "You typed it. Now you press “Ask”.", (p) => p.put({ nodes: sentence === F27_SHORT ? s1Old() : [], size: "Normal", typed: sentence.q })],
    ["answer", "The answer", says, (p) => p.put({ nodes: [vQ(sentence.q), vA(...sentence.answer()), vRate()], size: "Normal" })],
  ]);
}

/* The normal answer, and a moment later the offer under it. says: the words over the drawing, by step */
function f27Offer(s, says) {
  const show = (size, line, ring = true) => (p, go) => {
    const a = vA(...s.answer()), l = line && line(go);
    p.put({ nodes: [vQ(s.q), a, l, vRate()].filter(Boolean), size, at: l || a, ring });
  };
  return f27Flow(s, "offer", [
    ["before", "Before", says.before, show(s.now)],
    ["offer", "Offer", says.offer, show(s.now, (go) => f27Line(`Change <b>Text size</b> to <b>${s.then}</b>?`, vBtn("Change it", () => go("yes")), vBtn("No", () => go("no"))))],
    ["yes", "Change it", says.yes, show(s.then, (go) => f27Line(`<b>Text size</b> is now <b>${s.then}</b>.`, vBtn("Undo", () => go("undo"), true)), false)],
    ["undo", "Undo", `Back to ${s.now}. Only the line stays.`, show(s.now, () => f27Line(`<b>Text size</b> is <b>${s.now}</b> again.`))],
    ["no", "No", "The line is gone. Nothing was changed.", show(s.now)],
  ]);
}
const f27Helps = () => f27Offer(F27_TV, { before: "The answer comes as today. It is no help here.", offer: "A moment later a line stands under it. Nothing has changed yet.", yes: "You pressed “Change it”. Now the letters grow." });
const f27Needless = () => f27Offer(F27_KONG, { before: "“Tiny” is Tiny Kong here. The answer is long, and this is its end.", offer: "It took Tiny Kong for the text size. 1 in 4 such tricks does this, but only 4 of 813 ordinary questions.", yes: "Pressed by mistake? The letters are tiny, and “Undo” stands there." });
const f27Large = () => f27Offer(F27_LARGE, { before: "Text size is on Large. The AI says it cannot do it.", offer: "The same line at Large.", yes: "You pressed “Change it”. Now the letters are small." });

/* What the test showed, over the cards */
function f27Count() {
  const row = (what, list, ai) => h("tr", {}, h("td", {}, what), h("td", { html: list }), h("td", { html: ai }));
  return h("div", { class: "f27-top" },
    t22Lead("You picked the look on board 25: it changes at once, and “Undo” takes it back. Then I tested how much it understands.",
      "A list of words made no mistake, but it understands very little. The Deck’s small AI understands most requests, but it also takes some sentences about a game for an order. <b>So the AI may never change anything by itself.</b>"),
    h("div", {}, h("table", { class: "f27-count" },
      h("thead", {}, h("tr", {}, h("th", {}), h("th", {}, "List of words"), h("th", {}, "Small AI"))),
      h("tbody", {}, row("Requests in everyday words that it understands", "<b>5</b> of 60", "<b>43</b> of 60"),
        row("Sentences about a game, written to trick it, that it takes for an order", "<b>0</b> of 240", "<b>29</b> of 120"),
        row("Ordinary questions about a game that it takes for an order", "<b>0</b> of 813", "<b>4</b> of 813"))),
    h("p", { class: "f27-foot" }, "Counted on the PC with the AI the Deck uses. All sentences were written for tests. The answers to the typed sentences are bonsAI’s own, first try. How many seconds the Deck needs for the offer is not measured yet.")));
}

TABS.push({
  id: "b27-t1", n: 1, name: "How far", stars: 0, title: "What the test showed", today: [], deciding: [], howto: "",
  controls: f27Count,
  settled: ["The offer comes when the answer is finished. The answer does not wait for it, the page does not move, and the highlight stays where it is. After a long answer you meet the line when you go down to the end.",
    "It goes away with “No” or with your next question. After “No” the same offer does not come again in that chat.",
    "Only what you may change by asking is offered. Spoilers can only be hidden more. Permissions, downloads and clearing are never offered. Under the Kids lock nothing is offered that the lock forbids.",
    "If you ask where a setting is, the line says where, with the button “Take me there”.",
    "Only English is tested.",
    "If the needless offers bother you later, a stricter check is measured too. It falls for 17 of the 120 tricks instead of 29, and it understands 39 of 60 requests instead of 43."],
  options: [
    { id: "a1-A", group: "a1", groupTitle: "How should it go on?", label: "A", title: "Small and strict", desc: "",
      build: () => [t22Line("Only short plain orders work. They are done at once, also while the AI is off. 55 of 60 requests get an answer as today."),
        ...t22Views([["Understood", f27AtOnce], ["Not understood", () => f27AsToday(F27_TV, "The list does not know these words. The AI answers as today, and the text stays small.")]])] },
    { id: "a1-B", group: "a1", label: "B", title: "An offer under the normal answer", desc: "",
      build: () => [t22Line("It understands 43 of 60. Nothing changes before you press. You always wait for the answer first."), ...t22Views([["It helps", f27Helps], ["Wrong guess", f27Needless], ["At Large", f27Large]])] },
    { id: "a1-C", group: "a1", label: "C", sug: true, title: "Both", desc: "",
      build: () => [t22Line("45 of 60 understood. What is clear is done at once, the rest is only offered, and a wrong guess costs you one small line.", true),
        ...t22Views([["Short order", f27AtOnce], ["Everyday words", f27Helps], ["Wrong guess", f27Needless]])] },
    { id: "a1-D", group: "a1", label: "D", title: "Not in this version", desc: "",
      build: () => [t22Line("Everything stays as it is today, and the feature goes back on the list. You change the text on the Settings tab, under Chat."),
        f27AsToday({ ...F27_SHORT, answer: () => F27_TODAY }, "The AI does not know bonsAI’s own settings. Nothing changes.")] },
  ],
});
