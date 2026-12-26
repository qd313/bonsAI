/* ============================================================
   Tab 3: a community copy is passed over and the answer does not say so. Store id b19-t3.
   no_installed_routing_models_message() in ollama_routing.py. Today's words are its own, and the Deck's picture
   plan114-B46-COMMUNITY-COPY-open-source-only.png. The function gets only the names that are installed. It does not get the
   level, so it cannot tell why none was used. The "Open the Ollama tab" button at a message's foot exists
   (ChatTranscriptHintRows.tsx), today only under "The AI is not set up on this Deck yet." New words: A and B.
   qwen3 is a family bonsAI knows, so switching "Open source only" off is enough (seen on the Deck). A copy of a model it
   does not know needs "Any installed model" on the Advanced page.
   ============================================================ */
const T9P_COPY = "someone/qwen3:1.7b", T9P_NOTES = "nomic-embed-text:latest";
const t9pToday = (names) => `No model in bonsAI's routing list is installed on this Ollama host. Installed on this host: ${names}. Open Ollama → AI & models and use Install Ollama or AI models (Install the starter set), or pull gemma4:e2b-it-qat (one small multimodal model for chat and screenshots).`;
const T9P = {
  today: [t9pToday(T9P_COPY + ", " + T9P_NOTES), t9pToday(T9P_COPY + ", " + T9P_NOTES), t9pToday(T9P_NOTES)],
  A: [`No answer, because the only AI model on this Deck is a community copy, ${T9P_COPY}. “Open source only” passes those over. To use it, go to the Ollama tab, open AI models and turn “Open source only” off. Or install the starter set there.`,
    `No answer, because the only AI model on your PC is a community copy, ${T9P_COPY}. “Open source only” passes those over. To use it, go to the Ollama tab, open AI models and turn “Open source only” off. Or put another model on the PC.`,
    "No answer, because no AI model that can chat is installed on this Deck. Go to the Ollama tab, open AI models and install the starter set."],
  B: [`${T9P_COPY} was not used. It is a community copy, and “Open source only” is on. Turn that off in AI models, or install the starter set there.`,
    `${T9P_COPY} on your PC was not used. It is a community copy, and “Open source only” is on. Turn that off in AI models, or put another model on the PC.`,
    "No AI model on this Deck can chat yet. Install the starter set in AI models."],
};
/* On the larger picture: amber is a word few people know, green is the reason. */
const T9P_MARK = { today: ["bonsAI's routing list", "Ollama host", "this host", "multimodal", "pull "], good: ["is a community copy", "“Open source only” passes those over", "“Open source only” is on", "no AI model that can chat is installed", "No AI model on this Deck can chat yet"] };
function t9pBig(way, text) {
  const p = h("p", { class: "t9-say" }), hits = (way === "today" ? T9P_MARK.today : T9P_MARK.good);
  let rest = text;
  while (rest) {
    const at = hits.map((x) => [rest.indexOf(x), x]).filter(([i]) => i >= 0).sort((a, b) => a[0] - b[0])[0];
    if (!at) { p.append(rest); break; }
    p.append(rest.slice(0, at[0]), h(way === "today" ? "em" : "strong", {}, at[1])); rest = rest.slice(at[0] + at[1].length);
  }
  return p;
}
let t9pScene = 0;
const t9pCards = [];
function t9pCard(way, why, facts) {
  return () => {
    const [said, say] = pgSaid(), hold = h("div", { class: "deck-swap" }), glass = h("div", { class: "t9-glass" });
    let t = null, root;
    const start = () => {
      clearTimeout(t);
      const text = T9P[way][t9pScene], a = t7A([text]);
      if (way === "B") a.append(h("div", { class: "t9-foot" }, h("button", { type: "button", "data-stop": "", "data-is": "go" }, "Open the Ollama tab")));
      root = t7Panel({ game: "No game", chat: "Portal 2 help", chips: [{ text: "Why is my Deck running hot?" }, { text: "What can you do?" }], turn: h("div", { class: "dn-turn" }, t7Q("Which gel in Portal 2 lets you bounce higher?", "drawn"), a, t7More()) });
      root.classList.add("t9m");
      const ans = $("[data-is=ans]", root);
      root.addEventListener("click", (e) => { if (e.target.closest("[data-is=go]")) say("The Ollama tab opens. AI models is a button in its first section."); else if (e.target.closest("[data-stop]")) say("On the Deck this does its usual job. This drawing is about the message."); });
      hold.replaceChildren(root); Deck.setRing(root, ans, { scroll: false });
      glass.replaceChildren(t9pBig(way, text), way === "B" ? h("span", { class: "t9-key" }, "Open the Ollama tab") : "");
      say(["Your only model is a community copy. “Open source only” is on, as it is from the start.", "The same, but the AI runs on your PC.", "Only the small model that searches notes is installed. It cannot chat."][t9pScene]);
    };
    const play = () => { start(); Deck.activate(root); t = setTimeout(() => { const b = $("[data-is=go]", root); if (b) { Deck.press(root, "Down"); say("One Down to the button."); t = setTimeout(() => Deck.press(root, "A"), 1700); } else say("You read the message. Then you go to the Ollama tab yourself, with LB and RB."); }, 1500); };
    t9pCards.push(start); start();
    return [why ? t7Sug(why) : t7Even(), h("figure", { class: "t9-big" }, h("figcaption", {}, way === "today" ? "The words, larger. Amber: words few people know" : "The words, larger. Green: the reason"), glass), hold,
      h("div", { class: "dn-ctl" }, t7Btn("▶ Show me: what you do next", play, "go"), t7Btn("Start again", start)), said, t7Facts(facts)];
  };
}
TABS.push({
  id: "b19-t3", n: 3, name: "A model that was passed over", stars: 1, title: "You have a model, and the answer says you have none",
  today: ["You put a community copy of a model on the Deck. That is a copy somebody else uploaded. “Open source only” is on, so bonsAI does not use it. The box with the models says so.", "You ask a question. The answer says that no model in “bonsAI's routing list” is installed on “this Ollama host”. It names your model, but not why it was left alone."],
  deciding: ["What the whole message says, and whether it gets a button."],
  howto: "The buttons below change all three cards together. The larger picture shows the words. The panel under it shows them at their true size.",
  controls: () => h("div", { class: "t7-top" }, t7Choice("Which case", ["Only a community copy, on this Deck", "Only a community copy, on a PC", "No model that can chat"], (i) => { t9pScene = i; t9pCards.forEach((f) => f()); })),
  options: [
    { id: "c1-today", group: "c1", groupTitle: "What does the message say?", today: true, label: "Today", title: "“No model in bonsAI's routing list”", desc: "The same words in every case. Seen on the Deck.",
      build: t9pCard("today", null, [["Good for", "It names what is installed."], ["The catch", "It sends you to install a model. It does not say that yours works after one switch."]]) },
    { id: "c1-A", group: "c1", label: "A", title: "The reason first, then both ways out", desc: "Everyday words, and the full way to the switch. No button.",
      build: t9pCard("A", null, [["Good for", "You can follow it word for word."], ["The catch", "Nearly as long as today, and you walk to the Ollama tab yourself."]]) },
    { id: "c1-B", group: "c1", label: "B", title: "Shorter, with a button", desc: "The plugin already has this button under “The AI is not set up on this Deck yet”.",
      build: t9pCard("B", "it is about half as long as today, and one press takes you to the right tab.", [["Good for", "Reading it at a glance."], ["To be added", "The button under this message too."], ["Other models", "One with its maker's own licence gets “It is not open source” in place of “It is a community copy”."]]) },
  ],
});
