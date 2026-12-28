/* ============================================================
   Tab 5: what a button or an answer can give away. Store id b25-t5.
   Read in the code: the button words "How do I beat ...?" and "What should I know about ...?" (py_modules/backend/knowledge/knowledge_base_chips.py), who may
   be named on a button (chip_name_rule.py), the list of phrases (py_modules/backend/spoilers/ending_question_cover.py), the cover's words
   (src/features/answer/markdown/MainTabBonsaiAiMarkdownChunk.tsx, stream/streamMarkdownPrepare.ts), the waiting words (reasoning/waitWords.ts).
   Seen on the Deck: workshop:test-evidence/plan114-BG-STORY-BUTTONS*.png and .json (the four buttons), plan117-N-COVER-ASKED.png (the cover).
   "Lantern Vale" is no real game: no ending of a real game may stand on a board. Its questions were run through the real list of phrases, and none is on it.
   ============================================================ */
const s5Top = (name) => [vTabs(1, V_FOUR), nameRow2(name, 1, 8, { stop: false })];
/* A suggestion button. Longer words than fit slide to and fro, as on the Deck. note: the green mark "from the notes". */
const s5Slide = new ResizeObserver((list) => { for (const e of list) { const words = e.target.querySelector("span"), over = words.scrollWidth - e.target.clientWidth; e.target.classList.toggle("go", over > 2); e.target.style.setProperty("--over", `${-over - 6}px`); } });
function s5Chip(text, { note, look } = {}) {
  const hold = h("div", {}, h("span", {}, text));
  s5Slide.observe(hold);
  return h("span", { class: "v-chip s5-chip" + (look ? " s5-look" : "") }, note ? h("i") : null, hold);
}
const s5Bars = (...lines) => h("div", { class: "s5-bars" }, ...lines.map((w) => h("i", { style: `width:${w}%` })));
const s5Old = (text) => { const q = vQ(text); q.classList.add("s5-old"); return q; };
/* the panel, and under it the same button in full, because two buttons share one row on the Deck */
const s5Who = (name, chat, words, first, other) => {
  const it = s5Chip(words, { note: true, look: true }), row = first ? vChips(it, s5Chip(other)) : vChips(s5Chip(other), it);
  return [vPanel({ high: 284 }, ...s5Top(name), vChat(...chat), vDock({ game: "Portal 2", row })), t22Cap("The same button in full. On the Deck the words slide by. Gray bars stand for the answer."),
    vPanel({}, h("div", { class: "s5-whole" }, s5Chip(words, { note: true, look: true })))];
};
const S5_KNOW = "What should I know about Wheatley?", S5_BEAT = "How do I beat Wheatley?", S5_PAST = "How do I get past this part?", S5_FPS = "How do I balance FPS and battery?";
const s5Asked = (text) => s5Who("Who is Wheatley?", [vQ("Who is Wheatley?"), vA(s5Bars(96, 88, 60))], text, true, S5_PAST);
const s5Later = (first, text) => s5Who(first, [s5Old(first), vQ("how do I save battery"), vA(s5Bars(92, 70))], text, false, S5_FPS);

/* ---------- a question about how a story turns out ---------- */
const S5_STORY = ["Does the story leave you happy or crushed?", "Crushed. The lantern keeper is her lost brother, and he puts out the last light himself."];
const S5_PLAIN = ["Is the last lantern worth the walk?", "Yes. It fills your oil to the top, and there is a bench beside it."];
const S5_OIL = ["How do I refill my lantern?", "Stand at any well and hold A until the glass is full."];
function s5Cover(text) {
  const box = h("div", { class: "s5-cover" });
  const draw = (open) => box.replaceChildren(open
    ? h("div", { class: "s5-open" }, h("button", { type: "button", onclick: () => draw(false) }, "Spoiler — tap to hide"), h("p", {}, text))
    : h("button", { type: "button", class: "s5-shut", onclick: () => draw(true) }, h("b", {}, "Spoiler — tap to show"), h("small", {}, "Hidden until you reveal.")));
  draw(false);
  return box;
}
/* One question from the press to the answer. check: the AI is asked first, which takes longer. cover: the whole answer is under one cover. */
const s5Story = ([q, a], { check, cover }) => t22Live((put) => {
  const panel = (...k) => vPanel({ high: 338 }, ...s5Top("Lantern Vale help"), vChat(vQ(q), ...k), vDock({ game: "Lantern Vale", row: vChips("Where do I go next?", "Best early upgrades") }));
  const wait = (step, left) => panel(vWait(`<b>${step}</b> · about ${left} s left`));
  const plays = check ? [["Checking for spoilers", 6], ["Checking for spoilers", 5], ["Checking for spoilers", 4]] : [];
  plays.push(["Reading your question", 3], ["Reading your question", 2], ["Reading your question", 1]);
  const end = () => put(t22Go("Show me", play), panel(vA(cover ? s5Cover(a) : a)));
  function play() {
    let i = 0;
    const next = () => {
      if (i < plays.length) { put(h("p", { class: "t22-says s5-wait" }, "You pressed Ask…"), wait(...plays[i++])); setTimeout(next, 900); }
      else if (cover) { put(h("p", { class: "t22-says s5-wait" }, "The answer is being written…"), panel(vA(h("span", { class: "s5-chip2" }, "Spoiler hidden until complete…")))); setTimeout(end, 1100); }
      else end();
    };
    next();
  }
  end();
});
TABS.push({
  id: "b25-t5", n: 5, name: "Secrets", stars: 2, title: "What a button or an answer can give away", today: [], deciding: [], howto: "",
  controls: () => t22Lead("Two places where bonsAI can tell you more of a story than you asked for."),
  settled: ["In games without a story to hide, the buttons stay as they are.", "Once you have asked how to beat somebody, the button may say “beat”.", "In a story game, no button names a boss, an enemy or a place before you do. That stays.",
    "The new check for story questions only ever adds a cover. It never takes one away.", "I test it first, with questions it has never seen. If it covers too much for nothing, I leave it out and tell you."],
  options: [
    { id: "a5-today", group: "a5", groupTitle: "You ask who somebody is. What does the button say?", today: true, label: "Today", title: "“How do I beat Wheatley?”", desc: "",
      build: () => [t22Line("You only asked who he is. The button tells you that you will fight him."), ...t22Views([["Right after", () => s5Asked(S5_BEAT)], ["One question later", () => s5Later("Who is Wheatley?", S5_BEAT)]])] },
    { id: "a5-A", group: "a5", label: "A", sug: true, title: "“What should I know about Wheatley?”", desc: "",
      build: () => [t22Line("It gives nothing away. Other buttons already use these words.", true), ...t22Views([["You asked who he is", () => s5Asked(S5_KNOW)], ["You asked how to beat him", () => s5Later(S5_BEAT, S5_BEAT)]]),
        t22Cap("Press it, and the answer may still speak of the fight. bonsAI’s only note about him is about that.")] },
    { id: "a5-B", group: "a5", label: "B", title: "New words only for marked notes", desc: "",
      build: () => [t22Line("Only notes marked as “late in the story” get the new words."), ...t22Views([["As it is now", () => s5Asked(S5_BEAT)], ["Once he is marked", () => s5Asked(S5_KNOW)]]),
        t22Cap("Most games have no such marks yet. Wheatley has none either, so for him nothing changes until I mark him.")] },
    { id: "b5-today", group: "b5", groupTitle: "You ask how a story turns out, in words bonsAI does not know", today: true, label: "Today", title: "The ending in plain view", desc: "",
      build: () => [t22Line("bonsAI has a list of phrases for such questions. In a test, more than half of the ways to ask were not on it."), s5Story(S5_STORY, {}), t22Cap("Lantern Vale is a made-up game, so nothing real is given away.")] },
    { id: "b5-A", group: "b5", label: "A", sug: true, title: "bonsAI compares it with example questions", desc: "",
      build: () => [t22Line("More story answers start under a cover. You wait no longer than today.", true), ...t22Views([["A story question", () => s5Story(S5_STORY, { cover: true })], ["Covered for nothing", () => [s5Story(S5_PLAIN, { cover: true }), h("p", { class: "t22-says" }, "This happens now and then. One tap on the cover opens it.")]]]),
        t22Cap("It needs the small helper model that searches the knowledge base. Without that model all stays as today.")] },
    { id: "b5-B", group: "b5", label: "B", title: "The AI is asked first: is this about the ending?", desc: "",
      build: () => [t22Line("Every question in a story game waits a few seconds longer. Press “Show me”."), ...t22Views([["A story question", () => s5Story(S5_STORY, { check: true, cover: true })], ["Any other question", () => s5Story(S5_OIL, { check: true })]]),
        t22Cap("It works without the helper model. But the AI can be wrong too. The seconds here are an example.")] },
  ],
});
