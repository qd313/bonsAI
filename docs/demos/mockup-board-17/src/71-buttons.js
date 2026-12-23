/* ============================================================
   Tab 1: the suggestion buttons after a story question.
   The list is PRESET_PROMPTS of presets.ts without the ones held back (beta): 39 texts. Today's rule for a question with no
   topic word (FOLLOW_UP_CATEGORIES.general): one "general", one "performance", one "battery", each drawn at random; two show
   and the third waits. After that a button is drawn from the whole list. With the running game's notes on (nextChipRule.ts,
   sessionRagComposer.ts) up to two of the game's notes closest to the question lead, a general one waits, and one of the two
   on screen is always the game's. The three note buttons here are examples in the plugin's own wording.
   ============================================================ */
const T7_POOL = {
  battery: ["How can I optimize for battery life?", "How do I balance FPS and battery?", "What TDP should I use for menus and idle?"],
  performance: ["What's the efficiency sweet spot for this game?", "What are the best settings for 60fps?", "Recommended TDP for this game?", "What are the best FSR settings?"],
  thermal: ["Why is my Deck running hot?"],
  controls: ["Recommended controller layout?", "How can I reduce input lag?", "How do I fix Steam Input for this game?"],
  troubleshooting: ["Why is my game crashing?", "How do I fix stuttering?", "Help me troubleshoot a Proton issue", "Game won't launch, what should I check?"],
  ollama: ["Diagnose a slow Ollama response", "Why can't bonsAI reach my PC Ollama host?", "What should I do if Ask times out?"],
  general: ["What settings should I use?", "Any known issues running this on Deck?", "How well does this game run on Deck?", "Describe what you see in this screenshot", "What do the model policy tiers mean?",
    "Which Ollama model fits my Deck setup?", "Which Ollama essentials should I pull for this Deck?", "Enable local knowledge base for better game tips", "When should I use Expert mode instead of Speed?",
    "How do I set up voice input on the Deck?", "How do I turn on Thinking mode?", "What does Kids master lock do?", "What is Caveman reply style?", "Where do your game tips come from?",
    "How do I start a new named chat?", "How do I ask about a game that isn't running?"],
  strategy: ["What's ahead (without spoilers)?", "How do I get past this part?", "I'm stuck — what should I try next?", "Help me beat this boss or encounter", "How do I use strategy mode?"],
};
const T7_ALL = Object.entries(T7_POOL).flatMap(([cat, ts]) => ts.map((text) => ({ text, cat })));
const T7_GAME = T7_POOL.strategy.slice(0, 4);   // "How do I use strategy mode?" is about the plugin, not the game
const T7_NOTES = ["What should I know about Gels?", "What should I know about Excursion Funnel?", "What should I know about Aerial Faith Plate?"].map((text) => ({ text, cat: "strategy", tip: true }));
const T7_RUNS = "How well does this game run on Deck?";
const t7P = (text) => T7_ALL.find((p) => p.text === text);
const t7Pick = (list) => list[Math.floor(Math.random() * list.length)];
const t7Kind = (p) => (p.tip || T7_GAME.includes(p.text) ? "game" : ["battery", "performance", "thermal"].includes(p.cat) ? "power" : "other");
const T7_KIND = { game: "The game", power: "Power, frame rate", other: "General" };
const T7_FIRST = { gen: "How do I start a new named chat?", perf: "What are the best settings for 60fps?", batt: "How can I optimize for battery life?" };
let t7Notes = false, t7Draw = { ...T7_FIRST };
const t7Cards = [];

/* The row of one way: shown (two), next, and step() to the change after. */
function t7Row(way) {
  const left = () => { const l = T7_GAME.map(t7P); return l; };
  const free = (not) => t7Pick(T7_ALL.filter((p) => !not.includes(p.text) && !(t7Notes && p.text.startsWith("Enable local"))));
  const g = left();
  let shown, next, turn = 0, note = 2;
  if (t7Notes) { shown = [T7_NOTES[0], T7_NOTES[1]]; next = way === "today" ? t7P(t7Draw.gen) : way === "A" ? g[0] : t7P(T7_RUNS); }
  else if (way === "today") { shown = [t7P(t7Draw.gen), t7P(t7Draw.perf)]; next = t7P(t7Draw.batt); }
  else { shown = [g[0], g[1]]; next = way === "A" ? g[2] : t7P(T7_RUNS); }
  let gi = t7Notes ? 0 : 2;
  const row = { get shown() { return shown; }, get next() { return next; }, get steps() { return turn; },
    step() {
      const slot = turn % 2, came = next;
      shown = shown.map((p, i) => (i === slot ? came : p));
      turn += 1;
      const not = [...shown.map((p) => p.text)];
      if (t7Notes && turn % 2 === 1) { next = T7_NOTES[note++ % 3]; while (not.includes(next.text)) next = T7_NOTES[note++ % 3]; }
      else if (way === "A") { do { gi = (gi + 1) % 4; next = g[gi]; } while (not.includes(next.text)); }
      else next = free([...not, came.text]);
      return slot;
    } };
  return row;
}
function t7Card(way, why, rest, facts) {
  return () => {
    const hold = h("div", { class: "deck-swap" }), list = h("ol", { class: "t7-list" }), said = h("p", { class: "dn-said", "aria-live": "polite" });
    let root, row;
    const li = (p, small) => { const k = t7Kind(p); return h("li", { class: k === "power" ? "power" : null }, h("small", {}, small), h("span", {}, p.text), h("span", { class: "t7-tag " + k }, T7_KIND[k])); };
    const words = () => list.replaceChildren(li(row.shown[0], "On screen, left"), li(row.shown[1], "On screen, right"), li(row.next, "Comes next"),
      h("li", { class: "rest" }, h("small", {}, "After that"), rest()));
    const press = (p) => {
      root.dock.field.textContent = p.text; root.dock.field.classList.add("typed");
      if (p.cat === "strategy") root.modeEl.textContent = "Strategy";
      said.textContent = "The words go into the question box." + (p.cat === "strategy" ? " Game questions also switch the box to Strategy, as today." : "");
    };
    const wire = (el, p) => { el.addEventListener("click", () => press(p)); return el; };
    const start = () => {
      row = t7Row(way);
      root = t7Panel({ game: "Portal 2", chat: "Portal 2 help", chips: [],
        turn: h("div", { class: "dn-turn" }, t7Q("Who is Wheatley?", "drawn"), t7A(["Wheatley is a small robot that looks like a round blue eye. He talks a lot.", "He wakes you up at the start of the game and wants to get out with you."]), t7More()) });
      root.chips.append(...row.shown.map((p) => wire(t7Chip(p), p)));
      root.addEventListener("click", (e) => { if (e.target.closest(".t7-redo, .dn-more, .k2-ask, .k2-mic")) said.textContent = "On the Deck this does its usual job. This drawing is about the two buttons above the question box."; });
      hold.replaceChildren(root);
      root.chips.firstChild.setAttribute("data-start", "");
      words(); said.textContent = "The answer has just finished. These are the first two buttons.";
    };
    const step = () => {
      const held = root.chips.contains(Deck.current(root)) ? [...root.chips.children].indexOf(Deck.current(root)) : -1;
      const slot = row.step(), p = row.shown[slot], el = wire(t7Chip(p, true), p);
      root.chips.children[slot].replaceWith(el);
      if (held === slot) Deck.setRing(root, el, { scroll: false });
      words(); said.textContent = `The ${slot ? "right" : "left"} button changed to “${p.text}”`;
    };
    t7Cards.push({ start, step });
    start();
    return [why ? t7Sug(why) : t7Even(), hold, h("div", { class: "dn-ctl" }, t7Btn("▶ Show me: the next change", step, "go"), t7Btn("Start again", start)), said, list, t7Facts(facts)];
  };
}
const t7Mix = () => "Any of the plugin's questions. About 1 in 5 is about battery, heat or frame rate.";
const t7Controls = () => {
  const p = h("p", {});
  const tell = () => { p.textContent = t7Notes ? "Notes on, and the plugin has notes about Portal 2. The buttons with a green dot come from those notes. Today is already mostly about the game then. The odd one comes third." : "Notes off, or a game the plugin has no notes about. This is where the fault shows."; };
  tell();
  return h("div", { class: "t7-top" },
    h("p", { class: "dn-odd" }, h("b", {}, "The first card may look odd, and it is how the plugin does it today. "), "The first button can be about anything in the plugin, even about naming a chat. Press “Draw other buttons” to see more real ones."),
    t7Choice("Game notes", ["Game notes off", "Game notes on"], (i) => { t7Notes = !!i; tell(); t7Cards.forEach((c) => c.start()); }), p,
    h("div", { class: "dn-ctl" }, t7Btn("▶ Change a button on all three cards", () => t7Cards.forEach((c) => c.step()), "go"),
      t7Btn("Draw other buttons", () => { t7Draw = { gen: t7Pick(T7_POOL.general.filter((x) => !(t7Notes && x.startsWith("Enable local")))), perf: t7Pick(T7_POOL.performance), batt: t7Pick(T7_POOL.battery) }; t7Cards.forEach((c) => c.start()); })));
};
TABS.push({
  id: "b17-t1", n: 1, name: "Buttons after a story question", stars: 2, title: "You ask about the story, and the buttons offer battery and frame rate",
  today: ["Portal 2 is running. You ask “Who is Wheatley?” and get an answer about the story.", "The two buttons above the question box then offer things like the best settings for 60fps. The next one is about battery life.", "It happens when no word in your question tells the plugin what it is about. It then takes a general set."],
  deciding: ["A game is running and your words give no hint. Should the buttons be about the game?", "Questions about battery, heat, frame rate or crashes keep their own buttons in every way here. So does a question with no game running."],
  howto: "The list under each panel has the buttons' words in full. Amber means power or frame rate. Press a green button to see what comes next. On the Deck a button stays for about 9 to 18 seconds. Every button here is one the plugin already has.",
  controls: t7Controls,
  options: [
    { id: "a1-today", group: "a1", groupTitle: "Which buttons come after a story question?", today: true, label: "Today", title: "The general set", desc: "One general button, then frame rate, then battery. With notes on, two from the notes come first.",
      build: t7Card("today", null, t7Mix, [["Good for", "Someone who wants frame rate help next."], ["The catch", "With notes off, none of the first three is about the story or your next step in the game."]]) },
    { id: "a1-A", group: "a1", label: "A", title: "Only game buttons", desc: "Every button is about playing the game, until you ask something else.",
      build: t7Card("A", null, () => t7Notes ? "Portal 2's notes and four ready game questions, taking turns." : "The same four game questions, taking turns.", [["Good for", "Staying with the story."], ["What is lost", "No frame rate or battery button comes by. You type that question yourself."], ["The catch", "There are only four such questions, so without notes you soon see them again."]]) },
    { id: "a1-B", group: "a1", label: "B", title: "Two game buttons, then one general", desc: "The third asks how well the game runs on the Deck. After that it goes on as today.",
      build: t7Card("B", "what you see right after the answer fits your question, and help with frame rate still comes by.", t7Mix, [["Good for", "Both. The story comes first, and the way to frame rate help is third."], ["What is lost", "Frame rate and battery buttons come later than today, and only by chance."]]) },
  ],
});
