/* ============================================================
   Board 23: should Deep stay? Store id b23-t1, one question (d1).
   The words of the menu are the plugin's own (src/features/ask/bar/answerControlLook.ts). The answers are real ones from the test of
   24 December 2026 (.scratch/p117/4b2/t1.json: today|D09|1, deep|D09|1, think|D09|3), cut with "…" and otherwise word for word.
   ============================================================ */
const D_AUTO = ["Auto", "bonsAI picks what fits your question.", "Ask anything."];
const D_QUICK = ["Quick", "Two or three sentences.", "Ask, and get a short answer."];
const D_CALM = ["Deep", "Says more. Slower.", "Ask something big."];
const D_THINKS = ["Deep", "Thinks first and says more. Slower.", "Ask something big. It thinks first."];
const D_Q = "How do badges work?";
const D_GAME = "Paper Mario";
const dWrong = (text) => `<span class="t23-wrong">${text}</span>`;
const D_TEXT = {
  auto: ["Badges function as your character's build. … Each badge requires badge points to wear. Leveling up grants you badge points, which you use to equip badges.",
    "… wearing two copies of an attack badge will double its FP cost but increase its power. …"],
  calm: ["Badges function as the primary way you build your character and unlock new abilities. … The points you earn, known as badge points (BP), are crucial for equipping these badges. …",
    "For instance, " + dWrong("equipping two copies of an attack badge will double the cost of its FP (Frame Per Second)") + " but simultaneously increase its power. …"],
  thinks: ["Badges are the core progression system in the game, functioning as your build. … Each badge requires badge points to equip …",
    "<b>Attack Badges:</b> These modify your attack capabilities. " + dWrong("Wearing two copies of an attack badge will double the cost of your FP (Focus Points)") + " but simultaneously increase the power of that specific attack. …"],
};
/* The open menu. A pick closes it and changes the word and the grey hint. notice: what the first pick of Deep opens. */
function dMenu(all, high, notice) {
  return t22Live((put) => {
    let mode = all[0], open = true, asks = false;
    const take = (m) => { mode = m; open = false; asks = !!notice && m[0] === "Deep"; draw(); };
    const draw = () => {
      const dock = vDock({ row: null, mode: mode[0], hint: mode[2], game: D_GAME, onMode: () => { open = !open; asks = false; draw(); } });
      if (open) dock.append(h("div", { class: "v-menu" }, ...all.map((m) => h("button", { type: "button", class: m === mode ? "on" : "", onclick: () => take(m) }, m[0], h("small", {}, m[1])))));
      const box = asks ? vCard("bonsAI - Thinking", "Thinking shows on screen as it happens and is not checked for spoilers. Show it?",
        vBtns(vBtn("Show thinking", () => { asks = false; draw(); }, true), vBtn("Keep it off", () => { asks = false; draw(); })), null, "full") : null;
      put(vPanel({ high }, vChat(box), dock), h("p", { class: "t22-says" }, asks ? "This box opens the first time you pick Deep." : open ? "Tap a choice." : "Tap the word beside the microphone to open the menu again."));
    };
    draw();
  });
}
const dAnswer = (mode, text) => vPanel({ high: 304 }, vChat(vQ(D_Q), vA(...text)), vDock({ row: null, mode: mode[0], hint: mode[2], game: D_GAME }));
const dKey = (html) => h("p", { class: "t23-key", html });
/* Way A: Quick, and more of it on a press. No Quick answer to this question was in the test, so the short text is the start of Auto's. */
function dMore(put) {
  const first = () => put(vPanel({ high: 230 }, vChat(vQ(D_Q), vA("Badges function as your character's build. Each badge requires badge points to wear.", h("button", { type: "button", class: "v-more", onclick: more }, "Tell me more"))), vDock({ row: null, mode: "Quick", hint: D_QUICK[2], game: D_GAME })),
    h("p", { class: "t22-says" }, "Tap “Tell me more”. The short text is my example."));
  const more = () => put(dAnswer(D_QUICK, D_TEXT.auto), h("p", { class: "t22-says" }, "It asks again as Auto."), t22Go("Start again", first));
  first();
}
const D_ROWS = [["Auto, as today", "about 100 words", "85", "13 of 60", "8 s"], ["Deep, no thinking", "about 230 words", "92", "19 of 60", "15 s"], ["Deep, thinks first", "about 210 words", "91", "22 of 60", "31 s"]];
const dNums = () => h("table", { class: "t23-nums" },
  h("thead", {}, h("tr", {}, ...["", "Facts it got, of 100", "Answers with a mistake", "Wait, about"].map((t) => h("th", { scope: "col" }, t)))),
  h("tbody", {}, ...D_ROWS.map(([name, words, ...n]) => h("tr", {}, h("td", {}, name, h("small", {}, words)), ...n.map((x) => h("td", {}, x))))));
TABS.push({
  id: "b23-t1", n: 1, name: "Deep", stars: 3, title: "Deep did not earn its wait. Should it stay?", today: [], deciding: [], howto: "",
  controls: () => h("div", {}, t22Lead("The long answers say a little more, and the extra words are where the mistakes are. Thinking added nothing."), dNums(),
    h("p", { class: "t23-foot" }, "Tested on 24 December with 20 questions, three answers each. The waits are for a Deck with no game running. Beside a game, Deep with thinking took 87 to 111 seconds.")),
  settled: ["The plan fixed this before the test: if thinking does not help, Deep stops thinking. If Deep is still no better, only Auto and Quick stay. That is way A.",
    "Auto answers keep the length they have today, in all three ways.",
    "With way C the AI is allowed to think, but it did so for only 27 of the 60 answers. Those 27 were no better than the same questions answered without thinking.",
    "Way C is what is built now. It stays until you pick."],
  options: [
    { id: "d1-A", group: "d1", groupTitle: "Which way?", label: "A", sug: true, title: "Only Auto and Quick", desc: "",
      build: () => [t22Line("Deep found 7 more facts in 100, but made more mistakes and took about twice as long.", true),
        h("p", { class: "t22-line" }, "Who notices: somebody who had Expert now gets Auto, with shorter and faster answers."),
        t22Cap("The menu"), dMenu([D_AUTO, D_QUICK], 176), t22Cap("The start of a real answer"), dAnswer(D_AUTO, D_TEXT.auto),
        dKey("Nothing wrong in this one. Asked three times, Auto made a mistake once."), t22Cap("Want more after a Quick answer?"), t22Live(dMore), dKey("Thinking can still be switched on, on the hidden Developer tab.")] },
    { id: "d1-B", group: "d1", label: "B", title: "Deep stays, but no longer thinks", desc: "",
      build: () => [t22Line("Who notices: somebody who likes long answers keeps them, and waits half as long as with thinking."),
        t22Cap("The menu"), dMenu([D_AUTO, D_QUICK, D_CALM], 214), t22Cap("The start of a real answer"), dAnswer(D_CALM, D_TEXT.calm),
        dKey("<b>Marked in red: wrong.</b> FP are Flower Points. Asked three times, this way made a mistake twice."), dKey("No box about thinking opens when you pick Deep.")] },
    { id: "d1-C", group: "d1", label: "C", title: "Deep thinks first, as built now", desc: "",
      build: () => [t22Line("Who notices: everybody who picks Deep waits about half a minute, and much longer beside a game."),
        t22Cap("The menu. Tap Deep to see the box"), dMenu([D_AUTO, D_QUICK, D_THINKS], 214, true), t22Cap("The start of a real answer"), dAnswer(D_THINKS, D_TEXT.thinks),
        dKey("<b>Marked in red: wrong.</b> FP are Flower Points. Asked three times, this way made a mistake all three times."), dKey("The AI may skip the thinking. It did for this question.")] },
  ],
});
